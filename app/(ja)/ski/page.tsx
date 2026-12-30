import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { SkiPanorama, SkiSlope } from "@/components/SkiScene";
import { bookingRules, photos, rooms, stay } from "@/lib/site";

// デザイン確認用の下書き。料金・時刻は2026-12-25調べ（Notion「HP：検索流入コンテンツの追加」）。公開の直前に公式サイトで見直す
export const metadata: Metadata = { title: "蔵王のスキー場へ｜小夜月", robots: { index: false } };

const resorts = [
  {
    name: "蔵王ライザワールド", fit: "家族で滑る、樹氷を見る", access: "無料バスで約40分", accessNote: "予約なしで乗れます",
    rows: [["1日券", "5,000円"], ["レンタル", "4,500円"], ["ナイター", "なし"], ["期間", "12/11〜3/28"]], url: "https://www.zaoliza.co.jp/wntr/",
  },
  {
    name: "ZAO猿倉スキー場", fit: "近い、安い、スキーだけ", access: "シャトルバスで約20分", accessNote: "片道1,000円・要予約",
    rows: [["1日券", "3,800円"], ["レンタル", "3,500円"], ["ナイター", "あり"], ["期間", "12/19〜3/7"]], url: null, warn: "スノーボードはできません",
  },
  {
    name: "蔵王温泉スキー場", fit: "広いコースを一日中", access: "シャトルバスで約40分", accessNote: "片道2,000円・要予約",
    rows: [["1日券", "8,000円〜"], ["レンタル", "7,500円"], ["ナイター", "あり"], ["期間", "12/12〜5/5"]], url: "https://zaomountainresort.com/",
  },
];

const day = [
  ["9:10", "無料バスに乗る", "高松葉山バス待合所から"],
  ["9:51", "ゲレンデに着く", "蔵王ライザワールド"],
  ["16:00", "帰りのバスに乗る", "一日たっぷり滑ったら"],
  ["16:41", "葉山に戻る", "あとは宿の温泉へ"],
];

const icon = {
  compare: <path d="M3 19 9.5 7l3.5 6 2-3 6 9ZM9.5 7l-2 4 2 1 1.700-1" />,
  bus: <path d="M5 5h14v12H5ZM5 11h14M8 17v2M16 17v2M8 14h.01M16 14h.01" />,
  tree: <path d="M12 3c2 0 3 2 2.500 4C17 8 17 10 16 11.500c2.500 1 2.500 4 1 5 .5 2-1 2.500-2.500 2.500h-5C8 19 6.500 18.500 7 16.500c-1.500-1-1.500-4 1-5C7 10 7 8 9.500 7 9 5 10 3 12 3ZM12 19v2" />,
  bed: <path d="M3 18V7M3 15h18v3M21 15v-2a3 3 0 0 0-3-3h-7v5M7 12.500h.01" />,
};

const menu = [
  { href: "#resorts", icon: icon.compare, title: "スキー場をくらべる", sub: "料金・向いている人" },
  { href: "#bus", icon: icon.bus, title: "バスで行く", sub: "無料バスあり" },
  { href: "#juhyo", icon: icon.tree, title: "樹氷を見る", sub: "見頃は1月下旬から" },
  { href: "/reserve", icon: icon.bed, title: "空室を見る", sub: `公式なら室料${bookingRules.directDiscount}%オフ`, main: true },
];

const card = "rounded-[20px] bg-white shadow-[0_10px_30px_rgba(18,58,92,0.14)]";
const H2 = ({ children, lead }: { children: React.ReactNode; lead?: string }) => (
  <div className="mb-6 text-center text-[#123a5c] md:mb-8">
    <h2 className="text-[26px] font-bold leading-snug md:text-[36px]">{children}</h2>
    {lead && <p className="mt-2 text-[15px] leading-7 text-[#35546c]">{lead}</p>}
  </div>
);

