import type { Metadata } from "next";
import { SightsPage } from "@/components/SightsPage";
import { sightAlternates, sightDict } from "@/lib/sights";

export const metadata: Metadata = {
  title: sightDict.ja.metaTitle,
  description: sightDict.ja.metaDesc,
  alternates: { canonical: "/sightseeing", languages: sightAlternates },
};

export default function Sightseeing() {
  return <SightsPage lang="ja" />;
}
