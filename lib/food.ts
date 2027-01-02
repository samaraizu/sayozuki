import type { Dish, Kind, Pay } from "@/lib/food-i18n";

/**
 * 近くのごはん（/food）の店。2026-12-30 に各サイトを照らし合わせたもの。文言と訳は lib/food-i18n.ts。載せる前に各店へ確かめる。
 * at は宿からの距離（東へ m, 北へ m）。国土地理院の住所検索で出した位置
 */
/** 近くのごはんページを公開したら true。トップページの入口、サイトマップ、予約の確認メールのリンクが6言語で出る */
export const foodPublished = true;

export type Way = "walk" | "bus" | "car";
export type FoodShop = {
  id: string;
  name: string;
  /** 外国語のページに出すローマ字の名前 */
  roman: string;
  /** 地図のピンに出す短い呼び名 */
  kind: Kind;
  /** 料理。訳は lib/food-i18n.ts の dishes */
  dish: Dish[];
  way: Way;
  at: [number, number];
  /** 昼までの店 */
  morning?: string;
  lunch?: string;
  dinner?: string;
  /** 一日休みの曜日（0=日〜6=土） */
  closed: number[];
  /** 夜だけ休みの曜日 */
  noDinner?: number[];
  irregular?: boolean;
  /** 掲載元で営業時間が食い違う店 */
  check?: boolean;
  /** 営業時間か、今も営業しているかが分からない店。「営業時間は要確認」と出し、開いている軒数には数えない */
  confirm?: boolean;
  /** 上山市の外の店。地図の検索に使う */
  city?: "山形市";
  pay?: Pay;
  tel: string;
};

export type Icon = "ramen" | "soba" | "fish" | "sushi" | "teishoku" | "izakaya" | "yakiniku" | "yoshoku" | "konnyaku" | "cafe-coffee" | "cafe-lunch" | "cafe-sweets" | "cafe-wagashi";
const kindIcon: Record<Exclude<Kind, "カフェ">, Icon> = {
  ラーメン: "ramen", そば: "soba", 魚: "fish", 寿司: "sushi", 食堂: "teishoku", 居酒屋: "izakaya", 焼肉: "yakiniku", 洋食: "yoshoku", こんにゃく: "konnyaku",
};
/** カフェは dish の1つ目で絵を分ける。ここに無い料理はコーヒーの絵になる */
const cafeIcon: Partial<Record<Dish, Icon>> = {
  ランチ: "cafe-lunch", カレー: "cafe-lunch", 酵素玄米: "cafe-lunch", ピザ: "cafe-lunch",
  プリン: "cafe-sweets", パフェ: "cafe-sweets", アフタヌーンティー: "cafe-sweets", 果物のスイーツ: "cafe-sweets",
  甘味: "cafe-wagashi", お茶と軽食: "cafe-wagashi", そば団子と抹茶: "cafe-wagashi",
};
export const iconOf = (s: Pick<FoodShop, "kind" | "dish">): Icon => (s.kind === "カフェ" ? (cafeIcon[s.dish[0]] ?? "cafe-coffee") : kindIcon[s.kind]);

