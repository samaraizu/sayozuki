import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SkiPage } from "@/components/SkiPage";
import { isLocale } from "@/lib/i18n";
import { skiAlternates, skiDict } from "@/lib/ski";

export async function generateMetadata({ params }: PageProps<"/[lang]/ski">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = skiDict[lang];
  return { title: t.metaTitle, description: t.metaDesc, alternates: { canonical: `/${lang}/ski`, languages: skiAlternates } };
}

export default async function LocalizedSki({ params }: PageProps<"/[lang]/ski">) {
  const { lang } = await params;
  if (!isLocale(lang) || lang === "ja") notFound();
  return <SkiPage lang={lang} />;
}
