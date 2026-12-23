import type { Env } from '../env';
import { closeChat } from './chat';
import { nowIso } from './time';

/**
 * 客室QRは部屋ごとに固定なので、前に泊まったお客様のスマホにもURLが残る。
 * 予約管理の台帳（いまお客様がいる部屋）を見て、次の2つをする。
 *
 * 1. 滞在の登録がない部屋からの注文・リクエスト・チャットは受けない（roomAccepting）。
 *    台帳に入れ忘れた・部屋が未設定のときに本当のお客様を止めないよう、スタッフ画面の「注文を受ける」で今夜だけ開けられる。
 *    予約管理に聞けないときは止めない（受ける）。
 * 2. お客様が入れ替わったら（チェックイン日が変わった・空いた）、部屋を次のお客様向けに戻す（sweepStays。毎分のcron）。
 *    チャットを閉じ、「起こさないで」を切り、未対応のリクエストを済みにする。注文と精算（お金）は触らない。
 *    いままでは精算のときにしか戻さなかったので、何も注文しなかった部屋は次のお客様に引き継がれていた。
 *
 * 状態は D1 の settings に置く（客室オーダーのデプロイは表を作り替えないので、表や列は足さない）
 *   room_stay:<部屋id> … その部屋のいまの滞在（チェックイン日。空室は ''）
 *   room_open:<部屋id> … スタッフが「注文を受ける」を押した夜（YYYY-MM-DD）
 */
export const roomKey = (name: string) => String(name).replace(/号室$/, '').trim();

export interface Occupancy {
  night: string;
  /** 部屋（「号室」を外した名前）→ チェックイン日。古い予約管理は日付を返さないので、そのときは '?' */
  stays: Map<string, string>;
}

const TTL_MS = 30_000;
let cache: { at: number; value: Occupancy | null } | null = null;

/** 予約管理から、いまお客様がいる部屋を聞く。聞けなければ null */
export async function occupancy(env: Env, fresh = false): Promise<Occupancy | null> {
  if (!env.BOOKING) return null;
  if (!fresh && cache && Date.now() - cache.at < TTL_MS) return cache.value;
  let value: Occupancy | null = null;
  try {
    const r = await env.BOOKING.occupied();
    const stays = new Map<string, string>();
    if (Array.isArray(r.stays)) for (const s of r.stays) stays.set(roomKey(s.room), String(s.checkIn || '?'));
    else for (const name of r.rooms ?? []) stays.set(roomKey(name), '?');
    value = { night: String(r.night), stays };
  } catch (e) {
    console.error('予約管理から滞在中の部屋を取れなかった', e);
  }
  cache = { at: Date.now(), value };
  return value;
}

const OPEN = 'room_open:';
const STAY = 'room_stay:';

/** この部屋はいま注文などを受けてよいか。occ が null（聞けない）なら受ける */
export async function roomAccepting(env: Env, room: { id: string; name: string }, occ: Occupancy | null): Promise<boolean> {
  if (!occ || occ.stays.has(roomKey(room.name))) return true;
  const row = await env.DB.prepare('SELECT value FROM settings WHERE key = ?').bind(OPEN + room.id).first<{ value: string }>();
  return row?.value === occ.night;
}

/** スタッフ画面の「注文を受ける」：今夜だけ、滞在の登録がない部屋でも受ける（on = false で取り消す） */
export async function setRoomOpen(env: Env, roomId: string, on: boolean) {
  const occ = await occupancy(env, true);
  if (!on || !occ) return env.DB.prepare('DELETE FROM settings WHERE key = ?').bind(OPEN + roomId).run();
  return env.DB.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .bind(OPEN + roomId, occ.night)
    .run();
}

/** スタッフ画面用：今夜「注文を受ける」にしてある部屋 */
export async function openRooms(env: Env, night: string): Promise<Set<string>> {
  const r = await env.DB.prepare('SELECT key FROM settings WHERE key LIKE ? AND value = ?').bind(OPEN + '%', night).all<{ key: string }>();
  return new Set((r.results ?? []).map((x) => x.key.slice(OPEN.length)));
}

/** 部屋を次のお客様向けに戻す文（チャットを閉じる・起こさないでを切る・未対応のリクエストを済みにする・「注文を受ける」を外す） */
export const resetRoomStmts = (env: Env, roomId: string) => [
  closeChat(env, roomId),
  env.DB.prepare('UPDATE rooms SET dnd = 0 WHERE id = ?').bind(roomId),
  env.DB.prepare("UPDATE requests SET status = 'done', done_at = ? WHERE room_id = ? AND status = 'new'").bind(nowIso(), roomId),
  env.DB.prepare('DELETE FROM settings WHERE key = ?').bind(OPEN + roomId)
];

/**
 * お客様が入れ替わった部屋を戻す。戻した部屋の名前を返す。
 * はじめて見る部屋（記録がない）は、いまの状態を覚えるだけで戻さない（導入した瞬間に会話を消さないように）。
 * 古い予約管理（チェックイン日を返さない）のあいだは、空いたときだけ戻す
 */
export async function sweepStays(env: Env): Promise<string[]> {
  const occ = await occupancy(env, true);
  if (!occ) return [];
  const rooms = await env.DB.prepare('SELECT id, name FROM rooms').all<{ id: string; name: string }>();
  const saved = await env.DB.prepare('SELECT key, value FROM settings WHERE key LIKE ?').bind(STAY + '%').all<{ key: string; value: string }>();
  const before = new Map((saved.results ?? []).map((x) => [x.key.slice(STAY.length), x.value]));
  const stmts: D1PreparedStatement[] = [];
  const reset: string[] = [];
  for (const r of rooms.results ?? []) {
    const now = occ.stays.get(roomKey(r.name)) ?? '';
    const was = before.get(r.id);
    if (was === now) continue;
    // '?'（日付が分からない）と日付のあいだの行き来は、入れ替わりとは見ない
    const changed = was !== undefined && !(was && now && (was === '?' || now === '?'));
    if (changed) {
      stmts.push(...resetRoomStmts(env, r.id));
      reset.push(r.name);
    }
    stmts.push(
      env.DB.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(STAY + r.id, now)
    );
  }
  if (stmts.length) await env.DB.batch(stmts);
  if (reset.length) console.log('お客様が入れ替わった部屋を戻した', reset.join('、'));
  return reset;
}
