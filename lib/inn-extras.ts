/**
 * 宿のトップページに足した「選ばれる理由」「目的別の客室」「ご宿泊の流れ」「よくある質問」の文言。
 * いまは日本語だけ。ほかの言語は訳ができたらここに足す（無い言語では表示しない）。
 * 数字（部屋数・料金・時刻）は lib/site.ts から取り、ここには直書きしない。
 * 駐車場・ペット・Wi-Fi など、まだ決まっていないことは書かない（決まったら lib/site.ts の stay に入れてから足す）。
 */
import { ja } from "@/lib/i18n/ja";
import type { Locale } from "@/lib/i18n";
import { bookingRules, dayBath, directPrice, meals, rooms, site, stay } from "@/lib/site";

export type InnExtras = {
  heroTel: string;
  reasons: { title: string; items: { big: string; unit: string; title: string; body: string }[] };
  roomGroups: { family: { title: string; body: string }; pair: { title: string; body: string } };
  flow: { title: string; lead: string; steps: { title: string; body: string }[] };
  faq: { nav: string; title: string; lead: string; items: { q: string; a: string[] }[] };
  dayBath: {
    title: string;
    lead: string;
    plans: { name: string; note: string; price: string }[];
    info: { label: string; value: string }[];
    lineCta: string;
    lineSoon: string;
    lineNote: string;
  };
};

/** 3名以上で泊まれる部屋（ご家族・グループ向け）かどうか */
export const isFamilyRoom = (capacity: number) => capacity > bookingRules.baseGuests;

const yenJa = (n: number) => `${n.toLocaleString("ja-JP")}円`;
const mmdd = (s: string) => s.replace(/^0?(\d+)-0?(\d+)$/, "$1/$2");

const familyRooms = rooms.filter((r) => isFamilyRoom(r.capacity));
const pairRooms = rooms.filter((r) => !isFamilyRoom(r.capacity));
const familyCaps = familyRooms.map((r) => r.capacity);
const pairMax = Math.max(...pairRooms.map((r) => r.capacity));
const minDirect = Math.min(...rooms.map((r) => directPrice(r.price)));
const capList = [...new Set(familyCaps)]
  .sort((a, b) => b - a)
  .map((cap) => `${familyRooms.filter((r) => r.capacity === cap).map((r) => r.name).join("・")}は${cap}名まで`)
  .join("、");
const busyList = bookingRules.busySeasons.map((s) => `${s.label}（${mmdd(s.from)}〜${mmdd(s.to)}）`).join("・");
const bath = stay.bathHours === "24h" ? "24時間いつでもお入りいただけます。" : null;
const dayBathPrivate = `${dayBath.privateRoomUnit ?? ""}${yenJa(dayBath.privateRoom)}`;

