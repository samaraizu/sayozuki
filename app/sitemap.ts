import type { MetadataRoute } from "next";
import { foodPublished } from "@/lib/food";
import { foodAlternates } from "@/lib/food-i18n";
import { foreignLocales, htmlLang, localePath, pathFor } from "@/lib/i18n";
import { products, shop } from "@/lib/shop";
import { sightAlternates } from "@/lib/sights";
import { site } from "@/lib/site";
import { skiAlternates } from "@/lib/ski";
import { shopUrl } from "@/lib/urls";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    (["ja", ...foreignLocales] as const).map((l) => [htmlLang[l], `${site.url}${pathFor(l) === "/" ? "" : pathFor(l)}`]),
  );
  return [
    { url: site.url, alternates: { languages } },
    ...foreignLocales.map((l) => ({ url: `${site.url}${pathFor(l)}`, alternates: { languages } })),
    // 予約ページ（空室カレンダー）
    ...(["ja", ...foreignLocales] as const).map((l) => ({ url: `${site.url}${localePath(l, "/reserve")}` })),
    // スキー場ページ
    ...(["ja", ...foreignLocales] as const).map((l) => ({
      url: `${site.url}${localePath(l, "/ski")}`,
      alternates: { languages: Object.fromEntries(Object.entries(skiAlternates).map(([k, p]) => [k, `${site.url}${p}`])) },
    })),
    // 観光ページ
    ...(["ja", ...foreignLocales] as const).map((l) => ({
      url: `${site.url}${localePath(l, "/sightseeing")}`,
      alternates: { languages: Object.fromEntries(Object.entries(sightAlternates).map(([k, p]) => [k, `${site.url}${p}`])) },
    })),
    // 近くのごはんページ（公開するまで載せない）
    ...(foodPublished ? (["ja", ...foreignLocales] as const) : []).map((l) => ({
      url: `${site.url}${localePath(l, "/food")}`,
      alternates: { languages: Object.fromEntries(Object.entries(foodAlternates).map(([k, p]) => [k, `${site.url}${p}`])) },
    })),
    // お問い合わせページ
    ...(["ja", ...foreignLocales] as const).map((l) => ({ url: `${site.url}${localePath(l, "/contact")}` })),
    // サブドメインに分けていないときは shopUrl が /shop〜 を返すので、宿のURLを前に付ける
    // お取り寄せは販売を始めるまで載せない（lib/shop.ts の shop.open）
    ...(shop.open ? ["/", ...products.map((p) => `/${p.id}`), "/legal"] : []).map((p) => {
      const u = shopUrl(p);
      return { url: u.startsWith("http") ? u : `${site.url}${u}` };
    }),
  ];
}