export const foodShops: FoodShop[] = [
  { id: "sansho", name: "山椒そばや", roman: "Sansho Sobaya", kind: "ラーメン", dish: ["ラーメン"], way: "walk", at: [42, -31], lunch: "11:00〜14:00", closed: [], irregular: true, check: true, tel: "023-672-2217" },
  { id: "shocha", name: "松茶庵そばや", roman: "Shochaan Sobaya", kind: "そば", dish: ["そば", "ラーメン", "丼"], way: "walk", at: [194, 16], lunch: "11:00〜15:00", closed: [3], check: true, tel: "023-672-0399" },
  { id: "tsuki", name: "月と星", roman: "Tsuki to Hoshi", kind: "カフェ", dish: ["カフェ", "ランチ"], way: "walk", at: [-145, 123], lunch: "11:00〜18:00", closed: [5], tel: "023-679-5986" },
  { id: "yabuichi", name: "そば処 やぶいち", roman: "Yabuichi", kind: "そば", dish: ["板そば", "抹茶そば"], way: "walk", at: [233, 352], lunch: "11:00〜14:00", closed: [5], check: true, tel: "023-672-0251" },
  { id: "komatei", name: "ラーメン駒亭", roman: "Ramen Komatei", kind: "ラーメン", dish: ["ラーメン"], way: "walk", at: [492, 345], lunch: "11:30〜15:00", dinner: "17:00〜23:00", closed: [], check: true, tel: "023-672-1125" },
  { id: "tairyo", name: "魚料理 大漁", roman: "Tairyo", kind: "魚", dish: ["刺身定食", "海鮮丼"], way: "walk", at: [594, 264], lunch: "11:30〜14:00", dinner: "17:30〜21:00", closed: [4], noDinner: [2], pay: "カード・PayPay", tel: "023-672-0715" },
  { id: "daimaru", name: "大丸食堂", roman: "Daimaru Shokudo", kind: "食堂", dish: ["定食", "ラーメン"], way: "walk", at: [396, 683], lunch: "11:00〜15:00", dinner: "17:00〜20:00", closed: [2], pay: "現金だけ", tel: "023-672-1826" },
  { id: "misono", name: "みそのそばや", roman: "Misono Sobaya", kind: "そば", dish: ["そば", "ラーメン"], way: "walk", at: [776, 367], lunch: "11:00〜15:00", dinner: "17:00〜19:30", closed: [], irregular: true, check: true, tel: "023-672-0798" },
  { id: "uka", name: "菓実 卯花", roman: "Uka", kind: "カフェ", dish: ["アフタヌーンティー"], way: "walk", at: [9, -41], lunch: "11:30〜14:00", closed: [], irregular: true, tel: "023-672-0295" },
  { id: "purin", name: "山形プリン", roman: "Yamagata Purin", kind: "カフェ", dish: ["プリン"], way: "walk", at: [-83, -154], lunch: "9:00〜17:30", closed: [2], check: true, tel: "023-665-1955" },

  { id: "akatsuki", name: "焼肉 曉", roman: "Yakiniku Akatsuki", kind: "焼肉", dish: ["米沢牛・山形牛の焼肉"], way: "bus", at: [1007, 203], lunch: "11:30〜14:30", dinner: "17:30〜21:00", closed: [1, 2], tel: "023-672-2918" },
  { id: "kotaro", name: "高太郎", roman: "Kotaro", kind: "居酒屋", dish: ["居酒屋", "馬刺し"], way: "bus", at: [1060, 755], dinner: "18:00〜23:00", closed: [0], pay: "現金を用意", tel: "023-672-1134" },
  { id: "manryu", name: "万龍寿司", roman: "Manryu Sushi", kind: "寿司", dish: ["寿司"], way: "bus", at: [1160, 719], lunch: "12:00〜14:00", dinner: "17:00〜22:00", closed: [], irregular: true, check: true, tel: "023-672-0320" },
  { id: "tsukushi", name: "つくし", roman: "Tsukushi", kind: "居酒屋", dish: ["居酒屋"], way: "bus", at: [1206, 688], dinner: "17:30〜22:00", closed: [], tel: "" },
  { id: "kisaku", name: "紀Saku", roman: "Kisaku", kind: "居酒屋", dish: ["居酒屋"], way: "bus", at: [1259, 658], dinner: "17:00〜21:30", closed: [1], pay: "PayPay", tel: "023-674-9876" },
  { id: "aburaya", name: "あぶらや", roman: "Aburaya", kind: "居酒屋", dish: ["居酒屋"], way: "bus", at: [1338, 763], dinner: "17:00〜22:00", closed: [4], pay: "現金だけ", tel: "023-672-4781" },
  { id: "mitsuhiro", name: "湯蕎庵 味津肥盧", roman: "Mitsuhiro", kind: "そば", dish: ["割子そば", "板そば"], way: "bus", at: [885, 964], dinner: "17:00〜19:00", closed: [4], check: true, pay: "PayPay", tel: "023-672-3815" },
  { id: "bears", name: "BEARS caffe", roman: "BEARS caffe", kind: "カフェ", dish: ["パフェ", "軽食"], way: "bus", at: [1328, 388], lunch: "11:00〜17:00", dinner: "17:00〜22:00", closed: [3], tel: "090-1064-4955" },
  { id: "85cafe", name: "85cafe", roman: "85cafe", kind: "カフェ", dish: ["酵素玄米", "コーヒー"], way: "bus", at: [1361, 403], lunch: "10:00〜16:00", closed: [4], irregular: true, tel: "" },
  { id: "polepole", name: "Pole Pole cafe", roman: "Pole Pole cafe", kind: "カフェ", dish: ["コーヒー", "軽食"], way: "bus", at: [1238, 746], lunch: "11:00〜17:00", closed: [3, 5], irregular: true, tel: "" },
  { id: "gokotta", name: "ヨークオッタ コーヒー", roman: "Gökotta COFFEE", kind: "カフェ", dish: ["コーヒー", "ケーキ"], way: "bus", at: [1521, 1056], lunch: "10:30〜17:30", closed: [1, 2], check: true, tel: "090-4634-9847" },
  { id: "peneta", name: "本とカレー喫茶 ペネタ", roman: "Peneta", kind: "カフェ", dish: ["カレー", "コーヒー"], way: "bus", at: [1278, 924], lunch: "11:00〜16:00", closed: [4, 0], check: true, tel: "" },
  { id: "kakashi", name: "上山城 かかし茶屋", roman: "Kakashi Chaya", kind: "カフェ", dish: ["お茶と軽食"], way: "bus", at: [1211, 934], lunch: "9:00〜16:45", closed: [4], check: true, tel: "" },
  { id: "umayado", name: "厩戸", roman: "Umayado", kind: "カフェ", dish: ["酵素玄米", "地野菜"], way: "bus", at: [979, 1134], lunch: "11:00〜16:00", closed: [1, 2, 3], tel: "023-609-9206" },
  { id: "akari", name: "アカリトリノマド", roman: "Akaritori no Mado", kind: "カフェ", dish: ["コーヒー", "ケーキ"], way: "bus", at: [974, 1074], lunch: "11:00〜18:00", closed: [3], irregular: true, check: true, tel: "080-2813-4381" },
  { id: "daichan", name: "DAICHAN COFFEE", roman: "DAICHAN COFFEE", kind: "カフェ", dish: ["コーヒー", "持ち帰り"], way: "bus", at: [1036, 1364], morning: "5:00〜12:00", closed: [3], irregular: true, tel: "" },

  { id: "ibisa", name: "洋食の店 イビサ", roman: "Ibiza", kind: "洋食", dish: ["ハンバーグ", "洋食"], way: "car", at: [1574, 504], lunch: "11:30〜14:30", dinner: "17:00〜20:30", closed: [4], pay: "現金だけ", tel: "023-673-3034" },
  { id: "sushisen", name: "鮨扇", roman: "Sushisen", kind: "寿司", dish: ["寿司"], way: "car", at: [1983, -16], lunch: "11:00〜14:00", dinner: "17:00〜22:00", closed: [3], check: true, tel: "023-672-0897" },
  { id: "matsunoya", name: "味処 松乃屋", roman: "Matsunoya", kind: "居酒屋", dish: ["焼き鳥", "肉そば"], way: "car", at: [1890, -830], lunch: "11:30〜14:00", dinner: "18:00〜22:00", closed: [4], tel: "023-673-5393" },
  { id: "hatake", name: "HATAKE STYLE", roman: "HATAKE STYLE", kind: "カフェ", dish: ["果樹園のカフェ"], way: "car", at: [205, -3913], lunch: "10:00〜16:00", closed: [4], tel: "023-673-4706" },
  { id: "bansho", name: "丹野こんにゃく番所", roman: "Tanno Konnyaku Bansho", kind: "こんにゃく", dish: ["こんにゃく懐石"], way: "car", at: [1954, -5683], lunch: "11:00〜15:00", closed: [2], tel: "023-674-2351" },
  { id: "abekun", name: "あべくん珈琲", roman: "Abekun Coffee", kind: "カフェ", dish: ["コーヒー", "体にやさしいごはん"], way: "car", at: [1628, -89], lunch: "11:00〜17:30", closed: [3, 4], check: true, tel: "023-600-6256" },
  { id: "koikoi", name: "Cafe koi koi", roman: "Cafe koi koi", kind: "カフェ", dish: ["ランチ", "パンケーキ"], way: "car", at: [2073, -742], lunch: "11:30〜17:00", closed: [1], check: true, tel: "023-674-6223" },
  { id: "tsuruo", name: "つるをcafe", roman: "Tsuruo Cafe", kind: "カフェ", dish: ["カレー", "コーヒー"], way: "car", at: [2359, 1840], lunch: "10:00〜18:00", closed: [3], check: true, tel: "050-3559-0260" },
  { id: "yamabuki", name: "やまぶきcafe", roman: "Yamabuki Cafe", kind: "カフェ", dish: ["ピザ", "パスタ"], way: "car", at: [2937, -2261], lunch: "11:00〜16:00", closed: [2], check: true, tel: "023-679-3177" },
  { id: "tomato", name: "HATAKE STYLE トマト上山店", roman: "HATAKE STYLE Tomato", kind: "カフェ", dish: ["果物のスイーツ"], way: "car", at: [3016, 3047], lunch: "9:00〜17:00", closed: [2], tel: "090-7320-5684" },
  { id: "goshiki", name: "五色屋", roman: "Goshikiya", kind: "カフェ", dish: ["ランチ", "蔵王の眺め"], way: "car", at: [3154, -3354], lunch: "11:00〜17:30", closed: [2], irregular: true, check: true, tel: "" },
  { id: "umanosuke", name: "うまのすけCafe", roman: "Umanosuke Cafe", kind: "カフェ", dish: ["馬とふれあえるカフェ"], way: "car", at: [2629, 4304], lunch: "10:00〜17:00", closed: [1, 2], city: "山形市", tel: "080-6019-3189" },
  { id: "sunny", name: "サニープレイスコーヒー", roman: "Sunny Place Coffee", kind: "カフェ", dish: ["自家焙煎コーヒー"], way: "car", at: [5314, 1862], lunch: "11:00〜17:30", closed: [4, 5], tel: "023-666-3483" },

  // 営業時間を要確認で出す店（2026-12-31 時点）
  { id: "jam", name: "Cafe and Bar JAM", roman: "Cafe and Bar JAM", kind: "カフェ", dish: ["カフェ"], way: "bus", at: [1285, 665], closed: [], confirm: true, tel: "023-665-5680" },
  { id: "toki", name: "時の果実", roman: "Toki no Kajitsu", kind: "カフェ", dish: ["カフェ"], way: "car", at: [2549, -4461], lunch: "10:30〜18:30", closed: [], confirm: true, tel: "023-674-2561" },
  { id: "setsuga", name: "雪雅", roman: "Setsuga", kind: "カフェ", dish: ["そば団子と抹茶", "冬だけ営業"], way: "car", at: [4323, -2834], lunch: "11:30〜16:00", closed: [2], confirm: true, tel: "023-666-3113" },
  { id: "0123", name: "0123 COFFEE", roman: "0123 COFFEE", kind: "カフェ", dish: ["自家焙煎コーヒー"], way: "car", at: [2309, 3931], lunch: "11:00〜17:00", closed: [0, 1, 2, 5], confirm: true, city: "山形市", tel: "" },
  { id: "babytears", name: "Cafe Baby Tears", roman: "Cafe Baby Tears", kind: "カフェ", dish: ["カフェ"], way: "car", at: [2549, 4452], closed: [1, 2], confirm: true, city: "山形市", tel: "" },
  { id: "azukiya", name: "甘味茶房 あずき也", roman: "Azukiya", kind: "カフェ", dish: ["甘味"], way: "car", at: [4630, 1180], closed: [], confirm: true, tel: "" },
  { id: "yosuga", name: "yosuga cafe", roman: "yosuga cafe", kind: "カフェ", dish: ["ランチ", "カフェ"], way: "car", at: [3010, 4798], lunch: "11:30〜17:00", closed: [], confirm: true, city: "山形市", tel: "023-688-3588" },
];

