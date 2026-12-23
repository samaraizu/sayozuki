import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { notFound } from "next/navigation";
import { dictionaries, foreignLocales, htmlLang, isLocale, languageAlternates, pathFor } from "@/lib/i18n";
import { ClarityScript } from "@/components/Clarity";
import { GtmNoscript, GtmScript } from "@/components/Gtm";
import { fontVariables } from "@/lib/fonts";
import { gaId } from "@/lib/analytics";
import { photos, site } from "@/lib/site";
import "../globals.css";

export function generateStaticParams() {
  return foreignLocales.map((lang) => ({ lang }));
}

export const dynamicParams = false;

const ogLocale = { en: "en_US", zh: "zh_CN", vi: "vi_VN", th: "th_TH", ko: "ko_KR" } as Record<string, string>;

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = dictionaries[lang];
  return {
    metadataBase: new URL(site.url),
    title: t.meta.title,
    description: t.meta.description,
    alternates: { canonical: pathFor(lang), languages: languageAlternates },
    openGraph: { title: t.meta.title, description: t.meta.description, locale: ogLocale[lang], type: "website", images: [{ url: photos.og, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang) || lang === "ja") notFound();
  return (
    <html lang={htmlLang[lang]} className={`${fontVariables} antialiased`}>
      <body>
        <GtmNoscript />
        <GtmScript />
        <ClarityScript />
        {children}
      </body>
      {gaId && <GoogleAnalytics gaId={gaId} />}
    </html>
  );
}
