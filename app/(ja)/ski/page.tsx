import type { Metadata } from "next";
import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { PageRings } from "@/components/PageRings";
import { Photo } from "@/components/Photo";
import { Heading, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { bookingRules, photos, rooms, stay } from "@/lib/site";

// デザイン確認用の下書き。距離・時間・バスの数字は仮（公式で確かめてから公開する）
export const metadata: Metadata = { title: "蔵王のスキー場へ｜小夜月", robots: { index: false } };

const resorts = [
  { name: "蔵王猿倉スキー場", time: "20", unit: "分", tag: "いちばん近い", body: "ゲレンデのすぐ前に駐車場。スキー専用なので、お子さまの練習にも落ち着いて使えます。", chips: ["スキー専用", "ご家族に", "無料駐車場"], tone: 0 },
  { name: "蔵王坊平ライザワールド", time: "30", unit: "分", tag: "樹氷を見に", body: "リフトを降りれば樹氷原。標高が高く、さらさらの雪が楽しめる高原のゲレンデです。", chips: ["樹氷", "高原のゲレンデ", "約17km"], tone: 1 },
  { name: "蔵王温泉スキー場", time: "—", unit: "確認中", tag: "一日たっぷり", body: "蔵王でいちばん大きなスキー場。コースが多く、ロープウェイで樹氷の世界へ上がれます。", chips: ["樹氷", "ロープウェイ", "コース多数"], tone: 2 },
];

/** 雪山と樹氷の絵。写真が用意できるまでの仮の絵 */
function Snow({ tone = 0, className = "" }: { tone?: number; className?: string }) {
  const sky = [["#cfe3ec", "#f7e6d8"], ["#a9cbdc", "#f3e9e4"], ["#f3cdb0", "#dfe9ef"]][tone];
  const tree = (x: number, y: number, s: number) => (
    <g key={`${x}-${y}`} transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M0-74C9-72 12-60 11-52 20-48 21-36 17-30 27-24 28-10 21-4 26 4 22 12 12 12H-12C-23 12-27 3-21-5-29-12-26-25-17-30-22-38-19-49-11-52-12-62-8-73 0-74Z" fill="#fff" />
      <path d="M0-74C9-72 12-60 11-52 20-48 21-36 17-30 27-24 28-10 21-4 26 4 22 12 12 12H2C12-8 8-46 0-74Z" fill="#cfdfe8" opacity=".75" />
    </g>
  );
  return (
    <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id={`s${tone}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient>
      </defs>
      <rect width="600" height="400" fill={`url(#s${tone})`} />
      <circle cx={[470, 130, 420][tone]} cy="84" r="30" fill="#fff6e6" opacity=".9" />
      <path d="M0 250 90 165 150 205 250 105 330 190 400 140 500 215 600 160V400H0Z" fill="#b7cdd9" />
      <path d="M250 105 330 190 296 178 268 200 244 172 214 184 196 159ZM400 140 452 179 424 176 402 190 372 160Z" fill="#fff" />
      <path d="M0 290C110 235 210 262 310 270S500 232 600 262V400H0Z" fill="#e6eff4" />
      <path d="M0 335C140 290 270 330 390 312S540 300 600 318V400H0Z" fill="#fff" />
      {[[70, 322, 0.75], [130, 340, 1], [205, 330, 0.62], [440, 326, 0.72], [500, 345, 1.05], [560, 328, 0.7]].map(([x, y, s]) => tree(x, y, s))}
      <path d="M290 400C300 372 350 360 338 338S300 322 316 312" fill="none" stroke="#c5d8e2" strokeWidth="3" strokeLinecap="round" />
      {[[60, 60], [180, 40], [300, 70], [380, 40], [540, 60], [110, 130], [340, 120], [520, 140], [30, 190], [230, 60]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 2.5 : 4} fill="#fff" opacity=".9" />)}
    </svg>
  );
}

export default function Ski() {
  return (
    <div className="min-h-dvh bg-page text-navy">
      <PageRings />
      <SiteHeader lang="ja" sub="" />
      <main className="mx-auto flex max-w-6xl flex-col gap-20 px-4 pt-6 md:gap-24 md:px-6">
        <section className="grid items-center gap-8 md:grid-cols-[1fr_1.15fr] md:gap-12">
          <div className="order-2 flex flex-col gap-6 md:order-1">
            <p className="self-start rounded-full bg-kinari px-3.5 py-1 text-[13px] font-medium text-umber">冬の過ごし方　蔵王のスキー場</p>
            <h1 className="font-mincho text-[30px] font-bold leading-[1.6] tracking-[0.04em] md:text-[44px]">雪山のあとは、<br />湯に還る。</h1>
            <p className="text-[15px] leading-8 text-slate">蔵王のスキー場へは、かみのやま温泉から車で約20分から。滑って冷えたからだを、{stay.bathHours === "24h" ? "24時間入れる" : ""}温泉でゆっくりほどいてください。</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/#reserve" className="flex h-[52px] items-center rounded-2xl bg-wood px-7 text-[15px] font-bold text-white shadow-cta">空室を見る</Link>
              <a href="#resorts" className="flex h-[52px] items-center rounded-2xl border border-sea px-6 text-[15px] font-bold text-sea-deep">スキー場をくらべる</a>
            </div>
          </div>
          <div className="relative order-1 md:order-2">
            <div className="arch h-[380px] overflow-hidden md:h-[540px]"><Snow tone={1} className="size-full" /></div>
            <Mascot priority className="absolute -bottom-6 -left-3 h-auto w-[96px] md:-bottom-8 md:-left-10 md:w-[150px]" />
          </div>
        </section>

        <section id="resorts">
          <Heading en="SKI RESORTS" ja="小夜月から行けるスキー場" lead="時間は、かみのやま温泉からの車でのめやすです。雪の日は余裕をもってお出かけください。" />
          <ul className="grid gap-4 md:grid-cols-3">
            {resorts.map((r) => (
              <li key={r.name} className="flex flex-col overflow-hidden rounded-[24px] border border-frost bg-white shadow-soft">
                <div className="relative">
                  <Snow tone={r.tone} className="aspect-[16/10] w-full" />
                  <span className="absolute left-4 top-4 rounded-full bg-wood px-3 py-1 text-[12px] font-bold text-white">{r.tag}</span>
                </div>
                <div className="flex flex-1 flex-col gap-3 px-5 py-5">
                  <h3 className="font-mincho text-[20px] font-bold">{r.name}</h3>
                  <p className="flex items-baseline gap-1.5">{r.time === "—" ? <span className="flex h-10 items-center text-[14px] font-bold text-slate">所要時間は確認中</span> : <><span className="text-[13px] font-bold text-slate">車で約</span><span className="font-mincho text-[40px] font-bold leading-none text-wood">{r.time}</span><span className="font-bold">{r.unit}</span></>}</p>
                  <p className="text-[14px] leading-7 text-slate">{r.body}</p>
                  <ul className="flex flex-wrap gap-1.5">{r.chips.map((c) => <li key={c} className="rounded-lg bg-mint px-2.5 py-0.5 text-[12px] font-bold text-pine">{c}</li>)}</ul>
                  <span className="mt-auto flex h-11 items-center justify-center rounded-xl border border-sea text-[14px] font-bold text-sea-deep">公式サイトを見る →</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid items-center gap-8 rounded-[32px] bg-white p-6 shadow-soft md:grid-cols-[1fr_1.2fr] md:p-10">
          <div>
            <Heading en="SHUTTLE BUS" ja="車がなくても大丈夫" />
            <p className="-mt-4 text-[15px] leading-8 text-slate">冬のあいだは、かみのやま温泉からスキー場へのシャトルバスが走ります。運行日・時刻・料金は、お出かけ前に公式でお確かめください。</p>
          </div>
          <ol className="grid gap-3">
            {[["かみのやま温泉", "観光案内所前から乗車"], ["蔵王猿倉スキー場", "スキー専用のゲレンデ"], ["蔵王坊平ライザワールド", "樹氷原へ"], ["蔵王温泉", "いちばん大きなスキー場へ"]].map(([a, b], i) => (
              <li key={a} className="flex items-center gap-4 rounded-2xl bg-sky px-4 py-3"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-wood font-mincho font-bold text-white">{i + 1}</span><span className="flex flex-1 flex-col md:flex-row md:items-center md:justify-between"><span className="font-bold">{a}</span><span className="text-[13px] text-slate">{b}</span></span></li>
            ))}
          </ol>
        </section>

        <section>
          <Heading en="ONE DAY" ja="滑って、浸かって、眠る一日" />
          <ol className="grid gap-3 md:grid-cols-4">
            {[["朝", "ゆっくり朝食", "ご希望の方に朝食をご用意。"], ["昼", "ゲレンデへ", "樹氷の季節は、晴れた午前がおすすめ。"], ["夕", "湯に還る", "冷えたからだを、かみのやまの湯で。"], ["夜", "静かに眠る", "明日の雪を待ちながら。"]].map(([k, t, b]) => (
              <li key={k} className="flex flex-col gap-2 rounded-[24px] border border-frost bg-white px-5 py-5 shadow-soft"><span className="flex size-10 items-center justify-center rounded-full bg-wood font-mincho text-[17px] font-bold text-white">{k}</span><h3 className="font-mincho text-[18px] font-bold">{t}</h3><p className="text-[14px] leading-7 text-slate">{b}</p></li>
            ))}
          </ol>
        </section>

        <section className="grid items-center gap-8 rounded-[32px] bg-onsen p-5 text-white md:grid-cols-2 md:p-12">
          <div className="flex flex-col gap-5">
            <p className="text-[12px] font-bold tracking-[0.24em] text-[#dff7fa]">STAY</p>
            <h2 className="font-mincho text-[26px] font-bold leading-snug md:text-[32px]">スキーの宿は、小夜月で</h2>
            <p className="text-[15px] leading-8 text-[#effafb]">全{rooms.length}室の小さな湯宿です。ひと部屋に最大{Math.max(...rooms.map((r) => r.capacity))}名まで泊まれるので、ご家族やお仲間とのスキー旅にも。公式サイトなら室料{bookingRules.directDiscount}%オフ。</p>
            <Link href="/#reserve" className="flex h-[52px] items-center self-start rounded-2xl bg-cream px-7 text-[15px] font-bold text-sea-deep">空室を見る</Link>
          </div>
          <Photo src={photos.onsen} alt="小夜月の大浴場" className="aspect-[4/3] rounded-[24px]" />
        </section>
      </main>
      <SiteFooter lang="ja" />
    </div>
  );
}
