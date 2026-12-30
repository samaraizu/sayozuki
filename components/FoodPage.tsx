"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { FoodIcon } from "@/components/FoodIcon";
import { FoodMap } from "@/components/FoodMap";
import { bus, foodShops, fromStop, mapsUrl, minutes, weekdays, type FoodShop, type Way } from "@/lib/food";
import { formatYen } from "@/lib/i18n";
import { meals } from "@/lib/site";

/** 日本時間の今日の曜日（0=日）。サーバーでは決めず、開いた端末で出す */
const today = () => new Date(Date.now() + 9 * 3600e3).getUTCDay();

/** 木札に縦書きで出す行き方。数字は横に寝かせない */
const plate: Record<Way, (s: FoodShop) => [string, number]> = {
  walk: (s) => ["歩いて", minutes(s)],
  bus: (s) => ["バスで", 5 + fromStop(s)],
  car: (s) => ["車で", minutes(s)],
};
const plateColor: Record<Way, string> = { walk: "bg-[#dfe3c2]", bus: "bg-[#cfe3e6]", car: "bg-[#f6d9b4]" };

type Pick = "all" | Way;
type Kind = "all" | "meal" | "cafe";
type Time = "all" | "lunch" | "dinner";

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex min-w-0 items-center gap-3">
      <span className="w-[4em] shrink-0 text-[13px] font-bold text-slate">{label}</span>
      <div className="flex min-w-0 flex-1 gap-1.5 md:flex-none md:gap-2">
        {options.map(([id, text]) => (
          <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)} className={`h-11 min-w-0 flex-1 whitespace-nowrap rounded-full border text-[14px] font-bold transition-colors md:flex-none md:px-6 md:text-[15px] ${id === value ? "border-wood bg-wood text-white" : "border-[#d9c3a6] bg-[#fffaf0] text-navy hover:border-wood"}`}>{text}</button>
        ))}
      </div>
    </div>
  );
}

