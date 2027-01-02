"use client";

import { useState, useSyncExternalStore } from "react";
import { FoodIcon } from "@/components/FoodIcon";
import { FoodMap, sameShops } from "@/components/FoodMap";
import { bus, fromStop, mapsUrl, minutes, type FoodShop, type Icon, type Way } from "@/lib/food";
import type { FoodText } from "@/lib/food-i18n";

/** 日本時間の今日の曜日（0=日）。サーバーでは決めず、開いた端末で出す */
const today = () => new Date(Date.now() + 9 * 3600e3).getUTCDay();

/** 年末年始（12/28〜1/4）は、いつもの曜日どおりに開かない店が多い */
const isYearEnd = () => {
  const d = new Date(Date.now() + 9 * 3600e3);
  return d.getUTCMonth() === 11 ? d.getUTCDate() >= 28 : d.getUTCMonth() === 0 && d.getUTCDate() <= 4;
};

/** 宿からの分数。バスは乗っている5分に、降りてからの歩きを足す */
const trip = (s: Pick<FoodShop, "at" | "way">) => (s.way === "bus" ? 5 + fromStop(s) : minutes(s));
/** 訳した店の情報。name は表示する名前、ja は看板どおりの日本語の名前 */
export type LocalShop = Omit<FoodShop, "dish" | "pay"> & { ja: string; icon: Icon; dishes: string; payNote?: string };
const plateColor: Record<Way, string> = { walk: "bg-[#dfe3c2]", bus: "bg-[#cfe3e6]", car: "bg-[#f6d9b4]" };

type WayPick = "all" | Way;
type KindPick = "all" | "meal" | "cafe";
type Time = "all" | "lunch" | "dinner";

function Choice<T extends string>({ ja, label, value, options, onChange }: { ja: boolean; label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className={`flex min-w-0 gap-x-3 gap-y-1.5 ${ja ? "items-center" : "flex-col md:flex-row md:items-center"}`}>
      <span className={`shrink-0 text-[13px] font-bold text-slate ${ja ? "w-[4em]" : "md:w-[88px]"}`}>{label}</span>
      <div className="flex min-w-0 flex-1 gap-1.5 md:flex-none md:gap-2">
        {options.map(([id, text]) => (
          <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)} className={`h-11 min-w-0 flex-1 whitespace-nowrap rounded-full border text-[14px] font-bold transition-colors md:flex-none md:px-6 md:text-[15px] ${id === value ? "border-wood bg-wood text-white" : "border-[#d9c3a6] bg-[#fffaf0] text-navy hover:border-wood"}`}>{text}</button>
        ))}
      </div>
    </div>
  );
}

