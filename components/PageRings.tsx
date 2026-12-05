/**
 * 宿のHPの背景のリング。オレンジとグレーの円線をほぼ重ね、その上を星がゆっくり周回する。
 * 大小5組を左右の端に置く。ページの中身より後ろ（-z-10）に敷き、クリックは通す。
 * 親要素は .bg-page（relative + isolate）であること。
 */

type Ring = {
  /** オレンジ円の半径。グレーは 6px 小さい */
  r: number;
  /** グレー円のずれ */
  dx: number;
  dy: number;
  /** 星の大きさ（先頭が最大） */
  star: number;
  side: "left" | "right";
  /** 円の中心が、その側のふちから何px内側か（マイナスは外側） */
  edge: number;
  /** 円の中心の高さ。ファーストビューは px、それ以降はページ全体に対する % */
  top: string;
  /** スマホでは出さない */
  desktopOnly?: boolean;
};

const rings: Ring[] = [
  { r: 300, dx: 14, dy: -10, star: 2.4, side: "left", edge: -60, top: "610px" },
  { r: 135, dx: -10, dy: 10, star: 2, side: "right", edge: 50, top: "220px" },
  { r: 260, dx: -12, dy: 10, star: 2.2, side: "right", edge: -30, top: "35%", desktopOnly: true },
  { r: 170, dx: 10, dy: -10, star: 2, side: "left", edge: -40, top: "58%", desktopOnly: true },
  { r: 320, dx: -14, dy: 10, star: 2.4, side: "right", edge: 20, top: "78%", desktopOnly: true },
];

const STAR = "M0-9C1-3 3-1 9 0 3 1 1 3 0 9-1 3-3 1-9 0-3-1-1-3 0-9Z";

function Orbit({ cx, cy, r, scale, color, seconds, reverse }: { cx: number; cy: number; r: number; scale: number; color: string; seconds: number; reverse?: boolean }) {
  const n = 3;
  return (
    <g
      className="ring-orbit"
      style={{ transformOrigin: `${cx}px ${cy}px`, animationDuration: `${seconds}s`, animationDirection: reverse ? "reverse" : "normal" }}
    >
      {Array.from({ length: n }, (_, i) => {
        const a = ((i * 360) / n + 30) * (Math.PI / 180);
        const s = i === 0 ? scale : scale * 0.7;
        return (
          <g key={i} transform={`translate(${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}) scale(${s})`}>
            <path d={STAR} fill={color} className="ring-twinkle" style={{ animationDelay: `-${(i * 1.1).toFixed(1)}s` }} />
          </g>
        );
      })}
    </g>
  );
}

export function PageRings() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-[0.74]">
      {rings.map((g, i) => {
        const size = 2 * g.r + 60;
        const c = size / 2;
        const gx = c + g.dx;
        const gy = c + g.dy;
        return (
          <svg
            key={i}
            viewBox={`0 0 ${size} ${size}`}
            width={size}
            height={size}
            className={`absolute max-w-none scale-[0.55] md:scale-100 ${g.desktopOnly ? "hidden md:block" : ""}`}
            style={{
              top: `calc(${g.top} - ${size / 2}px)`,
              [g.side]: `${g.edge - size / 2}px`,
            }}
          >
            <circle cx={c} cy={c} r={g.r} fill="none" stroke="#d98a55" strokeWidth="3.2" />
            <circle cx={gx} cy={gy} r={g.r - 6} fill="none" stroke="#a39d96" strokeWidth="3.2" />
            <Orbit cx={c} cy={c} r={g.r} scale={g.star} color="#e9a273" seconds={90} />
            <Orbit cx={gx} cy={gy} r={g.r - 6} scale={g.star} color="#b9b3ac" seconds={120} reverse />
          </svg>
        );
      })}
    </div>
  );
}
