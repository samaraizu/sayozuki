import Image from "next/image";
import { ContactLink } from "@/components/ContactLink";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Mascot, Sparkle } from "@/components/Mascot";
import { dictionaries, fmt, localePath, type Locale } from "@/lib/i18n";
import { innExtras } from "@/lib/inn-extras";
import { intlPhone, site, telHref } from "@/lib/site";

/** 受話器のアイコン */
export function PhoneIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}

/** 三日月。客室オーダーのロゴと同じ形 */
export function Moon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden>
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
    </svg>
  );
}

/**
 * 宿のHPのヘッダー。生成りの地に、苔色の丸い屋号印。
 * 画面上に追従し、半透明＋ぼかしで下の写真や帯が透けて見える
 * onTop：トップページの中なら #about などのページ内リンク、ほかのページからはトップへ戻るリンクにする
 */
export function SiteHeader({ lang, onTop = false, sub = "" }: { lang: Locale; onTop?: boolean; sub?: string }) {
  const t = dictionaries[lang];
  const home = localePath(lang);
  const at = (hash: string) => (onTop ? hash : `${home}${hash}`);
  const extras = innExtras[lang];
  const phone = lang === "ja" ? site.tel : intlPhone(site.tel);
  const nav: (readonly [string, string])[] = [
    [at("#about"), t.nav.about],
    [at("#onsen"), t.nav.onsen],
    [at("#rooms"), t.nav.rooms],
    [at("#price"), t.nav.price],
    // よくある質問はいま日本語だけ（lib/inn-extras.ts）
    ...(extras ? [[at("#faq"), extras.faq.nav] as const] : []),
    [at("#access"), t.nav.access],
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-frost/70 bg-cream/70 text-navy backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 pt-4 pb-3 md:px-6 md:py-5">
        <a href={onTop ? "#top" : home} className="flex items-center">
          {/* 横組みのロゴ（マスコット＋「湯の宿 小夜月」）。原画は public/images/logo/（ヘッダー用は余白を詰めた logo-header.svg） */}
          <Image
            src="/images/logo/logo-header.svg"
            alt={`湯の宿 ${site.name}`}
            width={662}
            height={250}
            priority
            unoptimized
            className="h-11 w-auto md:h-[52px]"
          />
        </a>
        <div className="flex items-center gap-2 md:order-2">
          <LanguageSwitcher lang={lang} sub={sub} />
          {/* 電話。スマホ幅ではヘッダーが2段に崩れるので出さない（トップの検索の下に番号がある）。広い画面では番号も出す */}
          <ContactLink
            method="tel"
            place="header"
            href={telHref(site.tel)}
            aria-label={`${t.access.telLabel} ${phone}`}
            className="hidden h-10 items-center sm:flex gap-1.5 rounded-xl border border-sea/40 px-2.5 text-[13px] font-bold text-sea-deep transition-colors hover:bg-sea/5 md:px-3 md:text-[14px]"
          >
            <PhoneIcon className="size-[18px]" />
            <span className="hidden tabular-nums lg:inline">{phone}</span>
          </ContactLink>
          <a
            href={onTop ? "#reserve" : `${localePath(lang)}#reserve`}
            className="flex h-10 items-center rounded-xl bg-sea px-4 text-[13px] font-bold text-cream transition-colors hover:bg-sea-deep md:px-5 md:text-[14px]"
          >
            {t.book.navLabel}
          </a>
        </div>
        <nav aria-label="Main" className="-mx-1 w-full overflow-x-auto md:order-1 md:mx-0 md:ml-auto md:w-auto">
          <ul className="flex gap-1 whitespace-nowrap text-[13px] md:text-[14px]">
            {nav.map(([href, label]) => (
              <li key={href}>
                <a href={href} className="flex h-9 items-center rounded-full px-3 font-medium text-navy hover:bg-kinari">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ lang }: { lang: Locale }) {
  const t = dictionaries[lang];
  const phone = (n: string) => (lang === "ja" ? n : intlPhone(n));
  return (
    <footer className="relative mt-36 rounded-t-[32px] bg-navy px-4 pt-12 pb-10 text-[#D6CFC2] md:px-6">
      {/* マスコットはフッターの縁に腰かけて見送る */}
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto flex max-w-6xl -translate-y-[78%] items-end justify-end gap-3 px-4 md:px-6">
        <p className="mb-14 font-mincho text-[14px] font-bold tracking-[0.12em] text-navy md:text-[16px]">{t.mascot.goodbye}</p>
        <div className="relative">
          <Sparkle className="absolute -top-1 -left-4 size-4 text-wood" />
          <Mascot className="h-auto w-[84px] md:w-[104px]" />
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 text-[13px] md:flex-row md:items-end md:justify-between">
        <div className="flex items-start gap-3">
          <Moon className="mt-1 size-6 text-wood" />
          <div>
            <p lang="ja" className="font-mincho text-xl font-bold tracking-[0.16em] text-cream">
              {site.name}
            </p>
            <p className="mt-2 text-xs">
              {t.access.address[0]} {t.access.address[1]}
            </p>
            <p className="mt-1 text-xs">
              TEL{" "}
              <ContactLink method="tel" place="footer" href={telHref(site.tel)} className="hover:underline">
                {phone(site.tel)}
              </ContactLink>
              　FAX {phone(site.fax)}
            </p>
            {site.lineUrl && (
              <p className="mt-1 text-xs">
                <ContactLink method="line" place="footer" href={site.lineUrl} target="_blank" rel="noopener noreferrer" className="inline-block py-1 underline underline-offset-4 hover:text-cream">
                  {t.reserve.lineCta}
                </ContactLink>
              </p>
            )}
          </div>
        </div>
        <p className="text-xs">
          {fmt(t.footer.operator, { company: site.company })}　© {new Date().getFullYear()} {site.roman}
        </p>
      </div>
    </footer>
  );
}

/** 見出し（檜色の小さな英字ラベル＋明朝の見出し） */
export function Heading({ en, ja, lead, center = false, as: Tag = "h2" }: { en: string; ja: string; lead?: string; center?: boolean; as?: "h1" | "h2" }) {
  return (
    <div className={`mb-8 flex flex-col gap-2 md:mb-10 ${center ? "items-center text-center" : ""}`}>
      <p className="text-[12px] font-bold tracking-[0.24em] text-teal">{en}</p>
      <Tag className="font-mincho text-[26px] font-bold leading-snug md:text-[32px]">{ja}</Tag>
      {lead && <p className="max-w-2xl text-[15px] leading-8 text-slate">{lead}</p>}
    </div>
  );
}
