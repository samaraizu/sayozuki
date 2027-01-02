import Link from "next/link";
import { FilmScene, SightScene, subjectSide, type SightKey } from "@/components/SightScene";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { mapsUrl } from "@/lib/food";
import { fmt, htmlLang, localePath, type Locale } from "@/lib/i18n";
import { films, sightDict, sightMap, sightOrder, sightUrl, sightVars, SIGHTS_CHECKED } from "@/lib/sights";
import { bookingRules, stay } from "@/lib/site";
import { skiDict } from "@/lib/ski";

/** 上から下へ、朝から夜へ変わる空 */
export const sky: Record<SightKey, string> = {
  yamadera: "linear-gradient(180deg,#f6ead2 0%,#dcebea 55%,#cfe2e6 100%)",
  zao: "linear-gradient(180deg,#5fa6d6 0%,#a9d3ea 70%)",
  castle: "linear-gradient(180deg,#f3a86a 0%,#f8cf9a 60%)",
  ginzan: "linear-gradient(180deg,#1d2348 0%,#3b4274 75%)",
};
/** 文節の途中で折り返さない */
const phrase = "[word-break:auto-phrase] [&:lang(ko)]:break-keep";
const outline = "flex min-h-12 flex-1 items-center justify-center rounded-2xl border-2 border-wood px-4 py-2 text-center text-[15px] font-bold leading-tight text-wood transition-colors hover:bg-wood hover:text-white";
const panel = "rounded-[24px] bg-[#fffaf0] p-6 md:p-9";
const ext = { target: "_blank", rel: "noopener noreferrer" };

function Stop({ k, lang }: { k: SightKey; lang: Locale }) {
  const t = sightDict[lang];
  const s = t.stops[k];
  const v = sightVars(lang);
  const right = subjectSide(k) === "right";
  // 縦書きの札は日本語だけ
  const vertical = lang === "ja";
  return (
    <section id={k} aria-labelledby={`${k}-title`} className="relative isolate scroll-mt-24 md:flex md:min-h-[720px] md:items-center" style={{ background: sky[k] }}>
      <SightScene name={k} className="h-[300px] w-full md:absolute md:inset-0 md:-z-10 md:h-full" />
      <div className={`mx-auto flex w-full max-w-[1280px] px-4 pb-12 md:px-8 md:py-16 ${right ? "md:justify-start" : "md:justify-end"}`}>
        <article className={`relative -mt-8 w-full rounded-[24px] bg-[#fffaf0] p-6 text-navy shadow-[0_18px_40px_rgba(30,25,40,0.22)] md:mt-0 md:w-[540px] md:p-9 ${vertical ? "" : "pt-14 md:pt-16"}`}>
          {vertical ? (
            <p className="absolute -top-px right-6 flex w-11 justify-center rounded-b-xl bg-[#b9501a] pb-3 pt-4 font-mincho text-[19px] font-bold leading-none text-white md:right-9 md:w-13 md:text-[22px]"><span className="[writing-mode:vertical-rl]">{s.time}</span></p>
          ) : (
            <p className="absolute -top-px left-6 rounded-b-xl bg-[#b9501a] px-4 pb-2 pt-2.5 text-[15px] font-bold leading-none text-white md:left-9">{s.time}</p>
          )}
          <h2 id={`${k}-title`} className={`font-mincho text-[30px] font-bold leading-tight md:text-[42px] ${vertical ? "pr-14" : ""} ${phrase}`}>{s.name}</h2>
          <p className={`mt-2 text-[17px] font-bold leading-7 text-[#8f3a0d] md:text-[19px] ${vertical ? "pr-14" : ""} ${phrase}`}>{s.hook}</p>
          <p className={`mt-3 text-[15px] leading-7 md:text-[16px] md:leading-8 ${phrase}`}>{s.body}</p>
          <p className={`mt-4 rounded-2xl bg-[#efe3cd] px-5 py-3.5 ${phrase}`}><b className="block text-[18px] leading-snug md:text-[21px]">{s.how[0]}</b><span className="mt-1 block text-[14px] leading-6 text-slate">{fmt(s.how[1], v)}</span></p>
          <dl className="mt-3 text-[15px]">
            {s.facts.map(([a, b]) => <div key={a} className="flex items-baseline justify-between gap-5 border-b border-[#e4d3b8] py-2.5"><dt className={`max-w-[48%] shrink-0 text-slate ${phrase}`}>{a}</dt><dd className={`text-right font-bold tabular-nums ${phrase}`}>{fmt(b, v)}</dd></div>)}
          </dl>
          <p className={`mt-3.5 text-[14px] leading-6 text-slate ${phrase}`}>{fmt(s.tip, v)}</p>
          <p className="mt-5 flex gap-2.5">
            <a href={sightUrl[k]} {...ext} className={outline}>{t.official}</a>
            <a href={mapsUrl(...sightMap[k])} {...ext} className={outline}>{t.map}</a>
          </p>
          {k === "zao" && <p className="mt-2.5 flex"><Link href={localePath(lang, "/ski")} className={outline}>{t.ski}</Link></p>}
        </article>
      </div>
    </section>
  );
}

