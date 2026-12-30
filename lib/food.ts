/**
 * 近くのごはん（/food）の店。2026-12-30 に各サイトを照らし合わせたもの。載せる前に各店へ確かめる。
 * at は宿からの距離（東へ m, 北へ m）。国土地理院の住所検索で出した位置
 */
export type Way = "walk" | "bus" | "car";
export type FoodShop = {
  id: string;
  name: string;
  /** 地図のピンに出す短い呼び名 */
  kind: string;
  dish: string;
  way: Way;
  at: [number, number];
  /** 地図で重なる店だけ、印をずらして置く位置 */
  pin?: [number, number];
  lunch?: string;
  dinner?: string;
  /** 一日休みの曜日（0=日〜6=土） */
  closed: number[];
  /** 夜だけ休みの曜日 */
  noDinner?: number[];
  irregular?: boolean;
  /** 掲載元で営業時間が食い違う店 */
  check?: boolean;
  pay?: string;
  tel: string;
};

export const foodShops: FoodShop[] = [
  { id: "sansho", name: "山椒そばや", kind: "ラーメン", dish: "ラーメン", way: "walk", at: [42, -31], pin: [70, -125], lunch: "11:00〜14:00", closed: [], irregular: true, check: true, tel: "023-672-2217" },
  { id: "shocha", name: "松茶庵そばや", kind: "そば", dish: "そば・ラーメン・丼", way: "walk", at: [194, 16], lunch: "11:00〜15:00", closed: [3], check: true, tel: "023-672-0399" },
  { id: "tsuki", name: "月と星", kind: "カフェ", dish: "カフェ・ランチ", way: "walk", at: [-145, 123], lunch: "11:00〜18:00", closed: [5], tel: "023-679-5986" },
  { id: "yabuichi", name: "そば処 やぶいち", kind: "そば", dish: "板そば・抹茶そば", way: "walk", at: [233, 352], lunch: "11:00〜14:00", closed: [5], check: true, tel: "023-672-0251" },
  { id: "komatei", name: "ラーメン駒亭", kind: "ラーメン", dish: "ラーメン", way: "walk", at: [492, 345], pin: [470, 372], lunch: "11:30〜15:00", dinner: "17:00〜23:00", closed: [], check: true, tel: "023-672-1125" },
  { id: "tairyo", name: "魚料理 大漁", kind: "魚", dish: "刺身定食・海鮮丼", way: "walk", at: [594, 264], pin: [625, 235], lunch: "11:30〜14:00", dinner: "17:30〜21:00", closed: [4], noDinner: [2], pay: "カード・PayPay", tel: "023-672-0715" },
  { id: "daimaru", name: "大丸食堂", kind: "食堂", dish: "定食・ラーメン", way: "walk", at: [396, 683], lunch: "11:00〜15:00", dinner: "17:00〜20:00", closed: [2], pay: "現金だけ", tel: "023-672-1826" },
  { id: "misono", name: "みそのそばや", kind: "そば", dish: "そば・ラーメン", way: "walk", at: [776, 367], lunch: "11:00〜15:00", dinner: "17:00〜19:30", closed: [], irregular: true, check: true, tel: "023-672-0798" },

  { id: "akatsuki", name: "焼肉 曉", kind: "焼肉", dish: "米沢牛・山形牛の焼肉", way: "bus", at: [1007, 203], pin: [1060, 255], lunch: "11:30〜14:30", dinner: "17:30〜21:00", closed: [1, 2], tel: "023-672-2918" },
  { id: "kotaro", name: "高太郎", kind: "居酒屋", dish: "居酒屋・馬刺し", way: "bus", at: [1060, 755], pin: [1010, 790], dinner: "18:00〜23:00", closed: [0], pay: "現金を用意", tel: "023-672-1134" },
  { id: "manryu", name: "万龍寿司", kind: "寿司", dish: "寿司", way: "bus", at: [1160, 719], pin: [1135, 770], lunch: "12:00〜14:00", dinner: "17:00〜22:00", closed: [], irregular: true, check: true, tel: "023-672-0320" },
  { id: "tsukushi", name: "つくし", kind: "居酒屋", dish: "居酒屋", way: "bus", at: [1206, 688], pin: [1230, 680], dinner: "17:30〜22:00", closed: [], tel: "" },
  { id: "kisaku", name: "紀Saku", kind: "居酒屋", dish: "居酒屋", way: "bus", at: [1259, 658], pin: [1325, 585], dinner: "17:00〜21:30", closed: [1], pay: "PayPay", tel: "023-674-9876" },
  { id: "aburaya", name: "あぶらや", kind: "居酒屋", dish: "居酒屋", way: "bus", at: [1338, 763], pin: [1400, 800], dinner: "17:00〜22:00", closed: [4], pay: "現金だけ", tel: "023-672-4781" },
  { id: "mitsuhiro", name: "湯蕎庵 味津肥盧", kind: "そば", dish: "割子そば・板そば", way: "bus", at: [885, 964], dinner: "17:00〜19:00", closed: [4], check: true, pay: "PayPay", tel: "023-672-3815" },

  { id: "ibisa", name: "洋食の店 イビサ", kind: "洋食", dish: "ハンバーグ・洋食", way: "car", at: [1574, 504], pin: [1650, 900], lunch: "11:30〜14:30", dinner: "17:00〜20:30", closed: [4], pay: "現金だけ", tel: "023-673-3034" },
  { id: "sushisen", name: "鮨扇", kind: "寿司", dish: "寿司", way: "car", at: [1983, -16], pin: [2700, 60], lunch: "11:00〜14:00", dinner: "17:00〜22:00", closed: [3], check: true, tel: "023-672-0897" },
  { id: "matsunoya", name: "味処 松乃屋", kind: "居酒屋", dish: "焼き鳥・肉そば", way: "car", at: [1890, -830], pin: [1950, -930], lunch: "11:30〜14:00", dinner: "18:00〜22:00", closed: [4], tel: "023-673-5393" },
  { id: "hatake", name: "HATAKE STYLE", kind: "カフェ", dish: "果樹園のカフェ", way: "car", at: [205, -3913], lunch: "10:00〜16:00", closed: [4], tel: "023-673-4706" },
  { id: "bansho", name: "丹野こんにゃく番所", kind: "こんにゃく", dish: "こんにゃく懐石", way: "car", at: [1954, -5683], lunch: "11:00〜15:00", closed: [2], tel: "023-674-2351" },
];

const metres = (s: FoodShop) => Math.hypot(...s.at) * 1.3;
/** 道のりを直線の1.3倍とみた目安。徒歩は分速80m、車は時速25km */
export const minutes = (s: FoodShop) =>
  s.way === "walk" ? Math.max(1, Math.ceil(metres(s) / 80)) : Math.ceil(metres(s) / 417);

/** かみのやま温泉駅前のバス停から歩く分数の目安 */
export const fromStop = (s: FoodShop) => Math.ceil((Math.hypot(s.at[0] - 1380, s.at[1] - 410) * 1.3) / 80);

/** 山交バス S85 / C7（2026-12-30 に公式の時刻表で確認）。夕方からの便 */
export const bus = {
  go: { weekday: ["16:25", "17:25", "18:15"], weekend: ["15:45", "17:15", "18:00"] },
  back: { weekday: ["18:24", "19:08", "20:05"], weekend: ["16:40", "18:11", "19:15"] },
};

export const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
export const mapsUrl = (s: FoodShop) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name} 上山市`)}`;
