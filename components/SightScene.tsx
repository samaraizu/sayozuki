/**
 * 観光ページの絵。朝の山寺 → 昼の樹氷 → 夕方の上山城 → 夜の銀山温泉 → 月と小夜月、の順に空が暮れていく。
 * 絵は横1600×縦720。見せたいものは右（side="right"）か左に寄せ、反対側に説明を載せる
 */
const Pine = ({ x, y, s, c = "#2f5a48", snow = true }: { x: number; y: number; s: number; c?: string; snow?: boolean }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-4-8H4V8H-4Z" fill="#4a372c" />
    <path d="M0-120 19-84H11L28-52H17L36-6H-36L-17-52H-28L-11-84H-19Z" fill={c} />
    {snow && <path d="M0-120 13-95 6-99 0-92-6-99-13-95ZM-11-84H11L20-67 9-74 1-64-8-74-20-67ZM-17-52H17L25-33 13-41 2-29-11-41-25-33Z" fill="#fff" opacity=".92" />}
  </g>
);
const Juhyo = ({ x, y, s, shade = "#a9cbe0" }: { x: number; y: number; s: number; shade?: string }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx="14" cy="12" rx="42" ry="7" fill="#8fb7d0" opacity=".5" />
    <path d="M0-92C9-93 14-82 12-72 22-70 24-58 18-50 30-47 32-32 24-25 35-19 36-3 27 2 32 10 22 15 12 13H-14C-26 15-33 8-27 0-37-5-34-21-24-25-33-33-29-47-18-50-25-59-20-70-11-72-13-83-8-91 0-92Z" fill="#fff" />
    <path d="M0-92C9-93 14-82 12-72 22-70 24-58 18-50 30-47 32-32 24-25 35-19 36-3 27 2 32 10 22 15 12 13H4C18 4 16-10 9-16 18-26 14-40 6-44 12-56 8-78 0-92Z" fill={shade} />
    <path d="M-16-22C-8-18-2-20 3-25M-11-48C-6-45-1-46 3-50M-18 0C-9 4 0 3 6-2" fill="none" stroke="#cfe2ee" strokeWidth="2.5" strokeLinecap="round" />
  </g>
);

/** 反った瓦屋根。w は軒の幅、h は高さ。雪は上の面だけに載せる */
const Roof = ({ x, y, w, h, c = "#4c5660", snow = "#fff" }: { x: number; y: number; w: number; h: number; c?: string; snow?: string }) => {
  const a = w / 2;
  return (
    <g transform={`translate(${x},${y})`}>
      <path d={`M${-a * 0.42}${-h} ${a * 0.42}${-h}C${a * 0.55}${-h * 0.45} ${a * 0.75}${-h * 0.16} ${a}${-h * 0.1}L${a * 0.96} ${h * 0.08}H${-a * 0.96}L${-a}${-h * 0.1}C${-a * 0.75}${-h * 0.16} ${-a * 0.55}${-h * 0.45} ${-a * 0.42}${-h}Z`} fill={c} />
      <path d={`M${-a * 0.42}${-h - 5} ${a * 0.42}${-h - 5}C${a * 0.52}${-h * 0.62} ${a * 0.64}${-h * 0.36} ${a * 0.8}${-h * 0.24}Q${a * 0.6}${-h * 0.14} ${a * 0.42}${-h * 0.3}T${a * 0.06}${-h * 0.26}T${-a * 0.36}${-h * 0.32}T${-a * 0.8}${-h * 0.24}C${-a * 0.64}${-h * 0.36} ${-a * 0.52}${-h * 0.62} ${-a * 0.42}${-h - 5}Z`} fill={snow} />
    </g>
  );
};