/** 観光ページ。朝から夜へ、下に進むほど空が暮れる。文言・料金・時刻は lib/sights.ts */
export function SightsPage({ lang }: { lang: Locale }) {
  const t = sightDict[lang];
  const v = sightVars(lang);
  const [roomsLabel, roomsNote] = skiDict[lang].menu.rooms;
  const cjk = lang === "ja" || lang === "zh";
  const gap = cjk ? "" : " ";
  const checked = new Intl.DateTimeFormat(htmlLang[lang], { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${SIGHTS_CHECKED}T00:00:00Z`));
  return (
    <div className="relative isolate min-h-dvh bg-[#f6ead2] text-navy">
      <SiteHeader lang={lang} sub="/sightseeing" />
      <main>
        <div className="mx-auto max-w-[1280px] px-4 pb-8 pt-8 md:px-8 md:pb-14 md:pt-16">
          <h1 className={`font-mincho text-[36px] font-bold leading-[1.35] ${cjk ? "md:text-[68px]" : "md:text-[58px]"}`}><span className="inline-block">{t.h1[0]}</span>{gap}<span className="inline-block">{t.h1[1]}</span></h1>
          <p className={`mt-3 text-[16px] leading-8 md:text-[20px] ${phrase}`}>{t.lead}</p>
          <nav aria-label={t.navLabel} className="mt-6 grid grid-cols-2 gap-2.5 md:mt-9 md:grid-cols-4 md:gap-4">
            {sightOrder.map((k) => (
              <a key={k} href={`#${k}`} className="group overflow-hidden rounded-[20px] bg-[#fffaf0] shadow-soft">
                <span className="block h-[84px] overflow-hidden md:h-[150px]" style={{ background: sky[k] }}><SightScene name={k} className="size-full transition-transform duration-500 group-hover:scale-105" /></span>
                <span className={`block px-3.5 py-3 md:px-5 md:py-4 ${phrase}`}><b className="block font-mincho text-[18px] leading-snug md:text-[23px]">{t.stops[k].name}</b><span className="mt-0.5 block text-[13px] leading-5 text-slate md:text-[15px]">{t.stops[k].how[0]}</span></span>
              </a>
            ))}
          </nav>
        </div>
        <Stop k="yamadera" lang={lang} />
        <Stop k="zao" lang={lang} />
        <Stop k="castle" lang={lang} />
        <section className="bg-[linear-gradient(180deg,#e9a57c_0%,#8f5f73_38%,#2b2440_70%,#1d2348_100%)] px-4 py-14 md:px-8 md:py-24">
          <div className="mx-auto max-w-[1216px]">
            <div className="grid gap-5 md:grid-cols-2 md:gap-6">
              <div className={panel}>
                <h2 className={`font-mincho text-[25px] font-bold leading-snug md:text-[32px] ${phrase}`}>{t.townTitle}</h2>
                <ul className="mt-3">{t.town.map(([n, w, f]) => <li key={n} className={`border-b border-[#e4d3b8] py-3.5 last:border-0 ${phrase}`}><b className="block text-[18px]">{n}</b><span className="block text-[15px] leading-7">{w}</span><span className="block text-[14px] leading-6 text-slate">{fmt(f, v)}</span></li>)}</ul>
                <p className="mt-3 flex"><Link href={localePath(lang, "/food")} className={outline}>{t.food}</Link></p>
              </div>
              <div className={panel}>
                <h2 className={`font-mincho text-[25px] font-bold leading-snug md:text-[32px] ${phrase}`}>{t.monthsTitle}</h2>
                <dl className="mt-3">{t.months.map(([m, w]) => <div key={m} className="flex items-baseline gap-4 border-b border-[#e4d3b8] py-3.5 last:border-0"><dt className="w-[104px] shrink-0 whitespace-nowrap font-mincho text-[19px] font-bold text-[#8f3a0d] tabular-nums md:text-[23px]">{m}</dt><dd className={`text-[16px] font-bold leading-7 ${phrase}`}>{w}</dd></div>)}</dl>
              </div>
            </div>

            <div id="films" className="scroll-mt-24 pt-20 text-white md:pt-32">
              <h2 className={`font-mincho text-[30px] font-bold leading-snug md:text-[46px] ${phrase}`}>{t.filmTitle}</h2>
              <p className={`mt-2 text-[16px] leading-8 md:text-[18px] ${phrase}`}>{t.filmLead}</p>
              <ul className="mt-7 grid gap-9 md:mt-10 md:grid-cols-3 md:gap-7">
                {films.map(({ key, year, map }, i) => {
                  const [title, place, body] = t.films[i];
                  return (
                    <li key={key} className="flex flex-col">
                      <div className="overflow-hidden rounded-md border-[6px] border-[#0f0d18] shadow-[0_0_60px_rgba(255,214,140,0.28)]"><FilmScene name={key} /></div>
                      <h3 className={`mt-5 font-mincho text-[23px] font-bold leading-snug md:text-[25px] ${phrase}`}>{title} <span className="whitespace-nowrap text-[16px] font-normal tabular-nums text-[#ffd9a3]">{year}</span></h3>
                      <p className={`mt-1 text-[15px] font-bold leading-7 text-[#ffd9a3] ${phrase}`}>{place}</p>
                      <p className={`mb-4 mt-1.5 text-[15px] leading-7 ${phrase}`}>{body}</p>
                      <a href={mapsUrl(...map)} {...ext} aria-label={`${t.map}: ${place}`} className="mt-auto flex h-12 items-center justify-center rounded-2xl border-2 border-white/80 text-[15px] font-bold transition-colors hover:bg-white hover:text-[#1d2348]">{t.map}</a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>
        <Stop k="ginzan" lang={lang} />
        <section className="bg-[linear-gradient(180deg,#20264d_0%,#151a38_100%)] px-4 pb-20 pt-20 text-center text-white md:pb-28 md:pt-28">
          <span aria-hidden className="mx-auto mb-8 block size-24 rounded-full bg-[#ffe9ae] shadow-[0_0_80px_24px_rgba(255,233,174,0.35)] md:size-32" />
          <h2 className="font-mincho text-[30px] font-bold leading-snug md:text-[48px]"><span className="inline-block">{t.endTitle[0]}</span>{gap}<span className="inline-block">{t.endTitle[1]}</span></h2>
          <p className={`mx-auto mt-3 max-w-[720px] text-balance text-[16px] leading-8 md:text-[18px] ${phrase}`}>{fmt(t.endBody, { bathTo: stay.bathHours.to })}</p>
          <Link href={localePath(lang, "/reserve")} className="mx-auto mt-7 flex min-h-[68px] max-w-[380px] flex-col items-center justify-center rounded-2xl bg-[#b9501a] px-5 py-2.5 leading-snug transition-colors hover:bg-[#9f4213]"><b className="text-[19px]">{roomsLabel}</b><span className="text-[14px]">{fmt(roomsNote, { pct: bookingRules.directDiscount })}</span></Link>
          <p className={`mx-auto mt-12 max-w-[720px] text-balance text-[13px] leading-6 text-white/80 ${phrase}`}>{fmt(t.checked, { date: checked })}</p>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}

/** トップページからの入口。いちばん名前の通った銀山温泉の夜景を見せる */
export function SightsTeaser({ lang }: { lang: Locale }) {
  const { title, body, cta } = sightDict[lang].teaser;
  return (
    <section aria-labelledby="sights-title" className="relative isolate overflow-hidden rounded-[32px]" style={{ background: sky.ginzan }}>
      <SightScene name="ginzan" className="absolute inset-x-0 bottom-0 -z-10 h-[62%] w-full md:h-full" />
      <Link href={localePath(lang, "/sightseeing")} className="group flex min-h-[440px] flex-col items-start gap-3 p-6 text-white md:ml-auto md:min-h-[480px] md:w-[46%] md:justify-center md:p-12">
        <h2 id="sights-title" className={`text-balance text-[26px] font-bold leading-snug md:text-[34px] ${phrase}`}>{title}</h2>
        <p className={`text-[15px] font-bold leading-7 ${phrase}`}>{body}</p>
        <span className="mt-1 flex h-12 items-center rounded-2xl bg-white px-6 text-[15px] font-bold text-[#1d2348] transition-colors group-hover:bg-[#e6eaf6]">{cta} →</span>
      </Link>
    </section>
  );
}
