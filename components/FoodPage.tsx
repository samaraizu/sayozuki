import Link from "next/link";
import { FoodFinder, type LocalShop } from "@/components/FoodFinder";
import { PageRings } from "@/components/PageRings";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { foodShops, iconOf } from "@/lib/food";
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
    icon: iconOf({ kind: s.kind, dish }),
    dishes: dish.map((d) => dishText(lang, d)).join(ja ? "・" : ", "),
    payNote: pay && payText(lang, pay),
  }));
  return (
    <div className="min-h-dvh bg-page text-navy">
      <PageRings />
      <SiteHeader lang={lang} sub="/food" />
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 md:gap-12 md:px-6 md:pt-14">
        <div>
          <h1 className="font-mincho text-[30px] font-bold leading-[1.4] md:text-[52px]">{t.h1}</h1>
          <p className="mt-2 text-balance text-[16px] leading-8 md:text-[18px]"><span className="inline-block">{fmt(t.lead[0], { n: shops.length })}</span>{" "}<span className="inline-block">{t.lead[1]}</span></p>
        </div>
        <FoodFinder t={t} all={shops} days={days} ja={ja} />
        <InnDinner lang={lang} />
      </main>
      <SiteFooter lang={lang} />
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
