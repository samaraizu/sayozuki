import type { SightKey } from "@/components/SightScene";
import { formatYen, htmlLang, localePath, locales, type Locale } from "@/lib/i18n";

/**
 * 観光ページ（/sightseeing）の内容。料金・時刻・期間は SIGHTS_CHECKED の日に確かめたもの。来シーズンはここを直す。
 * 出典：timetables.jreast.co.jp（かみのやま温泉〜山寺・大石田）、yamagatakanko.com（山寺、おしん）、
 * ginzanonsen.jp/winter/2026（銀山温泉の冬の決まり）、hanagasa-bus-taisei.co.jp（大石田からのバス）、
 * zaoropeway.co.jp・visityamagata.jp・zaomountainresort.com（蔵王）、zaoshuttlebus.jp、kaminoyama-castle.info（上山城）、
 * cinemaclassics.jp/tora-san（男はつらいよ）、yamacomi.com/1306.html（おくりびと）
 */
export const SIGHTS_CHECKED = "2026-12-31";

const price = { yama: 500, rope: 4600, zaoBath: 300, castle: 600, buke: 220, bath: 150, shuttle: 2000, gzMin: 700, gzMax: 1200, gzDayMin: 1000, gzDayMax: 1500 };
/** 文中の {rope} などに入る金額 */
export const sightVars = (l: Locale) => Object.fromEntries(Object.entries(price).map(([k, n]) => [k, formatYen(l, n)]));

export const sightOrder: SightKey[] = ["yamadera", "zao", "castle", "ginzan"];
export const sightUrl: Record<SightKey, string> = {
  yamadera: "https://yamagatakanko.com/yamadera",
  zao: "https://www.zaoshuttlebus.jp/",
  castle: "https://kaminoyama-castle.info/",
  ginzan: "https://www.ginzanonsen.jp/winter/2026/",
};
/** Googleマップで探す言葉 */
export const sightMap: Record<SightKey, [name: string, city: string]> = {
  yamadera: ["宝珠山 立石寺", "山形市"],
  zao: ["蔵王ロープウェイ 蔵王山麓駅", "山形市"],
  castle: ["上山城", "上山市"],
  ginzan: ["銀山温泉", "尾花沢市"],
};
export const films: { key: "cello" | "trunk" | "snow"; year: number; map: [name: string, city: string] }[] = [
  { key: "cello", year: 2008, map: ["上山コンチェルト館", "上山市"] },
  { key: "trunk", year: 1975, map: ["観音寺 湯の上観音", "上山市"] },
  { key: "snow", year: 1983, map: ["銀山温泉", "尾花沢市"] },
];

export const sightAlternates = Object.fromEntries([...locales.map((l) => [htmlLang[l], localePath(l, "/sightseeing")]), ["x-default", "/sightseeing"]]);

type Stop = { time: string; name: string; hook: string; body: string; how: [string, string]; facts: [string, string][]; tip: string };
type Dict = {
  metaTitle: string;
  metaDesc: string;
  teaser: { title: string; body: string; cta: string };
  h1: [string, string];
  lead: string;
  navLabel: string;
  stops: Record<SightKey, Stop>;
  official: string;
  map: string;
  ski: string;
  townTitle: string;
  town: [name: string, what: string, fact: string][];
  food: string;
  monthsTitle: string;
  months: [when: string, what: string][];
  filmTitle: string;
  filmLead: string;
  films: [title: string, place: string, body: string][];
  endTitle: [string, string];
  endBody: string;
  checked: string;
};

