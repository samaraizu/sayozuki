import Image from "next/image";
import { FoodIcon } from "@/components/FoodIcon";
import { foodShops, type FoodShop, type Way } from "@/lib/food";
import type { FoodText } from "@/lib/food-i18n";

/**
 * 手描き風の地図に店を置く。下絵の public/images/food-map.svg は OpenStreetMap の道・川・線路・建物から起こしたもの。
 * 位置はどれも宿からの m（東, 北）。下絵の範囲は base
 */
const base = { west: -1000, north: 1450, width: 3900, height: 3100 };

/** 地図の形。px は重なりをよけるときに使う、表示のおおよその横幅 */
const shapes = {
  wide: { ratio: 1100 / 680, px: 1100, pin: 50, names: true },
  phone: { ratio: 1 / 1.08, px: 350, pin: 36, names: false },
  card: { ratio: 4 / 3, px: 600, pin: 46, names: false },
};
type Shape = keyof typeof shapes;
/** 地図が使う店の情報 */
type Pin = Pick<FoodShop, "id" | "name" | "kind" | "at">;
/** 店が多いときは印を小さくして、店名は下の一覧にゆずる */
const crowded = 24;
const sizeOf = (shape: Shape, count: number) => (count > crowded ? { pin: Math.round(shapes[shape].pin * (shape === "phone" ? 0.75 : 0.82)), names: false } : shapes[shape]);
type View = [west: number, north: number, width: number];
const views: Record<Shape, Record<Way | "all", View>> = {
  wide: { all: [-420, 1190, 2600], walk: [-520, 790, 1700], bus: [380, 1130, 1560], car: [-420, 830, 2800] },
  phone: { all: [-480, 1440, 2450], walk: [-470, 900, 1430], bus: [470, 1170, 1180], car: [-300, 850, 2400] },
  card: { all: [-380, 1190, 2350], walk: [-380, 900, 1350], bus: [470, 1170, 1180], car: [-380, 850, 2450] },
};

const inn: [number, number] = [0, 0];
const station: [number, number] = [1380, 410];
const castle: [number, number] = [1211, 934];

/** 13px の札のおおよその幅。かな・漢字は1字13.5px、欧文は7.5px */
const textWidth = (s: string) => [...s].reduce((n, c) => n + (c < "ก" ? 7.5 : 13.5), 14);

type Box = { x: number; y: number; w: number; h: number };
type Placed = Box & { shop: Pin; tx: number; ty: number; far: boolean };

