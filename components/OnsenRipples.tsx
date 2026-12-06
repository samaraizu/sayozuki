/**
 * 温泉ブロックの水面。水を一滴垂らしたように、波紋が広がって消えるのをくり返す。
 * - 左上：小さく。「温泉」の見出しにかかるくらいで、本文には届かない
 * - 右下：写真の後ろに敷く。写真のふちの外にだけ輪が見える（スマホでは文字にかかるので出さない）
 * 親は relative + isolate の要素。中身より後ろ（-z-10）に敷き、クリックは通す。
 */
const RINGS = 4;

function Drop({ className, delay }: { className: string; delay: number }) {
  return (
    <div className={`absolute aspect-square ${className}`}>
      {Array.from({ length: RINGS }, (_, k) => (
        <span
          key={k}
          className="onsen-ripple absolute inset-0 rounded-full border-2 border-[#e6fbfd]"
          style={{ animationDelay: `${(delay + k * 1.5).toFixed(1)}s`, ["--r" as string]: k }}
        />
      ))}
    </div>
  );
}

export function OnsenRipples() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[32px]">
      {/* 左上：直径190px、中心は見出しのあたり */}
      <Drop className="left-[3.5rem] top-[4.4rem] w-[190px] -translate-x-1/2 -translate-y-1/2 md:left-[3.5rem] md:top-[4.4rem]" delay={0} />
      {/* 右下：写真の後ろ。幅の44%、中心は右から22%・下から14% */}
      <Drop className="bottom-[14%] right-[22%] hidden w-[44%] translate-x-1/2 translate-y-1/2 md:block" delay={2.2} />
    </div>
  );
}
