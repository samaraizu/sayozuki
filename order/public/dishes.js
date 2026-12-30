// 商品の詳細ページ（/menu/<slug>）と、注文画面で商品をタップしたときのモーダルの中身。
// ふだんはスタッフ画面の「メニュー」→ 商品の編集 →「詳細ページ」で入れる（D1、src/square/detail.ts）。
// ここに書いた分は、スタッフ画面でまだ詳細ページを保存していない商品の初期値（保存すると画面の内容が優先される）。
// key = Squareに登録した日本語の商品名（src/config/i18n-menu.ts の ITEMS と同じ）。価格・在庫・Squareの写真はここに書かず、
// /api/public/menu（客室QRなしで読める）から引く。ここに書くのは、Squareの「説明」に収まらない読み物だけ。
//
// price … まだ Square に無い品の初期値（スタッフ画面の下書きから Square に入れるときに使う）
// prep: true … 仕込みが要る事前予約制の品（夕食・朝食）。注文画面では注文できず、予約のとき（Airbnbは宿がメッセージで聞いて予約管理に入れる）に申し込む
// photos … Squareに写真が無いときに使う写真のパス。空のあいだは shots（撮る予定のカット）を写真枠に出す
// 本文・内容・アレルゲンはモック用の仮の文章。料理長に確かめてから差し替える
// allergens: null … アレルゲンが未確認。お客様の画面には「確認中」と出し、スタッフ画面の1回で公開は使えない（編集画面で確かめて入れる）
// 文章は日本語と英語。繁体字・簡体字・韓国語は英語で出す（pickD）

export const DISH_CATS = {
  dinner: { ja: '夕食', en: 'Dinner' },
  breakfast: { ja: '朝食', en: 'Breakfast' },
  drink: { ja: 'お飲み物', en: 'Drinks' },
  sweet: { ja: 'お菓子', en: 'Sweets' }
};

export const ALLERGENS = {
  egg: { ja: '卵', en: 'Egg' },
  milk: { ja: '乳', en: 'Milk' },
  wheat: { ja: '小麦', en: 'Wheat' },
  shrimp: { ja: 'えび', en: 'Shrimp' },
  crab: { ja: 'かに', en: 'Crab' },
  soba: { ja: 'そば', en: 'Buckwheat' },
  peanut: { ja: '落花生', en: 'Peanut' },
  walnut: { ja: 'くるみ', en: 'Walnut' },
  soy: { ja: '大豆', en: 'Soy' },
  beef: { ja: '牛肉', en: 'Beef' },
  fish: { ja: '魚介', en: 'Fish' },
  sesame: { ja: 'ごま', en: 'Sesame' },
  pork: { ja: '豚肉', en: 'Pork' },
  alcohol: { ja: 'アルコール', en: 'Alcohol' }
};