/** 曜日・行き方・種類・時間で店を探す。はじめは今日開いている店を全部出す。文言と店名は言語ごとに渡す */
export function FoodFinder({ t, all, days, ja }: { t: FoodText; all: LocalShop[]; days: { short: string; long: string }[]; ja: boolean }) {
  const now = useSyncExternalStore(() => () => {}, today, () => null);
  const yearEnd = useSyncExternalStore(() => () => {}, isYearEnd, () => false);
  const [picked, setPicked] = useState<number | null>(null);
  const [way, setWay] = useState<WayPick>("all");
  const [kind, setKind] = useState<KindPick>("all");
  const [time, setTime] = useState<Time>("all");
  const [active, setActive] = useState<string | null>(null);
  /** 地図のまとめた札で選んだ店。条件を変えたら外す */
  const [area, setArea] = useState<string[] | null>(null);
  /** 条件を変える。地図で選んだ店は外す */
  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setArea(null);
    setActive(null);
  };
  const day = picked ?? now ?? 0;
  const order = Array.from({ length: 7 }, (_, i) => ((now ?? 0) + i) % 7);
  const shops = all.flatMap((s) => {
    if (s.closed.includes(day) || (way !== "all" && s.way !== way)) return [];
    if (kind !== "all" && (s.kind === "カフェ") !== (kind === "cafe")) return [];
    const dinner = s.noDinner?.includes(day) ? undefined : s.dinner;
    if ((time === "lunch" && !s.lunch) || (time === "dinner" && !dinner)) return [];
    return [{ ...s, dinner }];
  }).sort((a, b) => Number(!!a.confirm) - Number(!!b.confirm) || trip(a) - trip(b));
  const open = shops.filter((s) => !s.confirm).length;
  const table = day === 0 || day === 6 ? "weekend" : "weekday";
  const show = (id: string, block: ScrollLogicalPosition) => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block }));
  const pick = (ids: string[]) => {
    const one = ids.length === 1;
    const off = !one && sameShops(area, ids);
    setActive(one ? ids[0] : null);
    setArea(one || off ? null : ids);
    if (one) show(`shop-${ids[0]}`, "center");
    else if (!off) show("food-list", "start");
  };
  const listed = area ? shops.filter((s) => area.includes(s.id)) : shops;
  const map = { shops, way, active: area ?? (active ? [active] : null), onPick: pick, t };
  const [before, after] = (day === now ? t.today : t.onDay.replace("{day}", days[day].long)).split("{n}");
  const opts = <T extends string>(o: Record<T, string>) => Object.entries(o) as [T, string][];
  const hours = (h: string) => (ja ? h : h.replace("〜", "–"));

  return (
    <div>
      <section aria-labelledby="food-map" className="overflow-hidden rounded-[28px] border-[6px] border-[#fffaf0] bg-[#fffaf0] shadow-soft md:rounded-[32px] md:border-[10px]">
        <div className="flex flex-col gap-3 px-3 pb-5 pt-4 md:px-6 md:pb-7 md:pt-5">
          <h2 id="food-map" className="font-mincho text-[21px] font-bold md:text-[28px]" aria-live="polite">
            {before}<span className="mx-1 text-[34px] text-[#b9501a] tabular-nums md:text-[44px]">{open}</span>{after}
            <span className="ml-3 inline-block font-sans text-[13px] font-normal text-slate md:text-[14px]">{t.nearest}</span>
          </h2>
          {yearEnd && <p className="rounded-xl bg-[#fbe3cf] px-4 py-2.5 text-[14px] font-bold leading-6">{t.yearEnd}</p>}
          <div role="group" aria-label={t.label.day} className="flex items-center gap-3">
            <span className={`hidden shrink-0 text-[13px] font-bold text-slate md:block ${ja ? "w-[4em]" : "w-[88px]"}`}>{t.label.day}</span>
            <div className="grid flex-1 grid-cols-7 gap-1 md:flex md:flex-none md:gap-2">
              {order.map((d) => (
                <button key={d} type="button" aria-label={days[d].long} aria-pressed={d === day} onClick={() => change(setPicked)(d)} className={`h-12 rounded-full font-bold transition-colors ${ja ? "font-mincho text-[17px] md:size-[52px] md:text-[19px]" : "text-[13px] md:w-[64px] md:text-[15px]"} ${d === day ? "bg-[#b9501a] text-white" : "bg-sky hover:bg-frost"}`}>{days[d].short}</button>
              ))}
            </div>
          </div>
          <Choice ja={ja} label={t.label.way} value={way} onChange={change(setWay)} options={opts(t.way)} />
          <div className="flex flex-col gap-3 md:flex-row md:gap-10">
            <Choice ja={ja} label={t.label.kind} value={kind} onChange={change(setKind)} options={opts(t.kind)} />
            <Choice ja={ja} label={t.label.time} value={time} onChange={change(setTime)} options={opts(t.time)} />
          </div>
        </div>
        <FoodMap {...map} shape="phone" className="rounded-[20px] md:hidden" />
        <FoodMap {...map} shape="mid" className="hidden rounded-[22px] md:block lg:hidden" />
        <FoodMap {...map} shape="wide" className="hidden rounded-[22px] lg:block" />
        {way === "bus" && (
          <dl className="grid grid-cols-2 gap-x-2 gap-y-3 px-3 py-5 md:grid-cols-[auto_auto_1fr] md:gap-x-14 md:px-6">
            {([[t.bus.go, t.bus.goStop, bus.go[table]], [t.bus.back, t.bus.backStop, bus.back[table]]] as const).map(([t, stop, times]) => (
              <div key={t}>
                <dt className="text-[13px] leading-5"><b className="mr-2 text-[16px]">{t}</b><span className="inline-block">{stop}</span></dt>
                <dd className="mt-1 text-[16px] font-bold tabular-nums md:text-[22px]">
                  {times.map((x, i) => <span key={x} className={`mr-2 inline-block md:mr-3 ${i === 2 ? "text-[#a8440f]" : ""}`}>{x}</span>)}
                </dd>
              </div>
            ))}
            <dd className="col-span-2 text-[14px] leading-6 md:col-span-1 md:self-center">{t.bus.note}</dd>
          </dl>
        )}
      </section>

      {shops.length === 0 && <p className="mt-6 rounded-[22px] bg-[#fffaf0] p-8 text-center font-mincho text-[18px] font-bold">{t.empty}</p>}
      <div id="food-list" className="scroll-mt-32">
        {area && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 md:mt-8">
            <p className="font-mincho text-[20px] font-bold md:text-[24px]" role="status">{t.map.area.replace("{n}", String(listed.length))}</p>
            <button type="button" onClick={() => setArea(null)} className="h-11 rounded-full border border-wood bg-[#fffaf0] px-5 text-[14px] font-bold text-wood hover:bg-wood hover:text-white">{t.map.showAll}</button>
          </div>
        )}
      </div>
      <ul className="mt-6 grid grid-cols-1 gap-4 md:mt-8 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
        {listed.map((s) => {
          return (
            <li key={s.id} id={`shop-${s.id}`} className={`group relative flex flex-col rounded-[22px] bg-[#fffaf0] p-4 shadow-soft outline outline-3 transition-[outline-color] md:p-5 ${active === s.id ? "outline-[#b9501a]" : "outline-transparent"}`}>
              <div className={`flex gap-3 ${ja ? "pr-11" : "pr-14"}`}>
                <FoodIcon icon={s.icon} className="size-[72px] shrink-0 md:size-20" />
                <div className="min-w-0">
                  <h3 className="font-mincho text-[20px] font-bold leading-snug [word-break:auto-phrase] md:text-[22px]">{s.name}</h3>
                  {s.name !== s.ja && <p lang="ja" className="text-[13px] leading-5 text-slate">{s.ja}</p>}
                  <p className="mt-0.5 text-[14px] leading-6 text-slate">{s.dishes}</p>
                  {s.confirm && <p className="mt-1.5 inline-block rounded-md bg-[#fbe3cf] px-2 py-0.5 text-[13px] font-bold leading-5 text-[#8f3a0d]">{t.confirm}</p>}
                  <p className="mt-1.5 text-[15px] font-bold leading-6 tabular-nums">
                    {s.morning && <span className="block"><span className="mr-2 text-[13px] text-[#8a6a12]">{t.slot.morning}</span>{hours(s.morning)}</span>}
                    {s.lunch && <span className="block"><span className="mr-2 text-[13px] text-[#a8440f]">{t.slot.lunch}</span>{hours(s.lunch)}</span>}
                    {s.dinner && <span className="block"><span className="mr-2 text-[13px] text-[#3f5f7a]">{t.slot.dinner}</span>{hours(s.dinner)}</span>}
                  </p>
                </div>
              </div>
              {/* 行き方の木札。日本語は縦書き */}
              <p className={`absolute right-4 top-0 flex flex-col items-center rounded-b-lg pb-2.5 pt-3 font-bold leading-none shadow-[0_2px_4px_rgba(90,60,30,0.18)] ${ja ? "w-9 font-mincho text-[15px]" : "min-w-12 px-1.5 text-[12px]"} ${plateColor[s.way]}`}>
                <span className={ja ? "[writing-mode:vertical-rl] tracking-[0.08em]" : ""}>{t.by[s.way]}</span>
                <span className={`tabular-nums ${ja ? "my-1 text-[17px]" : "my-1.5 text-[20px]"}`}>{trip(s)}</span>
                <span>{t.min}</span>
              </p>
              <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                <p className="text-[13px] leading-5 text-slate">
                  {(s.irregular || s.payNote) && <span className="block">{[s.irregular && t.irregular, s.payNote].filter(Boolean).join(ja ? "・" : ", ")}</span>}
                  {s.tel && <span className="tabular-nums">TEL {s.tel}</span>}
                </p>
                {/* カードのどこを押しても、Googleマップの店のページ（写真・口コミ・道順）が開く */}
                <a href={mapsUrl(s.ja, s.city)} target="_blank" rel="noopener noreferrer" aria-label={`${t.directions} ${t.directionsTo.replace("{name}", s.name)}`} className="flex h-11 shrink-0 items-center justify-center rounded-full border border-wood px-5 text-[14px] font-bold text-wood after:absolute after:inset-0 after:z-10 after:rounded-[22px] group-hover:bg-wood group-hover:text-white">{t.directions}</a>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-[14px] leading-7 text-slate">{t.note}</p>
    </div>
  );
}
