import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FoodPage } from "@/components/FoodPage";
import { foodPublished } from "@/lib/food";
import { foodAlternates, foodText } from "@/lib/food-i18n";

export const metadata: Metadata = {
  title: foodText.ja.metaTitle,
  description: foodText.ja.metaDesc,
  alternates: { canonical: "/food", languages: foodAlternates },
  // 公開するまでは検索に出さない
  ...(foodPublished ? {} : { robots: { index: false } }),
};

export default function Food() {
  if (!foodPublished && process.env.NODE_ENV === "production") notFound();
  return <FoodPage lang="ja" />;
}
