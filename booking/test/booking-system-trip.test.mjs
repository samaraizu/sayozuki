// 取り込みGAS：Trip.comのメール。SHOT は 2026-12-06 受信の実物（手で転送したもの）を getPlainBody の形にしたもの。
// 名前・予約番号・メールアドレスはダミー。日本語と英語が1通に並ぶ
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert';
import { test } from 'node:test';

const src = fs.readFileSync(new URL('../booking-system/Code.js', import.meta.url), 'utf8');
const ctx = vm.createContext({ console });
vm.runInContext(src + '\n;this.__x = { classifyTrip_, parseTrip_, tripRoomType_, applyMail_, applyRules_, calendarPlan_, makeCtx_, tagsOf_, TAG, TYPED, CHANNELS };', ctx);
const X = ctx.__x;
const table = (rows) => ({ rows: rows.map((v, i) => ({ _row: i + 2, v, dirty: {}, isNew: false })) });
const ROOMS = [{ '部屋': '302', '定員': 1, '状態': '販売可' }, { '部屋': '301', '定員': 4, '状態': '販売可' }, { '部屋': '月山', '定員': 4, '状態': '販売可' }];

const NO = '1300000000000001';
const SUBJ = `Fwd: 要対応 - 新しい予約が入りました（予約番号#${NO}#）//Action required - New booking received (booking no. #${NO}#)`;
const SHOT = `---------- Forwarded message ---------
From: <auto_reservation@trip.com>
Date: Sun, Dec 6, 2026 at 11:12
Subject: 要対応 - 新しい予約が入りました（予約番号#${NO}#）//Action required - New
booking received (booking no. #${NO}#)
To: <info@example.com>

印刷する
<https://ebooking.trip.com/ebkorderv3/printEmail?micro=true&orderid=${NO}>
新しい予約が入りました
 このメールアドレスに直接返信することはできません。返信する場合は、下のボタンを選択してください。
 2026年12月28日 15:00までに確定してください
予約番号：${NO} 施設確認番号 /
小夜月

宿泊者姓名:
TEST/TARO
客室タイプ:Japanese Style Room with Shared Bathroom Flexible-until 1 day before
arrival-Room Only-Prepay | 1室専用在庫
ベッドタイプ:2台布団
宿泊日:2026年12月28日 - 2026年12月29日 | 1泊
到着予定時刻:12月28日 15:00 - 12月28日 21:00
食事:食事なし
宿泊客（予定）:大人2名

お支払い情報
販売価格（手数料含まない）｜前払い｜月次決済
宿泊料金 1室 × 1泊
この料金は大人2名分です

元の宿泊料金 (サービス料/税込み) 11165.00
割引: ダイヤモンド会員 15% off -1675.00
最終宿泊料金 (サービス料/税込み) 9490.00
消費税 +863.00
貴施設への支払い額 JPY9490.00
税金とチャージ（フロント精算）
予約1回につき発生する料金: 入湯税 +600.00
承認
補足
種類 詳細
特別リクエスト
その他のリクエスト:
角部屋以外,消臭済みの客室,駐車場,静かな客室
上記は宿泊客の当初のリクエストです。最新の確定内容については、メッセージ履歴をご確認ください。
表示 <https://ebooking.ctrip.com/im/orderTransfer?orderId=${NO}>
キャンセルポリシー
2026年12月28日 00:00（施設の現地時間）まで : 無料
備考
1 事前決済の予約です。お客様が既に客室を支払ったため、保留してください。
お客様と連絡
お客様の希望言語 中国語
メール お客様のメールアドレス <dummy@guest.trip.com>
New Booking Received
 Please confirm it no later than 15:00, Dec 28, 2026
Reservation no.${NO} Property confirmation no. /
Sayozuki

Guest Name:
TEST/TARO
Room Type:Japanese Style Room with Shared Bathroom Flexible-until 1 day
before arrival-Room Only-Prepay | 1 room(s)Allotment
Bed type:2 Futon bed
Staying period:Dec 28, 2026 - Dec 29, 2026 | 1 night(s)
Meals:No meals
Guests (estimated):2 adults
Your payout JPY9490.00
Other requests:
Non-corner room,Deodorized room,Parking space,Quiet room
The guest's original requests are listed above.
`;

test('件名で種類を決める（承認待ちのリクエストや認証コードは読まない）', () => {
  assert.strictEqual(X.classifyTrip_(SUBJ), 'confirm');
  assert.strictEqual(X.classifyTrip_(`予約がキャンセルされました（予約番号#${NO}#）//Booking cancelled (booking no. #${NO}#)`), 'cancel');
  assert.strictEqual(X.classifyTrip_(`予約が変更されました（予約番号#${NO}#）//Booking modified (booking no. #${NO}#)`), 'change');
  assert.strictEqual(X.classifyTrip_(`要対応 - キャンセルリクエスト（予約番号#${NO}#）//Cancellation request (booking no. #${NO}#)`), null);
  assert.strictEqual(X.classifyTrip_('Trip eBooking 認証コード'), null);
});

