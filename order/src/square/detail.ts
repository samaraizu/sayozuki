import type { Env } from '../env';
import { translate } from '../lib/translate';
import { HttpError } from '../lib/util';

/**
 * 商品の詳細ページ（お客様が商品をタップしたときのモーダルと /menu/<slug>）の読み物。
 * スタッフ画面の「メニュー」→ 商品の編集で入れるのは日本語と英語で、英語の空欄は保存のときに日本語から訳す。
 * 繁体字・簡体字・韓国語（EXTRA_LANGS）は人が確かめた訳だけを D1 に直接入れ、無ければ英語で出す。
 * スタッフ画面で保存しても、日本語が変わっていない項目の訳は残す（変わった項目の訳は古くなるので捨てる）。写真は Square の商品写真をそのまま使う。
 * D1 の settings に `menu_detail:<SquareのITEMのid>` で置く（客室オーダーのデプロイは表を作り替えないので、新しい表や列を足さない）
 */
export const EXTRA_LANGS = ['zht', 'zhs', 'ko'] as const;
type ExtraLang = (typeof EXTRA_LANGS)[number];
export type Tr2 = { ja?: string; en?: string } & Partial<Record<ExtraLang, string>>;
export interface MenuDetail {
  slug: string;
  kicker: Tr2;
  story: Tr2;
  contents: { ja: string[]; en: string[] } & Partial<Record<ExtraLang, string[]>>;
  serve: Tr2;
  portion: Tr2;
  note: Tr2;
  allergens: string[];
}

/** public/dishes.js の ALLERGENS と同じキー */
export const ALLERGEN_KEYS = ['egg', 'milk', 'wheat', 'shrimp', 'crab', 'soba', 'peanut', 'walnut', 'soy', 'beef', 'pork', 'fish', 'sesame', 'alcohol'];
const KEY = 'menu_detail:';
const LIMIT = { kicker: 60, story: 600, serve: 60, portion: 30, note: 200 } as const;
const TEXT_FIELDS = Object.keys(LIMIT) as (keyof typeof LIMIT)[];

const str = (v: unknown, max: number) => String(v ?? '').replace(/\r\n?/g, '\n').trim().slice(0, max);
const lines = (v: unknown) =>
  (Array.isArray(v) ? v : String(v ?? '').split('\n')).map((x) => str(x, 80)).filter(Boolean).slice(0, 12);

/** スタッフ画面から来た値を整える。null なら詳細ページを作らない */
export function parseDetail(v: any): MenuDetail | null {
  if (!v || typeof v !== 'object') return null;
  const slug = String(v.slug ?? '').trim().toLowerCase();
  if (slug && !/^[a-z0-9][a-z0-9-]{0,40}$/.test(slug)) throw new HttpError(400, 'bad_slug');
  const d: MenuDetail = {
    slug,
    kicker: {},
    story: {},
    contents: { ja: lines(v.contents?.ja), en: lines(v.contents?.en) },
    serve: {},
    portion: {},
    note: {},
    allergens: Array.isArray(v.allergens) ? [...new Set<string>(v.allergens.map(String))].filter((a) => ALLERGEN_KEYS.includes(a)) : []
  };
  for (const f of TEXT_FIELDS) for (const l of ['ja', 'en'] as const) {
    const s = str(v[f]?.[l], LIMIT[f]);
    if (s) d[f][l] = s;
  }
  return d;
}

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');

export async function loadDetails(env: Env): Promise<Map<string, MenuDetail>> {
  try {
    const r = await env.DB.prepare('SELECT key, value FROM settings WHERE key LIKE ?').bind(KEY + '%').all<{ key: string; value: string }>();
    return new Map((r.results ?? []).map((x) => [x.key.slice(KEY.length), JSON.parse(x.value) as MenuDetail]));
  } catch (e) {
    console.error('menu_detail', e);
    return new Map();
  }
}

/** Square に書く前に、URL がほかの商品と重なっていないか確かめる（itemId は新規なら null） */
export async function assertSlugFree(env: Env, itemId: string | null, detail: MenuDetail | null) {
  if (!detail?.slug) return;
  for (const [id, d] of await loadDetails(env)) if (id !== itemId && d.slug === detail.slug) throw new HttpError(409, 'slug_taken');
}

/** 前に入れた繁体字・簡体字・韓国語の訳を、日本語が変わっていない項目だけ引き継ぐ */
export function keepExtraTr(next: MenuDetail, prev: MenuDetail | undefined) {
  if (!prev) return;
  for (const l of EXTRA_LANGS) {
    for (const f of TEXT_FIELDS) if (prev[f]?.[l] && prev[f].ja === next[f].ja) next[f][l] = prev[f][l];
    if (prev.contents?.[l] && prev.contents.ja.join('\n') === next.contents.ja.join('\n')) next.contents[l] = prev.contents[l];
  }
}

