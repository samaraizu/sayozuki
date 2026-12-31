import type { Metadata } from "next";
import { SightsPage } from "@/components/SightsPage";

// デザイン確認中。公開するときに noindex を外し、サイトマップとトップページからつなぐ
export const metadata: Metadata = { title: "かみのやま温泉から日帰りで行く、山形の名所｜湯の宿 小夜月", robots: { index: false, follow: false } };

export default function Sightseeing() {
  return <SightsPage />;
}
