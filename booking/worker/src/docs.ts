/**
 * 予約管理で編集する読みもの（D1 の docs 表）。いまは OTA掲載情報マスター（slug 'master'）だけ。
 * 正本は D1。表が空のうちは content/listing-master.md（公開リポジトリに置ける範囲の写し）を出す。
 * 保存のたびに、それまでの本文を docs_history に残す。
 */
import { nowText, type Env } from './env';

export const EDITABLE = ['master'] as const;
export type DocSlug = (typeof EDITABLE)[number];
export const MAX_DOC_LENGTH = 200_000;

export interface Doc {
  body: string;
  updatedAt: string;
  updatedBy: string;
  seeded: boolean;
}

export async function getDoc(env: Env, slug: DocSlug, seed: string): Promise<Doc> {
  const row = await env.DB.prepare('SELECT body, updated_at, updated_by FROM docs WHERE slug = ?')
    .bind(slug)
    .first<{ body: string; updated_at: string; updated_by: string }>();
  if (!row) return { body: seed, updatedAt: '', updatedBy: '', seeded: true };
  return { body: row.body, updatedAt: row.updated_at, updatedBy: row.updated_by, seeded: false };
}

/** 保存する本文を確かめる。問題なければ null */
export function checkBody(body: unknown): string | null {
  if (typeof body !== 'string' || !body.trim()) return '中身が空なので保存しなかった';
  if (body.length > MAX_DOC_LENGTH) return `長すぎる（${MAX_DOC_LENGTH.toLocaleString('ja-JP')}文字まで）`;
  return null;
}

export async function saveDoc(env: Env, email: string, slug: DocSlug, body: unknown, seed: string) {
  const problem = checkBody(body);
  if (problem) return { ok: false, message: problem };
  const text = String(body).replace(/\r\n?/g, '\n');
  const now = nowText();
  const before = await getDoc(env, slug, seed);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO docs_history (slug, body, saved_at, saved_by) VALUES (?1, ?2, ?3, ?4)').bind(
      slug, before.body, before.updatedAt || now, before.updatedBy || (before.seeded ? 'seed' : ''),
    ),
    env.DB.prepare(
      `INSERT INTO docs (slug, body, updated_at, updated_by) VALUES (?1, ?2, ?3, ?4)
       ON CONFLICT(slug) DO UPDATE SET body = excluded.body, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
    ).bind(slug, text, now, email),
    env.DB.prepare("INSERT INTO op_log (actor, action, detail) VALUES (?1, '掲載マスター更新', ?2)").bind(email, `${text.length}文字`),
  ]);
  return { ok: true };
}

export function updatedLine(d: Doc): string {
  return d.seeded ? 'まだ予約管理で保存されていない（最初の写しを表示中）' : `最終更新：${d.updatedAt}（${d.updatedBy}）`;
}