/** 山寺：杉の中の石段と、岩の上のお堂 */
function Yamadera() {
  const steps = Array.from({ length: 19 }, (_, i) => i);
  return (
    <>
      <path d="M0 470 180 380 330 440 520 330 700 430 900 340 1100 430 1600 300V720H0Z" fill="#c4d7dc" />
      <path d="M0 560C220 480 420 540 640 500S900 470 1000 480V720H0Z" fill="#dfeae9" />
      {/* 岩山 */}
      <path d="M900 720 930 560 985 520 1000 400 1060 360 1085 250 1150 215 1230 225 1275 190 1390 205 1420 270 1500 300 1530 400 1600 430V720Z" fill="#b9aa94" />
      <path d="M1275 190 1390 205 1420 270 1500 300 1530 400 1600 430V720H1390L1420 560 1370 470 1392 380 1330 300Z" fill="#9c8d78" />
      <path d="M1000 400 1060 360 1085 250 1110 300 1090 390 1040 440ZM930 560 985 520 1030 545 990 610ZM1150 215 1230 225 1200 262Z" fill="#cdc0ab" />
      <path d="M1120 330 1105 420M1180 460 1165 560M1300 420 1318 520M1450 350 1440 450M1255 300 1262 350" stroke="#85765f" strokeWidth="6" strokeLinecap="round" />
      <path d="M1085 250 1150 215 1230 225 1275 190 1390 205 1412 252Q1370 232 1330 236T1240 252T1150 246ZM985 520 1000 470Q1040 478 1066 462L1050 492ZM1500 300 1516 352Q1480 344 1448 352L1440 278Z" fill="#fff" />
      {/* 岩の上のお堂（舞台づくり） */}
      <g>
        <path d="M1118 262V330M1160 262V345M1202 262V340M1244 262V330M1112 296H1250" stroke="#6d3f2a" strokeWidth="9" />
        <path d="M1096 250H1266V266H1096Z" fill="#7e4a31" />
        <path d="M1122 180H1240V250H1122Z" fill="#8d5538" />
        <path d="M1136 196H1160V250H1136ZM1170 196H1194V250H1170ZM1204 196H1228V250H1204Z" fill="#f6dba4" />
        <path d="M1096 226H1266M1100 226V250M1140 226V250M1181 226V250M1222 226V250M1262 226V250" stroke="#6d3f2a" strokeWidth="5" />
        <Roof x={1181} y={182} w={210} h={62} />
      </g>
      <g>
        <path d="M1364 176H1424V222H1364Z" fill="#a4422d" />
        <path d="M1382 186H1406V222H1382Z" fill="#5d2a1e" />
        <Roof x={1394} y={178} w={104} h={40} />
      </g>
      {/* 石段 */}
      {steps.map((i) => {
        const y = 716 - i * 16, w = 190 - i * 7.4, x = 1185 + Math.sin(i / 4.2) * 34 - i * 1.5;
        return <g key={i}><path d={`M${x - w / 2} ${y}h${w}v14h${-w}Z`} fill="#8f8a80" /><path d={`M${x - w / 2} ${y - 5}h${w}v8h${-w}Z`} fill="#fdfdfb" /></g>;
      })}
      {[[1040, 640, 1], [985, 700, 1.35], [1072, 720, 1.5], [1330, 640, 1.05], [1398, 700, 1.4], [1310, 728, 1.45], [1480, 690, 1.25], [1552, 716, 1.6], [930, 730, 1.1], [1500, 560, .8], [1565, 540, .9]].map(([x, y, s]) => <Pine key={x} x={x} y={y} s={s} />)}
      <path d="M0 690C300 640 620 700 900 706S1400 700 1600 706V720H0Z" fill="#fff" />
    </>
  );
}

