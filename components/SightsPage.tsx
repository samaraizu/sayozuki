import Link from "next/link";
import { SightScene, subjectSide } from "@/components/SightScene";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { bookingRules } from "@/lib/site";
import { seasons, sights, town, type Sight } from "@/lib/sights";

/** 上から下へ、朝から夜へ変わる空 */
const sky: Record<Sight["key"], string> = {
  yamadera: "linear-gradient(180deg,#f6ead2 0%,#dcebea 55%,#cfe2e6 100%)",
  zao: "linear-gradient(180deg,#5fa6d6 0%,#a9d3ea 70%)",
  castle: "linear-gradient(180deg,#f3a86a 0%,#f8cf9a 60%)",
  ginzan: "linear-gradient(180deg,#1d2348 0%,#3b4274 75%)",
};

const Stamp = ({ s }: { s: Sight }) => (
  <p className="absolute -top-px right-6 flex w-11 justify-center rounded-b-xl bg-[#b9501a] pb-3 pt-4 font-mincho text-[19px] font-bold leading-none text-white md:right-9 md:w-13 md:text-[22px]"><span className="[writing-mode:vertical-rl]">{s.time}</span></p>
);

function Stop({ s }: { s: Sight }) {
  const right = subjectSide(s.key) === "right";
  return (
    <section id={s.key} className="relative isolate md:flex md:min-h-[720px] md:items-center" style={{ background: sky[s.key] }}>
      <SightScene name={s.key} className="h-[300px] w-full md:absolute md:inset-0 md:-z-10 md:h-full" />
      <div className={`mx-auto flex w-full max-w-[1280px] px-4 pb-12 md:px-8 md:py-16 ${right ? "md:justify-start" : "md:justify-end"}`}>
        <article className="relative -mt-8 w-full rounded-[24px] bg-[#fffaf0] p-6 text-navy shadow-[0_18px_40px_rgba(30,25,40,0.22)] md:mt-0 md:w-[540px] md:p-9">
          <Stamp s={s} />
          <h2 className="pr-16 font-mincho text-[32px] font-bold leading-tight md:text-[44px]">{s.name}</h2>
          <p className="mt-2 pr-14 text-[17px] font-bold leading-7 text-[#8f3a0d] [word-break:auto-phrase] md:text-[19px]">{s.hook}</p>
          <p className="mt-3 text-[15px] leading-7 md:text-[16px] md:leading-8">{s.body}</p>
          <p className="mt-4 rounded-2xl bg-[#efe3cd] px-5 py-3.5"><b className="block text-[19px] md:text-[21px]">{s.how[0]}</b><span className="text-[14px] text-slate">{s.how[1]}</span></p>
          <dl className="mt-3 text-[15px]">
            {s.facts.map(([k, v]) => <div key={k} className="flex items-baseline justify-between gap-4 border-b border-[#e4d3b8] py-2.5"><dt className="shrink-0 text-slate">{k}</dt><dd className="text-right font-bold tabular-nums [word-break:auto-phrase]">{v}</dd></div>)}
          </dl>
          <p className="mt-3.5 text-[14px] leading-6 text-slate">{s.tip}</p>
        </article>
      </div>
    </section>
  );
}

