import Link from "next/link";
import { FoodFinder, type LocalShop } from "@/components/FoodFinder";
import { PageRings } from "@/components/PageRings";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { foodShops } from "@/lib/food";
import { dishText, foodText, payText } from "@/lib/food-i18n";
import { fmt, formatYen, htmlLang, localePath, type Locale } from "@/lib/i18n";
import { meals } from "@/lib/site";

/** 近くのごはんのページ。店は lib/food.ts、文言は lib/food-i18n.ts */
export function FoodPage({ lang }: { lang: Locale }) {
  const t = foodText[lang];
  const ja = lang === "ja";
  // 2026-11-01 は日曜
  const days = Array.from({ length: 7 }, (_, i) => {
    const name = (weekday: "short" | "long") => new Intl.DateTimeFormat(htmlLang[lang], { weekday, timeZone: "UTC" }).format(new Date(Date.UTC(2026, 10, 1 + i)));
    return { short: name("short"), long: name("long") };
  });
  const shops: LocalShop[] = foodShops.map(({ dish, pay, ...s }) => ({
    ...s,
    ja: s.name,
    name: ja ? s.name : s.roman,
    dishes: dish.map((d) => dishText(lang, d)).join(ja ? "・" : ", "),
    payNote: pay && payText(lang, pay),
  }));
  return (
    <div className="min-h-dvh bg-page text-navy">
      <PageRings />
      <SiteHeader lang={lang} sub="/food" />
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 md:gap-12 md:px-6 md:pt-14">
        <div className="flex flex-col-reverse gap-6 md:flex-row md:items-center md:justify-between md:gap-12">
          <div>
            <h1 className="font-mincho text-[30px] font-bold leading-[1.4] md:text-[52px]">{t.h1[0]}<br />{t.h1[1]}</h1>
            <p className="mt-2 text-balance text-[16px] leading-8 md:text-[18px]"><span className="inline-block">{fmt(t.lead[0], { n: shops.length })}</span>{" "}<span className="inline-block">{t.lead[1]}</span></p>
          </div>
          <Noren className="mx-3 md:mr-6 md:w-[430px] md:shrink-0" />
        </div>
        <FoodFinder t={t} all={shops} days={days} ja={ja} />
        <InnDinner lang={lang} />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}

/** ページの頭にかける暖簾 */
function Noren({ className = "" }: { className?: string }) {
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
function InnDinner({ lang }: { lang: Locale }) {
  const t = foodText[lang].inn;
  return (
    <section className="flex flex-col gap-5 rounded-[32px] bg-sky p-6 md:flex-row md:items-center md:justify-between md:p-10">
      <div>
        <h2 className="font-mincho text-[22px] font-bold md:text-[28px]">{t.title}</h2>
        <p className="mt-2 text-[15px] leading-7">{fmt(t.body, { dinner: formatYen(lang, meals.dinner), breakfast: formatYen(lang, meals.breakfast) })}</p>
      </div>
      <Link href={localePath(lang, "/reserve")} className="flex h-14 shrink-0 items-center justify-center rounded-2xl bg-wood px-8 text-[16px] font-bold text-white shadow-cta hover:bg-wood-deep">{t.cta}</Link>
    </section>
  );
}
