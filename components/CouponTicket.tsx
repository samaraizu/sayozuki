import { fmt, type Dict } from "@/lib/i18n";
import { bookingRules } from "@/lib/site";

/** 公式サイト限定クーポン（いつでも自動で付く）と早割の券。early はご到着日が早割の対象のとき true */
export function CouponTicket({ t, wide = false, early = false }: { t: Dict; wide?: boolean; early?: boolean }) {
  const b = t.book;
  const { directDiscount, earlyBird } = bookingRules;
  return (
    <div className="flex overflow-hidden rounded-[18px] bg-white shadow-soft ring-1 ring-wood/25">
      <p className="relative flex w-[104px] shrink-0 flex-col items-center justify-center bg-wood px-2 py-4 text-center text-white md:w-[132px]">
        <span className="text-[11px] font-bold leading-tight md:text-[12px]">{b.couponOnly}</span>
        <span className="mt-1 whitespace-nowrap font-bold leading-none tabular-nums">
          <span className="text-[34px] md:text-[42px]">{directDiscount}</span>
          <span className="text-[15px]">%OFF</span>
        </span>
        {/* 切り取り線 */}
        <span aria-hidden className="absolute inset-y-2 -right-px border-r-2 border-dashed border-white" />
      </p>
      <div className={`flex min-w-0 flex-1 flex-col justify-center gap-2 px-4 py-3.5 md:px-5 ${wide ? "lg:flex-row lg:items-center lg:justify-between lg:gap-6" : ""}`}>
        <div>
          <p className="text-balance text-[15px] font-bold leading-snug [&:lang(ko)]:break-keep md:text-[16px]">{b.couponTitle}</p>
          <p className="mt-1 text-[12px] leading-5 text-slate">{b.couponBody}</p>
        </div>
        <p className={`flex items-center gap-2 self-start rounded-xl px-3 py-1.5 text-[12px] font-bold leading-snug lg:self-auto ${early ? "bg-wood text-white" : "bg-kinari text-umber"} ${wide ? "" : "lg:self-start"}`} aria-live="polite">
          {fmt(b.earlyOffer, { days: earlyBird.daysBefore, pct: earlyBird.pct })}
          {early && <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] text-wood-deep">{b.earlyOn}</span>}
        </p>
      </div>
    </div>
  );
}
