import type { Metadata } from "next";
import { SkiPage } from "@/components/SkiPage";
import { skiAlternates, skiDict } from "@/lib/ski";

export const metadata: Metadata = {
  title: skiDict.ja.metaTitle,
  description: skiDict.ja.metaDesc,
  alternates: { canonical: "/ski", languages: skiAlternates },
};

export default function Ski() {
  return <SkiPage lang="ja" />;
}