/** 店の印を本当の位置に置き、重なるぶんだけ少しずつ押しのける */
function layout(shops: Pin[], shape: Shape, view: View, t: FoodText) {
  const { ratio, px } = shapes[shape];
  const { pin, names } = sizeOf(shape, shops.length);
  const k = px / view[2];
  const H = px / ratio;
  const at = ([e, n]: [number, number]) => ({ x: (e - view[0]) * k, y: (view[1] - n) * k });
  const mark = (p: [number, number], w: number, h: number): Box => ({ ...at(p), w, h });
  const small = shape === "phone";
  const fixed = [mark(inn, small ? 54 : 84, small ? 58 : 92), mark(station, small ? 58 : textWidth(t.map.station) + 8, small ? 30 : 40), mark(castle, small ? 44 : textWidth(t.map.castle) + 8, small ? 44 : 64)];
  const pins: Placed[] = shops.map((shop) => {
    const t = at(shop.at);
    const w = names ? Math.max(pin, textWidth(shop.name)) : pin;
    const h = names ? pin + 22 : pin;
    return { shop, tx: t.x, ty: t.y, x: t.x, y: t.y, w: w + 4, h: h + 4, far: t.x < 0 || t.x > px || t.y < 0 || t.y > H };
  });
  const clamp = (p: Placed) => {
    p.x = Math.min(px - p.w / 2 - 6, Math.max(p.w / 2 + 6, p.x));
    p.y = Math.min(H - p.h / 2 - (small ? 20 : 24), Math.max(p.h / 2 + 6, p.y));
  };
  const push = (p: Placed, o: Box, share: number) => {
    const dx = p.x - o.x || 0.1;
    const dy = p.y - o.y || 0.1;
    const ox = (p.w + o.w) / 2 - Math.abs(dx);
    const oy = (p.h + o.h) / 2 - Math.abs(dy);
    if (ox <= 0 || oy <= 0) return;
    const [mx, my] = ox < oy ? [Math.sign(dx) * ox * share, 0] : [0, Math.sign(dy) * oy * share];
    p.x += mx;
    p.y += my;
    if (share < 1) {
      o.x -= mx;
      o.y -= my;
    }
  };
  for (let i = 0; i < 260; i++) {
    for (const p of pins) {
      if (i < 200) {
        p.x += (p.tx - p.x) * 0.04;
        p.y += (p.ty - p.y) * 0.04;
      }
      for (const o of pins) if (o !== p) push(p, o, 0.5);
      for (const o of fixed) push(p, o, 1);
      clamp(p);
    }
  }
  return { pins, H, px, at };
}

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(2)}%`;

export function FoodMap({ shops = foodShops, way = "all", shape, active, onPick, t, className = "" }: { shops?: Pin[]; t: FoodText; way?: Way | "all"; shape: Shape; active?: string | null; onPick?: (id: string) => void; className?: string }) {
  const view = views[shape][way];
  const { ratio } = shapes[shape];
  const { pin, names } = sizeOf(shape, shops.length);
  const small = shape === "phone";
  const { pins, H, px, at } = layout(shops, shape, view, t);
  const height = view[2] / ratio;
  const pos = (x: number, y: number) => ({ left: pct(x, px), top: pct(y, H) });
  const spot = (p: [number, number]) => pos(at(p).x, at(p).y);
  const inView = (p: [number, number]) => at(p).x > 0 && at(p).x < px && at(p).y > 0 && at(p).y < H;
  const label = `whitespace-nowrap rounded-md bg-[#5d5147] font-bold text-white ${small ? "px-1.5 text-[10px] leading-4" : "px-2 text-[13px] leading-6"}`;
  return (
    <div className={`relative overflow-hidden bg-[#f7ecd9] ${className}`} style={{ aspectRatio: ratio }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- 位置合わせのため、比率のまま拡大して敷く */}
      <img
        src="/images/food-map.svg"
        alt=""
        className="absolute max-w-none transition-all duration-500 motion-reduce:transition-none"
        style={{
          width: pct(base.width, view[2]),
          left: pct(base.west - view[0], view[2]),
          top: pct(view[1] - base.north, height),
        }}
      />
      {/* 印をずらした店は、本当の位置まで線を引く */}
      <svg viewBox={`0 0 ${px} ${H}`} className="absolute inset-0 size-full" aria-hidden>
        {pins.filter((p) => !p.far && Math.hypot(p.x - p.tx, p.y - p.ty) > pin * 0.45).map((p) => (
          <g key={p.shop.id}>
            <path d={`M${p.tx} ${p.ty}L${p.x} ${p.y - (names ? 11 : 0)}`} stroke="#795143" strokeWidth={small ? 1.2 : 1.8} />
            <circle cx={p.tx} cy={p.ty} r={small ? 2.5 : 4} fill="#795143" stroke="#fff" strokeWidth="1.2" />
          </g>
        ))}
      </svg>

      {inView(castle) && (
        <span style={spot(castle)} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
          <svg viewBox="0 0 48 40" className={small ? "w-7" : "w-12"} aria-hidden>
            <path d="M8 40 11 30h26l3 10Z" fill="#9b8f80" /><path d="M13 22h22v8H13zM17 11h14v7H17z" fill="#fffdf7" /><path d="M7 24 13 17h22l6 7ZM12 13 24 3l12 10Z" fill="#4c5a63" /><path d="M19 25h2v3h-2zM27 25h2v3h-2zM23 13h2v3h-2z" fill="#4c5a63" />
          </svg>
          <span className={label}>{small ? t.map.castleShort : t.map.castle}</span>
        </span>
      )}
      {inView(station) && <span style={spot(station)} className={`absolute -translate-x-1/2 -translate-y-1/2 ${label}`}>{small ? t.map.stationShort : t.map.station}</span>}
      {inView(inn) ? (
        <span style={spot(inn)} className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
          <span className={`flex items-center justify-center rounded-full border-wood bg-cream shadow-soft ${small ? "size-11 border-2" : "size-[72px] border-[3px]"}`}>
            <Image src="/images/mascot/oyasumi.png" alt="" width={120} height={120} className={small ? "h-auto w-8" : "h-auto w-[52px]"} />
          </span>
          <span className={`-mt-2 rounded-full bg-wood font-bold text-white ${small ? "px-2 text-[11px] leading-4" : "px-3 text-[14px] leading-6"}`}>{t.map.inn}</span>
        </span>
      ) : (
        <span className={`absolute bottom-7 left-2 rounded-full bg-wood font-bold text-white ${small ? "px-2.5 text-[12px] leading-6" : "px-4 text-[14px] leading-8"}`}>← {t.map.inn}</span>
      )}

      {pins.map((p) => {
        const on = active === p.shop.id;
        const cls = `absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center ${on ? "z-30" : "z-20"}`;
        const body = (
          <>
            <span style={{ width: pin, height: pin }} className={`relative flex items-center justify-center rounded-full border-2 bg-[#fffaf0] shadow-[0_3px_8px_rgba(90,60,30,0.28)] transition-transform ${on ? "scale-125 border-[#b9501a]" : "border-[#c98f5c]"}`}>
              <FoodIcon kind={p.shop.kind} className="size-[74%]" />
              {p.far && <span aria-hidden style={{ rotate: `${Math.round(Math.atan2(p.ty - p.y, p.tx - p.x) / (Math.PI / 4)) * 45 - 90}deg` }} className={`absolute -bottom-1.5 flex items-center justify-center rounded-full bg-[#b9501a] font-bold leading-none text-white ${small ? "size-3.5 text-[9px]" : "size-5 text-[12px]"}`}>↓</span>}
            </span>
            {names && <span className="mt-0.5 whitespace-nowrap rounded bg-white/90 px-1.5 text-[13px] font-bold leading-5">{p.shop.name}</span>}
          </>
        );
        return onPick ? (
          <button key={p.shop.id} type="button" aria-label={t.view.replace("{name}", p.shop.name)} onClick={() => onPick(p.shop.id)} style={pos(p.x, p.y)} className={cls}>{body}</button>
        ) : (
          <span key={p.shop.id} style={pos(p.x, p.y)} className={cls}>{body}</span>
        );
      })}
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="absolute bottom-0 right-0 z-10 rounded-tl-md bg-white/80 px-1.5 text-[10px] leading-4 text-slate">© OpenStreetMap, Overture Maps</a>
    </div>
  );
}
