import Link from "next/link";
import { Photo } from "@/components/Photo";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { SkiPanorama, SkiSlope } from "@/components/SkiScene";
import { dictionaries, fmt, formatYen, htmlLang, localePath, type Locale } from "@/lib/i18n";
import { bookingRules, photos, rooms, stay } from "@/lib/site";
import { echoDay, resorts, ropeway, shuttleUrl, SKI_CHECKED, skiDate, skiDict } from "@/lib/ski";

const icon = {
  compare: <path d="M3 19 9.5 7l3.5 6 2-3 6 9ZM9.5 7l-2 4 2 1 1.700-1" />,
  bus: <path d="M5 5h14v12H5ZM5 11h14M8 17v2M16 17v2M8 14h.01M16 14h.01" />,
  tree: <path d="M12 3c2 0 3 2 2.500 4C17 8 17 10 16 11.500c2.500 1 2.500 4 1 5 .5 2-1 2.500-2.500 2.500h-5C8 19 6.500 18.500 7 16.500c-1.500-1-1.500-4 1-5C7 10 7 8 9.500 7 9 5 10 3 12 3ZM12 19v2" />,
  bed: <path d="M3 18V7M3 15h18v3M21 15v-2a3 3 0 0 0-3-3h-7v5M7 12.500h.01" />,
};

const card = "rounded-[20px] bg-white shadow-[0_10px_30px_rgba(18,58,92,0.14)]";
const H2 = ({ children, lead }: { children: React.ReactNode; lead?: string }) => (
  <div className="mb-6 text-center text-[#123a5c] md:mb-8">
    <h2 className="text-balance text-[26px] font-bold leading-snug md:text-[36px]">{children}</h2>
    {lead && <p className="mt-2 text-balance text-[15px] leading-7 text-[#35546c]">{lead}</p>}
  </div>
);

/** ヘッダーの高さ。ボタンの文字が長い言語は、折り返して2段になる分だけ高い */
const headHeight: Partial<Record<Locale, string>> = {
  en: "[--ski-head:166px] md:[--ski-head:94px]",
  vi: "[--ski-head:166px] md:[--ski-head:142px]",
};

