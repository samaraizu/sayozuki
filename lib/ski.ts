import { htmlLang, localePath, locales, type Locale } from "@/lib/i18n";

/**
 * スキー場ページ（/ski）の内容。2026-27シーズン。
 * 料金・時刻・期間は SKI_CHECKED の日に、各公式サイトで確かめたもの。来シーズンはここを直す。
 * 出典：zaoliza.co.jp（リフト・レンタル・ホワイトエコー号）、zao-sarukura.co.jp、
 * zaomountainresort.com/chrage、zaoropeway.co.jp、zaoshuttlebus.jp、visityamagata.jp（営業期間・ライトアップ）
 */
export const SKI_CHECKED = "2026-12-30";

export type ResortKey = "liza" | "sarukura" | "onsen";
export const resorts: { key: ResortKey; ticket: number[]; rental: number | null; night: "none" | "some" | "yes"; from: string; to: string; url: string }[] = [
  { key: "liza", ticket: [5000], rental: 4500, night: "none", from: "2026-12-11", to: "2027-03-28", url: "https://www.zaoliza.co.jp/wntr/" },
  { key: "sarukura", ticket: [4500], rental: 4000, night: "some", from: "2026-12-27", to: "2027-03-07", url: "https://www.zao-sarukura.co.jp/" },
  { key: "onsen", ticket: [7000, 9000], rental: null, night: "yes", from: "2026-12-12", to: "2027-05-05", url: "https://zaomountainresort.com/" },
];

/** ホワイトエコー号（無料）。毎日2往復のうち、朝に出て夕方に戻る便 */
export const echoDay = ["9:10", "9:39", "9:51", "16:00", "16:41"] as const;
/** 蔵王ロープウェイ 山麓駅〜地蔵山頂駅の往復 */
export const ropeway = { adult: 4600, child: 2300 };
export const shuttleUrl = "https://www.zaoshuttlebus.jp/";