/** 曜日・行き方・種類・時間で店を探す。はじめは今日開いている店を全部出す */
export function FoodFinder() {
  const now = useSyncExternalStore(() => () => {}, today, () => null);
  const [picked, setPicked] = useState<number | null>(null);
  const [way, setWay] = useState<Pick>("all");
  const [kind, setKind] = useState<Kind>("all");
  const [time, setTime] = useState<Time>("all");
  const [active, setActive] = useState<string | null>(null);
  const day = picked ?? now ?? 0;
  const order = Array.from({ length: 7 }, (_, i) => ((now ?? 0) + i) % 7);
  const shops = foodShops.flatMap((s) => {
    if (s.closed.includes(day) || (way !== "all" && s.way !== way)) return [];
    if (kind !== "all" && (s.kind === "カフェ") !== (kind === "cafe")) return [];
    const dinner = s.noDinner?.includes(day) ? undefined : s.dinner;
    if ((time === "lunch" && !s.lunch) || (time === "dinner" && !dinner)) return [];
    return [{ ...s, dinner }];
  }).sort((a, b) => plate[a.way](a)[1] - plate[b.way](b)[1]);
  const table = day === 0 || day === 6 ? "weekend" : "weekday";
  const pick = (id: string) => {
    setActive(id);
    document.getElementById(`shop-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const map = { shops, way, active, onPick: pick };

  return (
    <div>
      <section aria-labelledby="food-map" className="overflow-hidden rounded-[28px] border-[6px] border-[#fffaf0] bg-[#fffaf0] shadow-soft md:rounded-[32px] md:border-[10px]">
        <div className="flex flex-col gap-3 px-3 pb-5 pt-4 md:px-6 md:pb-7 md:pt-5">
          <h2 id="food-map" className="font-mincho text-[21px] font-bold md:text-[28px]" aria-live="polite">
            {day === now ? "今日" : `${weekdays[day]}曜`}は<span className="mx-1 text-[34px] text-[#b9501a] tabular-nums md:text-[44px]">{shops.length}</span>軒
            <span className="ml-3 font-sans text-[13px] font-normal text-slate md:text-[14px]">宿から近い順</span>
          </h2>
          <div role="group" aria-label="曜日" className="flex items-center gap-3">
            <span className="hidden w-[4em] shrink-0 text-[13px] font-bold text-slate md:block">曜日</span>
            <div className="grid flex-1 grid-cols-7 gap-1 md:flex md:flex-none md:gap-2">
              {order.map((d) => (
                <button key={d} type="button" aria-pressed={d === day} onClick={() => setPicked(d)} className={`h-12 rounded-full font-mincho text-[17px] font-bold transition-colors md:size-[52px] md:text-[19px] ${d === day ? "bg-[#b9501a] text-white" : "bg-sky hover:bg-frost"}`}>{weekdays[d]}</button>
              ))}
            </div>
          </div>
          <Choice label="行き方" value={way} onChange={(v) => { setWay(v); setActive(null); }} options={[["all", "全部"], ["walk", "歩き"], ["bus", "バス"], ["car", "車"]]} />
          <div className="flex flex-col gap-3 md:flex-row md:gap-10">
            <Choice label="種類" value={kind} onChange={setKind} options={[["all", "全部"], ["meal", "食事"], ["cafe", "カフェ"]]} />
            <Choice label="時間" value={time} onChange={setTime} options={[["all", "全部"], ["lunch", "ランチ"], ["dinner", "ディナー"]]} />
          </div>
        </div>
        <FoodMap {...map} shape="phone" className="rounded-[20px] md:hidden" />
        <FoodMap {...map} shape="wide" className="hidden rounded-[22px] md:block" />
        {way === "bus" && (
          <dl className="grid grid-cols-2 gap-x-2 gap-y-3 px-3 py-5 md:grid-cols-[auto_auto_1fr] md:gap-x-14 md:px-6">
            {([["行き", "高松葉山温泉 発", bus.go[table]], ["帰り", "かみのやま温泉駅前 発", bus.back[table]]] as const).map(([t, stop, times]) => (
              <div key={t}>
                <dt className="text-[13px] leading-5"><b className="mr-2 text-[16px]">{t}</b><span className="inline-block">{stop}</span></dt>
                <dd className="mt-1 text-[16px] font-bold tabular-nums md:text-[22px]">
                  {times.map((x, i) => <span key={x} className={`mr-2 inline-block md:mr-3 ${i === 2 ? "text-[#a8440f]" : ""}`}>{x}</span>)}
                </dd>
              </div>
            ))}
            <dd className="col-span-2 text-[14px] leading-6 md:col-span-1 md:self-center">赤い時刻が最終です。逃したらタクシーで約6分。年末年始は土日祝の時刻です。</dd>
          </dl>
        )}
      </section>

      {shops.length === 0 && <p className="mt-6 rounded-[22px] bg-[#fffaf0] p-8 text-center font-mincho text-[18px] font-bold">この条件で開いている店はありません。曜日か行き方を変えてみてください。</p>}
      <ul className="mt-6 grid gap-4 md:mt-8 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
        {shops.map((s) => {
          const [by, min] = plate[s.way](s);
          return (
            <li key={s.id} id={`shop-${s.id}`} className={`relative flex flex-col rounded-[22px] bg-[#fffaf0] p-4 shadow-soft outline outline-3 transition-[outline-color] md:p-5 ${active === s.id ? "outline-[#b9501a]" : "outline-transparent"}`}>
              <div className="flex gap-3 pr-11">
                <FoodIcon kind={s.kind} className="size-[72px] shrink-0 md:size-20" />
                <div className="min-w-0">
                  <h3 className="font-mincho text-[20px] font-bold leading-snug [word-break:auto-phrase] md:text-[22px]">{s.name}</h3>
                  <p className="mt-0.5 text-[14px] leading-6 text-slate">{s.dish}</p>
                  <p className="mt-1.5 text-[15px] font-bold leading-6 tabular-nums">
                    {s.lunch && <span className="block"><span className="mr-2 text-[13px] text-[#a8440f]">昼</span>{s.lunch}</span>}
                    {s.dinner && <span className="block"><span className="mr-2 text-[13px] text-[#3f5f7a]">夜</span>{s.dinner}</span>}
                  </p>
                </div>
              </div>
              {/* 行き方の木札 */}
              <p className={`absolute right-4 top-0 flex w-9 flex-col items-center rounded-b-lg pb-2.5 pt-3 font-mincho text-[15px] font-bold leading-none shadow-[0_2px_4px_rgba(90,60,30,0.18)] ${plateColor[s.way]}`}>
                <span className="[writing-mode:vertical-rl] tracking-[0.08em]">{by}</span>
                <span className="my-1 text-[17px] tabular-nums">{min}</span>
                <span>分</span>
              </p>
              <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                <p className="text-[13px] leading-5 text-slate">
                  {(s.irregular || s.pay) && <span className="block">{[s.irregular && "不定休", s.pay].filter(Boolean).join("・")}</span>}
                  {s.tel && <span className="tabular-nums">TEL {s.tel}</span>}
                </p>
                <a href={mapsUrl(s)} target="_blank" rel="noopener noreferrer" aria-label={`${s.name}への道順`} className="flex h-11 shrink-0 items-center justify-center rounded-full border border-wood px-5 text-[14px] font-bold text-wood hover:bg-wood hover:text-white">道順を見る</a>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-[14px] leading-7 text-slate">分数は宿からの目安で、バスは降りてからの歩きも入れています。地図の↓はさらに南の店です。営業時間は変わることがあります。夜道は暗く、冬はすべりやすいので、足もとに気をつけて。</p>
    </div>
  );
}

/** ページの頭にかける暖簾 */
export function Noren({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`relative ${className}`}>
      <span className="absolute -inset-x-3 top-0 z-10 h-2.5 rounded-full bg-[#a8744a] md:h-3" />
      <div className="flex gap-[3px] pt-1">
        {["ご", "は", "ん"].map((c, i) => (
          <span key={c} style={{ clipPath: "polygon(0 0,100% 0,98% 97%,50% 100%,2% 96%)" }} className={`flex h-[92px] flex-1 items-center justify-center font-mincho text-[42px] font-bold text-[#fff4e2] md:h-[170px] md:text-[78px] ${i === 1 ? "bg-[#6b4030]" : "bg-wood"}`}>{c}</span>
        ))}
      </div>
    </div>
  );
}

/** 食べに出ない夜のための、宿の夕食の案内 */
export function InnDinner() {
  return (
    <section className="flex flex-col gap-5 rounded-[32px] bg-sky p-6 md:flex-row md:items-center md:justify-between md:p-10">
      <div>
        <h2 className="font-mincho text-[22px] font-bold md:text-[28px]">宿でゆっくり食べたい夜は</h2>
        <p className="mt-2 text-[15px] leading-7">夕食はお一人様{formatYen("ja", meals.dinner)}、朝食は{formatYen("ja", meals.breakfast)}。ご予約のときに付けられます。</p>
      </div>
      <Link href="/reserve" className="flex h-14 shrink-0 items-center justify-center rounded-2xl bg-wood px-8 text-[16px] font-bold text-white shadow-cta hover:bg-wood-deep">空室を見る</Link>
    </section>
  );
}