type Spot = Pick<FoodShop, "at" | "way">;
const metres = (s: Spot) => Math.hypot(...s.at) * 1.3;
/** 道のりを直線の1.3倍とみた目安。徒歩は分速80m、車は時速25km */
export const minutes = (s: Spot) =>
  s.way === "walk" ? Math.max(1, Math.ceil(metres(s) / 80)) : Math.ceil(metres(s) / 417);

/** かみのやま温泉駅前のバス停から歩く分数の目安 */
export const fromStop = (s: Spot) => Math.ceil((Math.hypot(s.at[0] - 1380, s.at[1] - 410) * 1.3) / 80);

/** 山交バス S85 / C7（2026-12-30 に公式の時刻表で確認）。夕方からの便 */
export const bus = {
  go: { weekday: ["16:25", "17:25", "18:15"], weekend: ["15:45", "17:15", "18:00"] },
  back: { weekday: ["18:24", "19:08", "20:05"], weekend: ["16:40", "18:11", "19:15"] },
};
export const mapsUrl = (name: string, city = "上山市") => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${city}`)}`;

/** トップページの小さい地図に出す、町なかの店。端に矢印で出る遠い店は /food だけに出す */
export const foodNearby = foodShops.filter(({ confirm, at: [x, y] }) => !confirm && x < 1900 && y > -1100 && y < 1380);
