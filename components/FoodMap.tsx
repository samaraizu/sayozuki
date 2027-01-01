import Image from "next/image";
import { foodShops, type FoodShop, type Way } from "@/lib/food";
import type { FoodText } from "@/lib/food-i18n";

/**
 * 手描き風の地図に店を置く。下絵の public/images/food-map-plain.svg は OpenStreetMap の道・川・線路から起こしたもの。
 * 位置はどれも宿からの m（東, 北）。下絵の範囲は base。
 * 小さな丸や粒の集まりが苦手な人のために、建物や木の粒は描かず、近い店は「7軒」のような四角い札にまとめる
 */
const base = { west: -1000, north: 1450, width: 3900, height: 3100 };

/** 地図の形。px は重なりをよけるときに使う表示の横幅で、実際の幅の下限あたりにする。tag は札の大きさ */
const shapes = {
  wide: { ratio: 1100 / 680, px: 940, tag: [122, 58], small: false },
  mid: { ratio: 1100 / 680, px: 660, tag: [116, 54], small: false },
  phone: { ratio: 1 / 1.08, px: 340, tag: [86, 42], small: true },
  card: { ratio: 4 / 3, px: 490, tag: [112, 54], small: false },
} as const;
type Shape = keyof typeof shapes;
/** 地図が使う店の情報 */
type Pin = Pick<FoodShop, "id" | "name" | "kind" | "at">;
type View = [west: number, north: number, width: number];
const wideViews: Record<Way | "all", View> = { all: [-420, 1190, 2600], walk: [-520, 790, 1700], bus: [380, 1130, 1560], car: [-420, 830, 2800] };
const views: Record<Shape, Record<Way | "all", View>> = {
  wide: wideViews,
  mid: wideViews,
  phone: { all: [-480, 1440, 2450], walk: [-470, 900, 1430], bus: [470, 1170, 1180], car: [-300, 850, 2400] },
  card: { all: [-380, 1190, 2350], walk: [-380, 900, 1350], bus: [470, 1170, 1180], car: [-380, 850, 2450] },
};

const inn: [number, number] = [0, 0];
const station: [number, number] = [1380, 410];
const castle: [number, number] = [1211, 934];

/** 文字のおおよその幅（em）。かな・漢字・ハングルは1、欧文とタイ文字は0.58 */
const em = (s: string) => [...s].reduce((n, c) => n + (c < "\u1100" ? 0.58 : 1), 0);

type Box = { x: number; y: number; w: number; h: number };
type Dir = "↑" | "↓" | "←" | "→";
/** 札1枚。dir は地図の外にある店をまとめた札の向き */
type Tag = Box & { shops: Pin[]; tx: number; ty: number; dir?: Dir };

