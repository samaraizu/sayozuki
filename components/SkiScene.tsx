/**
 * スキー場ページの背景。上から「山頂とゲレンデ（SkiPanorama）」「下へ続く斜面（SkiSlope）」。
 * どちらも仮の絵。使える写真が用意できたら SkiPanorama を差し替える
 */

/** 樹氷 */
const Juhyo = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx="14" cy="12" rx="42" ry="7" fill="#9fc3da" opacity=".55" />
    <path d="M0-92C9-93 14-82 12-72 22-70 24-58 18-50 30-47 32-32 24-25 35-19 36-3 27 2 32 10 22 15 12 13H-14C-26 15-33 8-27 0-37-5-34-21-24-25-33-33-29-47-18-50-25-59-20-70-11-72-13-83-8-91 0-92Z" fill="#fff" />
    <path d="M0-92C9-93 14-82 12-72 22-70 24-58 18-50 30-47 32-32 24-25 35-19 36-3 27 2 32 10 22 15 12 13H4C18 4 16-10 9-16 18-26 14-40 6-44 12-56 8-78 0-92Z" fill="#b9d5e6" />
    <path d="M-16-22C-8-18-2-20 3-25M-11-48C-6-45-1-46 3-50M-18 0C-9 4 0 3 6-2" fill="none" stroke="#cfe2ee" strokeWidth="2.5" strokeLinecap="round" />
  </g>
);

/** 雪をかぶった針葉樹 */
const Fir = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx="10" cy="4" rx="30" ry="5" fill="#9fc3da" opacity=".5" />
    <path d="M-3-6H3V4H-3Z" fill="#4a3a33" />
    <path d="M0-96 16-66H9L23-40H14L29-6H-29L-14-40H-23L-9-66H-16Z" fill="#2c5a6b" />
    <path d="M0-96 11-75 5-79 0-73-5-79-11-75ZM-9-66 9-66 17-51 8-57 1-49-7-57-17-51ZM-14-40 14-40 21-24 11-32 2-22-9-32-21-24Z" fill="#fff" opacity=".93" />
  </g>
);

/** 滑っている人 */
const Skier = ({ x, y, s, wear, flip }: { x: number; y: number; s: number; wear: string; flip?: boolean }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <path d="M-26 6 26 20M-22 0 30 13" stroke="#17324a" strokeWidth="3" strokeLinecap="round" />
    <path d="M-12-20-4-8 2 8M-6-22 8-12 8 10" fill="none" stroke="#17324a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M-10-22 4-44" stroke={wear} strokeWidth="15" strokeLinecap="round" />
    <path d="M3-42 17-31 24-34" fill="none" stroke={wear} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M24-36 12 8" stroke="#17324a" strokeWidth="2" strokeLinecap="round" />
    <circle cx="10" cy="-56" r="8" fill="#17324a" />
    <path d="M11-59H19V-54H12Z" fill="#ffd27a" />
  </g>
);

/**
 * ファーストビューの景色。空は枠いっぱい、山は下に敷く。
 * 山は横幅いっぱい（縦長の画面では枠の下半分）に収め、上の見出しに重ならないようにする
 */
