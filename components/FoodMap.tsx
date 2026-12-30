import Image from "next/image";
import type { Way } from "@/lib/food";

/** 見える範囲（宿からの m）。[西端, 北端, 横幅]。縦は 4:3 */
const views: Record<Way, [number, number, number]> = {
  walk: [-330, 790, 1330],
  bus: [560, 1060, 1200],
  car: [-5200, 1450, 10400],
};
const place = (way: Way, [e, n]: [number, number]) => {
  const [w, top, width] = views[way];
  return { left: `${((e - w) / width) * 100}%`, top: `${((top - n) / (width * 0.75)) * 100}%` };
};

const rings: Record<Way, { r: number; label: string }[]> = {
  walk: [{ r: 308, label: "徒歩5分" }, { r: 615, label: "10分" }, { r: 923, label: "15分" }],
  bus: [],
  car: [{ r: 1600, label: "車5分" }, { r: 3200, label: "10分" }, { r: 4800, label: "15分" }],
};
/** 目じるし（宿からの m） */
const marks: { name: string; at: [number, number]; on: Way[] }[] = [
  { name: "上山市役所", at: [431, 155], on: ["walk"] },
  { name: "かみのやま温泉駅", at: [1380, 410], on: ["bus"] },
  { name: "上山城", at: [1211, 934], on: ["bus"] },
];

export type Pin = { id: string; label: string; name?: string; at: [number, number]; on?: boolean; active?: boolean };

/** 宿を中心に、店を本当の方角と距離で置く地図。道は描かない（行き方は Google マップへ） */
export function FoodMap({ way, pins, onPick, className = "" }: { way: Way; pins: Pin[]; onPick?: (id: string) => void; className?: string }) {
  const [w, top, width] = views[way];
  const k = 1000 / width;
  const x = -w * k;
  const y = top * k;
  return (
    <div className={`relative aspect-[4/3] overflow-hidden bg-[#f4e9d8] ${className}`}>
      <svg viewBox="0 0 1000 750" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
        {[...rings[way]].reverse().map(({ r }, i) => (
          <circle key={r} cx={x} cy={y} r={r * k} fill={["#f8efe0", "#fbf4e8", "#fffaf2"][i]} stroke={["#d9ccba", "#e3b48f", "#e39a6b"][i]} strokeWidth={i === 2 ? 3 : 2} />
        ))}
        {way === "bus" && (
          <>
            <circle cx={(1380 - w) * k} cy={(top - 410) * k} r="250" fill="#fbf4e8" />
            <circle cx={(1211 - w) * k} cy={(top - 934) * k} r="160" fill="#e3e6cd" />
          </>
        )}
      </svg>
      {rings[way].map(({ r, label }, i) => (
        <span key={r} style={place(way, way === "car" ? [-r * 0.985, -r * 0.17] : [r * 0.96 * [0.9, 1, 1.02][i], -r * [0.5, 0.26, 0.17][i]])} className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-white/85 px-2 text-[11px] font-bold leading-5 text-[#8a5a35] md:text-[13px]">{label}</span>
      ))}
      {marks.filter((m) => m.on.includes(way)).map((m) => (
        <span key={m.name} style={place(way, m.at)} className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md bg-[#6f6459] px-2 py-0.5 text-[11px] font-bold text-white md:text-[13px]">{m.name}</span>
      ))}
      {way === "bus" ? (
        <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-wood py-1 pl-1.5 pr-3 text-[12px] font-bold text-white md:text-[14px]">
          <Image src="/images/mascot/oyasumi.png" alt="" width={60} height={60} className="h-auto w-7 rounded-full bg-cream p-0.5" />
          <span><span className="md:hidden">← </span>小夜月<span className="hidden md:inline">はこの方向</span></span>
        </span>
      ) : (
        <span style={place(way, [0, 0])} className="absolute z-10 flex -translate-x-1/2 -translate-y-[85%] flex-col items-center">
          <span className="flex size-11 items-center justify-center rounded-full border-[3px] border-wood bg-cream md:size-[68px]">
            <Image src="/images/mascot/oyasumi.png" alt="" width={120} height={120} className="h-auto w-8 md:w-12" />
          </span>
          <span className="-mt-1.5 rounded-full bg-wood px-2.5 text-[11px] font-bold leading-5 text-white md:text-[13px]">小夜月</span>
        </span>
      )}
      {pins.map((p) => {
        const cls = `absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center ${p.active ? "z-30" : p.on === false ? "z-10" : "z-20"}`;
        const body = (
          <>
            <span className={`flex h-8 min-w-8 items-center justify-center whitespace-nowrap rounded-full border-2 border-white px-2 text-[13px] font-bold tabular-nums text-white shadow-soft md:h-10 md:min-w-10 md:text-[17px] ${p.on === false ? "bg-[#a89c8c]" : "bg-[#b9501a]"} ${p.active ? "ring-4 ring-[#b9501a]/35" : ""}`}>{p.label}</span>
            {p.name && <span className={`mt-0.5 hidden whitespace-nowrap rounded bg-white/90 px-1.5 text-[12px] font-bold leading-5 md:block ${p.on === false ? "text-slate" : ""}`}>{p.name}</span>}
          </>
        );
        return onPick ? (
          <button key={p.id} type="button" aria-label={p.name} onClick={() => onPick(p.id)} style={place(way, p.at)} className={cls}>{body}</button>
        ) : (
          <span key={p.id} style={place(way, p.at)} className={cls}>{body}</span>
        );
      })}
    </div>
  );
}
