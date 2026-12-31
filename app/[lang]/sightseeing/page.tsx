import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SightsPage } from "@/components/SightsPage";
import { isLocale } from "@/lib/i18n";
import { sightAlternates, sightDict } from "@/lib/sights";

export async function generateMetadata({ params }: PageProps<"/[lang]/sightseeing">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = sightDict[lang];
  return { title: t.metaTitle, description: t.metaDesc, alternates: { canonical: `/${lang}/sightseeing`, languages: sightAlternates } };
}

export default async function LocalizedSightseeing({ params }: PageProps<"/[lang]/sightseeing">) {
  const { lang } = await params;
  if (!isLocale(lang) || lang === "ja") notFound();
  return <SightsPage lang={lang} />;
}