export function SkiPanorama() {
  /** リフトの線の高さ（x に対する y） */
  const lift = (x: number) => 690 - (x - 860) * 0.62;
  return (
    <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden bg-[linear-gradient(180deg,#14568c_0%,#2f7fb8_45%,#a9d3ea_85%)]">
      <svg className="absolute inset-0 size-full">
        <g className="hidden lg:block">
          <circle cx="90%" cy="19%" r="92" fill="#fff" opacity=".12" />
          <circle cx="90%" cy="19%" r="48" fill="#fff6dc" />
          {[["4%", "12%", 4], ["8%", "50%", 3], ["58%", "8%", 3], ["96%", "7%", 4], ["80%", "6%", 4], ["97%", "36%", 4], ["94%", "48%", 3], ["72%", "10%", 3]].map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity=".85" />)}
        </g>
      </svg>
      <svg viewBox="0 225 1600 675" preserveAspectRatio="xMaxYMax slice" className="absolute inset-x-0 bottom-0 h-auto min-h-[50%] w-full">
      <defs>
        <linearGradient id="ski-main" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#dcecf6" />
        </linearGradient>
        <linearGradient id="ski-shade" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#86b4d2" />
          <stop offset="1" stopColor="#cfe3ef" />
        </linearGradient>
        <linearGradient id="ski-front" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#eaf4fa" />
        </linearGradient>
      </defs>
      {/* 遠くの山 */}
      <g transform="translate(0,172)">
        <path d="M0 560 130 470 220 520 370 420 500 510 640 440 780 530 900 470 1600 520V900H0Z" fill="#8fbfdc" />
        <path d="M370 420 440 468 405 462 380 480 350 458 318 456ZM640 440 700 478 664 474 640 488 604 464ZM130 470 176 496 140 494 116 506 92 496Z" fill="#fff" opacity=".85" />
      </g>
      {/* 主峰 */}
      <path d="M560 720 800 480 880 430 1010 285 1075 240 1130 262 1200 330 1290 300 1380 390 1480 430 1600 540V900H560Z" fill="url(#ski-main)" />
      <path d="M1075 240 1130 262 1200 330 1290 300 1380 390 1480 430 1600 540V760L1470 640 1400 560 1330 545 1270 470 1210 480 1160 400 1105 350Z" fill="url(#ski-shade)" />
      <path d="M1010 285 960 400 990 430 930 520M880 430 850 520 870 560M1105 350 1080 430 1110 480 1070 560" fill="none" stroke="#b5d3e5" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      {/* 中ほどの斜面 */}
      <path d="M0 690C200 610 420 640 640 620 860 600 1000 560 1200 590 1380 615 1500 600 1600 570V900H0Z" fill="#d3e7f3" />
      {[[40, 680, 0.5], [90, 668, 0.62], [150, 662, 0.5], [215, 652, 0.6], [285, 650, 0.48], [350, 646, 0.56], [1330, 612, 0.5], [1385, 614, 0.62], [1440, 610, 0.52], [1500, 604, 0.66], [1560, 594, 0.56]].map(([x, y, s]) => <Fir key={x} x={x} y={y} s={s} />)}
      <path d="M0 760C260 680 520 730 800 690S1300 640 1600 690V900H0Z" fill="#eaf4fa" />
      {/* リフト */}
      <path d={`M900 ${lift(900)} 1640 ${lift(1640)}`} stroke="#2b4a62" strokeWidth="3" />
      {[900, 1130, 1350].map((x) => (
        <g key={x} stroke="#2b4a62" strokeLinecap="round">
          <path d={`M${x} ${lift(x) - 4}V${x === 900 ? 735 : x === 1130 ? 664 : 610}`} strokeWidth="7" />
          <path d={`M${x - 24} ${lift(x) - 4}H${x + 24}`} strokeWidth="6" />
        </g>
      ))}
      {[1055, 1215, 1285, 1430, 1510].map((x, i) => (
        <g key={x} transform={`translate(${x},${lift(x)})`}>
          <path d="M0 0V38M-20 38H20M-20 38V60H20M-20 60-26 70M20 60 26 70" fill="none" stroke="#2b4a62" strokeWidth="4" strokeLinecap="round" />
          {i % 3 !== 1 && <><circle cx="-7" cy="30" r="6" fill="#17324a" /><path d="M-7 40V54H5" stroke={i % 2 ? "#e0662a" : "#f2b632"} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" /></>}
        </g>
      ))}
      {/* 手前のゲレンデ */}
      <path d="M0 830C300 760 640 800 960 750S1420 720 1600 760V900H0Z" fill="url(#ski-front)" />
      {[[1180, 742, 0.95], [1262, 738, 1.25], [1350, 752, 1.05], [1430, 748, 1.5], [1520, 770, 1.8], [1585, 790, 1.5]].map(([x, y, s]) => <Juhyo key={x} x={x} y={y} s={s} />)}
      <path d="M1010 722C1060 744 930 752 830 764S660 790 780 822M1022 734C1050 756 930 764 840 774S690 796 800 826" fill="none" stroke="#a9cbdf" strokeWidth="4" strokeLinecap="round" />
      <Skier x={800} y={795} s={1.25} wear="#e0662a" />
      <Skier x={1010} y={708} s={0.62} wear="#f2b632" flip />
      </svg>
    </div>
  );
}

/** ファーストビューの下に続く斜面。シュプールが宿まで降りていく */
export function SkiSlope() {
  const edge: [side: "left" | "right", top: string, w: string][] = [
    ["left", "3%", "w-[190px]"], ["right", "15%", "w-[230px]"], ["left", "31%", "w-[240px]"], ["right", "45%", "w-[200px]"], ["left", "58%", "w-[210px]"], ["right", "69%", "w-[240px]"],
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[linear-gradient(180deg,#eaf4fa_0%,#dcecf6_30%,#eef6fb_55%,#cfe2ef_82%,#9dbdd3_100%)]">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M0 9C30 5 60 13 100 7V21C60 27 40 17 0 24ZM0 41C35 34 70 46 100 38V52C70 59 30 48 0 57ZM0 71C30 65 65 76 100 68V82C60 88 35 78 0 86Z" fill="#fff" opacity=".75" />
        {[0, 0.9].map((d) => (
          <path key={d} d={`M${52 + d} 0C${70 + d} 5 ${98 + d} 6 ${95 + d} 14S${4 + d} 24 ${3 + d} 34 ${97 + d} 44 ${96 + d} 54 ${3 + d} 64 ${4 + d} 73 ${70 + d} 82 ${50 + d} 92`} fill="none" stroke="#9fc4db" strokeWidth="4" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {edge.map(([side, top, w], i) => (
        <svg key={top} viewBox="0 0 220 150" className={`absolute hidden xl:block ${w} ${side === "left" ? "-left-4" : "-right-4"}`} style={{ top }}>
          {i % 2 ? <><Juhyo x={70} y={124} s={1.1} /><Juhyo x={140} y={134} s={1.3} /><Juhyo x={196} y={126} s={0.9} /></> : <><Fir x={46} y={130} s={1.15} /><Fir x={104} y={140} s={0.95} /><Juhyo x={156} y={132} s={0.8} /></>}
        </svg>
      ))}
    </div>
  );
}
