"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { FoodMap } from "@/components/FoodMap";
import { bus, foodShops, fromStop, mapsUrl, minutes, weekdays, type FoodShop, type Way } from "@/lib/food";
import { formatYen } from "@/lib/i18n";
import { meals, telHref } from "@/lib/site";

/** 日本時間の今日の曜日（0=日）。サーバーでは決めず、開いた端末で出す */
const today = () => new Date(Date.now() + 9 * 3600e3).getUTCDay();

const ways: { id: Way; title: string; sub: string; icon: string }[] = [
  { id: "walk", title: "歩いて", sub: "15分以内", icon: "M13 4.5a1.8 1.8 0 1 0 0-.01M9 21l2.5-6-2-3 1-4.5L8 9l-1 3m3.5-4.5L13 9l1.5 2.5L17 12m-5.5 3 2.5 2 1 4" },
  { id: "bus", title: "バスで", sub: "町まで5分", icon: "M5 17V6.5C5 5 8 4 12 4s7 1 7 2.5V17ZM5 12h14M8 17v2.5M16 17v2.5M8 14.5h.01M16 14.5h.01" },
  { id: "car", title: "車で", sub: "5〜20分", icon: "M4 16v-3.5L6 7.5h12l2 5V16ZM4.5 12h15M7 16v2M17 16v2M7.5 14h.01M16.5 14h.01" },
];
const tag: Record<Way, (s: FoodShop) => string> = {
  walk: (s) => `歩いて約${minutes(s)}分`,
  bus: (s) => `バス5分＋歩き約${fromStop(s)}分`,
  car: (s) => `車で約${minutes(s)}分`,
};