const jaExtras: InnExtras = {
  heroTel: "お電話でのお問い合わせ",
  dayBath: {
    title: "日帰り温泉",
    lead: "ご宿泊でなくても、かみのやまの湯に浸かっていただけます。湯上がりは個室でひと休みも。",
    plans: [
      { name: "日帰り入浴", note: "温泉のみ", price: `お一人様${yenJa(dayBath.bathOnly)}` },
      { name: "個室休憩", note: "休憩用の個室とドリンク付き", price: dayBathPrivate },
    ],
    info: [
      ...(dayBath.hours ? [{ label: "受付時間", value: dayBath.hours }] : []),
      ...(dayBath.closedDays ? [{ label: "定休日", value: dayBath.closedDays }] : []),
    ],
    lineCta: "公式LINEで日帰り温泉を申し込む",
    lineSoon: "公式LINE（準備中）",
    lineNote: "日帰り温泉のご案内・お申し込みは、公式LINEで承ります。",
  },
  reasons: {
    title: "小夜月が選ばれる理由",
    items: [
      {
        big: String(rooms.length),
        unit: "室",
        title: "静かに過ごせる、小さな宿",
        body: `客室は全${rooms.length}室。にぎやかな演出はなく、湯と、何もしない時間があります。`,
      },
      {
        big: "500",
        unit: "年余り",
        title: "開湯から続く、かみのやまの湯",
        body: "開湯五百年余りといわれる、かみのやま温泉。よく温まり、湯上がりまでぬくもりが続きます。",
      },
      {
        big: String(bookingRules.directDiscount),
        unit: "%オフ",
        title: "公式サイト限定クーポン",
        body: `公式サイトからのご予約は室料${bookingRules.directDiscount}%オフ。お支払いが済んだ時点でご予約が確定します。`,
      },
    ],
  },
  roomGroups: {
    family: {
      title: "ご家族・グループで",
      body: `${Math.min(...familyCaps)}〜${Math.max(...familyCaps)}名でひと部屋に泊まれる、広めのお部屋です。`,
    },
    pair: {
      title: "おひとり・おふたりで",
      body: `${pairMax}名までの、落ち着いたお部屋です。`,
    },
  },
  flow: {
    title: "ご宿泊の流れ",
    lead: "ご予約からご出発まで。はじめての方も、この順でお進みください。",
    steps: [
      {
        title: "ご予約",
        body: "空室カレンダーでご到着日・ご出発日とお部屋を選び、申し込みページでお支払いください。お支払いが済んだ時点でご予約が確定します。",
      },
      {
        title: "ご到着",
        body: `${stay.checkIn ? `チェックインは${stay.checkIn}からです。` : ""}最寄りはJRかみのやま温泉駅です。`,
      },
      {
        title: "おくつろぎ",
        body: `${bath ? `大浴場は${bath}` : ""}湯に浸かり、窓の外の気配に耳を澄ませ、ゆっくりお過ごしください。`,
      },
      {
        title: "ご出発",
        body: `${stay.checkOut ? `チェックアウトは${stay.checkOut}です。` : ""}入湯税（大人お一人様1泊${yenJa(stay.bathTaxYen)}）は、このときフロントでお支払いください。`,
      },
    ],
  },
  faq: {
    nav: "よくある質問",
    title: "よくある質問",
    lead: "ご予約の前によくいただくご質問をまとめました。",
    items: [
      ...(stay.checkIn && stay.checkOut
        ? [{ q: "チェックイン・チェックアウトの時間は？", a: [`チェックインは${stay.checkIn}から、チェックアウトは${stay.checkOut}です。`] }]
        : []),
      ...(bath ? [{ q: "温泉は何時まで入れますか？", a: [`大浴場は${bath}`] }] : []),
      {
        q: "日帰りで温泉だけ入れますか？",
        a: [`はい。日帰り入浴はお一人様${yenJa(dayBath.bathOnly)}、休憩用の個室とドリンク付きは${dayBathPrivate}です。ご案内・お申し込みは公式LINEで承ります。`],
      },
      {
        q: "公式サイトのクーポンはどう使いますか？",
        a: [`公式サイトからご予約いただくと、自動で室料が${bookingRules.directDiscount}%オフになります。ご到着の${bookingRules.earlyBird.daysBefore}日前までなら、早割でさらに${bookingRules.earlyBird.pct}%オフ。クーポンを引いた価格は1室${yenJa(minDirect)}からです（素泊まり・2名様1室）。`],
      },
      {
        q: "支払い方法は？",
        a: [
          "公式サイトのご予約は、申し込みページでお支払いいただきます。",
          `入湯税（大人お一人様1泊${yenJa(stay.bathTaxYen)}）は、チェックアウトの際にフロントでお支払いください。`,
        ],
      },
      { q: "キャンセル料はかかりますか？", a: [...ja.book.policy, ja.book.policyNote] },
      { q: "予約の日程を変えたいときは？", a: [`お電話（${site.tel}）かメールでご連絡ください。`] },
      {
        q: "食事は付けられますか？",
        a: [`素泊まりを基本に、朝食（お一人様${yenJa(meals.breakfast)}）・夕食（お一人様${yenJa(meals.dinner)}）をお好みで付けられます。ご予約のときにお選びください。`],
      },
      {
        q: "3名以上で泊まれますか？",
        a: [`はい。${capList}お泊まりいただけます。3名様以上でのご利用は、1名様分の素泊まり料金を加算いたします。`],
      },
      {
        q: "年末年始やお盆は料金が変わりますか？",
        a: [`繁忙期の${busyList}は、1室1泊${yenJa(bookingRules.busySurcharge)}を加算いたします。`],
      },
    ],
  },
};

export const innExtras: Partial<Record<Locale, InnExtras>> = { ja: jaExtras };
