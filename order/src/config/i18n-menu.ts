/**
 * Squareのカタログは日本語1本で管理し、他言語はここで持つ。
 * キー = Squareに登録した日本語の「商品名」「カテゴリ名」そのもの。
 * 商品を増やしたら、ここに同じ日本語名で4言語の訳を足す（未登録の言語は日本語で表示される）。
 */
export type Lang = 'ja' | 'en' | 'zht' | 'zhs' | 'ko';
export type Tr = Partial<Record<Lang, string>>;

export interface CategoryConf {
  names: Tr;
  order: number;
  /** この時刻（日本時間）を過ぎたら当日の注文を締め切る */
  cutoff?: string;
  /**
   * 事前予約だけの品（夕食・朝食）。仕込みが要り当日言われても用意できないので、注文画面では紹介だけ出して注文は受けない。
   * 申込は予約のとき（HP・ほかのサイト）か、Airbnb は宿からメッセージで聞いて予約管理に入れる
   */
  preorder?: boolean;
}

export const CATEGORIES: Record<string, CategoryConf> = {
  夕食: { order: 1, preorder: true, names: { en: 'Dinner', zht: '晚餐', zhs: '晚餐', ko: '저녁' } },
  夜食: { order: 2, names: { en: 'Late night', zht: '宵夜', zhs: '夜宵', ko: '야식' } },
  飲み物: { order: 3, names: { en: 'Drinks', zht: '飲品', zhs: '饮品', ko: '음료' } },
  // ここに入れた商品はお酒として扱う（注文のときに20歳以上の確認を出す。src/square/detail.ts の isAlcohol）
  お酒: { order: 4, names: { en: 'Alcohol', zht: '酒類', zhs: '酒类', ko: '주류' } },
  お菓子: { order: 5, names: { en: 'Sweets', zht: '點心', zhs: '点心', ko: '과자' } },
  朝食: { order: 6, preorder: true, names: { en: 'Breakfast', zht: '早餐', zhs: '早餐', ko: '아침 식사' } },
  翌朝: { order: 7, names: { en: 'Morning', zht: '隔日早晨', zhs: '次日早晨', ko: '다음날 아침' } },
  その他: { order: 8, names: { en: 'Others', zht: '其他', zhs: '其他', ko: '기타' } }
};

export const ITEMS: Record<string, { name: Tr; desc?: Tr }> = {
  山形牛すき焼き: {
    name: { en: 'Yamagata beef sukiyaki', zht: '山形牛壽喜燒', zhs: '山形牛寿喜烧', ko: '야마가타규 스키야키' },
    desc: { en: 'For 2, udon to finish', zht: '2人份・附讚岐烏龍麵', zhs: '2人份・附赞岐乌冬面', ko: '2인분・마무리 사누키 우동' }
  },
  お造り盛り合わせ: {
    name: { en: 'Assorted sashimi', zht: '生魚片拼盤', zhs: '生鱼片拼盘', ko: '모둠 회' },
    desc: { en: 'For 2', zht: '2人份', zhs: '2人份', ko: '2인분' }
  },
  塩むすび: {
    name: { en: 'Salt rice balls', zht: '鹽味飯糰', zhs: '盐味饭团', ko: '소금 주먹밥' },
    desc: { en: '2 pcs with pickles', zht: '2個・附醬菜', zhs: '2个・附酱菜', ko: '2개・절임 반찬 포함' }
  },
  玉子サンドウィッチ: {
    name: { en: 'Egg sandwich', zht: '雞蛋三明治', zhs: '鸡蛋三明治', ko: '달걀 샌드위치' },
    desc: { en: '4 pieces', zht: '4片', zhs: '4片', ko: '4조각' }
  },
  カップラーメン: {
    name: { en: 'Cup noodles', zht: '杯麵', zhs: '杯面', ko: '컵라면' },
    desc: { en: 'Hot water included', zht: '附熱水', zhs: '附热水', ko: '뜨거운 물 제공' }
  },
  '地酒 一合': {
    name: { en: 'Local sake (180 ml)', zht: '在地清酒 一合', zhs: '本地清酒 一合', ko: '지역 사케 1홉' },
    desc: { en: 'Chilled or warm', zht: '冷飲／溫飲', zhs: '冷饮／温饮', ko: '차갑게 / 따뜻하게' }
  },
  '瓶ビール 中瓶': {
    name: { en: 'Bottled beer (500 ml)', zht: '瓶裝啤酒（中瓶）', zhs: '瓶装啤酒（中瓶）', ko: '병맥주(중병)' },
    desc: { en: '2 glasses', zht: '附2個杯子', zhs: '附2个杯子', ko: '잔 2개' }
  },
  ラ・フランスジュース: {
    name: { en: 'La France pear juice', zht: '洋梨果汁（La France）', zhs: '洋梨果汁（La France）', ko: '라프랑스 배 주스' },
    desc: { en: 'From Yamagata', zht: '山形產', zhs: '山形产', ko: '야마가타산' }
  },
  天然水: { name: { en: 'Mineral water', zht: '天然水', zhs: '天然水', ko: '생수' } },
  緑茶: { name: { en: 'Green tea (bottle)', zht: '綠茶（瓶裝）', zhs: '绿茶（瓶装）', ko: '녹차(병)' } },
  翌朝のコーヒー: {
    name: { en: 'Morning coffee', zht: '隔日早晨咖啡', zhs: '次日早晨咖啡', ko: '다음날 아침 커피' },
    desc: { en: 'At your door when you wake', zht: '於起床時間送到門前', zhs: '于起床时间送到门前', ko: '기상 시간에 문 앞으로' }
  },
  朝食ブッフェ: {
    name: { en: 'Breakfast buffet', zht: '自助早餐', zhs: '自助早餐', ko: '조식 뷔페' },
    desc: { en: 'Per person', zht: '每位', zhs: '每位', ko: '1인' }
  },
  唐揚げ定食: {
    name: { en: 'Karaage set meal', zht: '日式炸雞定食', zhs: '日式炸鸡定食', ko: '가라아게 정식' },
    desc: { en: 'For 1', zht: '1人份', zhs: '1人份', ko: '1인분' }
  },
  お魚定食: {
    name: { en: 'Fish set meal', zht: '魚定食', zhs: '鱼定食', ko: '생선 정식' },
    desc: { en: 'For 1', zht: '1人份', zhs: '1人份', ko: '1인분' }
  },
  夜鳴きそば: {
    name: { en: 'Yonaki soba (shoyu ramen)', zht: '夜鳴拉麵（醬油拉麵）', zhs: '夜鸣拉面（酱油拉面）', ko: '요나키 소바(간장 라멘)' },
    desc: { en: 'For 1', zht: '1人份', zhs: '1人份', ko: '1인분' }
  },
  '鍋（団体様向け）': {
    name: { en: 'Hot pot (for groups)', zht: '火鍋（團體用）', zhs: '火锅（团体用）', ko: '나베(단체용)' },
    desc: { en: 'Per person', zht: '每位', zhs: '每位', ko: '1인' }
  },
  レイトチェックアウト: {
    name: { en: 'Late check-out', zht: '延遲退房', zhs: '延迟退房', ko: '레이트 체크아웃' },
    desc: { en: 'Until 12 noon', zht: '延長至中午12點', zhs: '延长至中午12点', ko: '낮 12시까지 연장' }
  }
};
