import type { Tr } from '../config/i18n-menu';
import type { MenuDetail } from './detail';

/** ゲスト画面に渡すメニュー1品（Squareの商品バリエーション単位） */
export interface MenuItem {
  id: string; // variation id
  itemId: string;
  name: string; // 日本語（Squareの登録名）
  names: Tr;
  desc: string;
  descs: Tr;
  price: number;
  category: string;
  tracked: boolean;
  stock: number | null; // 追跡していない商品は null
  soldOut: boolean;
  /** スタッフ画面で一時停止中（soldOut にも含めている） */
  paused: boolean;
  images: string[];
  imageIds: string[];
  /** 詳細ページの読み物（スタッフ画面で入れたもの）。無ければ null */
  detail: MenuDetail | null;
  /** 下書き（お客様の画面に出さず、注文も受けない） */
  draft: boolean;
  /** お酒（注文のときに20歳以上の確認が要る） */
  alcohol: boolean;
}

export interface Menu {
  fetchedAt: number;
  items: MenuItem[];
  categories: { name: string; names: Tr; order: number; cutoff?: string; preorder?: boolean }[];
}
