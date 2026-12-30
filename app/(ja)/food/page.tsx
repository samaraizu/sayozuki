import type { Metadata } from "next";
import { FoodFinder, InnDinner } from "@/components/FoodPage";
import { PageRings } from "@/components/PageRings";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

// デザイン確認用の下書き。店の位置と夜の営業は、公開の前に確かめる
export const metadata: Metadata = { title: "近くのごはん｜小夜月", robots: { index: false } };

export default function Food() {
  return (
    <div className="min-h-dvh bg-page text-navy">
      <PageRings />
      <SiteHeader lang="ja" sub="" />
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 md:gap-12 md:px-6 md:pt-14">
        <div>
          <h1 className="font-mincho text-[30px] font-bold leading-[1.4] md:text-[52px]">小夜月の近くで、<br className="md:hidden" />ごはん。</h1>
          <p className="mt-2 text-balance text-[16px] leading-8 md:text-[18px]"><span className="inline-block">行き方から選べる20軒。</span><span className="inline-block">夜は早く閉まる店が多めです。</span></p>
        </div>
        <FoodFinder />
        <InnDinner />
      </main>
      <SiteFooter lang="ja" />
    </div>
  );
}
