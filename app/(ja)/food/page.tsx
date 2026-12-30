import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FoodFinder, InnDinner, Noren } from "@/components/FoodPage";
import { PageRings } from "@/components/PageRings";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { foodPublished } from "@/lib/food";

// デザイン確認用の下書き。店の位置と夜の営業は、公開の前に確かめる
export const metadata: Metadata = { title: "近くのごはん｜小夜月", robots: { index: false } };

export default function Food() {
  if (!foodPublished && process.env.NODE_ENV === "production") notFound();
  return (
    <div className="min-h-dvh bg-page text-navy">
      <PageRings />
      <SiteHeader lang="ja" sub="" />
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 md:gap-12 md:px-6 md:pt-14">
        <div className="flex flex-col-reverse gap-6 md:flex-row md:items-center md:justify-between md:gap-12">
          <div>
            <h1 className="font-mincho text-[30px] font-bold leading-[1.4] md:text-[52px]">小夜月の近くで、<br />ごはん。</h1>
            <p className="mt-2 text-balance text-[16px] leading-8 md:text-[18px]"><span className="inline-block">歩いて、バスで、車で行ける20軒。</span><span className="inline-block">夜は早く閉まる店が多めです。</span></p>
          </div>
          <Noren className="mx-3 md:mr-6 md:w-[430px] md:shrink-0" />
        </div>
        <FoodFinder />
        <InnDinner />
      </main>
      <SiteFooter lang="ja" />
    </div>
  );
}