test('部屋タイプから料金プランを落とす', () => {
  assert.strictEqual(X.tripRoomType_('Japanese Style Room with Shared Bathroom Flexible-until 1 day before arrival-Room Only-Prepay | 1室専用在庫'), 'Japanese Style Room with Shared Bathroom');
  assert.strictEqual(X.tripRoomType_('Twin Room Non-refundable-Breakfast-Prepay'), 'Twin Room');
  assert.strictEqual(X.tripRoomType_('Japanese Room-Room Only-Pay at hotel'), 'Japanese Room');
});

test('実物の形を読む', () => {
  const p = X.parseTrip_('confirm', SUBJ, SHOT, '2026-12-06');
  assert.strictEqual(p.ok, true);
  assert.strictEqual(p.code, NO);
  assert.strictEqual(p.channel, 'Trip.com');
  assert.strictEqual(p.checkIn, '2026-12-28');
  assert.strictEqual(p.checkOut, '2026-12-29');
  assert.strictEqual(p.roomType, 'Japanese Style Room with Shared Bathroom');
  assert.strictEqual(p.adults, 2);
  assert.strictEqual(p.children, 0);
  assert.strictEqual(p.name, 'TARO TEST');
  assert.strictEqual(p.contact, 'dummy@guest.trip.com');
  assert.strictEqual(p.payout, 9490);
  assert.strictEqual(p.guestTotal, 9490);
  assert.strictEqual(p.payAtHotel, false);
  assert.strictEqual(p.confirmBy, '12/28 15:00');
  assert.strictEqual(p.request, '角部屋以外、消臭済みの客室、駐車場、静かな客室 / 希望言語：中国語');
  assert.ok(p.url.includes(NO));
  assert.deepStrictEqual([...p.warns], []);
});

test('食事付き・子ども・2室は要確認に出す。日程がなければ読めない扱い', () => {
  const body = SHOT.replace('食事:食事なし', '食事:朝食2名分').replace('宿泊客（予定）:大人2名', '宿泊客（予定）:大人2名、子供1名').replace('宿泊料金 1室 × 1泊', '宿泊料金 2室 × 1泊');
  const p = X.parseTrip_('confirm', SUBJ, body, '2026-12-06');
  assert.strictEqual(p.children, 1);
  assert.ok(p.warns.some((w) => /食事あり/.test(w)));
  assert.ok(p.warns.some((w) => /2室/.test(w)));
  assert.strictEqual(X.parseTrip_('confirm', SUBJ, 'Guest Name:\nA/B\n', '2026-12-06').ok, false);
});

test('台帳に入れる：媒体・部屋タイプの紐付け・自動の部屋決め・承認の通知・カレンダー色', () => {
  assert.ok(X.CHANNELS.includes('Trip.com'));
  const res = table([]);
  res.sheet = null;
  const trip = table([]);
  const c = X.makeCtx_(res, table([]), table(ROOMS), table([]), table([]), trip);
  const notes = [];
  const p = X.parseTrip_('confirm', SUBJ, SHOT, '2026-12-06');
  assert.strictEqual(X.applyMail_(c, p, '2026-12-06', notes), '追加');
  const r = res.rows[0];
  assert.strictEqual(r.v['媒体'], 'Trip.com');
  assert.strictEqual(r.v['支払い状況'], '媒体で決済済');
  assert.strictEqual(r.v['受取額'], 9490);
  assert.strictEqual(r.v['メモ'], 'Trip.comの要望：角部屋以外、消臭済みの客室、駐車場、静かな客室 / 希望言語：中国語');
  assert.strictEqual(trip.rows.length, 1);
  assert.strictEqual(trip.rows[0].v['Trip.comの部屋タイプ'], 'Japanese Style Room with Shared Bathroom');
  assert.ok(notes.some((n) => /新しい予約（Trip\.com）/.test(n) && /承認/.test(n) && /12\/28 15:00/.test(n)));

  X.applyRules_(c, '2026-12-06', notes);
  assert.strictEqual(r.v['部屋'], '301'); // 2名なので定員1の302は飛ばす
  assert.strictEqual(X.calendarPlan_(r, 'https://x').color, 'GREEN');
});

test('キャンセル', () => {
  const res = table([{ '媒体': 'Trip.com', '予約番号': NO, 'ステータス': '確定', '部屋': '301', 'チェックイン': '2026-12-28', 'チェックアウト': '2026-12-29', '大人': 2 }]);
  const c = X.makeCtx_(res, table([]), table(ROOMS), table([]), table([]), table([]));
  const notes = [];
  const cn = X.parseTrip_('cancel', `予約がキャンセルされました（予約番号#${NO}#）`, '宿泊日:2026年12月28日 - 2026年12月29日 | 1泊\n', '2026-12-10');
  assert.strictEqual(X.applyMail_(c, cn, '2026-12-10', notes), 'キャンセルにした');
  assert.strictEqual(res.rows[0].v['ステータス'], 'キャンセル');
  assert.ok(notes.some((n) => /キャンセル（Trip\.com）/.test(n)));
});