/** 行き方（歩いて・バスで・車で）と曜日で店を探す。休みの店は薄くして下に回す */
export function FoodFinder() {
  const now = useSyncExternalStore(() => () => {}, today, () => null);
  const [way, setWay] = useState<Way>("walk");
  const [picked, setPicked] = useState<number | null>(null);
  const [night, setNight] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const day = picked ?? now ?? 0;
  const order = Array.from({ length: 7 }, (_, i) => ((now ?? 0) + i) % 7);
  const shops = foodShops
    .filter((s) => s.way === way)
    .map((s, i) => {
      const open = !s.closed.includes(day);
      const dinner = open && !s.noDinner?.includes(day) ? s.dinner : undefined;
      return { ...s, no: i + 1, dinner, lunch: open ? s.lunch : undefined, on: night ? !!dinner : open };
    });
  const count = shops.filter((s) => s.on).length;
  const kind = day === 0 || day === 6 ? "weekend" : "weekday";

  return (
    <div>
      <div role="group" aria-label="行き方" className="grid grid-cols-3 gap-2 md:gap-4">
        {ways.map((w) => (
          <button key={w.id} type="button" aria-pressed={w.id === way} onClick={() => { setWay(w.id); setActive(null); }} className={`flex flex-col items-center justify-center gap-1 rounded-[22px] py-3 transition-colors md:flex-row md:gap-4 md:py-6 ${w.id === way ? "bg-wood text-white shadow-cta" : "bg-white text-navy hover:bg-cream"}`}>
            <svg viewBox="0 0 24 24" className="size-8 md:size-11" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={w.icon} /></svg>
            <span className="text-center md:text-left">
              <span className="block font-mincho text-[19px] font-bold leading-tight md:text-[28px]">{w.title}</span>
              <span className="block text-[12px] md:text-[15px]">{w.sub}・{foodShops.filter((s) => s.way === w.id).length}軒</span>
            </span>
          </button>
        ))}
      </div>

      <section aria-labelledby="food-map" className="mt-3 overflow-hidden rounded-[28px] bg-white shadow-soft md:mt-5 md:rounded-[32px]">
        <div className="flex flex-col gap-3 px-4 py-5 md:flex-row md:items-center md:justify-between md:px-8">
          <h2 id="food-map" className="font-mincho text-[20px] font-bold md:text-[26px]">
            {day === now ? (night ? "今夜" : "今日") : `${weekdays[day]}曜${night ? "の夜" : ""}`}は<span className="mx-1 text-[32px] text-wood tabular-nums md:text-[40px]">{count}</span>軒開いています
          </h2>
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
            <div role="group" aria-label="曜日" className="grid grid-cols-7 rounded-2xl bg-sky p-1">
              {order.map((d) => (
                <button key={d} type="button" aria-pressed={d === day} onClick={() => setPicked(d)} className={`h-11 rounded-xl text-[15px] font-bold md:w-12 ${d === day ? "bg-white shadow-soft" : ""}`}>{weekdays[d]}</button>
              ))}
            </div>
            <label className="flex h-11 cursor-pointer items-center gap-2.5 text-[15px] font-bold">
              <input type="checkbox" checked={night} onChange={(e) => setNight(e.target.checked)} className="size-5 accent-wood" />
              夜に開いている店だけ
            </label>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.35fr_1fr]">
          <div className="bg-sky">
            <div className="lg:sticky lg:top-24">
            <FoodMap
              way={way}
              pins={shops.map((s) => ({ id: s.id, label: String(s.no), name: s.name, at: s.pin ?? s.at, on: s.on, active: s.id === active }))}
              onPick={(id) => {
                setActive(id);
                document.getElementById(`shop-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
              }}
            />
            {way === "bus" ? (
              <dl className="grid grid-cols-2 gap-x-2 gap-y-3 bg-sky px-4 py-5 md:px-8">
                {([["行き", "高松葉山温泉 発", bus.go[kind]], ["帰り", "かみのやま温泉駅前 発", bus.back[kind]]] as const).map(([t, stop, times]) => (
                  <div key={t}>
                    <dt className="text-[13px] leading-5"><b className="mr-2 text-[16px]">{t}</b><span className="inline-block">{stop}</span></dt>
                    <dd className="mt-1 text-[16px] font-bold tabular-nums md:text-[22px]">
                      {times.map((x, i) => <span key={x} className={`mr-2 inline-block md:mr-3 ${i === 2 ? "text-[#a8440f]" : ""}`}>{x}</span>)}
                    </dd>
                  </div>
                ))}
                <dd className="col-span-2 text-[14px] leading-6">赤い時刻が最終です。帰りに間に合わないときはタクシーで約6分。年末年始は土日祝の時刻です。</dd>
              </dl>
            ) : (
              <p className="bg-sky px-4 py-4 text-[14px] leading-6 md:px-8">分数は宿からの目安です。{way === "walk" ? "夜道は暗く、冬はすべりやすいので、足もとに気をつけて。" : "お酒を飲む日はタクシーでどうぞ。"}</p>
            )}
            </div>
          </div>

          <ol className="divide-y divide-frost">
            {[...shops].sort((a, b) => Number(b.on) - Number(a.on) || a.no - b.no).map((s) => (
              <li key={s.id} id={`shop-${s.id}`} className={`flex gap-3 px-4 py-4 md:gap-4 md:px-6 ${active === s.id ? "bg-sel" : ""}`}>
                <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full text-[15px] font-bold text-white tabular-nums ${s.on ? "bg-[#b9501a]" : "bg-[#a89c8c]"}`}>{s.no}</span>
                <div className={`min-w-0 flex-1 ${s.on ? "" : "text-slate"}`}>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <h3 className="font-mincho text-[19px] font-bold">{s.name}</h3>
                    <span className="rounded-full bg-mint px-3 text-[13px] font-bold leading-6 text-wood">{tag[s.way](s)}</span>
                  </div>
                  <p className="text-[14px] leading-6 text-slate">{s.dish}{s.pay && <span className={`ml-2 ${s.pay.startsWith("現金") ? "font-bold text-[#a8440f]" : ""}`}>{s.pay}</span>}</p>
                  <p className="text-[15px] font-bold leading-7 tabular-nums">
                    {s.lunch && <span className="mr-4 inline-block"><span className="mr-1.5 text-[13px] text-slate">昼</span>{s.lunch}</span>}
                    {s.dinner && <span className="inline-block"><span className="mr-1.5 text-[13px] text-slate">夜</span>{s.dinner}</span>}
                    {!s.lunch && !s.dinner && "お休み"}
                  </p>
                  {(s.irregular || s.check) && <p className="text-[13px] leading-5 text-slate">{s.irregular ? "不定休。" : ""}行く前に電話で確認を</p>}
                  <div className="mt-2 flex gap-2 text-[14px] font-bold text-navy">
                    <a href={mapsUrl(s)} target="_blank" rel="noopener noreferrer" className="flex h-11 flex-1 items-center justify-center rounded-xl border border-wood text-wood">行き方を見る</a>
                    {s.tel && <a href={telHref(s.tel)} aria-label={`${s.name}に電話`} className="flex h-11 items-center justify-center rounded-xl bg-sky px-5">電話</a>}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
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