export const sightDict: Record<Locale, Dict> = {
  ja: {
    metaTitle: "山寺・蔵王の樹氷・銀山温泉へ日帰りで行ける温泉宿｜湯の宿 小夜月",
    metaDesc: "かみのやま温泉の小夜月から、山寺・蔵王の樹氷・上山城・銀山温泉へ。電車とバスでの行き方、時間、料金、冬の決まり、映画のロケ地をまとめました。",
    teaser: { title: "山寺も樹氷も銀山温泉も、日帰りで", body: "電車とバスでの行き方と、見頃をまとめました", cta: "観光地を見る" },
    h1: ["朝に出て、", "月が出るころ帰る。"],
    lead: "かみのやま温泉の小夜月から、日帰りで行ける山形の名所です。車がなくても行けます。",
    navLabel: "行き先",
    stops: {
      yamadera: { time: "朝", name: "山寺", hook: "1,015段の先に、谷を見下ろすお堂", body: "杉の中の石段を、休みながら登ります。山の上のお堂からは、雪の谷と小さな駅まで見渡せます。", how: ["電車で約50分", "かみのやま温泉駅から乗り、山形駅で仙山線に乗りかえ"], facts: [["登って下りるまで", "約1時間30分"], ["入山料", "大人 {yama}"], ["入山できる時間", "8:30〜15:00（12〜3月）"]], tip: "石段は雪で滑ります。底に溝のある靴でどうぞ。" },
      zao: { time: "昼", name: "蔵王の樹氷", hook: "ロープウェイで、雪の怪物の中へ", body: "木に氷と雪が付いて育つ、冬だけの景色です。滑らない人も、標高1,661mの山頂駅まで上がれます。下りてきたら、白くにごった蔵王温泉の湯へ。", how: ["バスで約45分", "蔵王シャトルバス、片道{shuttle}・要予約（3/7まで）"], facts: [["見頃", "1月下旬〜2月中旬"], ["ロープウェイ往復", "大人 {rope}"], ["蔵王温泉の共同浴場", "{zaoBath}、6:00〜22:00"]], tip: "ロープウェイは8:30〜17:00。風の強い日は止まるので、朝に運行を確かめてください。" },
      castle: { time: "夕方", name: "上山城", hook: "展望台から、蔵王と城下町をひと目で", body: "宿と同じ町にあるお城です。中は町の歴史の資料館、外には足湯があります。早めに着いた日や、帰る日の午前にも寄れます。", how: ["駅から歩いて約15分", "宿の近くから町なかへは、路線バスがあります"], facts: [["開館", "9:00〜17:15（入館は16:45まで）"], ["入館料", "大人 {castle}"], ["休み", "木曜、12/29〜31"]], tip: "すぐ近くに、かやぶき屋根の武家屋敷通りがあります。" },
      ginzan: { time: "夜", name: "銀山温泉", hook: "ガス灯がともるころ、川沿いを歩く", body: "川の両側に木造の旅館が並ぶ温泉街です。冬は泊まりの予約が取りにくいので、日帰りで灯りを見て、小夜月の湯へ戻ります。", how: ["新幹線約45分とバス約40分", "かみのやま温泉駅から大石田駅まで、新幹線1本"], facts: [["入り方（3/7まで）", "大正ろまん館でシャトルバスへ"], ["シャトルバス往復", "予約 {gzMin}〜{gzMax}"], ["予約", "前日17:00まで"]], tip: "当日券は空きがあるときだけ（{gzDayMin}〜{gzDayMax}）。予約がないと入れない日があります。大正ろまん館から歩くのは危険です。大石田駅へ戻る路線バスは18時ごろまでなので、帰りの便も先に決めておきます。" },
    },
    official: "公式サイト",
    map: "地図を開く",
    ski: "スキー場をくらべる",
    townTitle: "上山の町で、もうひとつ",
    town: [["武家屋敷 三輪家", "かやぶき屋根の武士の家。中に入れます", "{buke}、9:00〜16:45、水曜休み"], ["下大湯 共同浴場", "町の人が通う、昔ながらの湯", "{bath}、6:00〜22:00"], ["タケダワイナリー", "ぶどう畑の中のワイナリーを見学", "11:30と15:00、予約制。12〜3月は土日祝休み"]],
    food: "お食事とカフェの地図を見る",
    monthsTitle: "行く月で選ぶ",
    months: [["1月", "楢下宿 雪の提灯回廊（1/30・31）"], ["2月", "加勢鳥（2/11）、樹氷の見頃"], ["4月", "上山城の桜"], ["6月", "さくらんぼ狩り"], ["8月", "すもも狩り"], ["9〜11月", "ぶどう、ラ・フランス狩り"]],
    filmTitle: "あの映画の、あの場所へ",
    filmLead: "上山と銀山温泉で撮られた、3つの作品です。",
    films: [["おくりびと", "上山コンチェルト館（上山市二日町）", "主人公が暮らす実家として撮影された建物です。アカデミー賞の外国語映画賞を取りました。中に入れるかは、行く前に観光物産協会（023-672-0839）へ。"], ["男はつらいよ 葛飾立志篇", "観音寺（湯の上観音）", "お祭りの日、寅さんが女学生にカバンを売る場面。観音堂のそばで撮影されました。"], ["おしん", "銀山温泉", "世界で放送されたドラマの撮影地。雪の日は、画面のままの町並みです。"]],
    endTitle: ["おかえりなさい。", "あとは、温泉だけ。"],
    endBody: "小夜月の温泉は{bathTo}まで。遊んで帰った夜も、ゆっくり温まれます。",
    checked: "料金と時刻は{date}に確かめたものです。雪や風で変わるので、行く前に公式サイトをご覧ください。",
  },
  en: {
    metaTitle: "Yamadera, Zao snow monsters & Ginzan Onsen day trips | Sayozuki",
    metaDesc: "Stay in Kaminoyama Onsen and take day trips by train and bus to Yamadera, the Zao snow monsters, Kaminoyama Castle and Ginzan Onsen. Routes, times, fares and winter entry rules.",
    teaser: { title: "Yamadera, snow monsters, Ginzan Onsen", body: "Day trips by train and bus: how to go and when", cta: "See day trips" },
    h1: ["Out in the morning,", "back by moonrise."],
    lead: "Day trips from Sayozuki in Kaminoyama Onsen to the best-known sights of Yamagata. No car needed.",
    navLabel: "Day trips",
    stops: {
      yamadera: { time: "Morning", name: "Yamadera", hook: "1,015 steps to a temple hall above the valley", body: "Climb the stone steps through tall cedars at your own pace. From the hall at the top you look down on the snowy valley and its tiny station.", how: ["About 50 min by train", "From Kaminoyama-Onsen Station, change at Yamagata to the Senzan Line"], facts: [["Up and down", "About 1.5 hours"], ["Entry", "Adult {yama}"], ["Entry hours", "8:30–15:00 (Dec–Mar)"]], tip: "The steps get icy. Wear shoes with good grip." },
      zao: { time: "Midday", name: "Zao snow monsters", hook: "Ride the ropeway into a crowd of ice giants", body: "Ice and snow build up on the trees until they look like monsters. Non-skiers can ride up too, to the summit station at 1,661 m. Afterwards, try the milky, acidic baths of Zao Onsen.", how: ["About 45 min by bus", "Zao Shuttle Bus, {shuttle} one way, booking required (until Mar 7)"], facts: [["Best time", "Late Jan to mid-Feb"], ["Ropeway return", "Adult {rope}"], ["Zao Onsen public baths", "{zaoBath}, 6:00–22:00"]], tip: "The ropeway runs 8:30–17:00 and stops in strong wind. Check in the morning before you go." },
      castle: { time: "Late afternoon", name: "Kaminoyama Castle", hook: "Mt. Zao and the old castle town in one view", body: "The castle stands in our own town. Inside is a local history museum, outside is a hot spring footbath. It also fits an early arrival or your last morning.", how: ["15 min walk from the station", "Local buses run from near the inn into town"], facts: [["Open", "9:00–17:15 (last entry 16:45)"], ["Entry", "Adult {castle}"], ["Closed", "Thursdays, Dec 29–31"]], tip: "A street of thatched samurai houses is close by." },
      ginzan: { time: "Night", name: "Ginzan Onsen", hook: "Walk the river as the gas lamps come on", body: "Wooden inns line both sides of a narrow river. Rooms here are hard to get in winter, so come for the evening lights and return to the hot spring at Sayozuki.", how: ["Shinkansen 45 min + bus 40 min", "Direct Shinkansen from Kaminoyama-Onsen to Oishida Station"], facts: [["Entry until Mar 7", "Shuttle from Taisho Romankan"], ["Shuttle return fare", "{gzMin}–{gzMax} booked ahead"], ["Book by", "17:00 the day before"]], tip: "Same-day tickets ({gzDayMin}–{gzDayMax}) are sold only if seats are left, so on busy days you cannot enter without a booking. Do not walk from Taisho Romankan: the winter road is dangerous. Buses back to Oishida end around 18:00, so plan your return first." },
    },
    official: "Official site",
    map: "Open map",
    ski: "Compare ski areas",
    townTitle: "More in Kaminoyama",
    town: [["Miwa Samurai House", "Step inside a thatched samurai home", "{buke}, 9:00–16:45, closed Wed"], ["Shimo-Oyu public bath", "The old-style bath the locals use", "{bath}, 6:00–22:00"], ["Takeda Winery", "Tour a winery among the vines", "11:30 and 15:00, by booking. Dec–Mar: closed weekends and holidays"]],
    food: "Restaurant & cafe map",
    monthsTitle: "What’s on, month by month",
    months: [["Jan", "Snow lanterns at Narage-shuku (Jan 30–31)"], ["Feb", "Kasedori straw-cloak festival (Feb 11), snow monsters at their best"], ["Apr", "Cherry blossoms at the castle"], ["Jun", "Cherry picking"], ["Aug", "Plum picking"], ["Sep–Nov", "Grape and pear picking"]],
    filmTitle: "Step into the scene",
    filmLead: "Three classics filmed in Kaminoyama and Ginzan Onsen.",
    films: [["Departures (Okuribito)", "Concerto House, Futsukamachi, Kaminoyama", "The lead character’s home in the film that won the Academy Award for Best Foreign Language Film. To ask if you can go inside, call the tourist office first: +81-23-672-0839 (Japanese)."], ["Tora-san (Otoko wa Tsurai yo, No. 16)", "Kannonji Temple, Kaminoyama", "On a festival day, Tora-san sells bags to schoolgirls. The scene was shot beside the Kannon hall."], ["Oshin", "Ginzan Onsen", "The TV drama watched around the world was filmed here. On a snowy day the street still looks like the screen."]],
    endTitle: ["Welcome back.", "The bath is waiting."],
    endBody: "The hot spring at Sayozuki is open until {bathTo}, so a full day out still ends warm.",
    checked: "Fares and times were checked on {date}. Snow and wind can change them, so please see the official sites before you go.",
  },
  zh: {
    metaTitle: "山寺、藏王树冰、银山温泉一日游｜上山温泉旅馆 小夜月",
    metaDesc: "住在上山温泉小夜月，乘电车和巴士一日往返山寺、藏王树冰、上山城和银山温泉。交通、时间、票价、冬季入场规定和影视取景地一览。",
    teaser: { title: "山寺、树冰、银山温泉，当天往返", body: "电车和巴士的走法与最佳时节", cta: "查看景点" },
    h1: ["清晨出门，", "月出时归来。"],
    lead: "从上山温泉小夜月出发，当天往返山形名胜。不开车也能去。",
    navLabel: "目的地",
    stops: {
      yamadera: { time: "清晨", name: "山寺", hook: "登上1,015级石阶，俯瞰山谷", body: "沿着杉林中的石阶慢慢往上走。从山顶的佛堂可以望见雪中的山谷和小小的车站。", how: ["电车约50分钟", "从上山温泉站（かみのやま温泉駅）上车，在山形站换乘仙山线"], facts: [["往返登山", "约1小时30分"], ["入山费", "成人 {yama}"], ["入山时间", "8:30〜15:00（12〜3月）"]], tip: "石阶积雪易滑，请穿防滑的鞋。" },
      zao: { time: "中午", name: "藏王树冰", hook: "乘缆车走进“雪怪”群", body: "冰雪一层层附着在树上，形成只有冬天才有的景色。不滑雪也能乘缆车到海拔1,661米的山顶站。下山后，再去泡乳白色的藏王温泉。", how: ["巴士约45分钟", "藏王接驳巴士，单程{shuttle}，需预约（3/7前）"], facts: [["最佳观赏期", "1月下旬〜2月中旬"], ["缆车往返", "成人 {rope}"], ["藏王温泉公共浴场", "{zaoBath}，6:00〜22:00"]], tip: "缆车8:30〜17:00运行，风大时停运。请当天早上确认。" },
      castle: { time: "傍晚", name: "上山城", hook: "从观景台望见藏王群山和城下町", body: "城堡就在旅馆所在的小城。里面是当地历史资料馆，外面有足汤。到得早的那天，或离开那天的上午也可以去。", how: ["从车站步行约15分钟", "旅馆附近有公交车前往市区"], facts: [["开馆", "9:00〜17:15（16:45停止入馆）"], ["门票", "成人 {castle}"], ["休馆", "周四、12/29〜31"]], tip: "附近有茅草屋顶的武家屋敷街。" },
      ginzan: { time: "夜晚", name: "银山温泉", hook: "煤气灯亮起时，沿河漫步", body: "小河两岸排列着木造旅馆。冬天这里很难订到房间，不妨当天往返看夜景，再回小夜月泡温泉。", how: ["新干线约45分钟＋巴士约40分钟", "从上山温泉站乘新干线直达大石田站"], facts: [["入场方式（3/7前）", "在大正浪漫馆换乘接驳巴士"], ["接驳巴士往返", "预约 {gzMin}〜{gzMax}"], ["预约截止", "前一天17:00"]], tip: "当日票（{gzDayMin}〜{gzDayMax}）仅在有空位时出售，人多的日子没有预约无法入场。请勿从大正浪漫馆（大正ろまん館）步行前往，冬季道路很危险。返回大石田站的公交车到18点左右为止，请先安排好回程。" },
    },
    official: "官方网站",
    map: "打开地图",
    ski: "比较滑雪场",
    townTitle: "在上山再逛一处",
    town: [["武家屋敷 三轮家", "可以入内参观的茅草屋顶武士宅邸", "{buke}，9:00〜16:45，周三休息"], ["下大汤公共浴场", "当地人常去的老式温泉", "{bath}，6:00〜22:00"], ["武田酒庄（Takeda Winery）", "参观葡萄园中的酒庄", "11:30和15:00，需预约。12〜3月周末及节假日休息"]],
    food: "查看餐厅和咖啡馆地图",
    monthsTitle: "按月份挑选",
    months: [["1月", "楢下宿 雪灯笼回廊（1/30・31）"], ["2月", "加势鸟祭（2/11）、树冰最佳观赏期"], ["4月", "上山城樱花"], ["6月", "采樱桃"], ["8月", "采李子"], ["9〜11月", "采葡萄和西洋梨"]],
    filmTitle: "走进影视名场面",
    filmLead: "在上山和银山温泉拍摄的三部作品。",
    films: [["入殓师", "上山Concerto馆（上山市二日町）", "主人公老家的取景地。影片曾获奥斯卡最佳外语片奖。能否入内参观，请事先致电观光物产协会：+81-23-672-0839（日语）。"], ["寅次郎的故事 第16部", "观音寺（汤之上观音）", "祭典当天，寅次郎向女学生叫卖皮包的一幕，就在观音堂旁拍摄。"], ["阿信", "银山温泉", "在世界各地播出的电视剧取景地。下雪的日子，街景仍如剧中一般。"]],
    endTitle: ["欢迎回来。", "接下来，只管泡汤。"],
    endBody: "小夜月的温泉开放至{bathTo}，玩了一天回来也能慢慢暖身。",
    checked: "票价和时刻于{date}确认。可能因雪或风而变动，出发前请查看官方网站。",
  },
  vi: {
    metaTitle: "Đi trong ngày: Yamadera, cây băng Zao, Ginzan Onsen | Sayozuki",
    metaDesc: "Ở Kaminoyama Onsen và đi trong ngày bằng tàu, xe buýt đến Yamadera, cây băng Zao, lâu đài Kaminoyama và Ginzan Onsen. Cách đi, giờ, giá vé và quy định mùa đông.",
    teaser: { title: "Yamadera, cây băng Zao, Ginzan Onsen", body: "Cách đi trong ngày bằng tàu và xe buýt, và mùa đẹp nhất", cta: "Xem điểm đến" },
    h1: ["Sáng ra đi,", "trăng lên thì về."],
    lead: "Các điểm nổi tiếng của Yamagata có thể đi trong ngày từ Sayozuki ở Kaminoyama Onsen. Không cần ô tô.",
    navLabel: "Điểm đến",
    stops: {
      yamadera: { time: "Sáng", name: "Yamadera", hook: "1.015 bậc đá lên ngôi chùa trên thung lũng", body: "Thong thả leo bậc đá giữa rừng tuyết tùng. Từ điện thờ trên núi, bạn nhìn thấy thung lũng phủ tuyết và nhà ga nhỏ xíu bên dưới.", how: ["Khoảng 50 phút bằng tàu", "Từ ga Kaminoyama-Onsen, đổi sang tuyến Senzan ở ga Yamagata"], facts: [["Leo lên và xuống", "Khoảng 1,5 giờ"], ["Vé vào", "Người lớn {yama}"], ["Giờ vào", "8:30–15:00 (tháng 12–3)"]], tip: "Bậc đá trơn vì tuyết. Hãy đi giày có đế bám tốt." },
      zao: { time: "Trưa", name: "Cây băng Zao", hook: "Đi cáp treo vào giữa bầy “quái vật tuyết”", body: "Băng và tuyết bám dày lên cây, tạo nên cảnh chỉ có vào mùa đông. Không trượt tuyết vẫn lên được ga đỉnh núi ở độ cao 1.661 m. Khi xuống, hãy ngâm mình trong nước trắng đục của Zao Onsen.", how: ["Khoảng 45 phút bằng xe buýt", "Zao Shuttle Bus, {shuttle} một chiều, cần đặt trước (đến 7/3)"], facts: [["Đẹp nhất", "Cuối tháng 1 – giữa tháng 2"], ["Cáp treo khứ hồi", "Người lớn {rope}"], ["Nhà tắm công cộng Zao", "{zaoBath}, 6:00–22:00"]], tip: "Cáp treo chạy 8:30–17:00 và dừng khi gió mạnh. Hãy kiểm tra vào buổi sáng." },
      castle: { time: "Chiều", name: "Lâu đài Kaminoyama", hook: "Ngắm núi Zao và phố cổ từ đài quan sát", body: "Lâu đài nằm ngay trong thị trấn của chúng tôi. Bên trong là bảo tàng lịch sử, bên ngoài có bồn ngâm chân. Có thể ghé vào ngày đến sớm hoặc sáng ngày về.", how: ["Đi bộ khoảng 15 phút từ ga", "Có xe buýt từ gần nhà trọ vào trung tâm"], facts: [["Mở cửa", "9:00–17:15 (vào trước 16:45)"], ["Vé vào", "Người lớn {castle}"], ["Nghỉ", "Thứ Năm, 29–31/12"]], tip: "Gần đó có phố nhà samurai mái tranh." },
      ginzan: { time: "Tối", name: "Ginzan Onsen", hook: "Dạo bờ sông khi đèn khí vừa thắp", body: "Các nhà trọ gỗ nằm dọc hai bên con sông nhỏ. Mùa đông rất khó đặt phòng ở đây, nên hãy đến ngắm đèn rồi về ngâm onsen ở Sayozuki.", how: ["Shinkansen 45 phút + xe buýt 40 phút", "Shinkansen đi thẳng từ Kaminoyama-Onsen đến ga Oishida"], facts: [["Cách vào (đến 7/3)", "Xe trung chuyển từ Taisho Romankan"], ["Xe trung chuyển khứ hồi", "Đặt trước {gzMin}–{gzMax}"], ["Hạn đặt", "17:00 ngày hôm trước"]], tip: "Vé trong ngày ({gzDayMin}–{gzDayMax}) chỉ bán khi còn chỗ, nên ngày đông không đặt trước sẽ không vào được. Đừng đi bộ từ Taisho Romankan vì đường mùa đông rất nguy hiểm. Xe buýt về Oishida chỉ chạy đến khoảng 18:00, hãy lên kế hoạch lượt về trước." },
    },
    official: "Trang chính thức",
    map: "Mở bản đồ",
    ski: "So sánh khu trượt tuyết",
    townTitle: "Thêm ở Kaminoyama",
    town: [["Nhà samurai Miwa", "Vào thăm ngôi nhà samurai mái tranh", "{buke}, 9:00–16:45, nghỉ thứ Tư"], ["Nhà tắm Shimo-Oyu", "Nhà tắm kiểu xưa của người dân địa phương", "{bath}, 6:00–22:00"], ["Takeda Winery", "Tham quan nhà làm rượu giữa vườn nho", "11:30 và 15:00, cần đặt trước. Tháng 12–3 nghỉ cuối tuần và ngày lễ"]],
    food: "Xem bản đồ quán ăn & cà phê",
    monthsTitle: "Chọn theo tháng",
    months: [["Th.1", "Đèn lồng tuyết ở Narage-shuku (30–31/1)"], ["Th.2", "Lễ hội áo rơm Kasedori (11/2), cây băng đẹp nhất"], ["Th.4", "Hoa anh đào ở lâu đài"], ["Th.6", "Hái anh đào"], ["Th.8", "Hái mận"], ["Th.9–11", "Hái nho và lê"]],
    filmTitle: "Bước vào cảnh phim",
    filmLead: "Ba tác phẩm được quay ở Kaminoyama và Ginzan Onsen.",
    films: [["Departures (Okuribito)", "Concerto House, Futsukamachi, Kaminoyama", "Ngôi nhà của nhân vật chính trong bộ phim đoạt giải Oscar Phim nói tiếng nước ngoài hay nhất. Muốn vào trong, hãy gọi trước cho hội du lịch: +81-23-672-0839 (tiếng Nhật)."], ["Tora-san (Otoko wa Tsurai yo, phần 16)", "Chùa Kannonji, Kaminoyama", "Cảnh Tora-san bán túi cho nữ sinh trong ngày hội được quay cạnh điện Quan Âm."], ["Oshin", "Ginzan Onsen", "Nơi quay bộ phim truyền hình được chiếu khắp thế giới. Ngày tuyết rơi, con phố vẫn như trên màn ảnh."]],
    endTitle: ["Mừng bạn trở về.", "Giờ chỉ còn onsen."],
    endBody: "Onsen ở Sayozuki mở đến {bathTo}, đi chơi cả ngày về vẫn thong thả làm ấm người.",
    checked: "Giá và giờ được kiểm tra ngày {date}. Tuyết và gió có thể làm thay đổi, vui lòng xem trang chính thức trước khi đi.",
  },
  th: {
    metaTitle: "เที่ยวไปเช้าเย็นกลับ ยามาเดระ ปีศาจหิมะซาโอ กินซังออนเซ็น | Sayozuki",
    metaDesc: "พักที่คามิโนยามะออนเซ็น แล้วนั่งรถไฟและรถบัสไปยามาเดระ ปีศาจหิมะซาโอ ปราสาทคามิโนยามะ และกินซังออนเซ็น รวมวิธีไป เวลา ค่าเข้า และกฎช่วงฤดูหนาว",
    teaser: { title: "ยามาเดระ ปีศาจหิมะ กินซังออนเซ็น", body: "วิธีไปเช้าเย็นกลับด้วยรถไฟและรถบัส พร้อมช่วงที่สวยที่สุด", cta: "ดูที่เที่ยว" },
    h1: ["ออกเดินทางตอนเช้า", "กลับมาเมื่อจันทร์ขึ้น"],
    lead: "ที่เที่ยวชื่อดังของยามากาตะที่ไปเช้าเย็นกลับได้จาก Sayozuki ในคามิโนยามะออนเซ็น ไม่ต้องมีรถก็ไปได้",
    navLabel: "ที่เที่ยว",
    stops: {
      yamadera: { time: "เช้า", name: "ยามาเดระ", hook: "ขึ้นบันได 1,015 ขั้น สู่วัดเหนือหุบเขา", body: "ค่อย ๆ เดินขึ้นบันไดหินกลางป่าสน จากศาลาบนเขามองเห็นหุบเขาหิมะและสถานีรถไฟเล็ก ๆ ด้านล่าง", how: ["รถไฟประมาณ 50 นาที", "ขึ้นที่สถานี Kaminoyama-Onsen แล้วเปลี่ยนเป็นสาย Senzan ที่สถานี Yamagata"], facts: [["เวลาเดินขึ้นลง", "ประมาณ 1.5 ชั่วโมง"], ["ค่าเข้า", "ผู้ใหญ่ {yama}"], ["เวลาเข้า", "8:30–15:00 (ธ.ค.–มี.ค.)"]], tip: "บันไดลื่นเพราะหิมะ ควรใส่รองเท้าที่ยึดเกาะดี" },
      zao: { time: "กลางวัน", name: "ปีศาจหิมะซาโอ", hook: "นั่งกระเช้าเข้าไปกลางฝูงปีศาจหิมะ", body: "น้ำแข็งและหิมะเกาะต้นไม้จนเป็นรูปร่างที่เห็นได้เฉพาะฤดูหนาว ไม่เล่นสกีก็ขึ้นไปถึงสถานียอดเขาที่ความสูง 1,661 เมตรได้ ลงมาแล้วแวะแช่น้ำแร่สีขาวขุ่นที่ซาโอออนเซ็น", how: ["รถบัสประมาณ 45 นาที", "Zao Shuttle Bus เที่ยวละ {shuttle} ต้องจองล่วงหน้า (ถึง 7 มี.ค.)"], facts: [["ช่วงที่สวยที่สุด", "ปลาย ม.ค.–กลาง ก.พ."], ["กระเช้าไปกลับ", "ผู้ใหญ่ {rope}"], ["โรงอาบน้ำซาโอออนเซ็น", "{zaoBath}, 6:00–22:00"]], tip: "กระเช้าเปิด 8:30–17:00 และหยุดเมื่อลมแรง กรุณาเช็กในตอนเช้าก่อนออกเดินทาง" },
      castle: { time: "เย็น", name: "ปราสาทคามิโนยามะ", hook: "ชมเทือกเขาซาโอและเมืองเก่าจากจุดชมวิว", body: "ปราสาทอยู่ในเมืองเดียวกับที่พัก ข้างในเป็นพิพิธภัณฑ์ประวัติศาสตร์ ข้างนอกมีบ่อแช่เท้า แวะได้ทั้งวันที่มาถึงเร็วและเช้าวันกลับ", how: ["เดินจากสถานีประมาณ 15 นาที", "มีรถบัสจากใกล้ที่พักเข้าเมือง"], facts: [["เวลาเปิด", "9:00–17:15 (เข้าได้ถึง 16:45)"], ["ค่าเข้า", "ผู้ใหญ่ {castle}"], ["วันหยุด", "วันพฤหัสบดี, 29–31 ธ.ค."]], tip: "ใกล้กันมีถนนบ้านซามูไรหลังคามุงหญ้า" },
      ginzan: { time: "กลางคืน", name: "กินซังออนเซ็น", hook: "เดินเลียบแม่น้ำเมื่อโคมแก๊สเริ่มสว่าง", body: "เรียวกังไม้เรียงรายสองฝั่งแม่น้ำสายเล็ก ฤดูหนาวจองห้องที่นี่ยาก จึงแนะนำให้มาชมแสงไฟ แล้วกลับไปแช่ออนเซ็นที่ Sayozuki", how: ["ชินคันเซ็น 45 นาที + รถบัส 40 นาที", "ชินคันเซ็นตรงจาก Kaminoyama-Onsen ถึงสถานี Oishida"], facts: [["วิธีเข้า (ถึง 7 มี.ค.)", "ต่อรถรับส่งที่ Taisho Romankan"], ["รถรับส่งไปกลับ", "จองล่วงหน้า {gzMin}–{gzMax}"], ["จองได้ถึง", "17:00 ของวันก่อนหน้า"]], tip: "ตั๋วหน้างาน ({gzDayMin}–{gzDayMax}) ขายเฉพาะเมื่อมีที่ว่าง วันที่คนเยอะถ้าไม่จองจะเข้าไม่ได้ อย่าเดินเท้าจาก Taisho Romankan เพราะถนนฤดูหนาวอันตรายมาก รถบัสกลับสถานี Oishida มีถึงประมาณ 18:00 ควรวางแผนขากลับไว้ก่อน" },
    },
    official: "เว็บไซต์ทางการ",
    map: "เปิดแผนที่",
    ski: "เปรียบเทียบลานสกี",
    townTitle: "เที่ยวต่อในคามิโนยามะ",
    town: [["บ้านซามูไรมิวะ", "เข้าชมบ้านซามูไรหลังคามุงหญ้าได้", "{buke}, 9:00–16:45 หยุดวันพุธ"], ["โรงอาบน้ำชิโมะโอยุ", "ออนเซ็นแบบดั้งเดิมที่คนท้องถิ่นใช้", "{bath}, 6:00–22:00"], ["Takeda Winery", "ชมโรงไวน์กลางไร่องุ่น", "11:30 และ 15:00 ต้องจอง ธ.ค.–มี.ค. หยุดเสาร์อาทิตย์และวันหยุดราชการ"]],
    food: "ดูแผนที่ร้านอาหารและคาเฟ่",
    monthsTitle: "เลือกตามเดือน",
    months: [["ม.ค.", "โคมไฟหิมะที่นาราเงะจูกุ (30–31 ม.ค.)"], ["ก.พ.", "เทศกาลคาเซโดริ (11 ก.พ.) และช่วงปีศาจหิมะสวยที่สุด"], ["เม.ย.", "ซากุระที่ปราสาท"], ["มิ.ย.", "เก็บเชอร์รี"], ["ส.ค.", "เก็บลูกพลัม"], ["ก.ย.–พ.ย.", "เก็บองุ่นและลูกแพร์"]],
    filmTitle: "ก้าวเข้าไปในฉากหนัง",
    filmLead: "ผลงาน 3 เรื่องที่ถ่ายทำในคามิโนยามะและกินซังออนเซ็น",
    films: [["Departures (Okuribito)", "Concerto House ย่าน Futsukamachi", "บ้านของตัวเอกในหนังที่ได้รางวัลออสการ์สาขาภาพยนตร์ภาษาต่างประเทศ หากอยากเข้าชมข้างใน กรุณาโทรถามสมาคมท่องเที่ยวก่อน +81-23-672-0839 (ภาษาญี่ปุ่น)"], ["โทระซัง (Otoko wa Tsurai yo ภาค 16)", "วัดคันนงจิ คามิโนยามะ", "ฉากที่โทระซังขายกระเป๋าให้นักเรียนหญิงในวันงานวัด ถ่ายทำข้างศาลาคันนง"], ["โอชิน", "กินซังออนเซ็น", "สถานที่ถ่ายทำละครที่ฉายไปทั่วโลก วันที่หิมะตก ถนนยังเหมือนในจอ"]],
    endTitle: ["ยินดีต้อนรับกลับ", "ที่เหลือคือแช่ออนเซ็น"],
    endBody: "ออนเซ็นของ Sayozuki เปิดถึง {bathTo} น. เที่ยวมาทั้งวันก็กลับมาแช่ให้อุ่นได้สบาย ๆ",
    checked: "ค่าใช้จ่ายและเวลาตรวจสอบเมื่อ {date} อาจเปลี่ยนเพราะหิมะหรือลม กรุณาดูเว็บไซต์ทางการก่อนเดินทาง",
  },
  ko: {
    metaTitle: "야마데라·자오 수빙·긴잔 온천 당일치기 온천 숙소 | 사요즈키",
    metaDesc: "가미노야마 온천 사요즈키에서 야마데라, 자오 수빙, 가미노야마성, 긴잔 온천으로. 전철과 버스로 가는 법, 시간, 요금, 겨울 입장 규칙과 촬영지를 정리했습니다.",
    teaser: { title: "야마데라, 수빙, 긴잔 온천을 당일치기로", body: "전철과 버스로 가는 법과 절정 시기", cta: "관광지 보기" },
    h1: ["아침에 나서서,", "달이 뜰 무렵 돌아오기."],
    lead: "가미노야마 온천의 사요즈키에서 당일치기로 갈 수 있는 야마가타의 명소입니다. 차가 없어도 갈 수 있습니다.",
    navLabel: "행선지",
    stops: {
      yamadera: { time: "아침", name: "야마데라", hook: "1,015개 돌계단 끝, 골짜기를 내려다보는 불당", body: "삼나무 숲 속 돌계단을 쉬엄쉬엄 오릅니다. 산 위 불당에서는 눈 덮인 골짜기와 작은 역까지 보입니다.", how: ["전철로 약 50분", "가미노야마온센역에서 타고 야마가타역에서 센잔선으로 환승"], facts: [["오르내리는 시간", "약 1시간 30분"], ["입산료", "성인 {yama}"], ["입산 시간", "8:30~15:00 (12~3월)"]], tip: "눈 때문에 계단이 미끄럽습니다. 밑창이 미끄럽지 않은 신발을 신으세요." },
      zao: { time: "낮", name: "자오 수빙", hook: "로프웨이를 타고 눈 괴물 속으로", body: "나무에 얼음과 눈이 붙어 자라는, 겨울에만 볼 수 있는 풍경입니다. 스키를 타지 않아도 해발 1,661m 정상역까지 갈 수 있습니다. 내려오면 뽀얀 자오 온천에 몸을 담가 보세요.", how: ["버스로 약 45분", "자오 셔틀버스, 편도 {shuttle}, 예약 필수 (3/7까지)"], facts: [["절정", "1월 하순~2월 중순"], ["로프웨이 왕복", "성인 {rope}"], ["자오 온천 공동 욕장", "{zaoBath}, 6:00~22:00"]], tip: "로프웨이는 8:30~17:00 운행하며 바람이 강하면 멈춥니다. 아침에 운행을 확인하세요." },
      castle: { time: "저녁 무렵", name: "가미노야마성", hook: "전망대에서 자오 산줄기와 옛 성 마을을 한눈에", body: "숙소와 같은 동네에 있는 성입니다. 안은 향토 역사 자료관이고 밖에는 족욕탕이 있습니다. 일찍 도착한 날이나 떠나는 날 오전에도 들르기 좋습니다.", how: ["역에서 걸어서 약 15분", "숙소 근처에서 시내로 가는 노선버스가 있습니다"], facts: [["개관", "9:00~17:15 (입장은 16:45까지)"], ["입장료", "성인 {castle}"], ["휴관", "목요일, 12/29~31"]], tip: "가까이에 초가지붕 무사 저택 거리가 있습니다." },
      ginzan: { time: "밤", name: "긴잔 온천", hook: "가스등이 켜질 무렵, 강가를 걷기", body: "작은 강 양쪽에 목조 료칸이 늘어선 온천 마을입니다. 겨울에는 숙박 예약이 어려우니, 당일치기로 불빛을 보고 사요즈키의 온천으로 돌아오세요.", how: ["신칸센 약 45분 + 버스 약 40분", "가미노야마온센역에서 오이시다역까지 신칸센 직통"], facts: [["입장 방법 (3/7까지)", "다이쇼 로만칸에서 셔틀버스 환승"], ["셔틀버스 왕복", "예약 {gzMin}~{gzMax}"], ["예약 마감", "전날 17:00"]], tip: "당일권({gzDayMin}~{gzDayMax})은 자리가 있을 때만 판매하므로, 붐비는 날은 예약 없이 들어갈 수 없습니다. 다이쇼 로만칸에서 걸어가는 것은 위험합니다. 오이시다역으로 돌아오는 노선버스는 18시 무렵까지이니 돌아오는 편을 먼저 정해 두세요." },
    },
    official: "공식 사이트",
    map: "지도 열기",
    ski: "스키장 비교하기",
    townTitle: "가미노야마에서 한 곳 더",
    town: [["무사 저택 미와 가옥", "안에 들어가 볼 수 있는 초가지붕 무사의 집", "{buke}, 9:00~16:45, 수요일 휴관"], ["시모오유 공동 욕장", "동네 사람들이 다니는 옛날식 온천", "{bath}, 6:00~22:00"], ["다케다 와이너리", "포도밭 속 와이너리 견학", "11:30, 15:00, 예약제. 12~3월은 주말·공휴일 휴무"]],
    food: "식당과 카페 지도 보기",
    monthsTitle: "가는 달로 고르기",
    months: [["1월", "나라게주쿠 눈 등롱 회랑 (1/30·31)"], ["2월", "가세도리 축제(2/11), 수빙 절정"], ["4월", "가미노야마성의 벚꽃"], ["6월", "체리 따기"], ["8월", "자두 따기"], ["9~11월", "포도, 서양배 따기"]],
    filmTitle: "그 영화 속, 그 장소로",
    filmLead: "가미노야마와 긴잔 온천에서 촬영된 세 작품입니다.",
    films: [["굿바이 (Good & Bye)", "가미노야마 콘체르토관 (후쓰카마치)", "주인공이 사는 집으로 촬영된 건물입니다. 아카데미 외국어영화상을 받은 작품입니다. 내부 관람은 가기 전에 관광물산협회에 문의하세요. +81-23-672-0839 (일본어)"], ["남자는 괴로워 16편", "간논지 (유노우에 관음)", "축제 날 도라 씨가 여학생들에게 가방을 파는 장면을 관음당 옆에서 촬영했습니다."], ["오싱", "긴잔 온천", "세계 곳곳에서 방영된 드라마의 촬영지. 눈 오는 날의 거리는 화면 속 그대로입니다."]],
    endTitle: ["어서 오세요.", "이제 온천만 남았습니다."],
    endBody: "사요즈키의 온천은 {bathTo}까지. 하루 종일 놀고 돌아온 밤에도 느긋하게 몸을 녹일 수 있습니다.",
    checked: "요금과 시간은 {date}에 확인했습니다. 눈이나 바람으로 바뀔 수 있으니 가기 전에 공식 사이트를 확인해 주세요.",
  },
};