export function SightsPage() {
  const [yama, zao, castle, ginzan] = sights;
  return (
    <div className="relative isolate min-h-dvh bg-[#f6ead2] text-navy">
      <SiteHeader lang="ja" sub="/ski" />
      <div className="mx-auto max-w-[1280px] px-4 pb-8 pt-8 md:px-8 md:pb-14 md:pt-16">
        <h1 className="font-mincho text-[36px] font-bold leading-[1.35] md:text-[68px]"><span className="inline-block">朝に出て、</span><span className="inline-block">月が出るころ帰る。</span></h1>
        <p className="mt-3 text-[16px] leading-8 [word-break:auto-phrase] md:text-[20px]">かみのやま温泉の小夜月から、日帰りで行ける山形の名所です。車がなくても行けます。</p>
        <nav aria-label="行き先" className="mt-6 grid grid-cols-2 gap-2.5 md:mt-9 md:grid-cols-4 md:gap-4">
          {sights.map((s) => (
            <a key={s.key} href={`#${s.key}`} className="group overflow-hidden rounded-[20px] bg-[#fffaf0] shadow-soft">
              <span className="block h-[84px] overflow-hidden md:h-[150px]" style={{ background: sky[s.key] }}><SightScene name={s.key} className="size-full transition-transform duration-500 group-hover:scale-105" /></span>
              <span className="block px-3.5 py-3 md:px-5 md:py-4"><b className="block font-mincho text-[18px] leading-snug md:text-[23px]">{s.name}</b><span className="text-[13px] text-slate md:text-[15px]">{s.how[0]}</span></span>
            </a>
          ))}
        </nav>
      </div>
      <main>
        <Stop s={yama} /><Stop s={zao} /><Stop s={castle} />
        <section className="bg-[linear-gradient(180deg,#e9a57c_0%,#8f5f73_60%,#1d2348_100%)] px-4 py-14 md:px-8 md:py-24">
          <div className="mx-auto grid max-w-[1216px] gap-5 md:grid-cols-2 md:gap-6">
            <div className="rounded-[24px] bg-[#fffaf0] p-6 md:p-9">
              <h2 className="font-mincho text-[25px] font-bold md:text-[32px]">上山の町で、もうひとつ</h2>
              <ul className="mt-3">{town.map((x) => <li key={x.name} className="border-b border-[#e4d3b8] py-3.5 last:border-0"><b className="block text-[18px]">{x.name}</b><span className="block text-[15px] leading-7">{x.what}</span><span className="text-[14px] text-slate">{x.fact}</span></li>)}</ul>
              <Link href="/food" className="mt-3 flex h-13 items-center justify-center rounded-2xl border-2 border-wood py-3 text-[16px] font-bold text-wood hover:bg-wood hover:text-white">お食事とカフェの地図を見る</Link>
            </div>
            <div className="rounded-[24px] bg-[#fffaf0] p-6 md:p-9">
              <h2 className="font-mincho text-[25px] font-bold md:text-[32px]">行く月で選ぶ</h2>
              <dl className="mt-3">{seasons.map((x) => <div key={x.when} className="flex items-baseline gap-5 border-b border-[#e4d3b8] py-3.5 last:border-0"><dt className="w-[92px] shrink-0 font-mincho text-[21px] font-bold text-[#8f3a0d] tabular-nums md:text-[24px]">{x.when}</dt><dd className="text-[16px] font-bold leading-7">{x.what}</dd></div>)}</dl>
            </div>
          </div>
        </section>
        <Stop s={ginzan} />
        <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#e6eaf6_0%,#20264d_0%,#151a38_100%)] px-4 pb-24 pt-20 text-center text-white md:pb-36 md:pt-28">
          <span aria-hidden className="mx-auto mb-8 block size-24 rounded-full bg-[#ffe9ae] shadow-[0_0_80px_24px_rgba(255,233,174,0.35)] md:size-32" />
          <h2 className="font-mincho text-[30px] font-bold leading-snug md:text-[48px]">おかえりなさい。<br className="md:hidden" />あとは、温泉だけ。</h2>
          <p className="mt-3 text-[16px] leading-8 [word-break:auto-phrase] md:text-[18px]">小夜月の温泉は24時間。遅く帰った夜も、ゆっくり温まれます。</p>
          <Link href="/reserve" className="mx-auto mt-7 flex h-16 max-w-[380px] items-center justify-center rounded-2xl bg-[#b9501a] text-[18px] font-bold hover:bg-[#9f4213]">空室を見る（公式なら{bookingRules.directDiscount}%オフ）</Link>
        </section>
      </main>
      <SiteFooter lang="ja" />
    </div>
  );
}
