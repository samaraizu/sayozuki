import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FoodPage } from "@/components/FoodPage";
import { foodPublished } from "@/lib/food";
import { foodAlternates, foodText } from "@/lib/food-i18n";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/food">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = foodText[lang];
  return {
    title: t.metaTitle,
    description: t.metaDesc,
    alternates: { canonical: `/${lang}/food`, languages: foodAlternates },
    ...(foodPublished ? {} : { robots: { index: false } }),
  };
}

export default async function LocalizedFood({ params }: PageProps<"/[lang]/food">) {
  const { lang } = await params;
  if (!isLocale(lang) || lang === "ja") notFound();
  if (!foodPublished && process.env.NODE_ENV === "production") notFound();
  return <FoodPage lang={lang} />;
}
