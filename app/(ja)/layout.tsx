import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { dictionaries } from "@/lib/i18n";
import { ClarityScript } from "@/components/Clarity";
import { GtmNoscript, GtmScript } from "@/components/Gtm";
import { fontVariables } from "@/lib/fonts";
import { gaId } from "@/lib/analytics";
import { photos, site } from "@/lib/site";
import "../globals.css";

const t = dictionaries.ja;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: t.meta.title,
  description: t.meta.description,
  openGraph: { title: t.meta.title, description: t.meta.description, locale: "ja_JP", type: "website", images: [{ url: photos.og, width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`${fontVariables} antialiased`}>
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