export const DISHES = [
  {
    slug: 'sukiyaki',
    key: '山形牛すき焼き',
    name: { ja: '山形牛すき焼き 〆の讃岐うどん付き', en: 'Yamagata beef sukiyaki with udon to finish' },
    cat: 'dinner',
    prep: true,
    kicker: { ja: '部屋で炊く山形牛の割下鍋。〆はうどんで', en: 'Yamagata beef simmered at your table, finished with udon' },
    story: {
      ja: '霜の細かい山形牛を、甘さを控えた割下でさっと煮ます。卓上の鍋はお部屋にお持ちし、溶き卵にくぐらせてどうぞ。肉と野菜の旨みが溶けた割下に、最後はコシの強い讃岐うどんを入れて〆にします。',
      en: 'Finely marbled Yamagata beef, briefly simmered in a lightly sweet warishita broth at your table — dip each slice in beaten egg. When the broth is rich with beef and vegetables, finish with firm Sanuki udon noodles.'
    },
    contents: [
      { ja: '山形牛（すき焼き用）', en: 'Yamagata beef, sliced for sukiyaki' },
      { ja: '焼き豆腐・白菜・春菊・長ねぎ・椎茸', en: 'Grilled tofu, napa cabbage, shungiku, leek, shiitake' },
      { ja: '卵（1人1個）', en: '1 egg per person' },
      { ja: '〆の讃岐うどん', en: 'Sanuki udon to finish' }
    ],
    serve: { ja: '18:00〜19:30 のお好きな時間', en: 'Any time 18:00–19:30' },
    portion: { ja: '2人前', en: 'Serves 2' },
    allergens: ['egg', 'wheat', 'soy', 'beef'],
    note: { ja: '仕入れの都合で、ご予約のときにお申し込みいただく事前予約制です。', en: 'Book together with your stay; not available on the day.' },
    photos: ['/images/menu/sukiyaki.jpg', '/images/menu/sukiyaki-udon.jpg']
  },
  // 2026-12-30 現地での打ち合わせ（ユキさん・海斗さん）で決めた朝食・夕食。
  // 価格・お届けの時間・内容・アレルゲンは未定なので空けてある（allergens: null は「確認中」と出す）。
  // 決まったらスタッフ画面の「メニュー」で入れて公開する
  {
    slug: 'breakfast-buffet',
    price: 1000, // HP の朝食と同じ1人1,000円（lib/site.ts の meals.breakfast）
    key: '朝食ブッフェ',
    name: { ja: '朝食ブッフェ', en: 'Breakfast buffet' },
    cat: 'breakfast',
    prep: true,
    kicker: { ja: '朝はブッフェで、お好きなものを', en: 'Help yourself at the morning buffet' },
    portion: { ja: '1名様', en: 'Per person' },
    allergens: null,
    note: { ja: 'ご予約のときにお申し込みいただく事前予約制です。', en: 'Book together with your stay; not available on the day.' },
    photos: []
  },
  {
    slug: 'karaage-set',
    key: '唐揚げ定食',
    name: { ja: '唐揚げ定食', en: 'Karaage set meal' },
    cat: 'dinner',
    prep: true,
    kicker: { ja: '揚げたての唐揚げの定食', en: 'Japanese fried chicken set meal' },
    portion: { ja: '1人前', en: 'For 1' },
    allergens: null,
    note: { ja: 'ご予約のときにお申し込みいただく事前予約制です。', en: 'Book together with your stay; not available on the day.' },
    photos: []
  },
  {
    slug: 'fish-set',
    key: 'お魚定食',
    name: { ja: 'お魚定食', en: 'Fish set meal' },
    cat: 'dinner',
    prep: true,
    kicker: { ja: 'お魚の定食', en: 'Japanese set meal with fish' },
    portion: { ja: '1人前', en: 'For 1' },
    allergens: null,
    note: { ja: 'ご予約のときにお申し込みいただく事前予約制です。', en: 'Book together with your stay; not available on the day.' },
    photos: []
  },
  {
    slug: 'yonaki-soba',
    key: '夜鳴きそば',
    name: { ja: '夜鳴きそば', en: 'Yonaki soba (shoyu ramen)' },
    cat: 'dinner',
    prep: true,
    kicker: { ja: '昔ながらの醤油ラーメン', en: 'Old-style soy sauce ramen' },
    portion: { ja: '1人前', en: 'For 1' },
    allergens: null,
    note: { ja: 'ご予約のときにお申し込みいただく事前予約制です。', en: 'Book together with your stay; not available on the day.' },
    photos: []
  },
  {
    slug: 'nabe-group',
    key: '鍋（団体様向け）',
    name: { ja: '鍋（団体様向け）', en: 'Hot pot (for groups)' },
    cat: 'dinner',
    prep: true,
    kicker: { ja: '団体でのご宿泊に、みんなで囲む鍋', en: 'A shared hot pot for group stays' },
    portion: { ja: '1名様', en: 'Per person' },
    allergens: null,
    note: { ja: '団体様向けです。ご予約のときにお申し込みください。', en: 'For groups. Book together with your stay.' },
    photos: []
  }
];

export const dishBySlug = (slug) => DISHES.find((d) => d.slug === slug);
export const dishByKey = (name) => DISHES.find((d) => d.key === name);

const CAT_OF = { 夕食: 'dinner', 朝食: 'breakfast', 飲み物: 'drink', お菓子: 'sweet' };

/**
 * メニューの1品（/api/menu・/api/public/menu）の詳細ページ。スタッフ画面で入れた detail があればそれ、無ければ上の DISHES。
 * cat はその品のカテゴリ（{ name, names, preorder }）
 */
export function dishFor(item, cat) {
  if (!item) return undefined;
  const d = item.detail;
  if (!d || !d.slug) return dishByKey(item.name);
  const fixed = dishByKey(item.name);
  const c = d.contents || {};
  return {
    slug: d.slug,
    key: item.name,
    name: { ja: item.name, ...(item.names || {}) },
    cat: CAT_OF[item.category],
    catLabel: cat ? { ja: cat.name, ...(cat.names || {}) } : null,
    prep: Boolean(cat && cat.preorder),
    kicker: d.kicker,
    story: d.story,
    contents: (c.ja || []).map((ja, k) => ({ ja, en: (c.en || [])[k] || '' })),
    serve: d.serve,
    portion: d.portion,
    allergens: d.allergens || [],
    note: d.note,
    // 写真は Square の商品写真。無ければ同じ品の DISHES の写真
    photos: fixed ? fixed.photos || [] : []
  };
}

/** 料理の文章は日英だけ持つので、中国語・韓国語は英語で出す */
export const pickD = (obj, lang) => (obj ? obj[lang] || (lang !== 'ja' && obj.en) || obj.ja || '' : '');