/** 保存。英語の空欄を訳し、URL が空なら英語名から作る（ほかの商品と重なれば -2 を付ける） */
export async function saveDetail(env: Env, itemId: string, detail: MenuDetail | null, nameEn: string) {
  if (!detail) {
    await env.DB.prepare('DELETE FROM settings WHERE key = ?').bind(KEY + itemId).run();
    return;
  }
  const saved = await loadDetails(env);
  keepExtraTr(detail, saved.get(itemId));
  const others = new Set([...saved].filter(([id]) => id !== itemId).map(([, d]) => d.slug));
  if (detail.slug && others.has(detail.slug)) throw new HttpError(409, 'slug_taken');
  if (!detail.slug) {
    const base = slugify(nameEn) || 'item-' + itemId.slice(-6).toLowerCase().replace(/[^a-z0-9]/g, '');
    let s = base;
    for (let n = 2; others.has(s); n++) s = `${base}-${n}`;
    detail.slug = s;
  }
  for (const f of TEXT_FIELDS) {
    const ja = detail[f].ja;
    if (ja && !detail[f].en) detail[f].en = (await translate(env, ja, 'ja', 'en')) ?? undefined;
  }
  if (!detail.contents.en.length && detail.contents.ja.length) {
    const out: string[] = [];
    for (const l of detail.contents.ja) out.push((await translate(env, l, 'ja', 'en')) ?? l);
    detail.contents.en = out;
  }
  await env.DB.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .bind(KEY + itemId, JSON.stringify(detail))
    .run();
}

// ---------- 下書き ----------
// 下書きの商品はお客様の画面（注文画面・/menu の一覧）に出さず、注文も受けない。/menu/<URL> を開けば下見できる。
// スタッフ画面の「公開」で出す。D1 の settings に `menu_draft:<商品id>` = '1'（下書き）/'0'（公開）で置く。
const DRAFT = 'menu_draft:';

/**
 * 最初から下書きに入れておく商品（Square の商品名）。settings に行がない間だけ下書き扱いになり、一度でも公開・下書きにすると行の値に従う。
 * public/dishes.js に紹介を用意してある3品
 */
export const DRAFT_SEEDS = ['山形牛すき焼き', 'クロワッサンサンドの朝食', 'おにぎりと漬物の朝食'];

export async function loadDrafts(env: Env): Promise<Map<string, boolean>> {
  try {
    const r = await env.DB.prepare('SELECT key, value FROM settings WHERE key LIKE ?').bind(DRAFT + '%').all<{ key: string; value: string }>();
    return new Map((r.results ?? []).map((x) => [x.key.slice(DRAFT.length), x.value === '1']));
  } catch (e) {
    console.error('menu_draft', e);
    return new Map();
  }
}

export const isDraft = (drafts: Map<string, boolean>, itemId: string, name: string) =>
  drafts.has(itemId) ? drafts.get(itemId)! : DRAFT_SEEDS.includes(name);

export async function setDraft(env: Env, itemId: string, draft: boolean) {
  await env.DB.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .bind(DRAFT + itemId, draft ? '1' : '0')
    .run();
}

// ---------- お酒（20歳以上の確認） ----------
// お酒の商品は、注文のときに「20歳以上ですか？」に「はい」と答えないと注文できない（サーバーでも ageConfirmed を確かめる）。
// 画面には「20歳未満の者の飲酒は法律で禁止されています」を出す。
// スタッフ画面の商品の編集で「お酒」にチェック。D1 の settings に `menu_alcohol:<商品id>` = '1'/'0'。
// 行がない商品は、カテゴリ「お酒」か、名前にお酒の言葉が入っていればお酒として扱う（甘酒・ノンアルコールは除く）
const ALCOHOL = 'menu_alcohol:';
const ALCOHOL_WORDS = /酒|ビール|ワイン|焼酎|ウイスキー|ウィスキー|ハイボール|サワー|チューハイ|シードル|スパークリング|sake|beer|wine/i;
const NOT_ALCOHOL = /甘酒|ノンアル|non-?alcoholic/i;

export async function loadAlcohol(env: Env): Promise<Map<string, boolean>> {
  try {
    const r = await env.DB.prepare('SELECT key, value FROM settings WHERE key LIKE ?').bind(ALCOHOL + '%').all<{ key: string; value: string }>();
    return new Map((r.results ?? []).map((x) => [x.key.slice(ALCOHOL.length), x.value === '1']));
  } catch (e) {
    console.error('menu_alcohol', e);
    return new Map();
  }
}

export const isAlcohol = (flags: Map<string, boolean>, itemId: string, name: string, category: string) =>
  flags.has(itemId) ? flags.get(itemId)! : category === 'お酒' || (ALCOHOL_WORDS.test(name) && !NOT_ALCOHOL.test(name));

export async function setAlcohol(env: Env, itemId: string, alcohol: boolean) {
  await env.DB.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .bind(ALCOHOL + itemId, alcohol ? '1' : '0')
    .run();
}