/** 近い店を札にまとめ、札どうしと宿・駅・お城に重ならないように置く */
function layout(shops: Pin[], shape: Shape, view: View, t: FoodText) {
  const { ratio, px, tag: [w, h], small } = shapes[shape];
  const k = px / view[2];
  const H = px / ratio;
  const at = ([e, n]: [number, number]) => ({ x: (e - view[0]) * k, y: (view[1] - n) * k });
  const mark = (p: [number, number], mw: number, mh: number): Box => ({ ...at(p), w: mw, h: mh });
  const font = small ? 11 : 14;
  const fixed = [
    mark(inn, small ? 60 : 88, small ? 60 : 92),
    mark(station, em(small ? t.map.stationShort : t.map.station) * font + 8, font + 10),
    mark(castle, em(small ? t.map.castleShort : t.map.castle) * font + 8, font + 10),
  ].filter((o) => o.x > 0 && o.x < px && o.y > 0 && o.y < H);

  let groups: { shops: Pin[]; dir?: Dir }[] = [];
  for (const shop of shops) {
    const { x, y } = at(shop.at);
    const dir: Dir | undefined = y < 0 ? "↑" : y > H ? "↓" : x < 0 ? "←" : x > px ? "→" : undefined;
    const same = dir && groups.find((g) => g.dir === dir);
    if (same) same.shops.push(shop);
    else groups.push({ shops: [shop], dir });
  }
  const center = (g: { shops: Pin[] }) => {
    const ps = g.shops.map((s) => at(s.at));
    return { x: ps.reduce((n, p) => n + p.x, 0) / ps.length, y: ps.reduce((n, p) => n + p.y, 0) / ps.length };
  };
  /** いちばん近い2組（地図の中の店だけ）と、札の大きさで測った近さ。1未満なら重なる */
  const nearest = () => {
    let best: { d: number; i: number; j: number } | null = null;
    groups.forEach((a, i) => groups.slice(0, i).forEach((b, j) => {
      if (a.dir || b.dir) return;
      const [p, q] = [center(a), center(b)];
      const d = Math.max(Math.abs(p.x - q.x) / (w * 1.1), Math.abs(p.y - q.y) / (h * (small ? 1.9 : 1.5)));
      if (!best || d < best.d) best = { d, i, j };
    }));
    return best as { d: number; i: number; j: number } | null;
  };
  const merge = ({ i, j }: { i: number; j: number }) => {
    groups = groups.map((g, n) => (n === j ? { shops: [...g.shops, ...groups[i].shops] } : g)).filter((_, n) => n !== i);
  };
  for (let n = nearest(); n && n.d < 1; n = nearest()) merge(n);

  const clampX = (x: number) => Math.min(px - w / 2 - 8, Math.max(w / 2 + 8, x));
  const clampY = (y: number) => Math.min(H - h / 2 - 22, Math.max(h / 2 + 8, y));
  const gap = small ? 9 : 12;
  const place = () => {
    const tags: Tag[] = groups.map((g) => {
      const c = center(g);
      // 左右の札は、角を上下の札にゆずって1枚ぶん内側へ置く
      const has = (d: Dir) => groups.some((o) => o.dir === d);
      const side = g.dir === "→" || g.dir === "←";
      const inner = h * 1.5 + gap;
      const y = side ? Math.min(has("↓") ? H - inner - 22 : H, Math.max(has("↑") ? inner + 8 : 0, c.y)) : c.y;
      return { ...g, tx: c.x, ty: c.y, x: clampX(c.x), y: clampY(y), w, h };
    });
    const over = (a: Box, b: Box, space: number) => [(a.w + b.w) / 2 + space - Math.abs(a.x - b.x), (a.h + b.h) / 2 + space - Math.abs(a.y - b.y)];
    const push = (p: Box, o: Box, share: number, space: number) => {
      const [ox, oy] = over(p, o, space);
      if (ox <= 0 || oy <= 0) return;
      const y = p.y + oy * share * (p.y < o.y ? -1 : 1);
      // 上下によけると地図の端に当たるときは、左右によける
      if (ox < oy || clampY(y) !== y) p.x += ox * share * (p.x < o.x ? -1 : 1);
      else p.y = y;
    };
    for (let i = 0; i < 300; i++) {
      for (const p of tags) {
        for (const o of tags) if (o !== p) push(p, o, 0.5, gap);
        for (const o of fixed) push(p, o, 1, 5);
        p.x = clampX(p.x);
        p.y = clampY(p.y);
      }
    }
    const clash = tags.some((p, i) => [...tags.slice(0, i).map((o) => over(p, o, gap - 3)), ...fixed.map((o) => over(p, o, 0))].some(([ox, oy]) => ox > 0.5 && oy > 0.5));
    return { tags, clash };
  };
  // 置ききれないときは、いちばん近い2組をまとめてやり直す
  let result = place();
  for (let n = nearest(); result.clash && n && n.d < 2; n = nearest()) {
    merge(n);
    result = place();
  }
  return { tags: result.tags, H, px, at };
}

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(2)}%`;
/** 札の中身が同じかを比べる */
export const sameShops = (a: string[] | null | undefined, b: string[]) => !!a && a.length === b.length && a.every((id) => b.includes(id));

/** active は選んでいる店、onPick は札を押したとき（1軒の札は1つ、まとめた札はその店ぜんぶの id） */
export function FoodMap({ shops = foodShops, way = "all", shape, active, onPick, t, className = "" }: { shops?: Pin[]; t: FoodText; way?: Way | "all"; shape: Shape; active?: string[] | null; onPick?: (ids: string[]) => void; className?: string }) {
  const view = views[shape][way];
  const { ratio, small, tag: [w, h] } = shapes[shape];
  const { tags, H, px, at } = layout(shops, shape, view, t);
  const height = view[2] / ratio;
  const pos = (x: number, y: number) => ({ left: pct(x, px), top: pct(y, H) });
  const spot = (p: [number, number]) => pos(at(p).x, at(p).y);
  const inView = (p: [number, number]) => at(p).x > 0 && at(p).x < px && at(p).y > 0 && at(p).y < H;
  const cjk = em(t.kind.cafe) >= 2.5;
  const label = `absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-[#f7ecd9]/80 px-1 font-bold text-[#5d5147] ${small ? "text-[11px] leading-4" : "text-[14px] leading-5"}`;
  return (
    <div className={`relative overflow-hidden bg-[#f7ecd9] ${className}`} style={{ aspectRatio: ratio }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- 位置合わせのため、比率のまま拡大して敷く */}
      <img
        src="/images/food-map-plain.svg"
        alt=""
        className="absolute max-w-none transition-all duration-500 motion-reduce:transition-none"
        style={{
          width: pct(base.width, view[2]),
          left: pct(base.west - view[0], view[2]),
          top: pct(view[1] - base.north, height),
        }}
      />
      {/* 札を大きくずらしたときは、本当の位置まで線を引く */}
      <svg viewBox={`0 0 ${px} ${H}`} className="absolute inset-0 size-full" aria-hidden>
        {tags.filter((p) => !p.dir && (Math.abs(p.x - p.tx) > w / 2 || Math.abs(p.y - p.ty) > h / 2)).map((p) => (
          <path key={p.shops[0].id} d={`M${p.tx} ${p.ty}L${p.x} ${p.y}`} stroke="#795143" strokeWidth={small ? 1.5 : 2} strokeLinecap="round" />
        ))}
      </svg>

      {inView(castle) && <span style={spot(castle)} className={label}>{small ? t.map.castleShort : t.map.castle}</span>}
      {inView(station) && <span style={spot(station)} className={label}>{small ? t.map.stationShort : t.map.station}</span>}
      {inView(inn) ? (
        <span style={spot(inn)} className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
          <Image src="/images/mascot/oyasumi.png" alt="" width={144} height={144} className={small ? "h-auto w-11" : "h-auto w-[72px]"} />
          <span className={`rounded-full bg-wood font-bold text-white ${small ? "px-2 text-[11px] leading-4" : "px-3 text-[14px] leading-6"}`}>{t.map.inn}</span>
        </span>
      ) : (
        <span className={`absolute bottom-7 left-2 rounded-full bg-wood font-bold text-white ${small ? "px-2.5 text-[12px] leading-6" : "px-4 text-[14px] leading-8"}`}>← {t.map.inn}</span>
      )}

      {tags.map((p) => {
        const ids = p.shops.map((s) => s.id);
        const one = p.shops.length === 1 ? p.shops[0] : null;
        const on = sameShops(active, ids);
        const cafes = p.shops.filter((s) => s.kind === "カフェ").length;
        const meals = p.shops.length - cafes;
        const part = (name: string, n: number) => (n ? [one ? name : cjk ? `${name}${n}` : `${name} ${n}`] : []);
        const kinds = [...part(t.kind.meal, meals), ...part(t.kind.cafe, cafes)].join(cjk ? "・" : " · ");
        const title = one ? one.name : t.map.count.replace("{n}", String(p.shops.length));
        const size = one ? (small ? 11 : 14) : small ? 15 : 20;
        const wraps = em(title) * size > w - 14;
        const subSize = small ? 10.5 : 13;
        const sub = !wraps && em(kinds) * subSize <= w - 2;
        const cls = `absolute z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-[10px] px-1 text-center shadow-[0_2px_6px_rgba(90,60,30,0.22)] transition-colors ${on ? "bg-[#b9501a] text-white" : p.dir ? "bg-wood text-white" : "bg-[#fffdf8] text-navy"}`;
        const style = { ...pos(p.x, p.y), width: w, height: h };
        const body = (
          <>
            <span className="line-clamp-2 max-w-full text-balance [word-break:auto-phrase] font-mincho font-bold leading-[1.25]" style={{ fontSize: wraps && !small ? 13 : size }}>{p.dir && `${p.dir} `}{title}</span>
            {sub && <span className="whitespace-nowrap leading-[1.3]" style={{ fontSize: subSize }}>{kinds}</span>}
          </>
        );
        return onPick ? (
          <button key={ids[0]} type="button" aria-pressed={on} aria-label={`${p.dir ? `${p.dir} ` : ""}${t.view.replace("{name}", one ? one.name : `${title} (${kinds})`)}`} onClick={() => onPick(ids)} style={style} className={cls}>{body}</button>
        ) : (
          <span key={ids[0]} style={style} className={cls}>{body}</span>
        );
      })}
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="absolute bottom-0 right-0 z-10 rounded-tl-md bg-white/80 px-1.5 text-[10px] leading-4 text-slate">© OpenStreetMap, Overture Maps</a>
    </div>
  );
}