/** 蔵王：樹氷原とロープウェイ */
function Zao() {
  return (
    <>
      <path d="M0 420 160 330 300 390 470 260 620 330 760 230 930 340 1120 270 1600 420V720H0Z" fill="#8dbddd" />
      <path d="M470 260 566 305 536 300 520 312 496 294 474 308 452 292 430 300 415 302ZM760 230 868 300 830 290 812 304 786 282 762 298 740 280 716 288 690 280ZM160 330 224 357 196 352 176 360 156 348 136 356 126 352Z" fill="#fff" />
      <path d="M0 500C200 400 420 420 640 470S1100 520 1600 470V720H0Z" fill="#dcebf5" />
      {[[70, 520, .7], [130, 505, .8], [190, 520, .7], [260, 505, .85], [330, 520, .72], [400, 520, .85], [470, 535, .75], [540, 545, .85], [620, 552, .7], [700, 560, .72], [790, 556, .58], [880, 556, .5], [960, 548, .42], [1040, 545, .36]].map(([x, y, s]) => <Juhyo key={x} x={x} y={y} s={s} shade="#bdd8e8" />)}
      <path d="M0 610C260 520 560 600 820 610S1300 600 1600 570V720H0Z" fill="#f1f7fb" />
      {[[60, 650, 1.9], [190, 662, 1.55], [300, 648, 2.1], [430, 672, 1.7], [545, 664, 1.35], [650, 690, 1.6]].map(([x, y, s]) => <Juhyo key={x} x={x} y={y} s={s} />)}
      <path d="M0 700C400 640 800 710 1600 650V720H0Z" fill="#fff" />
      {/* ロープウェイ */}
      <path d="M0 92 1600 330M0 104 1600 342" stroke="#2b4a62" strokeWidth="3" />
      <g transform="translate(560,180)">
        <path d="M-16-4H16M0-4V34" stroke="#2b4a62" strokeWidth="6" strokeLinecap="round" />
        <path d="M-44 34H44Q56 34 56 48V92Q56 106 42 106H-42Q-56 106-56 92V48Q-56 34-44 34Z" fill="#d8492b" />
        <path d="M-46 46H-20V74H-46ZM-13 46H13V74H-13ZM20 46H46V74H20Z" fill="#dff1fa" />
        <path d="M-40 74V66a7 7 0 0 1 14 0V74ZM26 74V64a7 7 0 0 1 14 0V74Z" fill="#2b4a62" />
        <path d="M-56 84H56" stroke="#fff" strokeWidth="5" />
      </g>
    </>
  );
}

/** 上山城と城下町の夕暮れ */
function Castle() {
  return (
    <>
      <circle cx="960" cy="300" r="74" fill="#fff1c9" />
      <path d="M0 470 200 380 360 440 560 350 760 440 980 390 1180 330 1380 400 1600 340V720H0Z" fill="#c98268" />
      <path d="M0 540C300 470 620 520 900 500S1350 460 1600 480V720H0Z" fill="#a85f4d" />
      {/* 石垣 */}
      <path d="M1048 640 1088 508H1392L1432 640Z" fill="#8c7f78" />
      <path d="M1080 540H1402M1070 572H1412M1060 606H1422M1130 508V540M1200 508V540M1290 508V540M1350 508V540M1105 540V572M1165 540V572M1245 540V572M1325 540V572M1130 572V606M1210 572V606M1285 572V606M1370 572V606" stroke="#6f625c" strokeWidth="4" />
      {/* 三層の天守 */}
      <path d="M1118 430H1362V510H1118Z" fill="#fff8ee" /><path d="M1118 480H1362V510H1118Z" fill="#4b3a34" />
      <Roof x={1240} y={434} w={320} h={62} c="#3f4650" />
      <path d="M1154 330H1326V376H1154Z" fill="#fff8ee" />
      <Roof x={1240} y={334} w={244} h={56} c="#3f4650" />
      <path d="M1184 236H1296V282H1184Z" fill="#fff8ee" /><path d="M1176 262H1304" stroke="#4b3a34" strokeWidth="7" />
      <Roof x={1240} y={240} w={190} h={62} c="#3f4650" />
      <path d="M1196 176 1206 158 1212 178ZM1284 176 1274 158 1268 178Z" fill="#e8b54a" />
      {[1140, 1190, 1240, 1290, 1340].map((x) => <path key={x} d={`M${x - 10} 446h20v22h-20Z`} fill="#ffcf70" />)}
      {[1180, 1220, 1260, 1300].map((x) => <path key={x} d={`M${x - 8} 344h16v20h-16Z`} fill="#ffcf70" />)}
      {[1212, 1240, 1268].map((x) => <path key={x} d={`M${x - 8} 243h16v15h-16Z`} fill="#ffcf70" />)}
      {[[1000, 650, 1.1], [1465, 650, 1.25], [1530, 664, 1.5]].map(([x, y, s]) => <Pine key={x} x={x} y={y} s={s} c="#3f4d43" />)}
      {/* 城下の家並み */}
      {[[905, 700, 130, "#efdcc6"], [1040, 706, 118, "#d9bfa6"], [1165, 700, 134, "#f3e4d0"], [1305, 706, 124, "#dcc4ac"], [1440, 700, 132, "#efdcc6"], [1566, 704, 120, "#d9bfa6"]].map(([x, y, w, c]) => (
        <g key={x}>
          <path d={`M${+x - +w / 2 + 8} ${+y - 52}h${+w - 16}v72h${-w + 16}Z`} fill={c as string} />
          <path d={`M${+x - 34} ${+y - 34}h26v24h-26ZM${+x + 8} ${+y - 34}h26v24h-26Z`} fill="#ffc861" />
          <Roof x={+x} y={+y - 50} w={+w + 14} h={36} c="#5c4a45" />
        </g>
      ))}
      <path d="M0 640C260 590 560 660 830 690V720H0Z" fill="#f7e3d5" /><path d="M800 700H1600V720H800Z" fill="#fbeee4" />
    </>
  );
}

