import { ContactLink } from "@/components/ContactLink";
import { site } from "@/lib/site";

/** 公式LINEで問い合わせるボタン（友だち追加の画面が開く）。URL は lib/site.ts の lineUrl（空なら何も出さない） */
export function LineLink({ label, place, className = "" }: { label: string; place: "top" | "contact"; className?: string }) {
  if (!site.lineUrl) return null;
  return (
    <ContactLink
      method="line"
      place={place}
      href={site.lineUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`flex h-12 shrink-0 items-center justify-center gap-2.5 rounded-2xl border border-[#06C755] bg-white px-6 text-[15px] font-bold text-navy transition-colors hover:bg-[#06C755]/10 ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="#06C755" aria-hidden>
        <path d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.5.1.6.4.5.8l-.3 1.7c0 .5.3.8.9.5 3.2-1.7 6.9-4.3 8.8-6.6C21.4 13.9 22 12.5 22 11c0-4.4-4.5-8-10-8Z" />
      </svg>
      {label}
    </ContactLink>
  );
}