/** 「12月11日」「Dec 11」のような、その言語の日付 */
export const skiDate = (l: Locale, iso: string) =>
  new Intl.DateTimeFormat(htmlLang[l], { month: l === "vi" ? "numeric" : "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/** hreflang。各言語のスキー場ページの場所 */
export const skiAlternates = Object.fromEntries([...locales.map((l) => [htmlLang[l], localePath(l, "/ski")]), ["x-default", "/ski"]]);

type Dict = {
  metaTitle: string;
  metaDesc: string;
  /** トップページからの入口 */
  teaser: { title: string; body: string; cta: string };
  eyebrow: string;
  h1: [string, string];
  lead: [string, string];
  menuLabel: string;
  menu: Record<"compare" | "bus" | "juhyo" | "rooms", [title: string, sub: string]>;
  compareTitle: string;
  compareLead: string;
  resorts: Record<ResortKey, { name: string; fit: string; access: string; accessNote: string; warn?: string }>;
  rows: { ticket: string; rental: string; night: string; season: string };
  night: Record<"none" | "some" | "yes", string>;
  rentalVaries: string;
  official: string;
  weather: string;
  busTitle: string;
  busLead: string;
  day: [title: string, note: string][];
  busNote: string;
  shuttleTitle: string;
  shuttleBody: string;
  shuttleCta: string;
  juhyoTitle: string;
  juhyoLead: string;
  juhyo: { best: [string, string, string]; fare: [string, string, string]; light: [string, string, string] };
  endTitle: [string, string];
  bath24: string;
  maxGuests: string;
  direct: string;
  checked: string;
};

export const skiDict: Record<Locale, Dict> = {
  ja: {
    metaTitle: "蔵王のスキー場へ無料バスで行ける温泉宿｜湯の宿 小夜月",
    metaDesc: "かみのやま温泉の小夜月から、蔵王ライザワールド・蔵王猿倉スキー場へは無料バスで約30〜40分。1日券・レンタル・バスの時刻、樹氷の見頃をまとめました。",
    teaser: { title: "蔵王のスキー場へ、無料バスで", body: "1日券、バスの時刻、樹氷の見頃をまとめました", cta: "スキー場をくらべる" },
    eyebrow: "かみのやま温泉から、蔵王のスキー場へ",
    h1: ["昼は蔵王で滑る。", "夜は温泉で温まる。"],
    lead: ["ゲレンデまで無料バスで約30分から。", "車がなくても行けます。"],
    menuLabel: "スキー場ページのメニュー",
    menu: { compare: ["スキー場をくらべる", "料金・向いている人"], bus: ["バスで行く", "無料バスあり"], juhyo: ["樹氷を見る", "見頃は1月下旬から"], rooms: ["空室を見る", "公式なら室料{pct}%オフ"] },
    compareTitle: "小夜月から行けるスキー場",
    compareLead: "1日券とレンタル（スキーセット1日）は大人の料金です。",
    resorts: {
      liza: { name: "蔵王ライザワールド", fit: "家族で滑る、樹氷を見る", access: "無料バスで約40分", accessNote: "予約なしで乗れます", warn: "3/16〜18、3/23〜25は休業。レンタルは現金のみ" },
      sarukura: { name: "蔵王猿倉スキー場", fit: "いちばん近い、スキー専用", access: "無料バスで約30分", accessNote: "予約なしで乗れます", warn: "スノーボードはできません" },
      onsen: { name: "蔵王温泉スキー場", fit: "広いコースを一日中", access: "シャトルバスで約45分", accessNote: "片道2,000円・要予約", warn: "4月からの1日券は4,800円" },
    },
    rows: { ticket: "1日券", rental: "レンタル", night: "ナイター", season: "期間" },
    night: { none: "なし", some: "開催日だけ", yes: "あり" },
    rentalVaries: "店による",
    official: "公式サイトを見る",
    weather: "雪が少ない日や風の強い日は、リフトもバスも止まることがあります。当日の朝に公式サイトでお確かめください。",
    busTitle: "無料バスで行く一日",
    busLead: "ホワイトエコー号　12/11〜3/28、毎日2往復",
    day: [["無料バスに乗る", "高松葉山バス待合所"], ["猿倉に着く", "蔵王猿倉スキー場"], ["ライザに着く", "蔵王ライザワールド"], ["帰りのバスに乗る", "蔵王ライザワールド"], ["葉山に戻る", "あとは宿の温泉へ"]],
    busNote: "かみのやま温泉駅前の観光案内所からは9:20に乗れます。2便目は高松葉山を14:50、帰りはライザを13:20にも出ます。26人乗りで、予約はできません。",
    shuttleTitle: "蔵王温泉へは、蔵王シャトルバス",
    shuttleBody: "かみのやま温泉駅前の観光案内所から乗る、冬だけの有料予約制バスです。当日の朝7:30まで予約できます。",
    shuttleCta: "時刻と予約を見る",
    juhyoTitle: "滑らない人も、樹氷へ",
    juhyoLead: "蔵王温泉のロープウェイで、標高1,661mの地蔵山頂駅へ。",
    juhyo: { best: ["見頃", "1月下旬〜2月中旬", "天気で見られない日もあります"], fare: ["ロープウェイ往復", "大人 {adult}", "子ども {child}"], light: ["夜のライトアップ", "17:00〜21:00", "2/23までの開催日だけ。上りの最終は19:45"] },
    endTitle: ["滑ったあとは、", "小夜月の温泉へ"],
    bath24: "温泉は24時間入れます",
    maxGuests: "ひと部屋に最大{n}名まで泊まれます",
    direct: "公式サイトなら室料{pct}%オフ",
    checked: "料金と時刻は{date}に各公式サイトで確かめたものです。",
  },
  en: {
    metaTitle: "Ski Zao from a hot spring inn, free bus nearby | Sayozuki",
    metaDesc: "Stay in Kaminoyama Onsen and take a free bus to Zao Liza World or Zao Sarukura in about 30 to 40 minutes. Lift tickets, rentals, bus times and snow monster season.",
    teaser: { title: "Ski Zao by free bus", body: "Lift tickets, bus times and the best season for the snow monsters.", cta: "Compare ski areas" },
    eyebrow: "From Kaminoyama Onsen to the slopes of Zao",
    h1: ["Ski all day.", "Soak all night."],
    lead: ["Free bus to the slopes in 30 to 40 min.", "No car needed."],
    menuLabel: "Ski page menu",
    menu: { compare: ["Compare ski areas", "Prices and features"], bus: ["Go by bus", "Free bus available"], juhyo: ["Snow monsters", "Best from late January"], rooms: ["Check rooms", "{pct}% off booked here"] },
    compareTitle: "Ski areas you can reach from Sayozuki",
    compareLead: "Day tickets and rental (ski set, one day) are adult prices.",
    resorts: {
      liza: { name: "Zao Liza World", fit: "Families and snow monsters", access: "Free bus, about 40 min", accessNote: "No reservation needed", warn: "Closed Mar 16–18 and 23–25. Rental is cash only" },
      sarukura: { name: "Zao Sarukura", fit: "Closest, skiers only", access: "Free bus, about 30 min", accessNote: "No reservation needed", warn: "No snowboarding" },
      onsen: { name: "Zao Onsen Ski Resort", fit: "Long runs, all day", access: "Shuttle bus, about 45 min", accessNote: "¥2,000 one way, reservation required", warn: "Day ticket is ¥4,800 from April" },
    },
    rows: { ticket: "Day ticket", rental: "Rental", night: "Night skiing", season: "Season" },
    night: { none: "No", some: "Selected days", yes: "Yes" },
    rentalVaries: "Varies by shop",
    official: "Official website",
    weather: "Lifts and buses may stop when snow is low or winds are strong. Please check the official websites on the morning of your visit.",
    busTitle: "A day out by free bus",
    busLead: "White Echo bus, two round trips daily, Dec 11 to Mar 28",
    day: [["Board the free bus", "Takamatsu-Hayama (高松葉山バス待合所)"], ["Arrive at Sarukura", "Zao Sarukura"], ["Arrive at Liza", "Zao Liza World"], ["Bus back", "From Zao Liza World"], ["Back in Hayama", "Time for the hot spring"]],
    busNote: "You can also board at 9:20 at the tourist information center in front of Kaminoyama-Onsen Station. A second bus leaves Takamatsu-Hayama at 14:50, and an earlier return leaves Liza at 13:20. The bus seats 26 and cannot be reserved.",
    shuttleTitle: "For Zao Onsen, take the Zao Shuttle Bus",
    shuttleBody: "A paid, winter-only bus from the tourist information center in front of Kaminoyama-Onsen Station. Reserve online by 7:30 a.m. on the day.",
    shuttleCta: "Times and booking",
    juhyoTitle: "See the snow monsters without skiing",
    juhyoLead: "Take the ropeway from Zao Onsen up to Jizo Sancho Station at 1,661 m.",
    juhyo: { best: ["Best season", "Late Jan to mid-Feb", "Not visible in some weather"], fare: ["Ropeway round trip", "Adult {adult}", "Child {child}"], light: ["Night light-up", "17:00–21:00", "Selected days until Feb 23. Last ride up 19:45"] },
    endTitle: ["After the slopes,", "the hot spring at Sayozuki"],
    bath24: "Our hot spring bath is open 24 hours",
    maxGuests: "Rooms for up to {n} guests",
    direct: "{pct}% off room rates on our official site",
    checked: "Prices and times were checked on the official websites on {date}.",
  },
  zh: {
    metaTitle: "乘免费巴士去藏王滑雪的温泉旅馆｜小夜月",
    metaDesc: "住在上山温泉小夜月，乘免费巴士约30〜40分钟即可到达藏王Liza World和藏王猿仓滑雪场。一日券、租赁、巴士时刻和树冰最佳观赏期一览。",
    teaser: { title: "乘免费巴士去藏王滑雪", body: "一日券、巴士时刻和树冰最佳观赏期。", cta: "比较滑雪场" },
    eyebrow: "从上山温泉到藏王滑雪场",
    h1: ["白天滑雪，", "晚上泡温泉。"],
    lead: ["乘免费巴士到雪场，最快约30分钟。", "不开车也能去。"],
    menuLabel: "滑雪页面菜单",
    menu: { compare: ["比较滑雪场", "价格和适合人群"], bus: ["乘巴士去", "有免费巴士"], juhyo: ["看树冰", "1月下旬起最佳"], rooms: ["查看空房", "官网预订房费减{pct}%"] },
    compareTitle: "从小夜月可以去的滑雪场",
    compareLead: "一日券和租赁（双板套装1天）均为成人价格。",
    resorts: {
      liza: { name: "藏王Liza World", fit: "适合家庭，可看树冰", access: "免费巴士约40分钟", accessNote: "无需预约", warn: "3/16〜18、3/23〜25休业。租赁仅收现金" },
      sarukura: { name: "藏王猿仓滑雪场", fit: "距离最近，双板专用", access: "免费巴士约30分钟", accessNote: "无需预约", warn: "不可使用单板" },
      onsen: { name: "藏王温泉滑雪场", fit: "雪道宽广，可滑一整天", access: "接驳巴士约45分钟", accessNote: "单程2,000日元，需预约", warn: "4月起一日券为4,800日元" },
    },
    rows: { ticket: "一日券", rental: "租赁", night: "夜场", season: "营业期间" },
    night: { none: "无", some: "仅限指定日", yes: "有" },
    rentalVaries: "因店而异",
    official: "查看官网",
    weather: "雪量不足或风大时，缆车和巴士可能停运。请在当天早上查看官网。",
    busTitle: "乘免费巴士的一天",
    busLead: "White Echo号　12/11〜3/28，每天往返2班",
    day: [["乘坐免费巴士", "高松叶山（高松葉山バス待合所）"], ["到达猿仓", "藏王猿仓滑雪场"], ["到达Liza", "藏王Liza World"], ["乘坐返程巴士", "藏王Liza World出发"], ["回到叶山", "接下来泡温泉"]],
    busNote: "也可以9:20在上山温泉站前的观光案内所上车。第二班14:50从高松叶山出发，返程另有13:20从Liza出发的班次。车辆限乘26人，不接受预约。",
    shuttleTitle: "去藏王温泉，请乘藏王接驳巴士",
    shuttleBody: "从上山温泉站前的观光案内所出发，仅冬季运行的收费预约制巴士。当天早上7:30前可预约。",
    shuttleCta: "查看时刻和预约",
    juhyoTitle: "不滑雪也能看树冰",
    juhyoLead: "从藏王温泉乘缆车，前往海拔1,661米的地藏山顶站。",
    juhyo: { best: ["最佳观赏期", "1月下旬〜2月中旬", "部分天气下无法看到"], fare: ["缆车往返", "成人 {adult}", "儿童 {child}"], light: ["夜间点灯", "17:00〜21:00", "仅限2/23前的指定日。末班上行19:45"] },
    endTitle: ["滑雪之后，", "来小夜月泡温泉"],
    bath24: "温泉24小时开放",
    maxGuests: "每间房最多可住{n}人",
    direct: "官网预订房费减{pct}%",
    checked: "价格和时刻于{date}在各官网确认。",
  },
  vi: {
    metaTitle: "Trượt tuyết Zao bằng xe buýt miễn phí từ nhà trọ onsen | Sayozuki",
    metaDesc: "Ở Kaminoyama Onsen và đi xe buýt miễn phí khoảng 30–40 phút đến Zao Liza World hoặc Zao Sarukura. Giá vé, thuê đồ, giờ xe buýt và mùa ngắm cây băng.",
    teaser: { title: "Trượt tuyết ở Zao bằng xe buýt miễn phí", body: "Giá vé, giờ xe buýt và mùa ngắm cây băng.", cta: "So sánh khu trượt tuyết" },
    eyebrow: "Từ Kaminoyama Onsen đến khu trượt tuyết Zao",
    h1: ["Ngày trượt tuyết.", "Đêm ngâm onsen."],
    lead: ["Xe buýt miễn phí, chỉ từ khoảng 30 phút.", "Không cần ô tô."],
    menuLabel: "Mục lục trang trượt tuyết",
    menu: { compare: ["So sánh khu trượt", "Giá và đặc điểm"], bus: ["Đi bằng xe buýt", "Có xe miễn phí"], juhyo: ["Ngắm cây băng", "Đẹp từ cuối tháng 1"], rooms: ["Xem phòng trống", "Giảm {pct}% tại đây"] },
    compareTitle: "Các khu trượt tuyết đi được từ Sayozuki",
    compareLead: "Vé ngày và giá thuê (bộ ski, 1 ngày) là giá người lớn.",
    resorts: {
      liza: { name: "Zao Liza World", fit: "Cho gia đình, ngắm cây băng", access: "Xe miễn phí, khoảng 40 phút", accessNote: "Không cần đặt trước", warn: "Nghỉ 16–18/3 và 23–25/3. Thuê đồ chỉ nhận tiền mặt" },
      sarukura: { name: "Zao Sarukura", fit: "Gần nhất, chỉ dành cho ski", access: "Xe miễn phí, khoảng 30 phút", accessNote: "Không cần đặt trước", warn: "Không được trượt snowboard" },
      onsen: { name: "Zao Onsen Ski Resort", fit: "Đường trượt rộng, chơi cả ngày", access: "Xe đưa đón, khoảng 45 phút", accessNote: "2.000 yên một chiều, cần đặt trước", warn: "Từ tháng 4, vé ngày là 4.800 yên" },
    },
    rows: { ticket: "Vé ngày", rental: "Thuê đồ", night: "Trượt đêm", season: "Mùa" },
    night: { none: "Không", some: "Một số ngày", yes: "Có" },
    rentalVaries: "Tùy cửa hàng",
    official: "Trang chính thức",
    weather: "Khi ít tuyết hoặc gió mạnh, cáp treo và xe buýt có thể ngừng chạy. Vui lòng xem trang chính thức vào buổi sáng ngày đi.",
    busTitle: "Một ngày đi bằng xe buýt miễn phí",
    busLead: "Xe White Echo, 2 chuyến khứ hồi mỗi ngày, 11/12 đến 28/3",
    day: [["Lên xe miễn phí", "Takamatsu-Hayama (高松葉山バス待合所)"], ["Đến Sarukura", "Zao Sarukura"], ["Đến Liza", "Zao Liza World"], ["Lên xe về", "Từ Zao Liza World"], ["Về đến Hayama", "Rồi ngâm onsen"]],
    busNote: "Bạn cũng có thể lên xe lúc 9:20 tại quầy thông tin du lịch trước ga Kaminoyama-Onsen. Chuyến thứ hai rời Takamatsu-Hayama lúc 14:50, và có chuyến về sớm rời Liza lúc 13:20. Xe có 26 chỗ và không nhận đặt trước.",
    shuttleTitle: "Đến Zao Onsen bằng Zao Shuttle Bus",
    shuttleBody: "Xe có thu phí, chỉ chạy vào mùa đông, đi từ quầy thông tin du lịch trước ga Kaminoyama-Onsen. Đặt chỗ trên mạng trước 7:30 sáng cùng ngày.",
    shuttleCta: "Xem giờ và đặt chỗ",
    juhyoTitle: "Không trượt tuyết vẫn ngắm được cây băng",
    juhyoLead: "Đi cáp treo từ Zao Onsen lên ga Jizo Sancho ở độ cao 1.661 m.",
    juhyo: { best: ["Mùa đẹp nhất", "Cuối tháng 1 – giữa tháng 2", "Có ngày không thấy do thời tiết"], fare: ["Cáp treo khứ hồi", "Người lớn {adult}", "Trẻ em {child}"], light: ["Thắp sáng ban đêm", "17:00–21:00", "Một số ngày đến 23/2. Chuyến lên cuối 19:45"] },
    endTitle: ["Trượt tuyết xong,", "về ngâm onsen ở Sayozuki"],
    bath24: "Onsen mở cửa 24 giờ",
    maxGuests: "Mỗi phòng ở được tối đa {n} người",
    direct: "Giảm {pct}% tiền phòng khi đặt trên trang chính thức",
    checked: "Giá và giờ được kiểm tra trên các trang chính thức ngày {date}.",
  },
  th: {
    metaTitle: "ไปเล่นสกีที่ซาโอด้วยรถบัสฟรีจากเรียวกังออนเซ็น | Sayozuki",
    metaDesc: "พักที่คามิโนยามะออนเซ็น แล้วนั่งรถบัสฟรีประมาณ 30–40 นาทีไป Zao Liza World หรือ Zao Sarukura ดูราคาตั๋ว ค่าเช่าอุปกรณ์ เวลารถบัส และช่วงชมปีศาจหิมะ",
    teaser: { title: "ไปเล่นสกีที่ซาโอด้วยรถบัสฟรี", body: "ราคาตั๋ว เวลารถบัส และช่วงชมปีศาจหิมะ", cta: "เปรียบเทียบลานสกี" },
    eyebrow: "จากคามิโนยามะออนเซ็นสู่ลานสกีซาโอ",
    h1: ["กลางวันเล่นสกี", "กลางคืนแช่ออนเซ็น"],
    lead: ["รถบัสฟรีถึงลานสกี เริ่มต้นประมาณ 30 นาที", "ไม่มีรถก็ไปได้"],
    menuLabel: "เมนูหน้าลานสกี",
    menu: { compare: ["เปรียบเทียบลานสกี", "ราคาและเหมาะกับใคร"], bus: ["ไปด้วยรถบัส", "มีรถบัสฟรี"], juhyo: ["ชมปีศาจหิมะ", "สวยตั้งแต่ปลาย ม.ค."], rooms: ["ดูห้องว่าง", "จองที่นี่ลด {pct}%"] },
    compareTitle: "ลานสกีที่ไปได้จาก Sayozuki",
    compareLead: "ตั๋ววันและค่าเช่า (ชุดสกี 1 วัน) เป็นราคาผู้ใหญ่",
    resorts: {
      liza: { name: "Zao Liza World", fit: "เหมาะกับครอบครัว ชมปีศาจหิมะได้", access: "รถบัสฟรี ประมาณ 40 นาที", accessNote: "ไม่ต้องจอง", warn: "ปิด 16–18 และ 23–25 มี.ค. ค่าเช่ารับเฉพาะเงินสด" },
      sarukura: { name: "Zao Sarukura", fit: "ใกล้ที่สุด เฉพาะสกี", access: "รถบัสฟรี ประมาณ 30 นาที", accessNote: "ไม่ต้องจอง", warn: "ห้ามเล่นสโนว์บอร์ด" },
      onsen: { name: "Zao Onsen Ski Resort", fit: "ลานกว้าง เล่นได้ทั้งวัน", access: "รถชัตเทิลบัส ประมาณ 45 นาที", accessNote: "เที่ยวละ 2,000 เยน ต้องจองล่วงหน้า", warn: "ตั้งแต่ เม.ย. ตั๋ววันราคา 4,800 เยน" },
    },
    rows: { ticket: "ตั๋ววัน", rental: "ค่าเช่า", night: "สกีกลางคืน", season: "ช่วงเปิด" },
    night: { none: "ไม่มี", some: "บางวัน", yes: "มี" },
    rentalVaries: "แล้วแต่ร้าน",
    official: "เว็บไซต์ทางการ",
    weather: "วันที่หิมะน้อยหรือลมแรง ลิฟต์และรถบัสอาจหยุดให้บริการ โปรดดูเว็บไซต์ทางการในเช้าวันเดินทาง",
    busTitle: "หนึ่งวันกับรถบัสฟรี",
    busLead: "รถ White Echo วันละ 2 รอบไปกลับ 11 ธ.ค. – 28 มี.ค.",
    day: [["ขึ้นรถบัสฟรี", "Takamatsu-Hayama (高松葉山バス待合所)"], ["ถึง Sarukura", "Zao Sarukura"], ["ถึง Liza", "Zao Liza World"], ["ขึ้นรถกลับ", "จาก Zao Liza World"], ["กลับถึง Hayama", "แล้วไปแช่ออนเซ็น"]],
    busNote: "ขึ้นรถได้อีกจุดเวลา 9:20 ที่ศูนย์ข้อมูลท่องเที่ยวหน้าสถานี Kaminoyama-Onsen รอบที่สองออกจาก Takamatsu-Hayama เวลา 14:50 และขากลับมีรอบ 13:20 จาก Liza ด้วย รถนั่งได้ 26 คน จองไม่ได้",
    shuttleTitle: "ไป Zao Onsen ด้วย Zao Shuttle Bus",
    shuttleBody: "รถบัสเสียค่าโดยสาร ให้บริการเฉพาะฤดูหนาว ขึ้นที่ศูนย์ข้อมูลท่องเที่ยวหน้าสถานี Kaminoyama-Onsen จองออนไลน์ได้ถึง 7:30 น. ของวันเดินทาง",
    shuttleCta: "ดูเวลาและจอง",
    juhyoTitle: "ไม่เล่นสกีก็ชมปีศาจหิมะได้",
    juhyoLead: "นั่งกระเช้าจาก Zao Onsen ขึ้นไปสถานี Jizo Sancho ที่ความสูง 1,661 เมตร",
    juhyo: { best: ["ช่วงที่สวยที่สุด", "ปลาย ม.ค. – กลาง ก.พ.", "บางวันอาจมองไม่เห็นเพราะอากาศ"], fare: ["กระเช้าไปกลับ", "ผู้ใหญ่ {adult}", "เด็ก {child}"], light: ["ไฟประดับยามค่ำ", "17:00–21:00", "บางวันถึง 23 ก.พ. ขาขึ้นรอบสุดท้าย 19:45"] },
    endTitle: ["เล่นสกีเสร็จแล้ว", "มาแช่ออนเซ็นที่ Sayozuki"],
    bath24: "ออนเซ็นเปิด 24 ชั่วโมง",
    maxGuests: "พักได้สูงสุดห้องละ {n} คน",
    direct: "จองผ่านเว็บไซต์ทางการ ลดค่าห้อง {pct}%",
    checked: "ตรวจสอบราคาและเวลาจากเว็บไซต์ทางการเมื่อ {date}",
  },
  ko: {
    metaTitle: "무료 버스로 자오 스키장에 가는 온천 료칸｜사요즈키",
    metaDesc: "가미노야마 온천 사요즈키에서 자오 라이자 월드, 자오 사루쿠라 스키장까지 무료 버스로 약 30~40분. 1일권, 렌탈, 버스 시간, 수빙 시기를 정리했습니다.",
    teaser: { title: "무료 버스로 자오 스키장에", body: "1일권, 버스 시간, 수빙 시기를 정리했습니다.", cta: "스키장 비교하기" },
    eyebrow: "가미노야마 온천에서 자오 스키장으로",
    h1: ["낮에는 스키,", "밤에는 온천."],
    lead: ["슬로프까지 무료 버스로 약 30분부터.", "차가 없어도 갈 수 있습니다."],
    menuLabel: "스키장 페이지 메뉴",
    menu: { compare: ["스키장 비교", "요금과 추천 대상"], bus: ["버스로 가기", "무료 버스 있음"], juhyo: ["수빙 보기", "1월 하순부터 절정"], rooms: ["빈 객실 보기", "공식 예약 {pct}% 할인"] },
    compareTitle: "사요즈키에서 갈 수 있는 스키장",
    compareLead: "1일권과 렌탈(스키 세트 1일)은 성인 요금입니다.",
    resorts: {
      liza: { name: "자오 라이자 월드", fit: "가족끼리, 수빙 구경까지", access: "무료 버스로 약 40분", accessNote: "예약 없이 탑승", warn: "3/16~18, 3/23~25 휴업. 렌탈은 현금만 가능" },
      sarukura: { name: "자오 사루쿠라 스키장", fit: "가장 가까운 스키 전용", access: "무료 버스로 약 30분", accessNote: "예약 없이 탑승", warn: "스노보드는 탈 수 없습니다" },
      onsen: { name: "자오온천 스키장", fit: "넓은 코스를 하루 종일", access: "셔틀버스로 약 45분", accessNote: "편도 2,000엔, 예약 필요", warn: "4월부터 1일권은 4,800엔" },
    },
    rows: { ticket: "1일권", rental: "렌탈", night: "야간", season: "기간" },
    night: { none: "없음", some: "개최일만", yes: "있음" },
    rentalVaries: "매장별로 다름",
    official: "공식 사이트 보기",
    weather: "눈이 적거나 바람이 강한 날은 리프트와 버스가 멈출 수 있습니다. 당일 아침에 공식 사이트를 확인해 주세요.",
    busTitle: "무료 버스로 떠나는 하루",
    busLead: "화이트 에코호  12/11~3/28, 매일 2회 왕복",
    day: [["무료 버스 탑승", "다카마쓰하야마(高松葉山バス待合所)"], ["사루쿠라 도착", "자오 사루쿠라 스키장"], ["라이자 도착", "자오 라이자 월드"], ["돌아오는 버스", "자오 라이자 월드 출발"], ["하야마 도착", "이제 온천으로"]],
    busNote: "가미노야마온센역 앞 관광안내소에서는 9:20에 탈 수 있습니다. 두 번째 버스는 다카마쓰하야마에서 14:50에 출발하고, 돌아오는 버스는 라이자에서 13:20에도 있습니다. 26인승이며 예약은 받지 않습니다.",
    shuttleTitle: "자오온천은 자오 셔틀버스로",
    shuttleBody: "가미노야마온센역 앞 관광안내소에서 타는 겨울 한정 유료 예약제 버스입니다. 당일 아침 7:30까지 예약할 수 있습니다.",
    shuttleCta: "시간과 예약 보기",
    juhyoTitle: "스키를 안 타도 수빙을",
    juhyoLead: "자오온천에서 로프웨이로 해발 1,661m 지조산초역까지.",
    juhyo: { best: ["절정기", "1월 하순~2월 중순", "날씨에 따라 못 볼 수도 있습니다"], fare: ["로프웨이 왕복", "성인 {adult}", "어린이 {child}"], light: ["야간 라이트업", "17:00~21:00", "2/23까지 개최일만. 마지막 상행 19:45"] },
    endTitle: ["스키를 탄 뒤에는", "사요즈키의 온천으로"],
    bath24: "온천은 24시간 이용할 수 있습니다",
    maxGuests: "한 방에 최대 {n}명까지 묵을 수 있습니다",
    direct: "공식 사이트 예약 시 객실료 {pct}% 할인",
    checked: "요금과 시간은 {date}에 각 공식 사이트에서 확인했습니다.",
  },
};
