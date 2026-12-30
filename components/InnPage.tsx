import Link from "next/link";
import { PageRings } from "@/components/PageRings";
import { OnsenRipples } from "@/components/OnsenRipples";
import { OtaIcon } from "@/components/OtaIcon";
import { FoodMap } from "@/components/FoodMap";
import { Photo } from "@/components/Photo";
import { CouponTicket } from "@/components/CouponTicket";
import { Reservation } from "@/components/Reservation";
import { RoomSaleBadge } from "@/components/RoomSaleBadge";
import { Mascot, MascotSays, Sparkle } from "@/components/Mascot";
import { SkiPanorama } from "@/components/SkiScene";
import { Heading, PhoneIcon, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { dictionaries, fmt, formatYen, localePath, type Locale } from "@/lib/i18n";
import { foodPublished } from "@/lib/food";
import { products } from "@/lib/shop";
import { innExtras, isFamilyRoom } from "@/lib/inn-extras";
import { dayBath, directPrice, intlPhone, meals, otaLinks, photos, rooms, site, telHref, type Room } from "@/lib/site";
import { skiDict } from "@/lib/ski";
import { shopUrl } from "@/lib/urls";

const field =
  "h-12 w-full rounded-xl border border-steel bg-mist px-3 text-[15px] text-navy outline-none focus:border-sea focus:ring-2 focus:ring-sea/20";

/** 宿のトップページ。言語ごとに文言だけ差し替える。見た目は「湯と木」（生成り×苔×檜） */
export function InnPage({ lang }: { lang: Locale }) {
  const t = dictionaries[lang];
  // 選ばれる理由・目的別の客室・ご宿泊の流れ・よくある質問。訳がある言語だけ出す（いまは日本語だけ）
  const extras = innExtras[lang];
  const yen = (n: number) => formatYen(lang, n);
  const roomName = (name: string) => t.rooms.names[name] ?? name;
  // 外国語のページでは国際表記にする（海外からかける人向け）
  const phone = (n: string) => (lang === "ja" ? n : intlPhone(n));
  const mapQuery = encodeURIComponent(`${site.address} ${site.name}`);
  // 空室カレンダーはこのページの「ご予約」にある。上の検索は日程をクエリにして同じページの #reserve へ
  const reserveHref = `${localePath(lang)}#reserve`;
  const ski = skiDict[lang].teaser;
  const contactHref = localePath(lang, "/contact");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: site.name,
    alternateName: site.roman,
    url: site.url,
    image: `${site.url}${photos.hero}`,
    address: {
      "@type": "PostalAddress",
      postalCode: site.postalCode.replace("〒", ""),
      addressRegion: "山形県",
      addressLocality: "上山市",
      streetAddress: "葉山5-63",
      addressCountry: "JP",
    },
    priceRange: `${formatYen("ja", Math.min(...rooms.map((r) => r.price)))}〜`,
    telephone: intlPhone(site.tel),
    faxNumber: intlPhone(site.fax),
    sameAs: [site.gbpUrl],
  };

  const roomCard = (r: Room) => (
    <li key={r.name} className="flex flex-col gap-1.5 rounded-[24px] border border-frost bg-white px-5 py-4 shadow-soft">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mincho text-xl font-semibold">{roomName(r.name)}</p>
        <span className="rounded-lg bg-mint px-2.5 py-0.5 text-[12px] font-bold text-pine">{fmt(t.rooms.capacity, { n: r.capacity })}</span>
      </div>
      {/* 台帳でまだ売っていない部屋には「受付準備中」などを出す */}
      <RoomSaleBadge room={r.name} labels={{ closed: t.form.availClosed, unknown: t.form.availUnknown }} />
      {r.note && <p className="text-[13px] text-slate">{t.rooms.familyNote}</p>}
      <p className="text-[12px] text-slate tabular-nums">
        <s>{fmt(t.book.listPrice, { price: yen(r.price) })}</s>
        <span className="ml-2">{r.capacity === 1 ? t.price.captionSingle : t.price.caption}</span>
      </p>
      <p className="flex items-baseline gap-2 text-lg font-bold tabular-nums">
        <span className="text-[11px] font-bold text-umber">{t.book.officialPrice}</span>
        {yen(directPrice(r.price))}
      </p>
    </li>
  );

  return (
    <div className="min-h-dvh bg-page text-navy">
      <PageRings />
      {lang === "ja" && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}

      <SiteHeader lang={lang} onTop />

      <main id="top" className="mx-auto flex max-w-6xl flex-col gap-20 px-4 pt-4 md:gap-28 md:px-6">
        {/* ファーストビューと空室検索。左に言葉と検索、右にアーチの写真 */}
        <section aria-label={site.name} className="grid items-center gap-8 md:grid-cols-[1fr_1.15fr] md:gap-12">
          <div className="order-2 flex flex-col gap-6 md:order-1">
            <p className="self-start rounded-full bg-kinari px-3.5 py-1 text-[13px] font-medium text-umber">{t.hero.tagline}</p>
            <h1 className="font-mincho text-[28px] font-bold leading-[1.6] tracking-[0.04em] break-keep sm:text-[34px] md:text-[44px] md:tracking-[0.06em]">
              {t.about.lead[0]}
              <br />
              {t.about.lead[1]}
            </h1>
            <a href={reserveHref} className="block transition-transform hover:-translate-y-0.5">
              <CouponTicket t={t} />
            </a>

            {/* 空室を見る：日程を下の空室カレンダー（#reserve）へ持っていく */}
            <form
              action={reserveHref}
              method="get"
              className="grid grid-cols-2 gap-3 rounded-[20px] border border-frost bg-white p-4 shadow-soft"
            >
              <label className="col-span-2 flex flex-col gap-1.5 text-[12px] font-bold text-slate">
                {t.form.checkin}
                <input type="date" name="in" className={field} />
              </label>
              <label className="flex flex-col gap-1.5 text-[12px] font-bold text-slate">
                {t.form.nights}
                <select name="nights" defaultValue="1" className={field}>
                  {Array.from({ length: 7 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {fmt(t.form.nightUnit, { n })}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-[12px] font-bold text-slate">
                {t.form.guests}
                <select name="guests" defaultValue="2" className={field}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {fmt(t.form.guestUnit, { n })}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className="col-span-2 h-[52px] rounded-2xl bg-wood px-8 text-[15px] font-bold text-white shadow-cta transition-colors hover:bg-wood-deep active:scale-95">
                {t.book.heroCta}
              </button>
            </form>
            <a href={telHref(site.tel)} className="-mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 self-start text-[13px] text-slate">
              <PhoneIcon className="size-4 text-wood" />
              <span>{extras?.heroTel ?? t.access.telLabel}</span>
              <span className="text-[18px] font-bold tracking-[0.04em] text-navy tabular-nums">{phone(site.tel)}</span>
            </a>
          </div>
          <div className="relative order-1 md:order-2">
            <Photo src={photos.hero} alt={t.hero.alt} priority sizes="(min-width: 768px) 55vw, 100vw" className="arch h-[52svh] min-h-[360px] md:h-[600px]" />
            {/* マスコットはアーチの左下の縁にちょこんと座らせる */}
            <Mascot priority className="absolute -bottom-6 -left-3 h-auto w-[96px] drop-shadow-[0_6px_10px_rgba(51,48,42,0.18)] md:-bottom-8 md:-left-10 md:w-[150px]" />
            <Sparkle className="absolute bottom-24 left-20 size-4 text-wood md:bottom-40 md:left-28 md:size-5" />
          </div>
        </section>

        {/* 選ばれる理由（3点） */}
        {extras && (
          <section aria-labelledby="reasons-title" className="-mt-6 md:-mt-10">
            <h2 id="reasons-title" className="mb-5 font-mincho text-[22px] font-bold md:text-[26px]">
              {extras.reasons.title}
            </h2>
            <ul className="grid gap-3 md:grid-cols-3">
              {extras.reasons.items.map((r) => (
                <li key={r.title} className="flex flex-col gap-2 rounded-[24px] border border-frost bg-white px-6 py-5 shadow-soft">
                  <p className="font-mincho text-[40px] font-bold leading-none text-wood tabular-nums">
                    {r.big}
                    <span className="ml-0.5 text-[16px]">{r.unit}</span>
                  </p>
                  <h3 className="font-mincho text-[18px] font-bold leading-snug">{r.title}</h3>
                  <p className="text-[14px] leading-7 text-slate">{r.body}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 小夜月について */}
        <section id="about" className="grid scroll-mt-6 items-center gap-10 md:grid-cols-2 md:gap-14">
          <div>
            <Heading en="CONCEPT" ja={t.about.title} />
            <div className="space-y-5 text-[15px] leading-8 text-slate">
              {t.about.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Photo src={photos.lobby} alt={t.about.altLobby} sizes="(min-width: 768px) 25vw, 50vw" className="aspect-[3/4] rounded-[24px]" />
            <Photo src={photos.noren} alt={t.about.altNoren} sizes="(min-width: 768px) 25vw, 50vw" className="arch mt-10 aspect-[3/4]" />
          </div>
        </section>

        {/* 温泉 */}
        {/* 温泉は苔色の帯。ページの中で一か所だけ色の面にする */}
        <section id="onsen" className="relative isolate grid scroll-mt-6 items-center gap-8 rounded-[32px] bg-onsen p-5 text-white md:grid-cols-2 md:gap-10 md:p-12">
          <OnsenRipples />
          <div className="order-2 flex flex-col gap-5 md:order-1">
            <div className="flex flex-col gap-2">
              <p className="text-[12px] font-bold tracking-[0.24em] text-[#dff7fa]">ONSEN</p>
              <h2 className="font-mincho text-[26px] font-bold leading-snug md:text-[32px]">{t.onsen.title}</h2>
            </div>
            {/* 水色の地では切り抜きのフチが目立つので、生成りの丸に入れる */}
            <div className="absolute -top-10 right-4 z-10 flex size-28 items-center justify-center rounded-full bg-cream shadow-soft md:-top-12 md:left-[calc(50%-5.5rem)] md:right-auto md:size-36">
              <Mascot pose="onsen" className="h-auto w-[88px] md:w-[116px]" />
            </div>
            <p className="text-[15px] leading-8 text-[#effafb]">{t.onsen.body}</p>
            <div className="rounded-2xl bg-white/12 px-4 py-3.5">
              <p className="text-[12px] font-bold text-[#dff7fa]">{t.onsen.qualityLabel}</p>
              <p className="mt-0.5 font-bold">{t.onsen.quality}</p>
            </div>
            <div>
              <p className="text-[12px] font-bold text-[#dff7fa]">{t.onsen.benefitsLabel}</p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {t.onsen.benefits.map((b) => (
                  <li key={b} className="flex h-8 items-center rounded-full bg-white/18 px-3 text-[13px]">
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <Photo src={photos.onsen} alt={t.onsen.alt} sizes="(min-width: 768px) 50vw, 100vw" className="order-1 aspect-[4/3] rounded-[24px] md:order-2 md:aspect-auto md:h-[420px]" />
        </section>

        {/* 日帰り温泉（宿泊なしの入浴）。訳がある言語だけ出す（いまは日本語だけ） */}
        {extras && (
          <section id="dayuse" aria-labelledby="dayuse-title" className="-mt-8 scroll-mt-6 rounded-[32px] bg-white p-6 shadow-soft md:-mt-14 md:p-10">
            <div className="grid gap-6 md:grid-cols-[1fr_1.1fr] md:items-center md:gap-10">
              <div className="flex flex-col gap-2">
                <p className="text-[12px] font-bold tracking-[0.24em] text-teal">DAY USE</p>
                <h2 id="dayuse-title" className="font-mincho text-[26px] font-bold leading-snug md:text-[32px]">{extras.dayBath.title}</h2>
                <p className="text-[15px] leading-8 text-slate">{extras.dayBath.lead}</p>
              </div>
              <div className="flex flex-col gap-3">
                {extras.dayBath.plans.map((p) => (
                  <div key={p.name} className="flex items-center justify-between gap-3 rounded-2xl bg-sky px-4 py-3.5">
                    <span className="flex flex-col">
                      <span className="font-bold">{p.name}</span>
                      <span className="text-[12px] text-slate">{p.note}</span>
                    </span>
                    <span className="text-lg font-bold tabular-nums">{p.price}</span>
                  </div>
                ))}
                {extras.dayBath.info.length > 0 && (
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 px-1 text-[14px]">
                    {extras.dayBath.info.map((i) => (
                      <div key={i.label} className="contents">
                        <dt className="font-bold">{i.label}</dt>
                        <dd className="text-slate">{i.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <p className="px-1 text-[13px] leading-6 text-slate">{extras.dayBath.lineNote}</p>
                {dayBath.lineUrl ? (
                  <a
                    href={dayBath.lineUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-12 items-center justify-center rounded-2xl bg-[#06c755] px-6 text-[15px] font-bold text-white transition-opacity hover:opacity-90"
                  >
                    {extras.dayBath.lineCta}
                  </a>
                ) : (
                  <span aria-disabled className="flex h-12 items-center justify-center rounded-2xl bg-frost px-6 text-[15px] font-bold text-slate">
                    {extras.dayBath.lineSoon}
                  </span>
                )}
              </div>
            </div>
          </section>
        )}

        {/* スキー場ページへの入口 */}
        <section aria-labelledby="ski-title" className="relative isolate overflow-hidden rounded-[32px]">
          <SkiPanorama />
          <Link href={localePath(lang, "/ski")} className="group flex min-h-[340px] flex-col items-start gap-3 p-6 text-white md:min-h-[480px] md:p-12">
            <h2 id="ski-title" className="break-keep text-balance text-[26px] font-bold leading-snug md:text-[34px]">{ski.title}</h2>
            <p className="text-[15px] font-bold leading-7">{ski.body}</p>
            <span className="mt-1 flex h-12 items-center rounded-2xl bg-white px-6 text-[15px] font-bold text-[#17507d] transition-colors group-hover:bg-[#eaf4fa]">{ski.cta} →</span>
          </Link>
        </section>

        {/* 客室 */}
        <section id="rooms" className="scroll-mt-6">
          <div className="flex items-end justify-between gap-4">
            <Heading en="ROOMS" ja={t.rooms.title} lead={fmt(t.rooms.body, { n: rooms.length })} />
            <Mascot pose="oyasumi" className="mb-6 h-auto w-[110px] shrink-0 md:mb-8 md:w-[170px]" />
          </div>
          <div className="grid gap-3 md:grid-cols-[2fr_1fr]">
            <Photo src={photos.room} alt={t.rooms.altRoom} sizes="(min-width: 768px) 66vw, 100vw" className="aspect-[16/10] rounded-[24px]" />
            <Photo src={photos.corridor} alt={t.rooms.altCorridor} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[16/10] rounded-[24px] md:aspect-auto" />
          </div>
          {extras ? (
            // 目的別：3名以上で泊まれる部屋と、2名までの部屋に分けて見せる
            <div className="mt-6 grid gap-8">
              {([
                [extras.roomGroups.family, rooms.filter((r) => isFamilyRoom(r.capacity))],
                [extras.roomGroups.pair, rooms.filter((r) => !isFamilyRoom(r.capacity))],
              ] as const).map(([g, list]) => (
                <div key={g.title}>
                  <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="font-mincho text-[20px] font-bold">{g.title}</h3>
                    <p className="text-[14px] text-slate">{g.body}</p>
                  </div>
                  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{list.map(roomCard)}</ul>
                </div>
              ))}
            </div>
          ) : (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rooms.map(roomCard)}</ul>
          )}
        </section>

        {/* ご料金 */}
        <section id="price" className="grid scroll-mt-6 gap-4 md:grid-cols-2">
          <div className="rounded-[24px] bg-white p-6 shadow-soft md:p-8">
            <Heading en="PRICE" ja={t.price.title} />
            <ul className="-mt-2 space-y-2 text-[13px] leading-6 text-slate">
              {t.price.notes.map((n) => (
                <li key={n}>※ {n}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3 rounded-[24px] bg-white p-6 shadow-soft md:p-8">
            <div className="flex items-end justify-between gap-3">
              <h3 className="font-mincho text-xl font-semibold">{t.price.mealsTitle}</h3>
              <Mascot pose="nonbiri" className="-mt-4 h-auto w-[72px] md:w-[88px]" />
            </div>
            <p className="text-[13px] leading-6 text-slate">{t.price.mealsNote}</p>
            {photos.meal && <Photo src={photos.meal} alt={t.price.altMeal} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[4/3] rounded-2xl" />}
            <div className="flex items-center justify-between rounded-2xl bg-sky px-4 py-3.5">
              <span className="font-bold">{t.price.breakfast}</span>
              <span className="tabular-nums">{fmt(t.price.perPerson, { price: yen(meals.breakfast) })}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-sky px-4 py-3.5">
              <span className="font-bold">{t.price.dinner}</span>
              <span className="tabular-nums">{fmt(t.price.perPerson, { price: yen(meals.dinner) })}</span>
            </div>
          </div>
        </section>

        {/* 近くのごはん（/food）への入口。公開したら出す。いまは日本語だけ */}
        {foodPublished && lang === "ja" && (
          <section aria-labelledby="food-title" className="grid overflow-hidden rounded-[32px] bg-white shadow-soft md:grid-cols-[1.25fr_1fr]">
            <FoodMap shape="phone" className="md:hidden" />
            <FoodMap shape="card" className="hidden md:block" />
            <div className="flex flex-col justify-center gap-4 p-6 md:p-10">
              <h2 id="food-title" className="font-mincho text-[26px] font-bold leading-snug md:text-[32px]">小夜月の近くで、<br />ごはん。</h2>
              <p className="text-[15px] leading-8 text-slate">歩いて行ける店、バスで行ける店、車で行く店。今日開いているところを、地図で探せます。</p>
              <Link href="/food" className="flex h-[52px] items-center justify-center rounded-2xl bg-wood px-8 text-[15px] font-bold text-white shadow-cta transition-colors hover:bg-wood-deep md:self-start">詳しくはこちら</Link>
            </div>
          </section>
        )}

        {/* お取り寄せ（site.showSakeSection で出し入れ） */}
        {site.showSakeSection && (
          <section className="rounded-[32px] bg-white p-6 shadow-soft md:p-10">
            <Heading en={t.sake.en} ja={t.nav.shop} lead={t.sake.lead} />
            <div lang="ja">
              <ProductGrid items={products} />
            </div>
            <Link href={shopUrl("/")} className="mt-6 inline-flex h-11 items-center rounded-xl border border-sea px-5 text-[14px] font-bold text-sea-deep">
              {t.sake.more}
            </Link>
          </section>
        )}

        {/* ご宿泊の流れ */}
        {extras && (
          <section id="flow" className="scroll-mt-6">
            <Heading en="FLOW" ja={extras.flow.title} lead={extras.flow.lead} />
            <ol className="grid gap-3 md:grid-cols-4">
              {extras.flow.steps.map((st, i) => (
                <li key={st.title} className="flex flex-col gap-2 rounded-[24px] border border-frost bg-white px-5 py-5 shadow-soft">
                  <span className="flex size-9 items-center justify-center rounded-full bg-wood font-mincho text-[16px] font-bold text-white">{i + 1}</span>
                  <h3 className="font-mincho text-[18px] font-bold">{st.title}</h3>
                  <p className="text-[14px] leading-7 text-slate">{st.body}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* ご予約 */}
        <section id="reserve" className="scroll-mt-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between md:gap-8">
            <Heading en="RESERVATION" ja={t.book.title} lead={t.book.lead} />
            <MascotSays text={t.mascot.welcome} pose="odekake" className="-mt-4 mb-6 md:mt-0 md:mb-8 md:shrink-0" />
          </div>
          {/* 空室カレンダーと事前決済。ページを移らずにここで予約まで進める */}
          <Reservation lang={lang} t={t} roomNames={t.rooms.names} />

          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {otaLinks.map((o) => {
              const name = t.reserve.otaNames[o.name] ?? o.name;
              return o.url ? (
                <a
                  key={o.name}
                  href={o.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-[24px] border border-frost bg-white px-5 py-4 shadow-soft"
                >
                  <span className="flex items-center gap-3 font-bold">
                    <OtaIcon name={o.icon} className="text-sea" />
                    {fmt(t.reserve.otaBook, { name })}
                  </span>
                  <span aria-hidden className="flex size-9 items-center justify-center rounded-full bg-sea text-cream">
                    →
                  </span>
                </a>
              ) : (
                <span key={o.name} className="flex items-center justify-between gap-3 rounded-[24px] border border-frost bg-navy/[0.04] px-5 py-4 text-slate">
                  <span className="flex items-center gap-3 font-bold">
                    <OtaIcon name={o.icon} className="text-slate/70" />
                    {name}
                  </span>
                  <span className="rounded-lg border border-dashed border-dash px-2.5 py-1 text-[12px]">{t.reserve.otaSoon}</span>
                </span>
              );
            })}
          </div>

          {/* お問い合わせはフォームを別ページ（/contact）に分けた */}
          <div className="mt-4 flex flex-col gap-4 rounded-[32px] bg-white p-6 shadow-soft md:flex-row md:items-center md:justify-between md:p-8">
            <div className="flex items-center gap-4">
              <Mascot pose="heart" className="h-auto w-[64px] shrink-0 md:w-[76px]" />
              <div>
                <h3 className="font-mincho text-xl font-semibold">{t.reserve.directTitle}</h3>
                <p className="mt-2 max-w-xl text-sm leading-7 text-slate">{t.reserve.directBody}</p>
              </div>
            </div>
            <a
              href={contactHref}
              className="flex h-12 shrink-0 items-center justify-center rounded-2xl border border-sea px-6 text-[15px] font-bold text-sea-deep transition-colors hover:bg-sea/5"
            >
              {t.reserve.contactCta} →
            </a>
          </div>
        </section>

        {/* よくある質問 */}
        {extras && (
          <section id="faq" className="scroll-mt-6">
            <Heading en="FAQ" ja={extras.faq.title} lead={extras.faq.lead} />
            <div className="grid gap-2.5">
              {extras.faq.items.map((f) => (
                <details key={f.q} className="group rounded-[20px] border border-frost bg-white px-5 shadow-soft md:px-6">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-bold [&::-webkit-details-marker]:hidden">
                    <span>{f.q}</span>
                    <span aria-hidden className="text-[22px] leading-none text-wood transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <div className="space-y-1.5 pb-4 text-[14px] leading-7 text-slate">
                    {f.a.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* アクセス */}
        <section id="access" className="grid scroll-mt-6 gap-6 rounded-[32px] bg-white p-6 shadow-soft md:grid-cols-2 md:p-10">
          <div>
            <Heading en="ACCESS" ja={t.access.title} />
            <dl className="grid content-start gap-x-6 gap-y-4 text-[15px] md:grid-cols-[7rem_1fr]">
              <dt className="text-[13px] font-bold text-slate">{t.access.addressLabel}</dt>
              <dd className="leading-7">
                {t.access.address[0]}
                <br />
                {t.access.address[1]}
                <a href={site.gbpUrl} target="_blank" rel="noopener noreferrer" className="mt-2 block text-[14px] font-bold text-sea-deep underline-offset-4 hover:underline">
                  {t.access.map} →
                </a>
              </dd>
              <dt className="text-[13px] font-bold text-slate">{t.access.telLabel}</dt>
              <dd>
                <a href={telHref(site.tel)} className="underline-offset-4 hover:underline">
                  {phone(site.tel)}
                </a>
              </dd>
              <dt className="text-[13px] font-bold text-slate">{t.access.faxLabel}</dt>
              <dd>{phone(site.fax)}</dd>
              <dt className="text-[13px] font-bold text-slate">{t.access.nearestLabel}</dt>
              <dd className="leading-7">{t.access.nearest}</dd>
              <dt className="text-[13px] font-bold text-slate">{t.access.aroundLabel}</dt>
              <dd className="leading-7">{t.access.around}</dd>
            </dl>
          </div>
          <iframe
            title={t.access.mapTitle}
            src={`https://www.google.com/maps?q=${mapQuery}&output=embed&hl=${lang === "zh" ? "zh-CN" : lang}`}
            loading="lazy"
            className="aspect-[4/3] w-full rounded-[24px] border border-frost"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>
      </main>

      <SiteFooter lang={lang} />
    </div>
  );
}