export default function Ski() {
  return (
    <div className="relative isolate min-h-dvh text-[#1b3348]">
      <SiteHeader lang="ja" sub="" />

      {/* ファーストビュー。下いっぱいに行き先のボタンを並べる */}
      <section className="relative isolate flex h-[calc(100svh-var(--ski-head))] max-h-[1000px] min-h-[540px] flex-col overflow-hidden [--ski-head:118px] md:[--ski-head:94px]">
        <div className="relative isolate min-h-0 flex-1">
          <SkiPanorama />
          <div className="mx-auto w-full max-w-6xl px-5 pt-7 text-white md:px-6 md:pt-[6vh]">
          <p className="text-[15px] font-bold md:text-[18px]">かみのやま温泉から、蔵王のスキー場へ</p>
          <h1 className="mt-2 text-[36px] font-bold leading-[1.3] md:text-[clamp(44px,min(4.8vw,7.6svh),76px)]">
            昼は蔵王で滑る。<br />夜は温泉で温まる。
          </h1>
          <p className="mt-4 text-[16px] font-bold leading-7 md:text-[20px]">ゲレンデまで無料バスで約40分。<br className="md:hidden" />車がなくても行けます。</p>
        </div>
        </div>
        <nav aria-label="スキー場ページのメニュー" className="grid grid-cols-2 gap-px bg-[#0f3553] lg:grid-cols-4">
          {menu.map((m) => (
            <Link key={m.title} href={m.href} className={`flex items-center gap-2.5 px-3 py-4 text-white transition-colors md:justify-center md:gap-4 md:px-4 md:py-7 ${m.main ? "bg-[#b9501a] hover:bg-[#9f4213]" : "bg-[#17507d] hover:bg-[#123f64]"}`}>
              <svg viewBox="0 0 24 24" className="size-7 shrink-0 md:size-10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{m.icon}</svg>
              <span className="flex min-w-0 flex-col">
                <span className="text-[13px] font-bold leading-snug sm:text-[15px] md:text-[19px]">{m.title}</span>
                <span className="text-[12px] leading-snug md:text-[14px]">{m.sub}</span>
              </span>
            </Link>
          ))}
        </nav>
      </section>

      <div className="relative isolate">
        <SkiSlope />
        <main className="mx-auto flex max-w-6xl flex-col gap-20 px-4 pt-16 md:gap-28 md:px-6 md:pt-24">
          <section id="resorts">
            <H2 lead="料金は大人1日分。レンタルはスキーセットの料金です。">小夜月から行けるスキー場</H2>
            <ul className="grid gap-5 md:grid-cols-3">
              {resorts.map((r) => (
                <li key={r.name} className={`${card} flex flex-col overflow-hidden`}>
                  <div className="bg-[#17507d] px-5 py-4 text-white">
                    <p className="text-[14px] font-bold">{r.fit}</p>
                    <h3 className="text-[21px] font-bold">{r.name}</h3>
                  </div>
                  <div className="flex flex-1 flex-col gap-4 p-5">
                    <p><span className="block text-[20px] font-bold text-[#123a5c]">{r.access}</span><span className="text-[14px] text-[#48647a]">{r.accessNote}</span></p>
                    <dl className="grid grid-cols-[auto_1fr] text-[15px]">
                      {r.rows.map(([k, v]) => (
                        <div key={k} className="col-span-2 flex items-baseline justify-between border-t border-[#d5e4ee] py-2"><dt className="text-[#48647a]">{k}</dt><dd className="text-[17px] font-bold tabular-nums">{v}</dd></div>
                      ))}
                    </dl>
                    {r.warn && <p className="text-[14px] font-bold text-[#a8440f]">{r.warn}</p>}
                    {r.url && <a href={r.url} target="_blank" rel="noopener noreferrer" className="mt-auto flex h-12 items-center justify-center rounded-xl border-2 border-[#17507d] text-[15px] font-bold text-[#17507d]">公式サイトを見る</a>}
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl bg-white/80 px-4 py-3 text-center text-[14px] font-bold text-[#123a5c]">雪が少ない日や風の強い日は、リフトが止まることがあります。当日の朝に公式サイトでお確かめください。</p>
          </section>

          <section id="bus">
            <H2 lead="ホワイトエコー号（蔵王ライザワールド行き・26人乗り・予約不可）">無料バスで行く一日</H2>
            <ol className={`${card} grid md:grid-cols-4`}>
              {day.map(([time, title, note], i) => (
                <li key={time} className={`flex items-center gap-5 px-6 py-5 md:flex-col md:items-start md:gap-1 md:py-8 ${i ? "border-t border-[#d5e4ee] md:border-l md:border-t-0" : ""}`}>
                  <span className="w-[92px] shrink-0 text-[34px] font-bold leading-none tabular-nums text-[#17507d] md:w-auto md:text-[44px]">{time}</span>
                  <span className="md:mt-3"><span className="block text-[18px] font-bold">{title}</span><span className="text-[14px] text-[#48647a]">{note}</span></span>
                </li>
              ))}
            </ol>
            <div className={`${card} mt-5 grid gap-4 p-6 md:grid-cols-[1fr_auto] md:items-center`}>
              <p className="text-[15px] leading-7"><b className="block text-[18px] text-[#123a5c]">猿倉・蔵王温泉へは、蔵王シャトルバス</b>かみのやま温泉駅前の観光案内所から乗ります。当日の朝7:30までに予約してください。</p>
              <a href="https://www.zaoshuttlebus.jp/" target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center rounded-xl bg-[#17507d] px-6 text-[15px] font-bold text-white">時刻と予約を見る</a>
            </div>
          </section>

          <section id="juhyo">
            <H2 lead="蔵王温泉のロープウェイで、標高1,661mの山頂駅へ。">滑らない人も、樹氷へ</H2>
            <dl className="grid gap-5 md:grid-cols-3">
              {[["見頃", "1月下旬〜2月中旬", "天気で見られない日もあります"], ["ロープウェイ往復", "大人 4,600円", "子ども 2,300円"], ["夜のライトアップ", "17:00〜21:00", "開催日だけ。上りの最終は19:45"]].map(([k, v, n]) => (
                <div key={k} className={`${card} px-6 py-6 text-center`}><dt className="text-[15px] font-bold text-[#48647a]">{k}</dt><dd><span className="mt-1 block text-[24px] font-bold text-[#123a5c]">{v}</span><span className="text-[14px] text-[#48647a]">{n}</span></dd></div>
              ))}
            </dl>
          </section>

          <section className={`${card} relative grid overflow-hidden md:grid-cols-2`}>
            <Photo src={photos.onsen} alt="小夜月の大浴場" sizes="(min-width: 768px) 50vw, 100vw" className="h-[260px] md:h-full md:min-h-[400px]" />
            <div className="flex flex-col gap-5 p-7 md:p-12">
              <h2 className="text-[26px] font-bold leading-snug text-[#123a5c] md:text-[36px]">滑ったあとは、<br />小夜月の温泉へ</h2>
              <ul className="grid gap-1.5 text-[16px] font-bold leading-8">
                {stay.bathHours === "24h" && <li>温泉は24時間入れます</li>}
                <li>ひと部屋に最大{Math.max(...rooms.map((r) => r.capacity))}名まで泊まれます</li>
                <li>公式サイトなら室料{bookingRules.directDiscount}%オフ</li>
              </ul>
              <Link href="/reserve" className="flex h-16 items-center justify-center rounded-xl bg-[#b9501a] text-[19px] font-bold text-white hover:bg-[#9f4213]">空室を見る</Link>
            </div>
          </section>
        </main>
        <SiteFooter lang="ja" />
      </div>
    </div>
  );
}
