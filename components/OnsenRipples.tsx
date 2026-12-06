/**
 * 温泉ブロックの水面。水を一滴垂らしたように、波紋が広がって消えるのをくり返す。
 * 親は relative + isolate の要素。中身より後ろ（-z-10）に敷き、クリックは通す。
 */
const drops = [
  { x: 300, y: 420, delay: 0 },
  { x: 980, y: 130, delay: 3.4 },
];
const RINGS = 5;

export function OnsenRipples() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[32px]">
      <svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" className="size-full">
        {drops.map((d, i) =>
          Array.from({ length: RINGS }, (_, k) => (
            <circle
              key={`${i}-${k}`}
              cx={d.x}
              cy={d.y}
              r={150}
              fill="none"
              stroke="#d9f6fa"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
              className="onsen-ripple"
              style={{ animationDelay: `${(d.delay + k * 1.4).toFixed(1)}s`, ["--r" as string]: k }}
            />
          )),
        )}
      </svg>
    </div>
  );
}