/** スキー場ページ。文言・料金・時刻は lib/ski.ts */
export function SkiPage({ lang }: { lang: Locale }) {
  const t = skiDict[lang];
  const yen = (n: number) => formatYen(lang, n);
  const reserve = localePath(lang, "/reserve");
  const pct = { pct: bookingRules.directDiscount };
  const checked = new Intl.DateTimeFormat(htmlLang[lang], { dateStyle: "long", timeZone: "UTC", calendar: "gregory" }).format(new Date(`${SKI_CHECKED}T00:00:00Z`));
  const menu = [
    { href: "#resorts", icon: icon.compare, text: t.menu.compare },
    { href: "#bus", icon: icon.bus, text: t.menu.bus },
    { href: "#juhyo", icon: icon.tree, text: t.menu.juhyo },
    { href: reserve, icon: icon.bed, text: t.menu.rooms, main: true },
  ];
  return (
    <div className="relative isolate min-h-dvh text-[#1b3348]">
      <SiteHeader lang={lang} sub="/ski" />

      {/* ファーストビュー。下いっぱいに行き先のボタンを並べる */}
      <section className={`relative isolate flex h-[calc(100svh-var(--ski-head))] max-h-[1000px] min-h-[540px] flex-col overflow-hidden ${headHeight[lang] ?? "[--ski-head:118px] md:[--ski-head:94px]"}`}>
        <div className="relative isolate min-h-0 flex-1">
          <SkiPanorama />
          <div className="mx-auto w-full max-w-6xl px-5 pt-7 text-white md:px-6 md:pt-[6vh]">
          <p className="text-[15px] font-bold md:text-[18px]">{t.eyebrow}</p>
          <h1 className="mt-2 text-[36px] font-bold leading-[1.3] md:text-[clamp(44px,min(4.8vw,7.6svh),76px)]">
            {t.h1[0]}<br />{t.h1[1]}
          </h1>
          <p className="mt-4 text-[16px] font-bold leading-7 md:text-[20px]">{t.lead[0]}<br className="md:hidden" />{" "}{t.lead[1]}</p>
        </div>
        </div>
        <nav aria-label={t.menuLabel} className="grid grid-cols-2 gap-px bg-[#0f3553] lg:grid-cols-4">
          {menu.map((m) => (
            <Link key={m.href} href={m.href} className={`flex items-center gap-2.5 px-3 py-4 text-white transition-colors md:justify-center md:gap-4 md:px-4 md:py-7 ${m.main ? "bg-[#b9501a] hover:bg-[#9f4213]" : "bg-[#17507d] hover:bg-[#123f64]"}`}>
              <svg viewBox="0 0 24 24" className="size-7 shrink-0 md:size-10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{m.icon}</svg>
              <span className="flex min-w-0 flex-col">
                <span className="text-[13px] font-bold leading-snug sm:text-[15px] md:text-[19px]">{m.text[0]}</span>
                <span className="text-[12px] leading-snug md:text-[14px]">{fmt(m.text[1], pct)}</span>
              </span>
            </Link>
          ))}
        </nav>
      </section>

      <div className="relative isolate">
        <SkiSlope />
        <main className="mx-auto flex max-w-6xl flex-col gap-20 px-4 pt-16 md:gap-28 md:px-6 md:pt-24">
          <section id="resorts">
            <H2 lead={t.compareLead}>{t.compareTitle}</H2>
            <ul className="grid gap-5 md:grid-cols-3">
              {resorts.map((r) => {
                const d = t.resorts[r.key];
                const rows = [
                  [t.rows.ticket, r.ticket.map((n) => yen(n)).join(lang === "ja" ? "〜" : "–")],
                  [t.rows.rental, r.rental ? yen(r.rental) : t.rentalVaries],
                  [t.rows.night, t.night[r.night]],
                  [t.rows.season, `${skiDate(lang, r.from)} – ${skiDate(lang, r.to)}`],
                ];
                return (
                <li key={r.key} className={`${card} flex flex-col overflow-hidden`}>
                  <div className="bg-[#17507d] px-5 py-4 text-white">
                    <p className="text-[14px] font-bold">{d.fit}</p>
                    <h3 className="text-[21px] font-bold">{d.name}</h3>
                  </div>
                  <div className="flex flex-1 flex-col gap-4 p-5">
                    <p><span className="block text-[20px] font-bold text-[#123a5c]">{d.access}</span><span className="text-[14px] text-[#48647a]">{d.accessNote}</span></p>
                    <dl className="grid grid-cols-[auto_1fr] text-[15px]">
                      {rows.map(([k, v]) => (
                        <div key={k} className="col-span-2 flex items-baseline justify-between gap-3 border-t border-[#d5e4ee] py-2"><dt className="text-[#48647a]">{k}</dt><dd className="text-right text-[17px] font-bold tabular-nums">{v}</dd></div>
                      ))}
                    </dl>
                    {d.warn && <p className="text-[14px] font-bold text-[#a8440f]">{d.warn}</p>}
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="mt-auto flex h-12 items-center justify-center rounded-xl border-2 border-[#17507d] text-[15px] font-bold text-[#17507d]">{t.official}</a>
                  </div>
                </li>
                );
              })}
            </ul>
            <p className="mt-5 rounded-xl bg-white/80 px-4 py-3 text-balance text-center text-[14px] font-bold text-[#123a5c]">{t.weather}</p>
          </section>

          <section id="bus">
            <H2 lead={t.busLead}>{t.busTitle}</H2>
            <ol className={`${card} grid md:grid-cols-5`}>
              {t.day.map(([title, note], i) => (
                <li key={title} className={`flex items-center gap-5 px-6 py-5 md:flex-col md:items-start md:gap-1 md:py-8 ${i ? "border-t border-[#d5e4ee] md:border-l md:border-t-0" : ""}`}>
                  <span className="w-[92px] shrink-0 text-[34px] font-bold leading-none tabular-nums text-[#17507d] md:w-auto md:text-[44px]">{echoDay[i]}</span>
                  <span className="md:mt-3"><span className="block text-[18px] font-bold">{title}</span><span className="text-[14px] text-[#48647a]">{note}</span></span>
                </li>
              ))}
            </ol>
            <p className="mt-5 rounded-xl bg-white/80 px-5 py-4 text-[15px] leading-7 text-[#123a5c]">{t.busNote}</p>
            <div className={`${card} mt-5 grid gap-4 p-6 md:grid-cols-[1fr_auto] md:items-center`}>
              <p className="text-[15px] leading-7"><b className="block text-[18px] text-[#123a5c]">{t.shuttleTitle}</b>{t.shuttleBody}</p>
              <a href={shuttleUrl} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center rounded-xl bg-[#17507d] px-6 text-[15px] font-bold text-white">{t.shuttleCta}</a>
            </div>
          </section>

          <section id="juhyo">
            <H2 lead={t.juhyoLead}>{t.juhyoTitle}</H2>
            <dl className="grid gap-5 md:grid-cols-3">
              {[t.juhyo.best, t.juhyo.fare, t.juhyo.light].map((x) => x.map((s) => fmt(s, { adult: yen(ropeway.adult), child: yen(ropeway.child) }))).map(([k, v, n]) => (
                <div key={k} className={`${card} px-6 py-6 text-center`}><dt className="text-[15px] font-bold text-[#48647a]">{k}</dt><dd><span className="mt-1 block text-balance text-[24px] font-bold text-[#123a5c]">{v}</span><span className="text-[14px] text-[#48647a]">{n}</span></dd></div>
              ))}
            </dl>
          </section>

          <section className={`${card} relative grid overflow-hidden md:grid-cols-2`}>
            <Photo src={photos.onsen} alt={dictionaries[lang].onsen.alt} sizes="(min-width: 768px) 50vw, 100vw" className="h-[260px] md:h-full md:min-h-[400px]" />
            <div className="flex flex-col gap-5 p-7 md:p-12">
              <h2 className="text-[26px] font-bold leading-snug text-[#123a5c] md:text-[36px]">{t.endTitle[0]}<br />{t.endTitle[1]}</h2>
              <ul className="grid gap-1.5 text-[16px] font-bold leading-8">
                {stay.bathHours === "24h" && <li>{t.bath24}</li>}
                <li>{fmt(t.maxGuests, { n: Math.max(...rooms.map((r) => r.capacity)) })}</li>
                <li>{fmt(t.direct, pct)}</li>
              </ul>
              <Link href={reserve} className="flex h-16 items-center justify-center rounded-xl bg-[#b9501a] text-[19px] font-bold text-white hover:bg-[#9f4213]">{t.menu.rooms[0]}</Link>
            </div>
          </section>
          <p className="-mt-12 text-balance text-center text-[13px] text-[#123a5c] md:-mt-20">{fmt(t.checked, { date: checked })}</p>
        </main>
        <SiteFooter lang={lang} />
      </div>
    </div>
  );
}