/** 銀山温泉：川の両側の木造旅館とガス灯 */
function Ginzan() {
  const inn = (x: number, y: number, w: number, floors: number, c: string) => {
    const f = 74, top = y - floors * f, n = Math.round(w / 40);
    return (
      <g key={x}>
        <path d={`M${x} ${top}h${w}V${y}H${x}Z`} fill={c} />
        {Array.from({ length: floors }, (_, k) => (
          <g key={k}>
            {Array.from({ length: n }, (_, i) => <path key={i} d={`M${x + 8 + (i * (w - 10)) / n} ${top + k * f + 20}h${(w - 10) / n - 7}v34h${-(w - 10) / n + 7}Z`} fill={(i + k) % 5 === 3 ? "#8a5a3c" : "#ffc964"} />)}
            <path d={`M${x} ${top + k * f + 37}h${w}`} stroke={c} strokeWidth="3" />
            <path d={`M${x - 6} ${top + k * f + 64}h${w + 12}`} stroke="#2a1a18" strokeWidth="8" />
            <path d={`M${x - 6} ${top + k * f + 58}h${w + 12}`} stroke="#fff" strokeWidth="4" opacity=".85" />
          </g>
        ))}
        <Roof x={x + w / 2} y={top + 6} w={w + 46} h={52} c="#31343f" snow="#eef1fa" />
      </g>
    );
  };
  return (
    <>
      <path d="M0 420 190 270 330 360 520 210 720 340 900 250 1200 400 1600 330V720H0Z" fill="#33395f" />
      <path d="M0 520C300 420 620 470 900 460S1300 450 1600 470V720H0Z" fill="#434a73" />
      {[[372, 470, .8], [430, 474, 1], [500, 470, .85]].map(([x, y, s]) => <Pine key={x} x={x} y={y} s={s} c="#252c4a" />)}
      {inn(-30, 590, 170, 4, "#5b3427")}{inn(160, 560, 150, 3, "#6d4330")}{inn(322, 536, 92, 2, "#53302a")}
      {inn(700, 590, 170, 4, "#5f382a")}{inn(566, 560, 118, 3, "#70462f")}{inn(486, 536, 72, 2, "#53302a")}
      {/* 川と岸 */}
      <path d="M0 590H150L418 536H480L720 590H1600V720H0Z" fill="#e6eaf6" />
      <path d="M432 540H466C500 600 610 660 690 720H200C290 660 400 600 432 540Z" fill="#27406b" />
      <path d="M432 540C400 600 290 660 200 720H150C250 660 380 600 418 540ZM466 540C500 600 610 660 690 720H742C650 660 520 600 480 540Z" fill="#8d8f9f" />
      <path d="M430 610h40M390 648h70M440 676h96M330 694h84" stroke="#ffcf7a" strokeWidth="5" strokeLinecap="round" opacity=".75" />
      {/* 橋 */}
      <path d="M352 612Q450 566 556 612" fill="none" stroke="#c0392b" strokeWidth="11" /><path d="M352 588Q450 542 556 588" fill="none" stroke="#c0392b" strokeWidth="7" />
      {[352, 392, 432, 472, 512, 556].map((x, i) => <path key={x} d={`M${x} ${[612, 598, 590, 590, 597, 612][i]}v-26`} stroke="#c0392b" strokeWidth="6" />)}
      {/* ガス灯 */}
      {[[118, 690, 1.25], [264, 624, .9], [640, 630, .9], [738, 696, 1.25]].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x},${y}) scale(${s})`}>
          <circle cy="-104" r="46" fill="#ffd27a" opacity=".22" /><circle cy="-104" r="26" fill="#ffd27a" opacity=".35" />
          <path d="M0 0V-86" stroke="#1d1a26" strokeWidth="6" strokeLinecap="round" /><path d="M-10-88H10L14-116H-14Z" fill="#ffe6a6" stroke="#1d1a26" strokeWidth="4" /><path d="M-18-116 0-132 18-116Z" fill="#1d1a26" />
        </g>
      ))}
    </>
  );
}

const snowDots = Array.from({ length: 46 }, (_, i) => [(i * i * 71 + i * 389) % 1600, (i * i * 37 + i * 173) % 560, 2 + (i % 3)]);

export type SightKey = "yamadera" | "zao" | "castle" | "ginzan";
const scenes: Record<SightKey, { draw: () => React.ReactNode; subject: "left" | "right" }> = {
  yamadera: { draw: Yamadera, subject: "right" },
  zao: { draw: Zao, subject: "left" },
  castle: { draw: Castle, subject: "right" },
  ginzan: { draw: Ginzan, subject: "left" },
};
export const subjectSide = (k: SightKey) => scenes[k].subject;

export function SightScene({ name, className = "" }: { name: SightKey; className?: string }) {
  const s = scenes[name];
  const night = name === "ginzan";
  return (
    <svg aria-hidden viewBox="0 0 1600 720" preserveAspectRatio={s.subject === "right" ? "xMaxYMax slice" : "xMinYMax slice"} className={className}>
      {s.draw()}
      {night && snowDots.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity=".8" />)}
    </svg>
  );
}

/** ロケ地の3枚。映画のスクリーンに映った場面のように見せる（人物は描かない） */
export function FilmScene({ name }: { name: "cello" | "trunk" | "snow" }) {
  return (
    <svg aria-hidden viewBox="0 0 480 270" className="block h-auto w-full">
      {name === "cello" && (
        <>
          <path d="M0 0H480V270H0Z" fill="#c98a4e" /><path d="M0 205H480V270H0Z" fill="#6b3f26" />
          <path d="M290 0H440V205H290Z" fill="#e9b978" /><path d="M302 14H360V96H302ZM370 14H428V96H370ZM302 106H360V192H302ZM370 106H428V192H370Z" fill="#fff0c9" />
          <path d="M302 192 210 270H400L428 192Z" fill="#a8693c" opacity=".7" />
          <g transform="translate(158,250) rotate(-8)">
            <path d="M-3 0H3V22H-3Z" fill="#2b1a12" />
            <path d="M0-118C28-118 42-102 38-84 35-72 27-68 28-60 30-50 50-46 50-22 50 0 28 6 0 6S-50 0-50-22C-50-46-30-50-28-60-27-68-35-72-38-84-42-102-28-118 0-118Z" fill="#8a3b1c" />
            <path d="M0-108C20-108 31-97 28-84 25-74 18-70 19-60 21-48 40-42 40-22 40-6 22-3 0-3Z" fill="#a94f28" />
            <path d="M-9-196H9L12-62H-12Z" fill="#24150f" /><path d="M-9-214C-9-226 9-226 9-214V-194H-9Z" fill="#5d2a16" />
            <path d="M-20-206H-9M9-206H20M-20-198H-9M9-198H20" stroke="#24150f" strokeWidth="5" strokeLinecap="round" />
            <path d="M-20-40H20V-34H-20Z" fill="#24150f" /><path d="M-5-190V-14M-1-190V-14M3-190V-14" stroke="#f0d9b5" strokeWidth="1.3" />
            <path d="M-27-54Q-20-40-27-26M27-54Q20-40 27-26" fill="none" stroke="#24150f" strokeWidth="3" strokeLinecap="round" />
          </g>
          <path d="M232 62 262 248" stroke="#24150f" strokeWidth="5" strokeLinecap="round" /><path d="M239 66 268 244" stroke="#f6e7cd" strokeWidth="2" />
        </>
      )}
      {name === "trunk" && (
        <>
          <path d="M0 0H480V270H0Z" fill="#9fc6d8" /><path d="M0 150 90 96 170 136 260 80 360 130 480 90V270H0Z" fill="#7ba3ae" /><path d="M0 200H480V270H0Z" fill="#cdb48a" />
          <path d="M292 122H424V204H292Z" fill="#a4422d" /><path d="M306 138H340V204H306ZM376 138H410V204H376Z" fill="#7a2c1e" /><path d="M344 132H372V204H344Z" fill="#40201a" />
          <Roof x={358} y={124} w={196} h={58} snow="#4c5660" />
          {/* 祭りの提灯 */}
          <path d="M0 40Q130 78 270 36" fill="none" stroke="#4a372c" strokeWidth="3" />
          {[[30, 50], [85, 60], [140, 60], [195, 53], [248, 43]].map(([x, y], i) => <g key={x} transform={`translate(${x},${y})`}><ellipse cy="21" rx="15" ry="18" fill={i % 2 ? "#fff4de" : "#d8492b"} /><path d="M-8 3H8V7H-8ZM-8 36H8V40H-8Z" fill="#33241c" /></g>)}
          {/* 台の上のカバン */}
          <path d="M40 212H238V222H40ZM56 222H66V262H56ZM212 222H222V262H212Z" fill="#6d4a30" />
          <path d="M94 150V138H140V150" fill="none" stroke="#4a2c1a" strokeWidth="7" strokeLinejoin="round" /><path d="M58 150H176V212H58Z" fill="#9b6338" /><path d="M58 172H176" stroke="#4a2c1a" strokeWidth="4" /><path d="M82 150H92V212H82ZM142 150H152V212H142Z" fill="#6b3f22" /><path d="M110 166H124V180H110Z" fill="#e8b54a" />
          <path d="M186 184V176H222V184" fill="none" stroke="#5a1d18" strokeWidth="5" /><path d="M180 184H230V212H180Z" fill="#b33a2b" />
        </>
      )}
      {name === "snow" && (
        <>
          <path d="M0 0H480V270H0Z" fill="#8d9bb8" /><path d="M0 130 110 60 200 110 310 40 400 100 480 70V270H0Z" fill="#aebad0" />
          {[[4, 92, 128], [330, 78, 150]].map(([x, y, w]) => (
            <g key={x}>
              <path d={`M${x} ${y}h${w}V222H${x}Z`} fill="#5b3427" />
              {[0, 1].map((k) => <g key={k}>{[0, 1, 2, 3].map((i) => <path key={i} d={`M${x + 9 + (i * (w - 12)) / 4} ${y + 18 + k * 62}h${(w - 12) / 4 - 7}v32h${-(w - 12) / 4 + 7}Z`} fill={(i + k) % 3 ? "#f8d38a" : "#fbe9c4"} />)}<path d={`M${x - 5} ${y + 58 + k * 62}h${w + 10}`} stroke="#2f1c16" strokeWidth="7" /><path d={`M${x - 5} ${y + 53 + k * 62}h${w + 10}`} stroke="#fff" strokeWidth="4" /></g>)}
              <Roof x={x + w / 2} y={y + 6} w={w + 44} h={46} c="#3b3f4c" />
            </g>
          ))}
          <path d="M0 214C90 196 180 222 250 212S400 200 480 214V270H0Z" fill="#fff" />
          {/* 雪道と、立てかけた番傘 */}
          <path d="M206 270C214 244 226 230 232 212H254C262 232 286 246 304 270Z" fill="#dbe3f0" />
          <g transform="translate(168,190) rotate(-14)"><path d="M0-6V56" stroke="#4a2c1a" strokeWidth="5" strokeLinecap="round" /><path d="M-58 0Q-40-46 0-52 40-46 58 0 44-8 30 0 15-8 0 0-15-8-30 0-44-8-58 0Z" fill="#b9382a" /><path d="M0-52-30 0M0-52V0M0-52 30 0" stroke="#7d2219" strokeWidth="2.5" /><path d="M-34-34Q-16-54 0-54T34-34Q16-42 0-38T-34-34Z" fill="#fff" /></g>
          {snowDots.slice(0, 34).map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x * 0.3} cy={y * 0.46} r={r * 0.8} fill="#fff" opacity=".9" />)}
        </>
      )}
    </svg>
  );
}
