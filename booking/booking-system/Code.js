/**
 * 小夜月 予約台帳 — Airbnb・Agoda・Expedia・Trip.comメールの自動取り込み（Google Apps Script）
 *
 * 5分ごとにやること
 *   1. Gmailから Airbnb・Agoda・Expedia・Trip.com の「予約確定」「キャンセル」「予約変更」メールを探す
 *   2. 中身を読んで「予約」タブに書く（AIは使わない。メールの決まった位置から文字を抜く）
 *   3. 「Airbnb」タブにiCal URLを入れたリスティングは、Airbnbのカレンダーと日程を照合する
 *   4. 同じ部屋・同じ日の重複、準備中の部屋への予約、定員超えを「要確認」に出す
 *   5. 新しく要確認が出たら、メールで知らせる
 *
 * 使う関数
 *   setup  … 最初に1回だけ。タブを作って、過去1年分のメールを取り込んで、5分ごとの自動実行を入れる
 *   run    … 自動で5分ごとに動く。手で押してもいい
 *   dryRun … シートに書かずに、直近60日のメールの読み取り結果だけを「実行ログ」に出す（確認用）
 *   setupCalendar … Googleカレンダー連携を足したときに1回だけ。カレンダーを作って、今ある予約を書く
 *   setupAgoda … Agodaの取り込みを足したときに1回だけ。「Agoda」タブを作り、媒体の選択肢にAgodaを足す
 *   importPast … 過去1年分のメールをさかのぼって取り込む（ふだんの run は直近14日だけ）。並べ替えはしない
 *   useThisAccount … 取り込みを、今エディタを開いているアカウントで動かす（そのアカウントのGmailを読む）
 *   refreshAgoda … Agodaの読み方を直したあとに1回。直近60日のAgodaのメールを読み直して台帳を上書きする
 *   setupExpedia … Expediaの取り込みを足したときに1回だけ。「Expedia」タブを作り、媒体の選択肢にExpediaを足す
 *   refreshExpedia … Expediaの読み方を直したあとに1回。直近60日のExpediaのメールを読み直して台帳を上書きする
 *   setupTrip … Trip.comの取り込みを足したときに1回だけ。「Trip.com」タブを作り、媒体の選択肢にTrip.comを足す
 *   refreshTrip … Trip.comの読み方を直したあとに1回。直近60日のTrip.comのメールを読み直して台帳を上書きする
 *
 * Googleカレンダー：キャンセル以外の予約を「小夜月 予約」カレンダーに終日の予定で書く（泊まる夜の日に出る）。
 * 「仮」（HPの決済待ちなど）も【仮】を付けて灰色で出す。
 * 台帳を直せば次の実行でカレンダーも直る。カレンダー側で直しても台帳には戻らない（台帳が正）。
 *
 * 台帳の持ち主のGoogleアカウント（Airbnbのメールが届くアカウント）で作ること。
 * Gmailを読むのは、このスクリプトを作ったアカウントの受信箱だけ。
 *
 * スクリプトプロパティ（コードは公開リポジトリにも置くので、アドレスはここに書かない）
 *   NOTIFY_TO  … 通知メールを足す宛先（カンマ区切り）。スクリプトを作ったアカウントには何もしなくても送る
 *   SLACK_WEBHOOK_URL … 通知メールと同じ文を送る Slack の Incoming Webhook。空なら送らない。満室アラートはメールに載せず、ここにだけ送る
 *   calendarId … setupCalendar が自動で入れる。手で触らない
 *   CF_SYNC_URL   … Cloudflare版の予約管理（https://booking.sayozuki.com）。空なら同期しない
 *   CF_SYNC_TOKEN … Cloudflare版と同じ合言葉（Worker の Secret SYNC_TOKEN と同じ値）
 *
 * Cloudflare版への移行中は、毎回の実行で
 *   はじめに：Cloudflare版のアプリで入れた予約のうち、まだ台帳にないものを台帳の末尾に足す
 *   おわりに：台帳（予約・部屋）の中身をまるごと Cloudflare版のD1に送る
 * 台帳に書くのはこのGASだけのまま。泊数・入湯税・要確認・カレンダー・通知はアプリの予約にもかかる。
 */

// ===== 設定 =====
const CONFIG = {
  // 新規予約でも通知するか（海斗にはAirbnbのメールが届かないのでオン）
  NOTIFY_NEW_BOOKING: true,
  // ふだんの取り込みで遡る日数／setupで最初に遡る日数
  SEARCH_DAYS: 14,
  FIRST_IMPORT_DAYS: 365,
  // 入湯税（上山市）：2026/4/1以降の予約は1人1泊300円、それより前の予約は150円
  ONSEN_TAX: { newRate: 300, oldRate: 150, changeDate: '2026-04-01' },
  // iCalが何時間取れなかったら知らせるか
  ICAL_ALERT_HOURS: 6,
  // 取り込んだメールに付けるGmailラベル（目印だけ。処理済みの判定は「ログ」タブでやる）
  GMAIL_LABEL: '小夜月/Airbnb取り込み済み',
  GMAIL_LABEL_AGODA: '小夜月/Agoda取り込み済み',
  GMAIL_LABEL_EXPEDIA: '小夜月/Expedia取り込み済み',
  GMAIL_LABEL_TRIP: '小夜月/Trip.com取り込み済み',
  // Googleカレンダー連携。予約をこの名前のカレンダーに書く（なければ自動で作る）。空にすると連携しない
  CALENDAR_NAME: '小夜月 予約',
  // 満室アラート：今日から何日先までの夜を見るか
  CLOSE_ALERT_DAYS: 365,
  // 月曜チェックインの上限（全媒体の合計の組数。2027-01-02 決定）。この数に届いた月曜は、残りの媒体でチェックインを止める。0で無効
  MONDAY_CHECKIN_LIMIT: 2,
};

// ===== シートの形 =====
const SHEETS = { RES: '予約', ROOMS: '部屋', AIRBNB: 'Airbnb', AGODA: 'Agoda', EXPEDIA: 'Expedia', TRIP: 'Trip.com', LOG: 'ログ', CLOSE: '閉じる作業' };

const RES_COLS = [
  '媒体', '予約番号', 'ステータス', '要確認', '部屋', 'チェックイン', 'チェックアウト', '泊数',
  '大人', '子ども', '乳幼児', '代表者名', '連絡先', '到着予定', '食事',
  'ゲスト支払額', '受取額', '支払い状況', '入湯税', '入湯税の徴収',
  'リスティングID', '予約URL', '予約日', '更新日時', 'メモ', 'カレンダーID', 'カレンダー同期',
];
const SYSTEM_COLS = ['更新日時', 'カレンダーID', 'カレンダー同期'];
const DATE_COLS = ['チェックイン', 'チェックアウト', '予約日'];
const ROOM_COLS = ['部屋', '定員', '状態'];
const ROOMS_INIT = [
  ['301', 4, '販売可'], ['302', 1, '販売可'], ['月山', 4, '販売可'], ['蔵王', 4, '販売可'],
  ['201', 5, '準備中'], ['303', 1, '準備中'],
];
const AIRBNB_COLS = ['リスティングID', 'Airbnbでの名前', '部屋', 'iCal URL', 'iCal最終取得', 'iCal予約数'];
// Agodaの部屋タイプ → 部屋。1つのタイプが複数の部屋にまたがるなら「部屋」は空のままにして、予約ごとに選ぶ
const AGODA_COLS = ['Agodaの部屋タイプ', '部屋', '最初に見た日'];
// Expediaの部屋タイプ → 部屋（Agodaと同じ使い方）
const EXPEDIA_COLS = ['Expediaの部屋タイプ', '部屋', '最初に見た日'];
// Trip.comの部屋タイプ → 部屋（Agodaと同じ使い方）
const TRIP_COLS = ['Trip.comの部屋タイプ', '部屋', '最初に見た日'];
const LOG_COLS = ['日時', '種類', '予約番号', '件名', '結果', 'メッセージID', 'Gmail'];
// 満室アラートで出た「媒体で閉じる（開け直す）」作業。1行＝媒体×対象×1泊。
// 対象：Airbnbはリスティング ID、Agoda・Expediaは部屋タイプ。日付はその夜（チェックインの日付の形）
const CLOSE_COLS = ['状態', '媒体', '対象', '部屋', '日付', '理由', '見つけた日時', '状態が変わった日時', 'メモ'];
// 月曜チェックインの上限（CONFIG.MONDAY_CHECKIN_LIMIT）に届いた月曜に出す作業の「対象」。
// Agoda・Expedia・Airbnbは「チェックイン不可」（月曜をまたぐ連泊は止めない）。Trip.comにはその設定がないので夜ごと閉じる
const MONDAY_TARGET = { CTA: '月曜チェックイン不可（全タイプ）', NIGHT: '月曜の夜を閉じる（全タイプ）' };
const MONDAY_CHANNELS = { Airbnb: MONDAY_TARGET.CTA, Agoda: MONDAY_TARGET.CTA, Expedia: MONDAY_TARGET.CTA, 'Trip.com': MONDAY_TARGET.NIGHT };
// 未：閉じて／済：閉じた（AirbnbはiCalで自動判定、Agoda・Expediaは人が付ける）／不要：閉じる前に理由が消えた
// 開け直す：閉じたあとに理由が消えた（キャンセルなど）／開け直し済：開け直した
const CLOSE_STATES = ['未', '済', '不要', '開け直す', '開け直し済'];

const CHANNELS = ['Airbnb', 'Agoda', 'Expedia', 'Trip.com', '楽天', '直販'];
const STATUSES = ['仮', '確定', '滞在中', 'チェックアウト済', 'キャンセル'];
const PAY_STATUSES = ['媒体で決済済', '現地でSquare', 'HPで決済済', '未収'];
const TAX_STATUSES = ['未', '徴収済', '対象外'];
const ROOM_STATES = ['販売可', '準備中', '停止'];

// 「要確認」に書く札。上の5つは毎回計算し直す（直れば自動で消える）。下の5つは人が消すまで残る
const TAG = {
  DUP: '[重複]',
  ROOM_UNSET: '[部屋未設定]',
  NOT_FOR_SALE: '[準備中の部屋]',
  OVER_CAP: '[定員超え]',
  TAX_CHILD: '[入湯税]',
  CHANGED: '[変更]',
  GUESTS: '[人数要確認]',
  ICAL_DATES: '[iCalで日程変更]',
  ICAL_MISSING: '[iCalにない]',
  ICAL_ONLY: '[メールなし]',
  AGODA_READ: '[Agoda要確認]',
  EXPEDIA_READ: '[Expedia要確認]',
  TRIP_READ: '[Trip.com要確認]',
};
const DERIVED_TAGS = [TAG.DUP, TAG.ROOM_UNSET, TAG.NOT_FOR_SALE, TAG.OVER_CAP, TAG.TAX_CHILD];
const NOTIFY_DERIVED = [TAG.DUP, TAG.NOT_FOR_SALE, TAG.OVER_CAP];

const KIND_LABEL = { confirm: '予約確定', cancel: 'キャンセル', change: '予約変更' };
const CODE_RE = /HM[A-Z0-9]{8}(?![A-Z0-9])/;
// 件名「Agoda予約ID 1700000001 - 予約確定 Hotel ホテル所在国: Japan」（英語版は Agoda Booking ID）
const AGODA_SUBJECT_RE = /Agoda\s*(?:予約\s*ID|Booking\s*ID)\s*[:：#]?\s*(\d{6,12})/i;

// 件名「Expedia - New Booking - Arriving on 21 Nov 2026」。Hotels.com・Vrbo 経由でも件名は Expedia。
// 実物（2026-12）のキャンセルと変更は語順が逆で「Expedia - Booking Cancellation - …」「Expedia - Booking Update - …」。どちらの語順も読む
const EXPEDIA_SUBJECT_RE = /(?:Expedia|Hotels\.com|Vrbo)\s*[-–:]\s*(?:(New|Cancel+ed|Modified|Changed?|Updated?)\s*(?:Booking|Reservation)|(?:Booking|Reservation)\s*(Cancel+(?:ation|ed)|Updated?|Changed?|Modif(?:ied|ication)))\b/i;

// 件名「要対応 - 新しい予約が入りました（予約番号#1300000000000001#）//Action required - New booking received (booking no. #1300000000000001#)」
const TRIP_SUBJECT_RE = /(?:予約番号|booking\s*no\.?)\s*[:：]?\s*[#＃]?\s*(\d{8,20})/i;

// 部屋タイプで部屋を決める媒体。メールには部屋タイプしか書いていないので、媒体ごとのタブで部屋に紐付ける
const TYPED = {
  Agoda: { source: 'agoda', sheet: SHEETS.AGODA, cols: AGODA_COLS, col: 'Agodaの部屋タイプ', tag: TAG.AGODA_READ, admin: 'YCS', label: CONFIG.GMAIL_LABEL_AGODA },
  Expedia: { source: 'expedia', sheet: SHEETS.EXPEDIA, cols: EXPEDIA_COLS, col: 'Expediaの部屋タイプ', tag: TAG.EXPEDIA_READ, admin: 'Partner Central', label: CONFIG.GMAIL_LABEL_EXPEDIA },
  'Trip.com': { source: 'trip', sheet: SHEETS.TRIP, cols: TRIP_COLS, col: 'Trip.comの部屋タイプ', tag: TAG.TRIP_READ, admin: 'eBooking', label: CONFIG.GMAIL_LABEL_TRIP },
};
const TYPED_BY_SOURCE = { agoda: 'Agoda', expedia: 'Expedia', trip: 'Trip.com' };

function kindLabel_(f) { return (TYPED_BY_SOURCE[f.source] ? TYPED_BY_SOURCE[f.source] + ' ' : '') + KIND_LABEL[f.kind]; }

// ===== 実行する関数 =====

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('スプレッドシートの「拡張機能 → Apps Script」から開いたエディタで実行して');
  ss.setSpreadsheetTimeZone('Asia/Tokyo');

  ensureSheet_(ss, SHEETS.RES, RES_COLS);
  const rooms = ensureSheet_(ss, SHEETS.ROOMS, ROOM_COLS);
  if (rooms.getLastRow() < 2) rooms.getRange(2, 1, ROOMS_INIT.length, ROOM_COLS.length).setValues(ROOMS_INIT);
  ensureSheet_(ss, SHEETS.AIRBNB, AIRBNB_COLS);
  ensureSheet_(ss, SHEETS.AGODA, AGODA_COLS);
  ensureSheet_(ss, SHEETS.EXPEDIA, EXPEDIA_COLS);
  ensureSheet_(ss, SHEETS.TRIP, TRIP_COLS);
  ensureSheet_(ss, SHEETS.LOG, LOG_COLS);
  formatSheets_(ss);

  ['シート1', 'Sheet1'].forEach(function (n) {
    const s = ss.getSheetByName(n);
    if (s && s.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(s);
  });
  ss.setActiveSheet(ss.getSheetByName(SHEETS.RES));

  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'run'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('run').timeBased().everyMinutes(5).create();

  const r = runCore_({ silent: true, days: CONFIG.FIRST_IMPORT_DAYS });
  sortReservations_(ss);

  Logger.log('セットアップ完了。メール ' + (r ? r.mails : 0) + ' 通を取り込んだ。5分ごとの自動実行も入れた');
  Logger.log('次は「Airbnb」タブで、各リスティングの「部屋」を選んで');
  if (r && r.notes.length) Logger.log('気になる点：\n' + r.notes.join('\n'));
}

function run() {
  runCore_({ silent: false, days: CONFIG.SEARCH_DAYS });
}

function setupCalendar() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('スプレッドシートの「拡張機能 → Apps Script」から開いたエディタで実行して');
  if (!CONFIG.CALENDAR_NAME) throw new Error('CONFIG.CALENDAR_NAME が空');
  const res = ensureSheet_(ss, SHEETS.RES, RES_COLS);
  const idx = headerIndex_(res);
  ['カレンダーID', 'カレンダー同期'].forEach(function (n) { res.hideColumns(idx[n] + 1); });
  const cal = getCalendar_();
  const r = runCore_({ silent: true, days: CONFIG.SEARCH_DAYS });
  Logger.log('Googleカレンダー「' + cal.getName() + '」に予約を書いた（' + (r ? r.calendar : '') + '）');
  Logger.log('calendar.google.com の左の「マイカレンダー」に出てる');
}

// 動いている台帳に、Agodaのタブと媒体の選択肢を足す（setup と違って並べ替えも取り込みもしない。何度押してもいい）
function setupAgoda() { setupTyped_('Agoda'); }
// 同じくExpedia。Expediaの予約メールが来ると部屋タイプが足されるので、「部屋」を選ぶ
function setupExpedia() { setupTyped_('Expedia'); }
// 同じくTrip.com
function setupTrip() { setupTyped_('Trip.com'); }

function setupTyped_(channel) {
  const t = TYPED[channel];
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('スプレッドシートの「拡張機能 → Apps Script」から開いたエディタで実行して');
  const ag = ensureSheet_(ss, t.sheet, t.cols);
  const rooms = mustSheet_(ss, SHEETS.ROOMS);
  const res = mustSheet_(ss, SHEETS.RES);
  const roomList = SpreadsheetApp.newDataValidation().requireValueInRange(rooms.getRange('A2:A'), true).setAllowInvalid(true).build();
  const agIdx = headerIndex_(ag);
  ag.getRange(2, agIdx['部屋'] + 1, ag.getMaxRows() - 1, 1).setDataValidation(roomList);
  ag.getRange(2, agIdx['最初に見た日'] + 1, ag.getMaxRows() - 1, 1).setNumberFormat('yyyy/mm/dd');
  ag.setColumnWidth(agIdx[t.col] + 1, 360);
  const resIdx = headerIndex_(res);
  res.getRange(2, resIdx['媒体'] + 1, res.getMaxRows() - 1, 1)
    .setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(CHANNELS, true).setAllowInvalid(true).build());
  Logger.log('「' + t.sheet + '」タブを作った。' + channel + 'の予約メールが来ると部屋タイプが足されるので、「部屋」を選んで');
}

// 過去のメールをさかのぼって取り込む（Agodaを足したときなど）。setup と違って並べ替えはしない。
// 取り込み済みのメールは「ログ」タブで飛ばすので、何度押してもいい。通知メールは出さず、結果は実行ログに出す
function importPast() {
  const r = runCore_({ silent: true, days: CONFIG.FIRST_IMPORT_DAYS });
  if (!r) return;
  Logger.log('過去' + CONFIG.FIRST_IMPORT_DAYS + '日のメールを見て、新しく ' + r.mails + ' 通を取り込んだ');
  if (r.notes.length) Logger.log('気になる点：\n' + r.notes.join('\n'));
}

// Agodaのメールが拾えないときの確認用。直近60日のAgodaらしいメールを、差出人・件名・判定結果つきで実行ログに出す
function checkAgodaMail() {
  const threads = GmailApp.search('{from:agoda subject:Agoda} newer_than:60d', 0, 50);
  Logger.log('このスクリプトが読んでいるGmail：' + Session.getEffectiveUser().getEmail() + '／見つかったスレッド ' + threads.length + '件');
  threads.forEach(function (th) {
    th.getMessages().forEach(function (m) {
      const kind = (/agoda/i.test(m.getFrom()) || isForwardedFrom_(m, /agoda/i)) ? classifyAgoda_(m.getSubject()) : '（差出人にagodaがない）';
      Logger.log((kind || '読まない') + '｜' + m.getFrom() + '｜' + m.getSubject());
    });
  });
}

// Expediaのメールが拾えないときの確認用。直近60日のExpediaらしいメールを、差出人・件名・判定結果つきで実行ログに出す
function checkExpediaMail() {
  const threads = GmailApp.search('{from:expedia from:expediapartnercentral subject:Expedia subject:"Hotels.com"} newer_than:60d', 0, 50);
  Logger.log('このスクリプトが読んでいるGmail：' + Session.getEffectiveUser().getEmail() + '／見つかったスレッド ' + threads.length + '件');
  threads.forEach(function (th) {
    th.getMessages().forEach(function (m) {
      const ok = EXPEDIA_FROM_RE.test(m.getFrom()) || isForwardedFrom_(m, EXPEDIA_FROM_RE);
      const kind = ok ? classifyExpedia_(m.getSubject()) : '（差出人にexpediaがない）';
      Logger.log((kind || '読まない') + '｜' + m.getFrom() + '｜' + m.getSubject());
      if (ok && kind) Logger.log(JSON.stringify(parseExpedia_(kind, m.getSubject(), htmlText_(m.getBody()) || m.getPlainBody(), ''), null, 1));
    });
  });
}

// Expediaの読み方を直したあとに1回。直近60日のExpediaのメールを読み直し、台帳の名前・人数・部屋タイプ・金額を上書きする
function refreshExpedia() {
  const r = runCore_({ silent: true, days: 60, refresh: 'expedia' });
  if (!r) return;
  Logger.log('Expediaのメールを読み直した');
  if (r.notes.length) Logger.log('気になる点：\n' + r.notes.join('\n'));
}

// Trip.comのメールが拾えないときの確認用。直近60日のTrip.comらしいメールを、差出人・件名・判定結果・読み取った中身つきで実行ログに出す
function checkTripMail() {
  const threads = GmailApp.search(TRIP_QUERY + ' newer_than:60d', 0, 50);
  Logger.log('このスクリプトが読んでいるGmail：' + Session.getEffectiveUser().getEmail() + '／見つかったスレッド ' + threads.length + '件');
  threads.forEach(function (th) {
    th.getMessages().forEach(function (m) {
      const ok = TRIP_FROM_RE.test(m.getFrom()) || isForwardedFrom_(m, TRIP_FROM_RE);
      const kind = ok ? classifyTrip_(m.getSubject()) : '（差出人にtrip.comがない）';
      Logger.log((kind || '読まない') + '｜' + m.getFrom() + '｜' + m.getSubject());
      if (ok && kind) Logger.log(JSON.stringify(parseTrip_(kind, m.getSubject(), htmlText_(m.getBody()) || m.getPlainBody(), ''), null, 1));
    });
  });
}

// Trip.comの読み方を直したあとに1回。直近60日のTrip.comのメールを読み直して上書きする（手で選んだ部屋は残す）
function refreshTrip() {
  const r = runCore_({ silent: true, days: 60, refresh: 'trip' });
  if (!r) return;
  Logger.log('Trip.comのメールを読み直した');
  if (r.notes.length) Logger.log('気になる点：\n' + r.notes.join('\n'));
}

// Agodaのメールで人数・部屋タイプが読めないときの確認用。読めなかったメールの本文を実行ログに出す（最大3通）。
// ログをClaude Codeに貼れば読み方を直せる。本文には名前・電話が入るので、リポジトリやほかの場所には貼らない
function showAgodaMail() {
  const threads = GmailApp.search('{from:agoda subject:Agoda} newer_than:60d', 0, 50);
  let shown = 0;
  threads.forEach(function (th) {
    th.getMessages().forEach(function (m) {
      if (shown >= 3) return;
      const kind = classifyAgoda_(m.getSubject());
      if (kind !== 'confirm' && kind !== 'change') return;
      const p = parseAgoda_(kind, m.getSubject(), htmlText_(m.getBody()) || m.getPlainBody(), '');
      if (p.ok && !(p.warns || []).length) return;
      shown++;
      Logger.log('===== ' + m.getSubject() + '\n読めなかったもの：' + (p.ok ? p.warns.join('、') : p.error) + '\n----- 本文 -----\n' + String(htmlText_(m.getBody()) || m.getPlainBody() || '').slice(0, 6000));
    });
  });
  Logger.log(shown ? shown + '通を出した' : '人数・部屋タイプが読めないAgodaのメールはなかった');
}

// 取り込みを、今エディタを開いているアカウントで動かす（そのアカウントのGmailを読むようになる）。
// 並べ替えも取り込みもしない。前のアカウントの自動実行は、前のアカウントで「トリガー」画面から消す
// Agodaの読み方を直したあとに1回。直近60日のAgodaのメールを読み直し、台帳の名前・人数・部屋タイプ・金額を上書きする。
// 手で選んだ部屋はそのまま。通知メールは出さず、結果は実行ログに出す
function refreshAgoda() {
  const r = runCore_({ silent: true, days: 60, refresh: 'agoda' });
  if (!r) return;
  Logger.log('Agodaのメールを読み直した');
  if (r.notes.length) Logger.log('気になる点：\n' + r.notes.join('\n'));
}

function useThisAccount() {
  const me = Session.getEffectiveUser().getEmail();
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'run'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('run').timeBased().everyMinutes(5).create();
  Logger.log('5分ごとの取り込みを ' + me + ' で入れた。これからはこのアカウントのGmailを読む');
  if (CONFIG.CALENDAR_NAME) {
    try { Logger.log('カレンダー「' + getCalendar_().getName() + '」に書ける'); }
    catch (e) { Logger.log('要対応：' + String((e && e.message) || e)); }
  }
  Logger.log('前のアカウントの自動実行は、前のアカウントで Apps Script の「トリガー」（時計のアイコン）から run を消して');
}

function dryRun() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tz = ss ? ss.getSpreadsheetTimeZone() : 'Asia/Tokyo';
  const found = searchMail_(60, {});
  found.forEach(function (f) {
    const m = f.message;
    const refIso = Utilities.formatDate(m.getDate(), tz, 'yyyy-MM-dd');
    const p = parseMail_(f, m.getSubject(), mailText_(f), refIso);
    Logger.log(kindLabel_(f) + '｜' + m.getSubject() + '\n' + JSON.stringify(p, null, 1));
  });
  Logger.log(found.length + '通を読んだ（シートには書いてない）');
}

// ===== 本体 =====

function runCore_(opts) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) { Logger.log('前の実行がまだ動いてるのでスキップ'); return null; }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const tz = ss.getSpreadsheetTimeZone();
    const now = new Date();
    const todayIso = Utilities.formatDate(now, tz, 'yyyy-MM-dd');
    const me = Session.getEffectiveUser().getEmail();

    const res = loadTable_(mustSheet_(ss, SHEETS.RES), RES_COLS, DATE_COLS, tz);
    const airbnb = loadTable_(mustSheet_(ss, SHEETS.AIRBNB), AIRBNB_COLS, [], tz);
    const rooms = loadTable_(mustSheet_(ss, SHEETS.ROOMS), ROOM_COLS, [], tz);
    const agoda = loadTable_(ss.getSheetByName(SHEETS.AGODA) || ensureSheet_(ss, SHEETS.AGODA, AGODA_COLS), AGODA_COLS, ['最初に見た日'], tz);
    const expedia = loadTable_(ss.getSheetByName(SHEETS.EXPEDIA) || ensureSheet_(ss, SHEETS.EXPEDIA, EXPEDIA_COLS), EXPEDIA_COLS, ['最初に見た日'], tz);
    const trip = loadTable_(ss.getSheetByName(SHEETS.TRIP) || ensureSheet_(ss, SHEETS.TRIP, TRIP_COLS), TRIP_COLS, ['最初に見た日'], tz);
    const log = loadTable_(mustSheet_(ss, SHEETS.LOG), LOG_COLS, [], tz, LOG_COLS.length);
    const close = loadTable_(closeSheet_(ss), CLOSE_COLS, ['日付'], tz);
    const ctx = makeCtx_(res, airbnb, rooms, agoda, expedia, trip);
    const notes = [];
    const cf = cfConfig_();

    // 0. Cloudflare版のアプリで入れた予約を台帳に足す
    if (cf) pullFromCloudflare_(cf, ctx, todayIso, notes);

    const processed = {};
    log.rows.forEach(function (r) { const id = str_(r.v['メッセージID']); if (id) processed[id] = true; });

    // 1. Gmail
    const found = searchMail_(opts.days, processed, opts);
    const labels = {};
    const labelFor = function (source) {
      const typed = TYPED[TYPED_BY_SOURCE[source]];
      const name = typed ? typed.label : CONFIG.GMAIL_LABEL;
      if (!(name in labels)) {
        try { labels[name] = GmailApp.getUserLabelByName(name) || GmailApp.createLabel(name); } catch (e) { labels[name] = null; }
      }
      return labels[name];
    };
    found.forEach(function (f) {
      const m = f.message;
      const subject = m.getSubject();
      const refIso = Utilities.formatDate(m.getDate(), tz, 'yyyy-MM-dd');
      const link = 'https://mail.google.com/mail/?authuser=' + encodeURIComponent(me) + '#all/' + f.thread.getId();
      let p;
      try { p = parseMail_(f, subject, mailText_(f), refIso); }
      catch (e) { p = { ok: false, error: String((e && e.message) || e) }; }
      if (opts.refresh && f.source === opts.refresh) p.refresh = true;
      let result;
      if (p.ok) {
        try { result = applyMail_(ctx, p, refIso, notes); }
        catch (e) { result = '失敗：' + String((e && e.message) || e); notes.push('取り込みに失敗：' + subject + '\n  ' + link); }
      } else {
        result = '要手入力：' + p.error;
        notes.push('メールが読めなかった（' + kindLabel_(f) + '）：' + subject + '\n  ' + link);
      }
      newRow_(log, {
        '日時': now, '種類': kindLabel_(f), '予約番号': p.code || '', '件名': subject,
        '結果': result, 'メッセージID': m.getId(), 'Gmail': link,
      });
      const label = labelFor(f.source);
      if (label) { try { f.thread.addLabel(label); } catch (e) { /* 目印なので失敗しても続ける */ } }
    });

    // 2. iCal
    syncIcal_(ctx, todayIso, now, notes, log);

    // 3. 台帳ルール
    applyRules_(ctx, todayIso, notes);

    // 3.5 満室アラート（媒体で閉じる・開け直す夜を「閉じる作業」タブに出して知らせる）
    checkFullRooms_(ctx, close, todayIso, now, notes);

    // 4. Googleカレンダー
    const calResult = syncCalendar_(ctx, ss.getUrl(), todayIso, notes);

    // 5. 保存
    touchUpdated_(res, now);
    saveTable_(res, tz);
    saveTable_(airbnb, tz);
    saveTable_(agoda, tz);
    saveTable_(expedia, tz);
    saveTable_(trip, tz);
    saveTable_(log, tz);
    saveTable_(close, tz);
    log.sheet.getRange('I1:J1').setValues([['最終実行', now]]);

    // 6. 台帳の中身を Cloudflare版に送る
    //    この回の通知メールと同じ文も渡す（Cloudflare版がスマホにプッシュ通知で出す）
    if (cf) pushToCloudflare_(cf, res, rooms, Utilities.formatDate(now, tz, 'yyyy/MM/dd HH:mm'), todayIso, notes, opts.silent ? [] : notes.slice());

    if (!opts.silent) sendNotes_(ss, notes);
    return { mails: found.length, notes: notes, calendar: calResult };
  } finally {
    lock.releaseLock();
  }
}

// 媒体ごとの探し方。from で送り主を確かめ、件名で種類を決める（件名が合わないメールは読まない）
const MAIL_SOURCES = [
  { source: 'airbnb', q: 'from:automated@airbnb.com {subject:予約確定 subject:キャンセル subject:"ご予約が変更されました"}', from: /airbnb\.com/i, classify: function (s) { return classify_(s); } },
  { source: 'agoda', q: '{from:agoda subject:Agoda}', from: /agoda/i, forwarded: true, classify: function (s) { return classifyAgoda_(s); } },
  { source: 'expedia', q: '{from:expedia from:expediapartnercentral subject:Expedia subject:"Hotels.com"}', from: /expedia/i, forwarded: true, classify: function (s) { return classifyExpedia_(s); } },
  { source: 'trip', q: '{from:trip.com from:ctrip.com subject:予約番号 subject:"booking no"}', from: /trip\.com|ctrip\.com/i, forwarded: true, classify: function (s) { return classifyTrip_(s); } },
];
const EXPEDIA_FROM_RE = /expedia/i;
const TRIP_FROM_RE = /trip\.com|ctrip\.com/i;
// 手で転送したもの（差出人が自分）も拾えるよう、件名だけでも探す
const TRIP_QUERY = '{from:trip.com from:ctrip.com subject:予約番号 subject:"booking no"}';

// 手で転送したメール（件名が「Fwd:」「転送:」で始まり、本文の転送元ヘッダーが agoda.com）も読む
function isForwardedFrom_(m, re) {
  if (!/^\s*(?:Fwd?|転送)\s*[:：]/i.test(m.getSubject())) return false;
  const head = String(m.getPlainBody() || '').slice(0, 1500);
  return /(?:From|差出人|送信者)\s*[:：][^\n]*/i.test(head) && re.test((head.match(/(?:From|差出人|送信者)\s*[:：][^\n]*/i) || [''])[0]);
}

function searchMail_(days, processed, opts) {
  const out = [];
  const again = (opts && opts.refresh) || '';
  MAIL_SOURCES.forEach(function (src) {
    const q = src.q + ' newer_than:' + days + 'd';
    for (let start = 0; ; start += 100) {
      const threads = GmailApp.search(q, start, 100);
      threads.forEach(function (th) {
        th.getMessages().forEach(function (m) {
          if (processed[m.getId()] && again !== src.source) return;
          if (!src.from.test(m.getFrom()) && !(src.forwarded && isForwardedFrom_(m, src.from))) return;
          const kind = src.classify(m.getSubject());
          if (kind) out.push({ thread: th, message: m, kind: kind, source: src.source });
        });
      });
      if (threads.length < 100) break;
    }
  });
  out.sort(function (a, b) { return a.message.getDate() - b.message.getDate(); });
  return out;
}

function sendNotes_(ss, notes) {
  if (!notes.length) return;
  // 満室アラートは Slack だけ。メールには載せない（満室アラートだけの回はメールを出さない）
  const mailNotes = notes.filter(function (n) { return !isSlackOnlyNote_(n); });
  if (mailNotes.length) {
    const extra = String(PropertiesService.getScriptProperties().getProperty('NOTIFY_TO') || '')
      .split(',').map(function (s) { return s.trim(); });
    const to = [Session.getEffectiveUser().getEmail()].concat(extra).filter(Boolean).join(',');
    const body = mailNotes.map(function (n) { return '・' + n; }).join('\n') + '\n\n予約台帳：' + ss.getUrl();
    GmailApp.sendEmail(to, noteSubject_(mailNotes), body);
  }
  postSlack_(noteSubject_(notes), notes, ss.getUrl());
}

function noteSubject_(notes) {
  return notes.length === 1
    ? '【小夜月】' + notes[0].split('\n')[0].slice(0, 60)
    : '【小夜月】要確認 ' + notes.length + '件';
}

// メールには載せず Slack だけに出す通知
function isSlackOnlyNote_(note) {
  return /^満室アラート：/.test(String(note));
}

// 通知を Slack にも送る（スクリプトプロパティ SLACK_WEBHOOK_URL を入れたときだけ）。満室アラートはここにだけ出る。
// 失敗しても実行ログに残すだけで止めない
function postSlack_(subject, notes, ssUrl) {
  const url = String(PropertiesService.getScriptProperties().getProperty('SLACK_WEBHOOK_URL') || '').trim();
  if (!url) return false;
  try {
    const resp = UrlFetchApp.fetch(url, {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      payload: JSON.stringify({ text: slackText_(subject, notes, ssUrl) }),
    });
    if (resp.getResponseCode() >= 300) Logger.log('Slackに送れなかった：' + resp.getResponseCode() + ' ' + resp.getContentText().slice(0, 200));
    return resp.getResponseCode() < 300;
  } catch (e) {
    Logger.log('Slackに送れなかった：' + String((e && e.message) || e));
    return false;
  }
}

// Slack の書式にする。& < > はそのままだとSlackの記号になるので置き換え、URL はリンクにする
function slackText_(subject, notes, ssUrl) {
  const esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  const link = function (t) {
    return esc(t).replace(/https:\/\/mail\.google\.com\/\S+/g, function (u) { return '<' + u.replace(/&amp;/g, '&') + '|Gmailで開く>'; });
  };
  return '*' + esc(subject) + '*\n' + notes.map(function (n) { return '・' + link(n); }).join('\n') +
    '\n\n<' + ssUrl + '|予約台帳>';
}

// Slack の通知を試す（SLACK_WEBHOOK_URL を入れたあとに1回）
function testSlack() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ok = postSlack_('【小夜月】Slack通知のテスト', ['この通知がSlackに出ていれば、予約の通知メールと同じ文がここにも届く'], ss ? ss.getUrl() : 'https://docs.google.com');
  Logger.log(ok ? 'Slackに送った' : 'Slackに送れなかった。スクリプトプロパティ SLACK_WEBHOOK_URL を確かめて');
}

// ===== メールの読み取り（AIなし。決まった位置から文字を抜く） =====

function classify_(subject) {
  const s = String(subject || '');
  if (/^予約確定/.test(s)) return 'confirm';
  if (/ご予約が変更されました/.test(s)) return 'change';
  if (/キャンセル/.test(s) && /予約/.test(s)) return 'cancel';
  return null;
}

// メールの本文。Agoda・Expediaは表組みのHTMLメールで、getPlainBody だとセルの区切りが消えて
// 「…Non Smoking12 Adults0」のようにつながることがあるので、HTMLからセルごとに改行を入れて読む
function mailText_(f) {
  const m = f.message;
  if (f.source === 'agoda' || f.source === 'expedia' || f.source === 'trip') {
    let t = '';
    try { t = htmlText_(m.getBody()); } catch (e) { t = ''; }
    if (t) return t;
  }
  return m.getPlainBody();
}

// HTMLを、セル・段落・改行ごとに1行のテキストにする。リンクは「文字 <URL>」で残す
function htmlText_(html) {
  const h = String(html || '');
  if (!/<(?:td|table|div|p|br)\b/i.test(h)) return '';
  const ent = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'", yen: '¥' };
  const links = [];
  return h
    .replace(/<(style|script|head)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, function (_, url, text) { links.push(url); return text + ' \u0001' + (links.length - 1) + '\u0002'; })
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:td|th|tr|p|div|li|h[1-6]|table|tbody|thead)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#\d+|#x[0-9a-f]+|[a-z]+\d*);/gi, function (all, e) {
      const k = e.toLowerCase();
      if (k in ent) return ent[k];
      if (k[0] === '#') { const n = k[1] === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10); return isFinite(n) ? String.fromCharCode(n) : all; }
      return all;
    })
    .replace(/\u00a0/g, ' ')
    .replace(/\u0001(\d+)\u0002/g, function (_, i) { return '<' + links[Number(i)].replace(/&amp;/g, '&') + '>'; })
    .split('\n').map(function (x) { return x.replace(/[ \t]+/g, ' ').trim(); }).filter(Boolean).join('\n');
}

function parseMail_(f, subject, body, refIso) {
  if (f.source === 'agoda') return parseAgoda_(f.kind, subject, body, refIso);
  if (f.source === 'expedia') return parseExpedia_(f.kind, subject, body, refIso);
  if (f.source === 'trip') return parseTrip_(f.kind, subject, body, refIso);
  const kind = f.kind;
  if (kind === 'confirm') return parseConfirmation_(subject, body, refIso);
  if (kind === 'cancel') return parseCancellation_(subject, body, refIso);
  if (kind === 'change') return parseChange_(subject, body);
  return { ok: false, error: '種類がわからない' };
}

function parseConfirmation_(subject, rawBody, refIso) {
  const body = clean_(rawBody);
  const fail = function (msg, code) { return { ok: false, kind: 'confirm', error: msg, code: code || '' }; };

  const code = firstGroup_(body, /確認コード\s*(HM[A-Z0-9]{8})(?![A-Z0-9])/) ||
               firstGroup_(body, /reservations\/details\/(HM[A-Z0-9]{8})(?![A-Z0-9])/);
  if (!code) return fail('確認コードが見つからない');

  const k = body.search(/チェックイン\s*チェックアウト/);
  if (k < 0) return fail('チェックイン・チェックアウトの欄が見つからない', code);
  const seg = body.slice(k, k + 160);
  const ds = allMatches_(seg, /(?:(\d{4})年)?(\d{1,2})月(\d{1,2})日/g);
  if (ds.length < 2) return fail('日付が2つ読めない', code);
  const checkIn = resolveStart_(num_(ds[0][1]), num_(ds[0][2]), num_(ds[0][3]), refIso);
  const checkOut = resolveEnd_(num_(ds[1][1]), num_(ds[1][2]), num_(ds[1][3]), checkIn);
  if (nights_(checkIn, checkOut) <= 0 || nights_(checkIn, checkOut) > 120) return fail('日付がおかしい：' + checkIn + '〜' + checkOut, code);
  const times = seg.match(/(\d{1,2}:\d{2})\s+(\d{1,2}:\d{2})/);

  const gLine = firstGroup_(body, /ゲスト人数\n([^\n]+)/);
  const g = gLine ? parseGuests_(gLine) : { adults: 0, children: 0, infants: 0, warn: 'ゲスト人数の欄が見つからない' };

  const listingId = firstGroup_(body, /\/rooms\/(\d{6,})/) || firstGroup_(body, /\/hosting\/listings\/(\d{6,})/);
  const listingTitle = listingId ? listingTitle_(body, listingId) : '';

  let name = firstGroup_(body, new RegExp('reservations/details/' + code + '\\S* ([^\\n\\[]+)'));
  if (!name || /^https?:/.test(name)) name = firstGroup_(String(subject || ''), /予約確定\s*-\s*(.+?)さんが/);

  return {
    ok: true, kind: 'confirm', code: code,
    checkIn: checkIn, checkOut: checkOut, checkInTime: times ? times[1] : '',
    adults: g.adults, children: g.children, infants: g.infants, warn: g.warn,
    name: (name || '').trim(),
    listingId: listingId || '', listingTitle: listingTitle,
    guestTotal: yen_(firstGroup_(body, /合計[（(]JPY[)）]\s*[¥￥]\s*([\d,]+)/)),
    payout: yen_(firstGroup_(body, /ホスティング収入\s*[¥￥]\s*([\d,]+)/)),
  };
}

function parseCancellation_(subject, rawBody, refIso) {
  const body = clean_(rawBody);
  const subj = clean_(subject);
  const code = firstGroup_(subj, /[（(](HM[A-Z0-9]{8})[)）]/) ||
               firstGroup_(body, /reservations\/details\/(HM[A-Z0-9]{8})(?![A-Z0-9])/) ||
               firstGroup_(body, /[（(](HM[A-Z0-9]{8})[)）]/);
  if (!code) return { ok: false, kind: 'cancel', error: '確認コードが見つからない', code: '' };

  const out = { ok: true, kind: 'cancel', code: code, checkIn: '', checkOut: '', guests: '', listingId: '', listingTitle: '', canceledBy: '' };
  out.listingId = firstGroup_(body, /リスティング\s*#\s*(\d{6,})/) || '';
  if (out.listingId) {
    const t = body.match(new RegExp('reservations/details/' + code + '\\S* ([^\\n\\[]+)'));
    if (t && !/^https?:/.test(t[1])) out.listingTitle = t[1].trim();
  }
  const rangeRe = /(?:(\d{4})年)?(\d{1,2})月(\d{1,2})日\s*[～〜~\-–]\s*(?:(\d{4})年)?(?:(\d{1,2})月)?(\d{1,2})日(?:\s*,\s*(\d+)人)?/;
  const m = body.match(rangeRe) || subj.match(rangeRe);
  if (m) {
    out.checkIn = resolveStart_(num_(m[1]), num_(m[2]), num_(m[3]), refIso);
    out.checkOut = resolveEnd_(num_(m[4]), num_(m[5]) || num_(m[2]), num_(m[6]), out.checkIn);
    out.guests = m[7] ? Number(m[7]) : '';
  }
  if (/ゲストの.+?さんにより/.test(body)) out.canceledBy = 'ゲスト';
  return out;
}

function parseChange_(subject, rawBody) {
  const body = clean_(rawBody);
  const code = firstGroup_(body, /reservations\/details\/(HM[A-Z0-9]{8})(?![A-Z0-9])/);
  if (!code) return { ok: false, kind: 'change', error: '確認コードが見つからない', code: '' };
  const name = firstGroup_(body, /\n(.+?)さんとのご予約が変更されました/) || '';
  return { ok: true, kind: 'change', code: code, name: name.trim() };
}

function parseGuests_(line) {
  const take = function (re) { const m = line.match(re); return m ? Number(m[1]) : 0; };
  const g = {
    adults: take(/大人\s*(\d+)\s*[人名]/),
    children: take(/(?:子ども|子供|こども|お子様|児童)\s*(\d+)\s*[人名]/),
    infants: take(/乳幼児\s*(\d+)\s*[人名]/),
    warn: '',
  };
  const rest = line.replace(/(?:大人|子ども|子供|こども|お子様|児童|乳幼児)\s*\d+\s*[人名]/g, '');
  if (!g.adults) g.warn = 'ゲスト人数が読めない：' + line;
  else if (/\d/.test(rest)) g.warn = 'ゲスト人数に読めない部分がある：' + line;
  return g;
}

function listingTitle_(body, id) {
  const ls = body.split('\n');
  for (let i = 0; i < ls.length; i++) {
    if (ls[i].indexOf('/rooms/' + id) >= 0 && /^https?:/.test(ls[i])) {
      for (let j = i + 1; j < Math.min(ls.length, i + 6); j++) {
        const s = ls[j].trim();
        if (!s || /^\[?https?:/.test(s)) continue;
        return s.replace(/[、,]$/, '');
      }
    }
  }
  return '';
}


// ===== Agodaのメールの読み取り =====
// 件名で予約IDと種類を決め、本文は「見出し → 値」を探して読む（表の並びが変わっても読めるように、見出しの近くを探す）。
// 読めなかった欄は [Agoda要確認] に書いて台帳に出す。日程が読めないときは行を作らず「要手入力」で知らせる

function classifyAgoda_(subject) {
  const s = clean_(subject).replace(/\n/g, ' ');
  const i = s.search(AGODA_SUBJECT_RE);
  if (i < 0) return null;
  const tail = s.slice(i).replace(/ホテル所在国.*$/, '');
  if (/キャンセル|取り?消|cancel/i.test(tail)) return 'cancel';
  if (/変更|修正|amend|modif|change/i.test(tail)) return 'change';
  if (/確定|予約完了|新規|confirm|new\s*booking/i.test(tail)) return 'confirm';
  return null;
}

const MONTHS_ = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

// 文字列の中の最初の日付（2026年11月20日 / 2026/11/20 / 2026-11-20 / 20 Nov 2026 / Nov 20, 2026）
function findDates_(s) {
  const out = [];
  const add = function (idx, y, m, d) {
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31 && y >= 2000) out.push({ idx: idx, iso: iso_(y, m, d) });
  };
  let m;
  const a = /(\d{4})\s*[年\/\-.]\s*(\d{1,2})\s*[月\/\-.]\s*(\d{1,2})/g;
  while ((m = a.exec(s))) add(m.index, num_(m[1]), num_(m[2]), num_(m[3]));
  const b = /(\d{1,2})[\s\-]+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?[\s,\-]+(\d{4})/gi;
  while ((m = b.exec(s))) add(m.index, num_(m[3]), MONTHS_[m[2].toLowerCase()], num_(m[1]));
  const c = /(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/gi;
  while ((m = c.exec(s))) add(m.index, num_(m[3]), MONTHS_[m[1].toLowerCase()], num_(m[2]));
  out.sort(function (x, y) { return x.idx - y.idx; });
  return out.map(function (x) { return x.iso; });
}

// 見出しの後ろ（maxLen 文字以内）を返す
function afterLabel_(body, labelRe, maxLen) {
  const m = body.match(new RegExp('(?:' + labelRe + ')', 'i'));
  return m ? body.slice(m.index + m[0].length, m.index + m[0].length + (maxLen || 120)) : '';
}

function agodaYen_(body, labelRe) {
  const seg = afterLabel_(body, labelRe, 80);
  const m = seg.match(/(?:JPY|¥|￥)\s*([\d,]+(?:\.\d+)?)/) || seg.match(/([\d,]+(?:\.\d+)?)\s*(?:JPY|円)/);
  if (!m || !/\d/.test(m[1])) return '';
  return Math.round(Number(m[1].replace(/,/g, '')));
}

// Agodaの予約確認書（HTMLメール）の表。getPlainBody では見出しのセルが1行ずつ並び、そのあとに値のセルが並ぶ。
// 太字は *Room Type* のように * で囲まれるので、読む前に * を外す
//   Room Type / 客室タイプ / No. of Rooms / 部屋数 / Occupancy / 宿泊可能人数 / No. of Extra Bed / エキストラベッド数 :
//   Japanese Room / 1 / 2 Adults / 0
function agodaRoomRow_(body) {
  const m = body.match(/エキストラベッド数\s*[:：]?|No\.? of Extra Beds?\s*[:：]?(?!\s*\n?\s*エキストラ)/i);
  if (!m) return null;
  const seg = body.slice(m.index + m[0].length, m.index + m[0].length + 300);
  const lines = seg.split('\n').map(function (x) { return x.trim(); }).filter(function (x) { return x && !/^[:：]$/.test(x); });
  if (!lines.length) return null;
  // 折り返しで1行が割れた形（…Non Smoking 1 2 ／ Adults 0）は、料金プラン名の手前までを1行にまとめて読む
  if (!/Adults?(?![a-z])/i.test(lines[0]) && !/^\d+$/.test(lines[1] || '')) {
    const upto = [];
    for (let i = 0; i < lines.length && !/料金プラン|Rate ?plan|Benefits|特典/i.test(lines[i]); i++) upto.push(lines[i]);
    if (upto.length > 1) lines.splice(0, upto.length, upto.join(' '));
  }
  // 1行にまとまっている形（Japanese Room 1 2 Adults 0）
  const one = lines[0].match(/^(.+?)\s+(\d+)\s+(\d+\s*Adults?(?![a-z]).*?)(?:\s+\d+)?$/i);
  if (one) return { roomType: one[1].trim(), rooms: Number(one[2]), occupancy: one[3] };
  // セルの区切りが消えてつながった形（…Non Smoking12 Adults0）。部屋数は1桁とみなして分ける
  const glued = lines[0].match(/^(.*?[^\d\s])\s*(\d)\s*(\d+\s*Adults?(?![a-z]).*?)\s*\d*$/i);
  if (glued) return { roomType: glued[1].trim(), rooms: Number(glued[2]), occupancy: glued[3] };
  if (lines.length < 3 || !/^\d+$/.test(lines[1])) return null;
  return { roomType: lines[0], rooms: Number(lines[1]), occupancy: lines[2] };
}

function parseAgoda_(kind, subject, rawBody, refIso) {
  const body = clean_(String(rawBody || '').replace(/\*/g, ''));
  const subj = clean_(subject);
  const code = firstGroup_(subj, AGODA_SUBJECT_RE) ||
               firstGroup_(body, /(?:予約\s*ID|Booking\s*ID)\s*[:：#]?\s*(\d{6,12})/i);
  if (!code) return { ok: false, kind: kind, error: '予約IDが見つからない', code: '' };
  const out = { ok: true, kind: kind, channel: 'Agoda', code: code, warns: [] };

  // 日程（Check-in チェックイン / 15-Nov-2026 (15-11-2026)）
  const inSeg = afterLabel_(body, 'チェックイン日?|到着日|Check[- ]?in(?: date)?|Arrival', 160);
  const outSeg = afterLabel_(body, 'チェックアウト日?|出発日|Check[- ]?out(?: date)?|Departure', 160);
  const ins = findDates_(inSeg), outs = findDates_(outSeg);
  out.checkIn = ins[0] || '';
  out.checkOut = outs.filter(function (d) { return d > out.checkIn; })[0] || ins.filter(function (d) { return d > out.checkIn; })[0] || '';
  if (!out.checkIn || !out.checkOut) {
    const all = findDates_(body.replace(/予約日[^\n]*|Booking date[^\n]*|Booked on[^\n]*/gi, ''));
    if (!out.checkIn && all.length >= 2) { out.checkIn = all[0]; out.checkOut = all.filter(function (d) { return d > all[0]; })[0] || ''; }
  }
  const n = (out.checkIn && out.checkOut) ? nights_(out.checkIn, out.checkOut) : 0;
  if (n <= 0 || n > 120) {
    out.checkIn = ''; out.checkOut = '';
    if (kind === 'confirm') return { ok: false, kind: kind, error: '日程が読めない', code: code };
  }
  if (kind === 'cancel') return out;

  // 部屋タイプ・部屋数・人数（表の1行目）
  const row = agodaRoomRow_(body);
  out.roomType = row ? row.roomType : '';
  if (!out.roomType) out.warns.push('部屋タイプが読めない');
  if (row && row.rooms > 1) out.warns.push(row.rooms + '室の予約。台帳は1行なので、残りの部屋は手で足して');
  const occ = row ? row.occupancy : body;
  const adults = occ.match(/(\d+)[ \t]*Adults?(?![a-z])/i) || occ.match(/大人[ \t]*[:：]?[ \t]*(\d+)/) || occ.match(/(\d+)[ \t]*名?の?大人/) ||
    body.match(/(\d+)[ \t]*Adults?(?![a-z])/i) || body.match(/Adults?[ \t]*[:：][ \t]*(\d+)/i) || body.match(/大人[ \t]*[:：]?[ \t]*(\d+)/) ||
    body.match(/(?:宿泊可能人数|宿泊人数|人数|Occupancy|No\.? of (?:Guests|Adults))[ \t]*[:：]?[ \t\n]*(\d+)[ \t]*(?:名|人|Adults?|Guests?)/i);
  const kids = occ.match(/(\d+)[ \t]*(?:Child(?:ren)?|Kids?)(?![a-z])/i) || occ.match(/(?:子ども|子供|こども|お子様|児童)[ \t]*[:：]?[ \t]*(\d+)/);
  out.adults = adults ? Number(adults[1]) : 0;
  out.children = kids ? Number(kids[1]) : 0;
  if (!adults) out.warns.push('人数が読めない');

  // 名前・電話（予約者情報：顧客情報 - 氏名: HANAKO TEST, 電話番号:000 00000）
  out.name = (firstGroup_(body, /氏名[ \t]*[:：][ \t]*([^,，\n]+)/) || '').trim();
  if (!out.name) {
    const first = firstGroup_(body, /(?:宿泊者氏名[（(]名[)）]|Customer First Name)[^\n]*\n([^\n]+)/i).trim();
    const last = firstGroup_(body, /(?:宿泊者氏名[（(]姓[)）]|Customer Last Name)[^\n]*\n([^\n]+)/i).trim();
    out.name = [first, last].filter(function (x) { return x && !/Customer|宿泊者/.test(x); }).join(' ');
  }
  if (!out.name) out.warns.push('名前が読めない');
  out.contact = (firstGroup_(body, /電話番号[ \t]*[:：][ \t]*([+\d][\d \-()]{4,})/) || '').trim();

  // 金額（表示販売料金＝お客様の支払額、卸値＝受け取る額）・支払い
  out.guestTotal = agodaYen_(body, '表示販売料金|Reference sell rate|販売料金|お支払い総額|合計金額|Total (?:price|amount|charge)');
  out.payout = agodaYen_(body, '卸値|Net rate|ネット料金|ネット金額');
  out.payAtHotel = /現地払い|現地決済|(?:ホテル|施設)で(?:お)?支払|Pay at (?:the )?(?:hotel|property)|Hotel collect/i.test(body);

  // 特別なリクエスト（見出しの後ろの但し書き（…）を飛ばし、キャンセルポリシーの手前まで）
  const sr = body.match(/Special Requests?([\s\S]*?)(?:Cancellation Policy|キャンセルポリシー|$)/i);
  out.request = sr ? sr[1].replace(/特別なリクエスト/g, '').replace(/[（(][\s\S]*?[)）]/g, '').replace(/\s+/g, ' ').trim() : '';
  if (/^(?:なし|無し|-|—|N\/?A|None)?$/i.test(out.request)) out.request = '';
  out.request = out.request.slice(0, 100);
  out.url = firstGroup_(body, /(https:\/\/ycs\.agoda\.com\/\S+)/) || '';
  return out;
}

// ===== Expediaのメールの読み取り =====
// Expedia Partner Central の予約通知（Hotels.com・Vrbo 経由の予約も同じ形で届く）。
// 件名「Expedia - New Booking - Arriving on 21 Nov 2026」で種類を決め、予約番号は本文の「Reservation ID」。
// 本文は「見出し: 値」が並ぶHTMLメール。getPlainBody では表の都合で見出しと値の間に改行が入ることがあるので、
// 見出しのすぐ後ろ（改行をまたいで）を読む。読めなかった欄は [Expedia要確認] に書いて台帳に出す

function classifyExpedia_(subject) {
  const m = clean_(subject).replace(/\n/g, ' ').match(EXPEDIA_SUBJECT_RE);
  if (!m) return null;
  const k = (m[1] || m[2]).toLowerCase();
  if (/^cancel/.test(k)) return 'cancel';
  if (/^(?:modif|change|update)/.test(k)) return 'change';
  return 'confirm';
}

// 「見出し:」のあとの最初の値（空行・記号だけの行は飛ばす）。見出しが見つからなければ ''
function expediaField_(body, labelRe, valueRe) {
  const m = body.match(new RegExp('(?:' + labelRe + ')\\s*[:：]?[ \\t]*', 'i'));
  if (!m) return '';
  const seg = body.slice(m.index + m[0].length, m.index + m[0].length + 200).split('\n')
    .map(function (x) { return x.trim(); }).filter(function (x) { return x && !/^[:：\-–]$/.test(x); });
  if (!seg.length) return '';
  if (!valueRe) return seg[0];
  const v = seg.slice(0, 2).join('\n').match(valueRe);
  return v ? (v[1] || v[0]).trim() : '';
}

// 次の見出しの手前で切る（1行に「Guest: 名前 Booked on: …」と並んだときのため）
const EXPEDIA_LABELS_RE = /\s+(?:Reservation ID|Guest Email|Guest|Booked on|Room Type (?:Code|Name)|Rate Plan(?: Code| Name)?|Check[- ]?(?:In|Out)|Adults?|Kids(?:\/Ages)?|Children|Smoking|Special Requests?|Bed Type|Total)\b\s*[:：].*$/i;

// 日程・人数の表（見出しの行 → 値の行）。見出しが見つからなければ null
function expediaGrid_(body) {
  const h = body.match(/Check[- ]?In\s+Check[- ]?Out\s+Adults\s+Kids\s*\/\s*Ages(?:\s+Room Nights)?(?:\s+Hotel Conf(?:irmation)?)?/i);
  if (!h) return null;
  let seg = body.slice(h.index + h[0].length, h.index + h[0].length + 160);
  const dateRe = /(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4}|\d{1,2}[\s\-]+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?[\s,\-]+\d{4}|\d{4}\s*[年\/\-.]\s*\d{1,2}\s*[月\/\-.]\s*\d{1,2}日?/gi;
  const ds = [];
  let m;
  while ((m = dateRe.exec(seg)) && ds.length < 2) ds.push({ iso: findDates_(m[0])[0], end: m.index + m[0].length });
  if (ds.length < 2) return null;
  // 日程のあと：大人・子ども（「1 /12」＝1人で12歳、「0」）・泊数
  const tok = seg.slice(ds[1].end).split(/\s+/).filter(Boolean);
  const out = { checkIn: ds[0].iso, checkOut: ds[1].iso, adults: '', kids: '', nights: 0 };
  let i = 0;
  if (/^\d+$/.test(tok[i] || '')) out.adults = Number(tok[i++]);
  const k = (tok[i] || '').match(/^(\d+)(?:\/[\d,\/]*)?$/);
  if (k) { out.kids = Number(k[1]); i++; }
  while (i < tok.length && /^\/[\d,\/]*$/.test(tok[i])) i++;
  if (/^\d+$/.test(tok[i] || '')) out.nights = Number(tok[i]);
  return out;
}

// 変更メールは「Original Reservation」（変更前）と「Updated Reservation」（変更後）が同じ形で続き、最後に「Summary of changes」が付く。
// 変更後だけを body に残す。Summary of changes が None なら中身の変更はない（unchanged）
function expediaUpdated_(body) {
  const sum = body.match(/(?:^|\n)[ \t]*Summary of changes[ \t]*[:：]?\s*([^\n]*)/i);
  const head = sum ? body.slice(0, sum.index) : body;
  const u = head.search(/(?:^|\n)[ \t]*Updated Reservation\b/i);
  return { body: u < 0 ? body : head.slice(u), unchanged: !!sum && /^None\.?$/i.test(sum[1].trim()) };
}

function parseExpedia_(kind, subject, rawBody, refIso) {
  let body = clean_(String(rawBody || '').replace(/\*/g, '').replace(/<https?:[^>]*>/g, ''));
  let unchanged = false;
  if (kind === 'change') {
    const up = expediaUpdated_(body);
    body = up.body;
    unchanged = up.unchanged;
  }
  const rawAll = String(rawBody || '');
  const code = expediaField_(body, '(?:Expedia\\s+)?Reservation\\s*(?:ID|#|Number)|Itinerary\\s*(?:ID|#|Number)', /(\d{6,14})/) ||
               firstGroup_(rawAll, /reservationIds?=(\d{6,14})/i);
  if (!code) return { ok: false, kind: kind, error: 'Reservation IDが見つからない', code: '' };
  const out = { ok: true, kind: kind, channel: 'Expedia', code: code, warns: [], unchanged: unchanged };

  // 実物（2026-11）は日程・人数が表で、見出しの行のあとに値の行が並ぶ
  //   Check-In Check-Out Adults Kids/Ages Room Nights Hotel Conf
  //   Nov 21, 2026 Nov 23, 2026 2 1 /12 2
  const grid = expediaGrid_(body);
  // 日程（Check-In: Nov 21, 2026 ／ 21 Nov 2026 ／ 2026-11-21）。チェックアウトが読めなければ件名の Arriving on と泊数から
  const inSeg = afterLabel_(body, 'Check[- ]?In(?: Date)?\\s*[:：]|Arrival(?: Date)?\\s*[:：]', 80);
  const outSeg = afterLabel_(body, 'Check[- ]?Out(?: Date)?\\s*[:：]|Departure(?: Date)?\\s*[:：]', 80);
  out.checkIn = (grid && grid.checkIn) || findDates_(inSeg)[0] || findDates_(afterLabel_(clean_(subject), 'Arriving on', 40))[0] || '';
  out.checkOut = (grid && grid.checkOut > out.checkIn && grid.checkOut) || findDates_(outSeg).filter(function (d) { return d > out.checkIn; })[0] || '';
  if (out.checkIn && !out.checkOut && grid && grid.nights) out.checkOut = addDays_(out.checkIn, grid.nights);
  if (out.checkIn && !out.checkOut) {
    const nights = Number(firstGroup_(body, /(?:Number of )?Nights?\s*[:：]\s*(\d{1,3})/i) || firstGroup_(body, /(\d{1,3})\s*(?:nights?|泊)/i) || 0);
    if (nights > 0) out.checkOut = addDays_(out.checkIn, nights);
  }
  const n = (out.checkIn && out.checkOut) ? nights_(out.checkIn, out.checkOut) : 0;
  if (n <= 0 || n > 120) {
    out.checkIn = ''; out.checkOut = '';
    if (kind === 'confirm') return { ok: false, kind: kind, error: '日程が読めない', code: code };
  }
  if (kind === 'cancel') return out;

  // 部屋タイプ（Room Type Name。Code は「RoomCode」のような中身のない値のことがあるので、名前がなければ使う）
  let type = expediaField_(body, 'Room Type Name|Room Name').replace(EXPEDIA_LABELS_RE, '');
  if (!type) {
    const c = expediaField_(body, 'Room Type Code').replace(EXPEDIA_LABELS_RE, '');
    if (c && !/^RoomCode$/i.test(c)) type = c;
  }
  out.roomType = type.slice(0, 80);
  if (!out.roomType) out.warns.push('部屋タイプが読めない');
  const roomsN = Number(expediaField_(body, 'Number of Rooms|No\\.? of Rooms|Rooms', /^(\d+)\b/) || 1);
  if (roomsN > 1) out.warns.push(roomsN + '室の予約。台帳は1行なので、残りの部屋は手で足して');

  // 人数（Adults: 2 ／ 2 Adults、Kids/Ages: 1/5 ／ Children: 1）
  const adults = (grid && grid.adults !== '' ? String(grid.adults) : '') ||
    expediaField_(body, 'Adults?\\s*[:：]|Number of Adults\\s*[:：]?', /^(\d+)\b/) || firstGroup_(body, /(\d+)\s*Adults?(?![a-z])/i);
  const kids = (grid && grid.kids !== '' ? String(grid.kids) : '') ||
    expediaField_(body, 'Kids(?:\\s*\\/\\s*Ages)?\\s*[:：]|Children\\s*[:：]|Number of Children\\s*[:：]?', /^(\d+)\b/) || firstGroup_(body, /(\d+)\s*(?:Child(?:ren)?|Kids?)(?![a-z])/i);
  out.adults = adults ? Number(adults) : 0;
  out.children = kids ? Number(kids) : 0;
  out.noChildren = kids !== '' && Number(kids) === 0; // 「0人」と書いてある（読めなかったのとは別）
  if (!adults) out.warns.push('人数が読めない');

  // 名前・電話（Guest: TARO TEST のあとの行に 81 9000000000）
  // 「Guest:」の同じ行か次の行に名前（後ろに Booked on: … が続くことがある）、その近くの数字だけの行が電話
  const gm = body.match(/(?:^|[\n \t])Guest(?: Name)?\s*[:：][ \t]*/i);
  let gname = '', phone = '';
  if (gm) {
    const lines = body.slice(gm.index + gm[0].length, gm.index + gm[0].length + 300).split('\n').map(function (x) { return x.trim(); });
    gname = (lines[0] || lines[1] || '').replace(EXPEDIA_LABELS_RE, '').trim();
    const phoneIn = gname.match(/\s+([+\d][\d \-()]{6,})$/);
    if (phoneIn) { phone = phoneIn[1]; gname = gname.slice(0, phoneIn.index).trim(); }
    if (!phone) lines.slice(1, 5).some(function (x) { const m = x.match(/^([+]?\d[\d \-()]{6,})$/); if (m) phone = m[1]; return !!m; });
  }
  out.name = /^\d/.test(gname) || /^Booked on/i.test(gname) ? '' : gname;
  if (!out.name) out.warns.push('名前が読めない');
  out.contact = (phone || expediaField_(body, 'Guest Phone\\s*[:：]|Phone Number\\s*[:：]', /([+\d][\d \-()]{6,})/) || '').trim();
  if (out.contact && !/^\+/.test(out.contact)) out.contact = '+' + out.contact;

  // 支払い（Hotel Collect＝宿が現地で受け取る、Expedia Collect＝Expediaが受け取って宿に払う）・金額
  out.payAtHotel = /Hotel Collects? Payment|Hotel Collect\b|Pay at (?:the )?(?:hotel|property)/i.test(body);
  out.guestTotal = agodaYen_(body, 'Total Booking Amount|Total Amount(?: Due)?|Amount to (?:collect|charge)(?: from (?:the )?guest)?|Total Guest Payment|Booking Total|Total (?:price|charge)|Total\\s*[:：]');
  out.payout = agodaYen_(body, 'Amount Expedia (?:will )?pay|Total (?:Amount )?Payable to (?:the )?Hotel|Net (?:Amount|Rate|Total)|Hotel Payout');

  // 特別なリクエスト（次の見出しの手前まで）
  const sr = body.match(/Special Requests?[ \t]*[:：]?([\s\S]*?)(?:\n[ \t]*[A-Z][A-Za-z\/ ]{2,40}\s*[:：]|\n[ \t]*Daily Rate|Cancellation Policy|$)/i);
  out.request = sr ? sr[1].replace(/\s+/g, ' ').trim() : '';
  if (/^(?:なし|無し|-|—|N\/?A|None)?$/i.test(out.request)) out.request = '';
  out.request = out.request.slice(0, 100);
  // メールのリンクは計測用のURL（awstrack）を経由するので、予約番号から Partner Central の予約画面を組み立てる
  const htid = firstGroup_(rawAll, /htid(?:=|%3D)(\d+)/i);
  out.url = 'https://apps.expediapartnercentral.com/lodging/reservations/reservationDetails.html?reservationIds=' + code + (htid ? '&htid=' + htid : '');
  return out;
}

// ===== Trip.comのメールの読み取り =====
// Trip.com eBooking の予約通知（auto_reservation@trip.com）。日本語と英語が1通に並ぶ。
// 件名の「予約番号#…#」で予約番号、「新しい予約／キャンセル／変更」で種類を決める。
// キャンセル・変更の「リクエスト」（宿の承認待ち）は読まない（決まったら確定のメールが来る）。
// 本文は「見出し:値」の形（値が次の行に回ることがある）。読めなかった欄は [Trip.com要確認] に書いて台帳に出す。
// 実物（2026-12-06 受信）の形は test/booking-system-trip.test.mjs の SHOT（名前・番号はダミー）

function classifyTrip_(subject) {
  const s = clean_(subject).replace(/\n/g, ' ');
  if (!TRIP_SUBJECT_RE.test(s)) return null;
  if (/リクエスト|申請|依頼|request/i.test(s)) return null;
  if (/キャンセル|取り?消|cancel/i.test(s)) return 'cancel';
  if (/変更|修正|modif|amend|change/i.test(s)) return 'change';
  if (/新しい予約|新規予約|予約が入りました|new\s*booking|booking\s*received/i.test(s)) return 'confirm';
  return null;
}

// 「Japanese Style Room with Shared Bathroom Flexible-until 1 day before arrival-Room Only-Prepay | 1室専用在庫」から
// 料金プランの部分を落として部屋タイプだけにする（プランが変わっても同じ部屋タイプとしてタブで紐付けられるように）
function tripRoomType_(raw) {
  let t = String(raw || '').split(/\s*[|｜]\s*/)[0];
  t = t.replace(/-(?:until\b|Room Only|Breakfast|Half Board|Full Board|Prepay|Pay\b|素泊|朝食|夕食|食事).*$/i, '');
  t = t.replace(/\s+(?:Flexible|Non[- ]?refundable|Free cancell?ation|Early ?bird|Last[- ]minute|Advance|Promo(?:tion)?)\b.*$/i, '');
  return t.trim().slice(0, 80);
}

function parseTrip_(kind, subject, rawBody, refIso) {
  const body = clean_(String(rawBody || '').replace(/\*/g, '').replace(/<https?:[^>]*>/g, ''));
  const code = firstGroup_(clean_(subject), TRIP_SUBJECT_RE) ||
    firstGroup_(body, /(?:予約番号|Reservation\s*no\.?|Booking\s*no\.?)\s*[:：]?\s*[#＃]?\s*(\d{8,20})/i);
  if (!code) return { ok: false, kind: kind, error: '予約番号が見つからない', code: '' };
  const out = { ok: true, kind: kind, channel: 'Trip.com', code: code, warns: [] };

  // 日程（宿泊日:2026年12月28日 - 2026年12月29日 | 1泊 ／ Staying period:Dec 28, 2026 - Dec 29, 2026 | 1 night(s)）
  const seg = afterLabel_(body, '宿泊日\\s*[:：]|Staying period\\s*[:：]|Stay dates?\\s*[:：]', 120);
  const ds = findDates_(seg);
  out.checkIn = ds[0] || '';
  out.checkOut = ds.filter(function (d) { return d > out.checkIn; })[0] || '';
  if (out.checkIn && !out.checkOut) {
    const nights = Number(firstGroup_(seg, /(\d{1,3})\s*(?:泊|nights?)/i) || 0);
    if (nights > 0) out.checkOut = addDays_(out.checkIn, nights);
  }
  const n = (out.checkIn && out.checkOut) ? nights_(out.checkIn, out.checkOut) : 0;
  if (n <= 0 || n > 120) {
    out.checkIn = ''; out.checkOut = '';
    if (kind === 'confirm') return { ok: false, kind: kind, error: '日程が読めない', code: code };
  }
  out.confirmBy = '';
  const by = body.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}:\d{2})\s*までに確定/);
  if (by) out.confirmBy = Number(by[2]) + '/' + Number(by[3]) + ' ' + by[4];
  if (kind === 'cancel') return out;

  // 部屋タイプ（英語の Room Type を先に。日本語の客室タイプも中身は同じ英語名）・部屋数
  out.roomType = tripRoomType_(expediaField_(body, 'Room Type\\s*[:：]') || expediaField_(body, '客室タイプ\\s*[:：]'));
  if (!out.roomType) out.warns.push('部屋タイプが読めない');
  const roomsN = Number(firstGroup_(body, /(\d+)\s*(?:室|room\(s\)|rooms?)\s*[×x]\s*\d+\s*(?:泊|night)/i) || 1);
  if (roomsN > 1) out.warns.push(roomsN + '室の予約。台帳は1行なので、残りの部屋は手で足して');

  // 人数（宿泊客（予定）:大人2名 ／ Guests (estimated):2 adults。料金の「この料金は大人2名分です」でも読む）
  const g = expediaField_(body, '宿泊客[（(]予定[)）]\\s*[:：]|Guests\\s*\\(estimated\\)\\s*[:：]') || '';
  const adults = g.match(/大人\s*(\d+)/) || g.match(/(\d+)\s*adults?/i) || body.match(/大人\s*(\d+)\s*名/) || body.match(/(\d+)\s*adults?(?![a-z])/i);
  const kids = g.match(/(?:子供|子ども|こども|お子様|児童)\s*(\d+)/) || g.match(/(\d+)\s*(?:child(?:ren)?|kids?)(?![a-z])/i);
  out.adults = adults ? Number(adults[1]) : 0;
  out.children = kids ? Number(kids[1]) : 0;
  if (!adults) out.warns.push('人数が読めない');

  // 名前（宿泊者姓名: TEST/TARO ＝ 姓/名。複数なら先頭の人）
  const raw = (expediaField_(body, '宿泊者姓名\\s*[:：]|Guest Name\\s*[:：]') || '').split(/[,，、;]/)[0].trim();
  const nm = raw.split('/').map(function (x) { return x.trim(); }).filter(Boolean);
  out.name = nm.length === 2 ? nm[1] + ' ' + nm[0] : nm.join(' ');
  if (/^(?:客室タイプ|Room Type)/i.test(out.name)) out.name = '';
  if (!out.name) out.warns.push('名前が読めない');
  // 電話はメールに出ない（eBookingの「表示」で見る）。メールは Trip.com の中継アドレス
  out.contact = firstGroup_(body, /([\w.+-]+@guest\.trip\.com)/i);

  // 食事（食事なし／No meals 以外は、何が付いているかを人が確かめて「食事」を入れる）
  const meal = expediaField_(body, '食事\\s*[:：]|Meals\\s*[:：]') || '';
  if (meal && !/食事なし|素泊|No meals?|Room only|None/i.test(meal)) out.warns.push('食事あり（' + meal.slice(0, 30) + '）。予約の「食事」を入れて');

  // 金額。Trip.comは手数料を引いた額（貴施設への支払い額）だけが載るので、ゲスト支払額も同じ額にする
  out.payout = agodaYen_(body, '貴施設への支払い額|Your payout');
  out.guestTotal = agodaYen_(body, 'お客様の支払(?:い)?総?額|Guest(?:\'s)? total|Total price') || out.payout;
  const prepaid = /前払い|事前決済|Prepaid|Prepay/i.test(body);
  out.payAtHotel = !prepaid && /現地払い|現地決済|Pay at (?:the )?(?:hotel|property)/i.test(body);

  // 要望（その他のリクエスト:角部屋以外,消臭済みの客室,駐車場,静かな客室）と、お客様の希望言語
  const sr = body.match(/(?:その他のリクエスト|Other requests)\s*[:：]?\s*([\s\S]*?)(?:\n\s*(?:上記は|The guest's original|表示|View|キャンセルポリシー|Cancellation Policy)|$)/i);
  let req = sr ? sr[1].replace(/\s+/g, ' ').replace(/\s*,\s*/g, '、').trim() : '';
  if (/^(?:なし|無し|-|—|N\/?A|None)?$/i.test(req)) req = '';
  const lang = firstGroup_(body, /お客様の希望言語\s*[:：]?\s*([^\n]+)/) || firstGroup_(body, /Guest's preferred language\s*[:：]?\s*([^\n]+)/i);
  out.request = [req, lang && !/日本語|Japanese/i.test(lang) ? '希望言語：' + lang.trim() : ''].filter(Boolean).join(' / ').slice(0, 100);
  out.url = 'https://ebooking.ctrip.com/ebkorderv2/orderlist.html?orderId=' + code;
  return out;
}

// ===== iCal =====

function parseIcal_(text) {
  const t = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n[ \t]/g, '');
  const out = [];
  const re = /BEGIN:VEVENT\n([\s\S]*?)END:VEVENT/g;
  let m;
  while ((m = re.exec(t))) {
    const block = m[1];
    const field = function (k) {
      const mm = block.match(new RegExp('^' + k + '(?:;[^:\\n]*)?:(.*)$', 'm'));
      return mm ? mm[1].trim() : '';
    };
    const start = icsDate_(field('DTSTART'));
    const end = icsDate_(field('DTEND'));
    if (!start || !end) continue;
    const desc = field('DESCRIPTION');
    const code = firstGroup_(desc, /(?:details\/|code=)(HM[A-Z0-9]{8})(?![A-Z0-9])/) || (desc.match(CODE_RE) || [''])[0];
    out.push({ start: start, end: end, summary: field('SUMMARY'), code: code });
  }
  return out;
}

function syncIcal_(ctx, todayIso, now, notes, log) {
  const props = PropertiesService.getScriptProperties();
  ctx.airbnb.rows.forEach(function (ar) {
    const url = str_(ar.v['iCal URL']);
    const lid = str_(ar.v['リスティングID']);
    if (!url || !lid) return;
    const key = 'icalAlert_' + lid;
    let events;
    try {
      const resp = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
      if (resp.getResponseCode() !== 200) throw new Error('HTTP ' + resp.getResponseCode());
      const text = resp.getContentText('UTF-8');
      if (text.indexOf('BEGIN:VCALENDAR') < 0) throw new Error('iCalの形式じゃない');
      events = parseIcal_(text);
    } catch (e) {
      const last = ar.v['iCal最終取得'];
      const hours = (last instanceof Date) ? (now - last) / 36e5 : Infinity;
      if (hours >= CONFIG.ICAL_ALERT_HOURS && !props.getProperty(key)) {
        props.setProperty(key, '1');
        const msg = String((e && e.message) || e);
        notes.push('AirbnbのiCalが' + CONFIG.ICAL_ALERT_HOURS + '時間以上取れてない（' + (str_(ar.v['部屋']) || lid) + '）：' + msg);
        newRow_(log, { '日時': now, '種類': 'iCal', '結果': '取得失敗（' + (str_(ar.v['部屋']) || lid) + '）：' + msg });
      }
      return;
    }
    props.deleteProperty(key);
    // 満室アラート用：Airbnbで売れない夜（予約「Reserved」も、手で閉じた「Not available」も）
    ctx.icalNights = ctx.icalNights || {};
    ctx.icalNights[lid] = {};
    events.forEach(function (e) { nightsOf_(e.start, e.end).forEach(function (d) { ctx.icalNights[lid][d] = true; }); });
    const booked = events.filter(function (e) { return e.code; });
    set_(ar, 'iCal最終取得', now);
    set_(ar, 'iCal予約数', booked.length);
    applyIcal_(ctx, lid, booked, todayIso, notes);
  });
}

function applyIcal_(ctx, lid, events, todayIso, notes) {
  const seen = {};
  events.forEach(function (ev) {
    seen[ev.code] = true;
    let r = ctx.byCode[ev.code];
    if (!r) {
      if (ev.end < todayIso) return;
      r = newRow_(ctx.res, {
        '媒体': 'Airbnb', '予約番号': ev.code, 'ステータス': '確定', 'リスティングID': lid,
        'チェックイン': ev.start, 'チェックアウト': ev.end, '支払い状況': '媒体で決済済', '入湯税の徴収': '未',
        '予約URL': airbnbUrl_(ev.code),
      });
      ctx.byCode[ev.code] = r;
      fillRoom_(ctx, r);
      addTag_(r, TAG.ICAL_ONLY + ' カレンダーにだけある予約。名前・人数を予約画面で確認');
      return; // メールが後から来ることが多いので、ここでは通知しない（台帳では赤く出る）
    }
    if (isCancelled_(r)) return;
    if (!str_(r.v['リスティングID'])) set_(r, 'リスティングID', lid);
    const oi = r.v['チェックイン'], oo = r.v['チェックアウト'];
    if (oi !== ev.start || oo !== ev.end) {
      if (oi && oo) {
        const t = TAG.ICAL_DATES + ' ' + md_(oi) + '〜' + md_(oo) + ' → ' + md_(ev.start) + '〜' + md_(ev.end);
        if (addTag_(r, t)) notes.push(ev.code + ' の日程がAirbnbで変わってた：' + md_(oi) + '〜' + md_(oo) + ' → ' + md_(ev.start) + '〜' + md_(ev.end));
      }
      set_(r, 'チェックイン', ev.start);
      set_(r, 'チェックアウト', ev.end);
    }
  });
  ctx.res.rows.forEach(function (r) {
    if (str_(r.v['リスティングID']) !== lid || str_(r.v['媒体']) !== 'Airbnb' || isCancelled_(r)) return;
    const code = str_(r.v['予約番号']);
    if (!code || seen[code]) return;
    if (!r.v['チェックイン'] || r.v['チェックイン'] < todayIso) return;
    if (!r.v['予約日'] || r.v['予約日'] >= todayIso) return; // 今日入った予約はカレンダー反映待ちのことがある
    if (addTag_(r, TAG.ICAL_MISSING + ' Airbnbのカレンダーに見当たらない。キャンセルされてないか予約画面で確認')) {
      notes.push(rowLabel_(r) + '：Airbnbのカレンダーに見当たらない。キャンセルされてないか確認');
    }
  });
}

// ===== 満室アラート =====
//
// ほかの媒体の予約で部屋が埋まった夜を見つけて、まだ売っている媒体を「閉じる作業」タブに出し、通知に載せる。
// - Airbnb：リスティングの部屋が、ほかの媒体（またはAirbnbの別のリスティング）の予約で埋まった夜。
//   AirbnbのiCalにその夜が載っていれば（予約・手で閉じた日）閉じてあるとみなし、自動で「済」にする
// - Agoda・Expedia：部屋タイプの候補の部屋（媒体のタブの「部屋」、空ならすべての販売可の部屋）がすべて埋まり、
//   そのうち1件でもその媒体以外の予約がある夜。閉じたかどうかは分からないので、人が「済」にする
// - HP：予約管理（Cloudflare版）が空室を見て売るので対象外
// - 月曜チェックインの上限（CONFIG.MONDAY_CHECKIN_LIMIT、全媒体の合計）に届いた月曜：Agoda・Expedia・Airbnbは「チェックイン不可」、
//   Trip.comは夜を閉じる作業を出す（mondayArrivals_）。閉じたかどうかは分からないので、人が「済」にする
// 閉じたあとにキャンセルなどで理由が消えたら「開け直す」にして知らせる
function checkFullRooms_(ctx, close, todayIso, now, notes) {
  if (!close) return;
  const until = addDays_(todayIso, CONFIG.CLOSE_ALERT_DAYS);
  const occ = occupancy_(ctx, todayIso, until);
  const need = {};
  const add = function (channel, target, room, night, by) {
    need[closeKey_(channel, target, night)] = { channel: channel, target: target, room: room, night: night, why: by.map(shortLabel_).join(' / ') };
  };

  ctx.airbnb.rows.forEach(function (ar) {
    const lid = str_(ar.v['リスティングID']), room = str_(ar.v['部屋']);
    if (!lid || !room || /[,、，\s]/.test(room) || !occ[room]) return;
    Object.keys(occ[room]).forEach(function (d) {
      const others = occ[room][d].filter(function (b) {
        return !(str_(b.v['媒体']) === 'Airbnb' && str_(b.v['リスティングID']) === lid);
      });
      if (others.length) add('Airbnb', lid, room, d, others);
    });
  });

  const order = ctx.rooms ? ctx.rooms.rows.map(function (r) { return str_(r.v['部屋']); }).filter(Boolean) : Object.keys(ctx.roomInfo);
  Object.keys(TYPED).forEach(function (channel) {
  const tbl = ctx.typeTables[channel];
  if (tbl) tbl.rows.forEach(function (tr) {
    const type = str_(tr.v[TYPED[channel].col]);
    if (!type) return;
    const listed = str_(tr.v['部屋']).split(/[,、，\s]+/).filter(Boolean);
    const cands = listed.length ? listed : order.filter(function (n) { return ctx.roomInfo[n] && ctx.roomInfo[n].state === '販売可'; });
    if (!cands.length) return;
    const nights = {};
    cands.forEach(function (n) { Object.keys(occ[n] || {}).forEach(function (d) { nights[d] = true; }); });
    Object.keys(nights).forEach(function (d) {
      if (!cands.every(function (n) { return occ[n] && occ[n][d]; })) return;
      const by = [];
      cands.forEach(function (n) { occ[n][d].forEach(function (b) { if (by.indexOf(b) < 0) by.push(b); }); });
      if (by.some(function (b) { return str_(b.v['媒体']) !== channel; })) add(channel, type, cands.join(','), d, by);
    });
  });
  });

  // 月曜チェックインの上限：その月曜にチェックインする予約（キャンセル・仮を除く。全媒体の合計）が上限に届いたら、
  // Agoda・Expedia・Airbnbはその月曜を「チェックイン不可」、Trip.comはその夜を閉じる作業を出す。
  // 数えるのはその月曜にチェックインする組だけ（日曜からの連泊など、月曜をまたぐ予約は数えない）。
  // HPは予約管理（Cloudflare版）が申込みのときに同じ上限で断るので対象外
  mondayArrivals_(ctx, todayIso, until).forEach(function (m) {
    Object.keys(MONDAY_CHANNELS).forEach(function (channel) {
      add(channel, MONDAY_CHANNELS[channel], '全室', m.night, m.by);
    });
  });

  // Airbnbで売れない夜か（iCalが取れなかった回は分からない＝null）
  const closedOnAirbnb = function (lid, night) {
    const n = ctx.icalNights && ctx.icalNights[lid];
    return n ? !!n[night] : null;
  };
  const setState = function (r, state) {
    if (set_(r, '状態', state)) set_(r, '状態が変わった日時', now);
  };
  const toClose = {}, toReopen = {};
  const remember = function (bucket, channel, target, room, night) {
    const k = channel + '|' + target;
    (bucket[k] = bucket[k] || { channel: channel, target: target, room: room, nights: [] }).nights.push(night);
  };

  const existing = {};
  close.rows.forEach(function (r) {
    if (!r.v['日付'] || r.v['日付'] < todayIso) return; // 過ぎた夜は触らない
    existing[closeKey_(str_(r.v['媒体']), str_(r.v['対象']), r.v['日付'])] = r;
  });

  Object.keys(need).sort().forEach(function (k) {
    const n = need[k];
    const shut = n.channel === 'Airbnb' && !isMondayTarget_(n.target) ? closedOnAirbnb(n.target, n.night) : null;
    let r = existing[k];
    if (!r) {
      if (shut) return; // もう閉じてある（自分で閉じた・Airbnbの予約）。作業は要らない
      newRow_(close, { '状態': '未', '媒体': n.channel, '対象': n.target, '部屋': n.room, '日付': n.night, '理由': n.why, '見つけた日時': now, '状態が変わった日時': now });
      remember(toClose, n.channel, n.target, n.room, n.night);
      return;
    }
    set_(r, '理由', n.why);
    set_(r, '部屋', n.room);
    const st = str_(r.v['状態']);
    if (st === '済') {
      if (shut === false) { setState(r, '未'); remember(toClose, n.channel, n.target, n.room, n.night); } // Airbnbで開いていた
    } else if (st === '開け直す') {
      setState(r, shut === false ? '未' : '済'); // 開け直す前に、また閉じる理由ができた
      if (shut === false) remember(toClose, n.channel, n.target, n.room, n.night);
    } else if (shut) {
      setState(r, '済');
    } else if (st !== '未') {
      setState(r, '未'); // 不要・開け直し済・空欄からの出直し
      remember(toClose, n.channel, n.target, n.room, n.night);
    }
  });

  Object.keys(existing).forEach(function (k) {
    if (need[k]) return;
    const r = existing[k];
    const st = str_(r.v['状態']);
    const shut = str_(r.v['媒体']) === 'Airbnb' && !isMondayTarget_(str_(r.v['対象'])) ? closedOnAirbnb(str_(r.v['対象']), r.v['日付']) : null;
    if (st === '未') setState(r, '不要');
    else if (st === '済' || st === '開け直す') {
      if (shut === false) setState(r, '開け直し済');
      else if (st === '済') {
        setState(r, '開け直す');
        remember(toReopen, str_(r.v['媒体']), str_(r.v['対象']), str_(r.v['部屋']), r.v['日付']);
      }
    }
  });

  const say = function (bucket, verb) {
    Object.keys(bucket).forEach(function (k) {
      const b = bucket[k];
      const what = b.channel === 'Airbnb' && !isMondayTarget_(b.target) ? 'Airbnb（' + b.room + '）' : b.channel + '「' + b.target + '」';
      notes.push('満室アラート：' + what + 'の ' + b.nights.sort().map(md_).join('・') + ' を' + verb + '（「' + SHEETS.CLOSE + '」タブ）');
    });
  };
  say(toClose, '閉じて');
  say(toReopen, '開け直して（予約がなくなった）');
}

// 月曜チェックインの上限に届いた月曜。[{ night: 'yyyy-MM-dd', by: [予約の行] }]。from 以上 until 未満
function mondayArrivals_(ctx, from, until) {
  const limit = Number(CONFIG.MONDAY_CHECKIN_LIMIT) || 0;
  if (limit <= 0) return [];
  const by = {};
  ctx.res.rows.forEach(function (r) {
    if (!hasData_(r) || isCancelled_(r) || str_(r.v['ステータス']) === '仮') return;
    const s = r.v['チェックイン'];
    if (!s || s < from || s >= until || !isMonday_(s)) return;
    (by[s] = by[s] || []).push(r);
  });
  return Object.keys(by).sort().filter(function (d) { return by[d].length >= limit; })
    .map(function (d) { return { night: d, by: by[d] }; });
}
function isMonday_(iso) { return new Date(utc_(iso)).getUTCDay() === 1; }
function isMondayTarget_(target) { return target === MONDAY_TARGET.CTA || target === MONDAY_TARGET.NIGHT; }

// 部屋 → 夜 → その夜に泊まる予約（キャンセル以外。仮も含む）。from 以上 until 未満の夜だけ
function occupancy_(ctx, from, until) {
  const occ = {};
  ctx.res.rows.forEach(function (r) {
    if (!hasData_(r) || isCancelled_(r)) return;
    const room = str_(r.v['部屋']), s = r.v['チェックイン'], e = r.v['チェックアウト'];
    if (!room || !s || !e || e <= from) return;
    nightsOf_(s < from ? from : s, e < until ? e : until).forEach(function (d) {
      ((occ[room] = occ[room] || {})[d] = occ[room][d] || []).push(r);
    });
  });
  return occ;
}

function closeKey_(channel, target, night) { return channel + '|' + target + '|' + night; }

// 「閉じる作業」タブ。なければ作って、状態の選択肢と書式を付ける
function closeSheet_(ss) {
  const found = ss.getSheetByName(SHEETS.CLOSE);
  if (found) return found;
  const sh = ensureSheet_(ss, SHEETS.CLOSE, CLOSE_COLS);
  const idx = headerIndex_(sh);
  const range = function (name) { return sh.getRange(2, idx[name] + 1, sh.getMaxRows() - 1, 1); };
  range('状態').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(CLOSE_STATES, true).setAllowInvalid(true).build());
  range('日付').setNumberFormat('yyyy/mm/dd(ddd)');
  range('対象').setNumberFormat('@');
  ['見つけた日時', '状態が変わった日時'].forEach(function (n) { range(n).setNumberFormat('yyyy/mm/dd hh:mm'); });
  sh.setColumnWidth(idx['理由'] + 1, 360);
  return sh;
}

// ===== Googleカレンダー =====

function getCalendar_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('calendarId');
  let cal = id ? CalendarApp.getCalendarById(id) : null;
  // 別のアカウントで動かしていて、カレンダーが共有されていないとき。新しく作るとカレンダーが2つに分かれるので作らない
  if (id && !cal) throw new Error('「' + CONFIG.CALENDAR_NAME + '」カレンダーが開けない。持ち主から ' + Session.getEffectiveUser().getEmail() + ' に「予定の変更」の権限で共有して');
  if (!cal) {
    const found = CalendarApp.getOwnedCalendarsByName(CONFIG.CALENDAR_NAME);
    cal = found.length ? found[0] : CalendarApp.createCalendar(CONFIG.CALENDAR_NAME, { timeZone: 'Asia/Tokyo' });
    props.setProperty('calendarId', cal.getId());
  }
  return cal;
}

// 予約1件をカレンダーの予定にした形。キャンセルや日付なしは null（＝予定を消す）
function calendarPlan_(r, ssUrl) {
  if (!CONFIG.CALENDAR_NAME || isCancelled_(r)) return null;
  const s = r.v['チェックイン'], e = r.v['チェックアウト'];
  if (!s || !e || nights_(s, e) <= 0) return null;
  const tags = tagsOf_(r).filter(function (t) { return t.indexOf(TAG.TAX_CHILD) !== 0; });
  const adults = num_(r.v['大人']), kids = num_(r.v['子ども']), babies = num_(r.v['乳幼児']);
  const people = adults + kids + babies;
  const channel = str_(r.v['媒体']) || '?';
  const who = str_(r.v['代表者名']) || str_(r.v['予約番号']) || '名前なし';
  const tentative = str_(r.v['ステータス']) === '仮';
  const title = (tentative ? '【仮】' : '') + (tags.length ? '【要確認】' : '') + (str_(r.v['部屋']) || '部屋未設定') + '｜' + who +
    (people ? ' ' + people + '名' : '') + '（' + channel + '）';
  const desc = [
    (tentative ? 'ステータス：仮（まだ確定していない。HPの申込みは決済されなければ取り消し）\n' : '') +
    '予約番号：' + (str_(r.v['予約番号']) || '—'),
    '日程：' + md_(s) + ' チェックイン 〜 ' + md_(e) + ' チェックアウト（' + nights_(s, e) + '泊）',
    '人数：大人' + adults + (kids ? '・子ども' + kids : '') + (babies ? '・乳幼児' + babies : ''),
    str_(r.v['到着予定']) ? '到着予定：' + str_(r.v['到着予定']) : '',
    str_(r.v['連絡先']) ? '連絡先：' + str_(r.v['連絡先']) : '',
    str_(r.v['食事']) ? '食事：' + str_(r.v['食事']) : '',
    tags.length ? '\n要確認：\n' + tags.join('\n') : '',
    str_(r.v['メモ']) ? '\nメモ：' + str_(r.v['メモ']) : '',
    '',
    str_(r.v['予約URL']) ? '予約画面：' + str_(r.v['予約URL']) : '',
    '予約台帳：' + ssUrl,
  ].filter(function (x, i) { return x !== '' || i === 8; }).join('\n');
  const color = tags.length ? 'RED' : tentative ? 'GRAY' : ({ 'Airbnb': 'ORANGE', 'Agoda': 'MAUVE', 'Expedia': 'CYAN', 'Trip.com': 'GREEN', '楽天': 'BLUE', '直販': 'YELLOW' }[channel] || 'GRAY');
  return { title: title, start: s, end: e, desc: desc, color: color, sig: hash_([title, s, e, desc, color].join('|')) };
}

function syncCalendar_(ctx, ssUrl, todayIso, notes) {
  if (!CONFIG.CALENDAR_NAME) return '連携オフ';
  const rows = ctx.res.rows.filter(function (r) { return hasData_(r) || str_(r.v['カレンダーID']); });
  const plans = rows.map(function (r) { return { r: r, ev: calendarPlan_(r, ssUrl) }; });
  const todo = plans.filter(function (p) {
    const id = str_(p.r.v['カレンダーID']);
    return p.ev ? (!id || p.ev.sig !== str_(p.r.v['カレンダー同期'])) : !!id;
  });
  if (!todo.length) return '変更なし';

  const props = PropertiesService.getScriptProperties();
  let cal;
  try { cal = getCalendar_(); }
  catch (e) { alertOnce_(props, 'calAlert', todayIso, notes, 'Googleカレンダーに書けなかった：' + String((e && e.message) || e)); return 'カレンダーが開けない'; }
  const tz = Session.getScriptTimeZone();
  let made = 0, updated = 0, removed = 0, failed = 0, lastErr = '';
  todo.forEach(function (p) {
    const r = p.r, ev = p.ev, id = str_(r.v['カレンダーID']);
    try {
      if (!ev) {
        const old = cal.getEventById(id);
        if (old) old.deleteEvent();
        set_(r, 'カレンダーID', '');
        set_(r, 'カレンダー同期', '');
        removed++;
        return;
      }
      const start = Utilities.parseDate(ev.start, tz, 'yyyy-MM-dd');
      const end = Utilities.parseDate(ev.end, tz, 'yyyy-MM-dd');
      let e = id ? cal.getEventById(id) : null;
      if (!e) {
        e = cal.createAllDayEvent(ev.title, start, end, { description: ev.desc });
        set_(r, 'カレンダーID', e.getId());
        made++;
      } else {
        e.setTitle(ev.title);
        e.setAllDayDates(start, end);
        e.setDescription(ev.desc);
        updated++;
      }
      e.setColor(CalendarApp.EventColor[ev.color]);
      set_(r, 'カレンダー同期', ev.sig);
    } catch (err) {
      failed++;
      lastErr = String((err && err.message) || err);
    }
  });
  if (failed) alertOnce_(props, 'calAlert', todayIso, notes, 'Googleカレンダーに書けなかった予約が' + failed + '件：' + lastErr);
  else props.deleteProperty('calAlert');
  return '追加' + made + '・更新' + updated + '・削除' + removed + (failed ? '・失敗' + failed : '');
}

function alertOnce_(props, key, todayIso, notes, msg) {
  if (props.getProperty(key) === todayIso) return;
  props.setProperty(key, todayIso);
  notes.push(msg);
}

// ===== Cloudflare版の予約管理との同期（移行中だけ） =====

// 台帳の見出し → Cloudflare版の名前
const CF_FIELDS = {
  '媒体': 'channel', '予約番号': 'no', 'ステータス': 'status', '要確認': 'flag', '部屋': 'room',
  'チェックイン': 'checkIn', 'チェックアウト': 'checkOut', '大人': 'adults', '子ども': 'children', '乳幼児': 'infants',
  '代表者名': 'name', '連絡先': 'contact', '到着予定': 'arrival', '食事': 'meals', 'ゲスト支払額': 'guestPaid', '受取額': 'received',
  '支払い状況': 'payment', '入湯税': 'tax', '入湯税の徴収': 'taxCollected', '予約URL': 'url', 'メモ': 'memo', '予約日': 'bookedOn',
};
const CF_NUMBER_COLS = ['大人', '子ども', '乳幼児', 'ゲスト支払額'];

function cfConfig_() {
  const props = PropertiesService.getScriptProperties();
  const url = str_(props.getProperty('CF_SYNC_URL')).replace(/\/+$/, '');
  const token = str_(props.getProperty('CF_SYNC_TOKEN'));
  if (!url || !token) return null;
  return { url: url, token: token, props: props };
}

function cfFetch_(cf, path, payload) {
  const opts = { muteHttpExceptions: true, followRedirects: false, headers: { Authorization: 'Bearer ' + cf.token } };
  if (payload) { opts.method = 'post'; opts.contentType = 'application/json'; opts.payload = JSON.stringify(payload); }
  const resp = UrlFetchApp.fetch(cf.url + path, opts);
  const code = resp.getResponseCode();
  let body = null;
  try { body = JSON.parse(resp.getContentText()); } catch (e) { body = null; }
  if (code !== 200 || !body || !body.ok) {
    throw new Error('Cloudflare版 ' + path + ' が ' + code + '：' + (body && body.message ? body.message : resp.getContentText().slice(0, 120)));
  }
  return body;
}

// アプリで入れて、まだ台帳にない予約を末尾に足す（予約番号で重複を防ぐ）
function pullFromCloudflare_(cf, ctx, todayIso, notes) {
  try {
    const got = cfFetch_(cf, '/api/sync/pending');
    cfAppendPending_(ctx, got.bookings || [], notes);
    cfApplyCancels_(ctx, got.cancels || [], notes);
    cfApplyHpResults_(ctx, got.hpResults || [], notes);
    cfApplyMeals_(ctx, got.meals || [], notes);
  } catch (e) {
    alertOnce_(cf.props, 'cfPullAlert', todayIso, notes, 'Cloudflare版から予約を受け取れなかった：' + String((e && e.message) || e));
  }
}

// notes を渡すと、足した予約を「新しい予約」として通知メールに載せる（Airbnbの取り込みと同じメール・同じ宛先）
function cfAppendPending_(ctx, list, notes) {
  let added = 0;
  list.forEach(function (b) {
    const no = str_(b['予約番号']);
    if (!no || ctx.byCode[no]) return;
    const vals = {};
    Object.keys(CF_FIELDS).forEach(function (h) {
      if (b[h] === undefined || b[h] === '') return;
      vals[h] = CF_NUMBER_COLS.indexOf(h) >= 0 && /^\d+$/.test(String(b[h])) ? Number(b[h]) : b[h];
    });
    const r = newRow_(ctx.res, vals);
    ctx.byCode[no] = r;
    added++;
    if (notes && CONFIG.NOTIFY_NEW_BOOKING) {
      const status = str_(vals['ステータス']);
      const from = str_(vals['支払い状況']) === 'HPで決済済' ? 'HP' : 'アプリ';
      if (status === '仮') notes.push('新しい申込み（HP・決済待ち）：' + rowLabel_(r));
      else if (status === 'キャンセル') notes.push('HPの申込み（決済されず取り消し）：' + rowLabel_(r));
      else notes.push('新しい予約（' + from + '）：' + rowLabel_(r));
    }
  });
  return added;
}

// アプリの「キャンセル」を台帳に反映する（ステータスをキャンセルにし、メモに1行足す。行は消さない）
function cfApplyCancels_(ctx, list, notes) {
  let done = 0;
  list.forEach(function (c) {
    const r = ctx.byCode[str_(c['予約番号'])];
    if (!r || isCancelled_(r)) return;
    set_(r, 'ステータス', 'キャンセル');
    const note = str_(c['メモ']);
    if (note && str_(r.v['メモ']).indexOf(note) < 0) set_(r, 'メモ', str_(r.v['メモ']) ? str_(r.v['メモ']) + '\n' + note : note);
    done++;
    if (notes) notes.push('キャンセル（アプリ）：' + rowLabel_(r) + (note ? '\n  ' + note : ''));
  });
  return done;
}

// HPの申込みの決済結果を台帳に書く。台帳で「仮」のままの行だけが対象（毎回同じものが届いても二重にしない）
//   確定：ステータスを確定、支払い状況を HPで決済済 に
//   キャンセル：ステータスをキャンセルにし、メモに理由を1行足す（行は消さない）
function cfApplyHpResults_(ctx, list, notes) {
  let done = 0;
  list.forEach(function (h) {
    const r = ctx.byCode[str_(h['予約番号'])];
    const status = str_(h['ステータス']);
    if (!r || str_(r.v['ステータス']) !== '仮' || (status !== '確定' && status !== 'キャンセル')) return;
    set_(r, 'ステータス', status);
    if (status === '確定') {
      if (str_(h['支払い状況'])) set_(r, '支払い状況', str_(h['支払い状況']));
      if (notes && CONFIG.NOTIFY_NEW_BOOKING) notes.push('HPの申込みが決済された（確定）：' + rowLabel_(r));
    } else {
      const note = str_(h['メモ']);
      if (note && str_(r.v['メモ']).indexOf(note) < 0) set_(r, 'メモ', str_(r.v['メモ']) ? str_(r.v['メモ']) + '\n' + note : note);
      if (notes) notes.push('HPの申込みは決済されず取り消し：' + rowLabel_(r));
    }
    done++;
  });
  return done;
}

// アプリで入れた食事（Airbnbはメッセージで聞いた答え）を台帳の「食事」列に書く
function cfApplyMeals_(ctx, list, notes) {
  let done = 0;
  list.forEach(function (m) {
    const r = ctx.byCode[str_(m['予約番号'])];
    const meals = str_(m['食事']);
    if (!r || !meals || isCancelled_(r) || str_(r.v['食事']) === meals) return;
    set_(r, '食事', meals);
    done++;
    if (notes) notes.push('食事（アプリ）：' + rowLabel_(r) + '\n  ' + meals);
  });
  return done;
}

// 台帳の予約・部屋をまるごと送る（D1側は1回のトランザクションで置き換える）
function pushToCloudflare_(cf, res, rooms, lastImport, todayIso, notes, notify) {
  try {
    const payload = cfPayload_(res, rooms, lastImport);
    payload.notes = notify || [];
    cfFetch_(cf, '/api/sync/sheet', payload);
    cf.props.deleteProperty('cfPushAlert');
  } catch (e) {
    alertOnce_(cf.props, 'cfPushAlert', todayIso, notes, 'Cloudflare版に台帳を送れなかった：' + String((e && e.message) || e));
  }
}

function cfPayload_(res, rooms, lastImport) {
  return {
    lastImport: lastImport,
    rooms: rooms.rows
      .filter(function (r) { return str_(r.v['部屋']); })
      .map(function (r) { return { name: str_(r.v['部屋']), capacity: num_(r.v['定員']), state: str_(r.v['状態']) }; }),
    bookings: res.rows.filter(hasData_).map(function (r) {
      const o = {};
      Object.keys(CF_FIELDS).forEach(function (h) { o[CF_FIELDS[h]] = str_(r.v[h]); });
      return o;
    }),
  };
}

// ===== メールの中身を台帳に反映 =====

function applyMail_(ctx, p, refIso, notes) {
  if (TYPED[p.channel]) return applyTyped_(ctx, p, refIso, notes);
  if (p.kind === 'confirm') return applyConfirm_(ctx, p, refIso, notes);
  if (p.kind === 'cancel') return applyCancel_(ctx, p, notes);
  if (p.kind === 'change') return applyChange_(ctx, p, notes);
  return '何もしてない';
}

function applyConfirm_(ctx, p, refIso, notes) {
  ensureListing_(ctx, p.listingId, p.listingTitle, notes);
  const vals = {
    '媒体': 'Airbnb', '予約番号': p.code, 'ステータス': '確定', 'リスティングID': p.listingId,
    'チェックイン': p.checkIn, 'チェックアウト': p.checkOut,
    '大人': p.adults || '', '子ども': p.children || '', '乳幼児': p.infants || '',
    '代表者名': p.name, '到着予定': p.checkInTime,
    'ゲスト支払額': p.guestTotal, '受取額': p.payout,
    '支払い状況': '媒体で決済済', '入湯税の徴収': '未',
    '予約URL': airbnbUrl_(p.code), '予約日': refIso,
  };
  let r = ctx.byCode[p.code];
  const created = !r;
  if (created) {
    r = newRow_(ctx.res, vals);
    ctx.byCode[p.code] = r;
  } else {
    Object.keys(vals).forEach(function (k) { if (isBlank_(r.v[k])) set_(r, k, vals[k]); });
  }
  removeTag_(r, TAG.ICAL_ONLY);
  fillRoom_(ctx, r);
  if (p.warn && addTag_(r, TAG.GUESTS + ' ' + p.warn)) notes.push(rowLabel_(r) + '：' + p.warn);
  if (created && CONFIG.NOTIFY_NEW_BOOKING) notes.push('新しい予約：' + rowLabel_(r));
  return created ? '追加' : '既にあった（空欄だけ埋めた）';
}

function applyCancel_(ctx, p, notes) {
  ensureListing_(ctx, p.listingId, p.listingTitle, notes);
  let r = ctx.byCode[p.code];
  const existed = !!r;
  if (!r) {
    r = newRow_(ctx.res, {
      '媒体': 'Airbnb', '予約番号': p.code, 'ステータス': 'キャンセル', 'リスティングID': p.listingId,
      'チェックイン': p.checkIn, 'チェックアウト': p.checkOut, '大人': p.guests, '予約URL': airbnbUrl_(p.code),
    });
    ctx.byCode[p.code] = r;
  } else if (isCancelled_(r)) {
    return '既にキャンセルだった';
  } else {
    set_(r, 'ステータス', 'キャンセル');
  }
  removeTag_(r, TAG.ICAL_MISSING);
  fillRoom_(ctx, r);
  notes.push('キャンセル' + (p.canceledBy ? '（' + p.canceledBy + '）' : '') + '：' + rowLabel_(r));
  return existed ? 'キャンセルにした' : 'キャンセル（台帳になかったので行を足した）';
}

function applyChange_(ctx, p, notes) {
  let r = ctx.byCode[p.code];
  if (!r) {
    r = newRow_(ctx.res, { '媒体': 'Airbnb', '予約番号': p.code, 'ステータス': '確定', '代表者名': p.name, '予約URL': airbnbUrl_(p.code) });
    ctx.byCode[p.code] = r;
  }
  addTag_(r, TAG.CHANGED + ' Airbnbで予約内容が変わった。日程と人数を予約画面で確認');
  notes.push('予約変更：' + rowLabel_(r) + '。メールには新しい内容が書かれてないので、予約画面で確認（iCalを入れてれば日程は自動で直る）');
  return '変更ありの札を付けた';
}

// ===== Agoda・Expediaのメールを台帳に反映 =====
// 予約番号は媒体の予約ID（数字）。「リスティングID」列には媒体の部屋タイプ名を入れ、媒体のタブで部屋に紐付ける

function applyTyped_(ctx, p, refIso, notes) {
  const ch = p.channel, t = TYPED[ch];
  if (p.kind === 'cancel') return applyTypedCancel_(ctx, p, notes);
  // 中身の変更がない「変更」メール（ExpediaのSummary of changes が None）。台帳にあれば何もせず、なければ予約として足す
  if (p.kind === 'change' && p.unchanged) {
    if (ctx.byCode[p.code]) return '中身の変更なし（台帳はそのまま）';
    p.kind = 'confirm';
  }
  ensureType_(ctx, ch, p.roomType, refIso, notes);
  const memoHead = ch + 'の要望：';
  const memo = p.request ? memoHead + p.request : '';
  const vals = {
    '媒体': ch, '予約番号': p.code, 'ステータス': '確定', 'リスティングID': p.roomType || '',
    'チェックイン': p.checkIn, 'チェックアウト': p.checkOut,
    '大人': p.adults || '', '子ども': p.children || '',
    '代表者名': p.name || '', '連絡先': p.contact || '', 'ゲスト支払額': p.guestTotal, '受取額': p.payout,
    '支払い状況': p.payAtHotel ? '未収' : '媒体で決済済', '入湯税の徴収': '未',
    '予約URL': p.url || '', '予約日': refIso, 'メモ': memo,
  };
  let r = ctx.byCode[p.code];
  const created = !r;
  let result;
  if (created) {
    if (!p.checkIn) {
      r = newRow_(ctx.res, { '媒体': ch, '予約番号': p.code, 'ステータス': '確定', '代表者名': p.name || '', 'リスティングID': p.roomType || '' });
    } else {
      r = newRow_(ctx.res, vals);
    }
    ctx.byCode[p.code] = r;
    result = '追加';
  } else if (p.kind === 'change') {
    const oi = r.v['チェックイン'], oo = r.v['チェックアウト'];
    if (p.checkIn && (oi !== p.checkIn || oo !== p.checkOut)) {
      set_(r, 'チェックイン', p.checkIn);
      set_(r, 'チェックアウト', p.checkOut);
      notes.push(p.code + ' の日程が' + ch + 'で変わった：' + md_(oi) + '〜' + md_(oo) + ' → ' + md_(p.checkIn) + '〜' + md_(p.checkOut));
    }
    ['大人', '子ども', '代表者名', 'ゲスト支払額', '受取額'].forEach(function (k) { if (!isBlank_(vals[k])) set_(r, k, vals[k]); });
    if (p.noChildren) set_(r, '子ども', '');
    if (p.roomType && str_(r.v['リスティングID']) !== p.roomType) { set_(r, 'リスティングID', p.roomType); set_(r, '部屋', ''); }
    result = '変更を反映した';
  } else if (p.refresh) {
    // 読み方を直したあとの読み直し。メールから入れた欄を新しい読み取りで上書きする（手で選んだ部屋・手で書いたメモは残す）
    ['大人', '子ども', '代表者名', '連絡先', 'ゲスト支払額', '受取額', '支払い状況'].forEach(function (k) { if (!isBlank_(vals[k])) set_(r, k, vals[k]); });
    if (p.roomType) set_(r, 'リスティングID', p.roomType);
    const memo0 = str_(r.v['メモ']);
    if (!memo0 || memo0.indexOf(memoHead) === 0) set_(r, 'メモ', memo);
    removeTag_(r, t.tag);
    result = '読み直した';
  } else {
    Object.keys(vals).forEach(function (k) { if (isBlank_(r.v[k])) set_(r, k, vals[k]); });
    result = '既にあった（空欄だけ埋めた）';
  }
  if (isCancelled_(r) && p.kind === 'confirm' && !created) return result;
  fillRoom_(ctx, r);
  if (p.kind === 'change') {
    addTag_(r, TAG.CHANGED + ' ' + ch + 'で予約内容が変わった。日程・人数・部屋を' + t.admin + 'で確認');
    notes.push('予約変更（' + ch + '）：' + rowLabel_(r) + (p.checkIn ? '' : '。メールから日程が読めないので、' + t.admin + 'で確認'));
  }
  if (p.warns && p.warns.length) {
    const tag = t.tag + ' ' + p.warns.join('、') + '。' + t.admin + 'で確認';
    if (addTag_(r, tag)) notes.push(rowLabel_(r) + '：' + ch + 'のメールで' + p.warns.join('、'));
  }
  if (created && p.kind === 'confirm' && CONFIG.NOTIFY_NEW_BOOKING) {
    // Expediaは予約ごとに「確認番号」をPartner Centralに入れるよう求めてくる。Trip.comは期限までに「承認」を押す
    const extra = ch === 'Expedia' ? '\n  Partner Centralで確認番号（台帳の予約番号でいい）を入れて'
      : ch === 'Trip.com' ? '\n  eBookingかメールの「承認」で予約を確定して' + (p.confirmBy ? '（期限 ' + p.confirmBy + '）' : '') : '';
    notes.push('新しい予約（' + ch + '）：' + rowLabel_(r) + extra);
  }
  return result;
}

function applyTypedCancel_(ctx, p, notes) {
  let r = ctx.byCode[p.code];
  const existed = !!r;
  if (!r) {
    r = newRow_(ctx.res, {
      '媒体': p.channel, '予約番号': p.code, 'ステータス': 'キャンセル',
      'チェックイン': p.checkIn || '', 'チェックアウト': p.checkOut || '',
    });
    ctx.byCode[p.code] = r;
  } else if (isCancelled_(r)) {
    return '既にキャンセルだった';
  } else {
    set_(r, 'ステータス', 'キャンセル');
  }
  notes.push('キャンセル（' + p.channel + '）：' + rowLabel_(r));
  return existed ? 'キャンセルにした' : 'キャンセル（台帳になかったので行を足した）';
}

function ensureType_(ctx, channel, type, refIso, notes) {
  const tbl = ctx.typeTables[channel], map = ctx.types[channel];
  if (!type || !tbl || map[type]) return;
  const v = { '最初に見た日': refIso };
  v[TYPED[channel].col] = type;
  map[type] = newRow_(tbl, v);
  notes.push('新しい' + channel + 'の部屋タイプを見つけた（' + type + '）。「' + TYPED[channel].sheet + '」タブで部屋を選んで（複数の部屋にまたがるタイプなら空のままにして、予約ごとに選ぶ）');
}

function ensureListing_(ctx, id, title, notes) {
  if (!id) return;
  const r = ctx.listings[id];
  if (!r) {
    ctx.listings[id] = newRow_(ctx.airbnb, { 'リスティングID': String(id), 'Airbnbでの名前': title || '' });
    notes.push('新しいAirbnbリスティングを見つけた（' + (title || id) + '）。「Airbnb」タブで部屋を選んで');
  } else if (title) {
    set_(r, 'Airbnbでの名前', title);
  }
}

function fillRoom_(ctx, r) {
  const lid = str_(r.v['リスティングID']);
  const map = ctx.types[str_(r.v['媒体'])] || ctx.listings;
  const l = lid && map[lid];
  const room = l ? str_(l.v['部屋']) : '';
  if (!str_(r.v['部屋']) && room && !/[,、，\s]/.test(room)) set_(r, '部屋', room);
}

// ===== 台帳ルール（重複・準備中・定員・入湯税・泊数） =====

// Agoda・Expediaのメールには部屋タイプしか書いていないので、部屋が空の予約は人数と空きを見て部屋を決める。
// 候補は媒体のタブの「部屋」（「302,月山」のようにカンマで複数書ける。空ならすべての販売可の部屋）。
// 定員が足りて、その日程に重なる予約がない部屋のうち、定員の小さい順（同じなら「部屋」タブの並び順）で選ぶ
function autoRoomTyped_(ctx, todayIso, notes) {
  const order = ctx.rooms ? ctx.rooms.rows.map(function (r) { return str_(r.v['部屋']); }).filter(Boolean) : Object.keys(ctx.roomInfo);
  const active = ctx.res.rows.filter(function (r) {
    return hasData_(r) && !isCancelled_(r) && r.v['チェックイン'] && r.v['チェックアウト'];
  });
  // 自動で決めた部屋が、あとで分かった人数に足りなければ選び直す（人が選んだ部屋・タブで紐付けた部屋は触らない）
  active.forEach(function (r) {
    const room = str_(r.v['部屋']);
    if (!TYPED[str_(r.v['媒体'])] || !room || r.v['チェックアウト'] <= todayIso) return;
    const line = '部屋は人数と空きから自動で決めた（' + room + '）';
    const memo = str_(r.v['メモ']);
    const people = num_(r.v['大人']) + num_(r.v['子ども']);
    const info = ctx.roomInfo[room];
    if (memo.indexOf(line) < 0 || !people || !info || !info.cap || info.cap >= people) return;
    set_(r, '部屋', '');
    set_(r, 'メモ', memo.split('\n').filter(function (x) { return x !== line; }).join('\n'));
  });
  const todo = active
    .filter(function (r) { return TYPED[str_(r.v['媒体'])] && !str_(r.v['部屋']) && r.v['チェックアウト'] > todayIso; })
    // 人数が分からないうちは決めない（1名と見て定員の小さい部屋に入れてしまうため）
    .filter(function (r) { return num_(r.v['大人']) + num_(r.v['子ども']) > 0; })
    .sort(function (a, b) { return a.v['チェックイン'] < b.v['チェックイン'] ? -1 : 1; });
  todo.forEach(function (r) {
    const type = ctx.types[str_(r.v['媒体'])][str_(r.v['リスティングID'])];
    const listed = type ? str_(type.v['部屋']).split(/[,、，\s]+/).filter(Boolean) : [];
    const people = num_(r.v['大人']) + num_(r.v['子ども']);
    const cands = (listed.length ? listed : order).filter(function (name) {
      const info = ctx.roomInfo[name];
      if (!info || info.state !== '販売可' || (info.cap && info.cap < people)) return false;
      return !active.some(function (o) {
        return o !== r && str_(o.v['部屋']) === name && o.v['チェックイン'] < r.v['チェックアウト'] && r.v['チェックイン'] < o.v['チェックアウト'];
      });
    });
    cands.sort(function (a, b) {
      return (ctx.roomInfo[a].cap || 99) - (ctx.roomInfo[b].cap || 99) || order.indexOf(a) - order.indexOf(b);
    });
    if (!cands.length) return; // 空きがなければ [部屋未設定] のまま（人が決める）
    set_(r, '部屋', cands[0]);
    const memo = str_(r.v['メモ']);
    const line = '部屋は人数と空きから自動で決めた（' + cands[0] + '）';
    if (memo.indexOf(line) < 0) set_(r, 'メモ', memo ? memo + '\n' + line : line);
    notes.push(str_(r.v['媒体']) + 'の予約の部屋を ' + cands[0] + ' にした：' + shortLabel_(r));
  });
}

function applyRules_(ctx, todayIso, notes) {
  autoRoomTyped_(ctx, todayIso, notes);
  const rows = ctx.res.rows.filter(hasData_);
  const derived = new Map();
  rows.forEach(function (r) { derived.set(r, []); });

  rows.forEach(function (r) {
    fillRoom_(ctx, r);
    const inIso = r.v['チェックイン'], outIso = r.v['チェックアウト'];
    const n = (inIso && outIso) ? nights_(inIso, outIso) : 0;
    if (n > 0) set_(r, '泊数', n);
    if (isCancelled_(r)) { set_(r, '入湯税', ''); return; }

    const tags = derived.get(r);
    const room = str_(r.v['部屋']);
    const lid = str_(r.v['リスティングID']);
    const upcoming = !outIso || outIso >= todayIso;
    const typedRow = !!TYPED[str_(r.v['媒体'])];
    if (!room) tags.push(TAG.ROOM_UNSET + (!lid ? ' 部屋を選んで'
      : typedRow && !(num_(r.v['大人']) + num_(r.v['子ども'])) ? ' 人数が分からないので部屋を決めてない。人数を入れれば自動で決まる'
      : typedRow ? ' 人数に合う空き部屋が見つからなかった。この予約の部屋を選んで'
      : ' 「Airbnb」タブでこのリスティングの部屋を選んで'));
    const info = room ? ctx.roomInfo[room] : null;
    if (info && upcoming && info.state && info.state !== '販売可') tags.push(TAG.NOT_FOR_SALE + ' ' + room + 'は「' + info.state + '」');
    const adults = num_(r.v['大人']), kids = num_(r.v['子ども']);
    if (info && info.cap && upcoming && adults + kids > info.cap) tags.push(TAG.OVER_CAP + ' ' + room + 'は定員' + info.cap + '、予約は' + (adults + kids) + '名');
    if (kids > 0) tags.push(TAG.TAX_CHILD + ' 子どもの入湯税は市に確認中。今は大人だけで計算');

    if (n > 0 && adults > 0) {
      const booked = r.v['予約日'];
      const rate = (booked && booked < CONFIG.ONSEN_TAX.changeDate) ? CONFIG.ONSEN_TAX.oldRate : CONFIG.ONSEN_TAX.newRate;
      set_(r, '入湯税', adults * n * rate);
    }
  });

  const active = rows.filter(function (r) {
    return !isCancelled_(r) && str_(r.v['部屋']) && r.v['チェックイン'] && r.v['チェックアウト'] && r.v['チェックアウト'] >= todayIso;
  });
  for (let i = 0; i < active.length; i++) {
    for (let j = i + 1; j < active.length; j++) {
      const a = active[i], b = active[j];
      if (str_(a.v['部屋']) !== str_(b.v['部屋'])) continue;
      if (a.v['チェックイン'] < b.v['チェックアウト'] && b.v['チェックイン'] < a.v['チェックアウト']) {
        derived.get(a).push(TAG.DUP + ' ' + shortLabel_(b) + 'と重なってる');
        derived.get(b).push(TAG.DUP + ' ' + shortLabel_(a) + 'と重なってる');
      }
    }
  }

  rows.forEach(function (r) {
    const before = tagsOf_(r);
    const kept = before.filter(function (t) { return !DERIVED_TAGS.some(function (p) { return t.indexOf(p) === 0; }); });
    const after = kept.concat(derived.get(r));
    if (after.join('\n') !== before.join('\n')) set_(r, '要確認', after.join('\n'));
    derived.get(r).forEach(function (t) {
      const shouldNotify = NOTIFY_DERIVED.some(function (p) { return t.indexOf(p) === 0; });
      if (shouldNotify && before.indexOf(t) < 0) notes.push(rowLabel_(r) + '：' + t);
    });
  });
}

// ===== シートの読み書き =====

function makeCtx_(res, airbnb, rooms, agoda, expedia, trip) {
  const byCode = {};
  res.rows.forEach(function (r) { const c = str_(r.v['予約番号']); if (c) byCode[c] = r; });
  const listings = {};
  airbnb.rows.forEach(function (r) { const id = str_(r.v['リスティングID']); if (id) listings[id] = r; });
  const roomInfo = {};
  rooms.rows.forEach(function (r) {
    const n = str_(r.v['部屋']);
    if (n) roomInfo[n] = { cap: num_(r.v['定員']), state: str_(r.v['状態']) };
  });
  // 部屋タイプで部屋を決める媒体（Agoda・Expedia・Trip.com）の「部屋タイプ → タブの行」
  const typeTables = { Agoda: agoda || null, Expedia: expedia || null, 'Trip.com': trip || null };
  const types = {};
  Object.keys(TYPED).forEach(function (ch) {
    types[ch] = {};
    if (typeTables[ch]) typeTables[ch].rows.forEach(function (r) { const t = str_(r.v[TYPED[ch].col]); if (t) types[ch][t] = r; });
  });
  return {
    res: res, airbnb: airbnb, rooms: rooms, agoda: typeTables.Agoda, expedia: typeTables.Expedia, trip: typeTables['Trip.com'],
    byCode: byCode, listings: listings, typeTables: typeTables, types: types, agodaTypes: types.Agoda, roomInfo: roomInfo,
  };
}

function loadTable_(sheet, requiredCols, dateCols, tz, fixedWidth) {
  const lastCol = fixedWidth ? Math.min(sheet.getLastColumn(), fixedWidth) : sheet.getLastColumn();
  const headers = lastCol ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h).trim(); }) : [];
  requiredCols.forEach(function (c) {
    if (headers.indexOf(c) < 0) { headers.push(c); sheet.getRange(1, headers.length).setValue(c); }
  });
  const idx = {};
  headers.forEach(function (h, i) { if (h && !(h in idx)) idx[h] = i; });
  const rows = [];
  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
    values.forEach(function (arr, i) {
      const v = {};
      Object.keys(idx).forEach(function (h) {
        let x = arr[idx[h]];
        if (dateCols.indexOf(h) >= 0) x = toIso_(x, tz);
        else x = timeText_(h, x, tz);
        v[h] = x;
      });
      rows.push({ _row: i + 2, v: v, dirty: {}, isNew: false });
    });
  }
  return { sheet: sheet, headers: headers, idx: idx, rows: rows, dateCols: dateCols };
}

// 時刻だけの列（到着予定）。スプシは「15:00」を 1899/12/30 15:00 の日時として返すので、
// そのまま文字にすると「Sat Dec 30 1899 15:00:00 GMT+0900 …」になる。読むときに「15:00」に直す
const TIME_COLS = ['到着予定'];
function timeText_(h, x, tz) {
  if (TIME_COLS.indexOf(h) < 0 || Object.prototype.toString.call(x) !== '[object Date]') return x;
  return Utilities.formatDate(x, tz, 'HH:mm');
}

function saveTable_(t, tz) {
  const sh = t.sheet;
  const toCell = function (h, x) {
    if (x === undefined || x === null) return '';
    if (t.dateCols.indexOf(h) >= 0) return x ? fromIso_(x, tz) : '';
    return x;
  };
  t.rows.forEach(function (r) {
    if (r.isNew) return;
    Object.keys(r.dirty).forEach(function (h) {
      sh.getRange(r._row, t.idx[h] + 1).setValue(toCell(h, r.v[h]));
    });
    r.dirty = {};
  });
  const news = t.rows.filter(function (r) { return r.isNew; });
  if (news.length) {
    const start = sh.getLastRow() + 1;
    const arr = news.map(function (r) { return t.headers.map(function (h) { return h ? toCell(h, r.v[h]) : ''; }); });
    sh.getRange(start, 1, arr.length, t.headers.length).setValues(arr);
    news.forEach(function (r, i) { r._row = start + i; r.isNew = false; r.dirty = {}; });
  }
}

function touchUpdated_(t, now) {
  t.rows.forEach(function (r) {
    const keys = Object.keys(r.dirty).filter(function (k) { return SYSTEM_COLS.indexOf(k) < 0; });
    if (r.isNew || keys.length) { r.v['更新日時'] = now; r.dirty['更新日時'] = true; }
  });
}

function newRow_(t, vals) {
  const r = { _row: null, v: {}, dirty: {}, isNew: true };
  Object.keys(vals).forEach(function (k) { r.v[k] = vals[k]; });
  t.rows.push(r);
  return r;
}

function set_(r, key, val) {
  if (same_(r.v[key], val)) return false;
  r.v[key] = val;
  r.dirty[key] = true;
  return true;
}

function ensureSheet_(ss, name, cols) {
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  const lastCol = sh.getLastColumn();
  const headers = lastCol ? sh.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h).trim(); }) : [];
  cols.forEach(function (c) { if (headers.indexOf(c) < 0) headers.push(c); });
  sh.getRange(1, 1, 1, headers.length).setValues([headers])
    .setFontWeight('bold').setBackground('#1F2430').setFontColor('#ECE9E1');
  sh.setFrozenRows(1);
  return sh;
}

function formatSheets_(ss) {
  const res = ss.getSheetByName(SHEETS.RES);
  const rooms = ss.getSheetByName(SHEETS.ROOMS);
  const airbnb = ss.getSheetByName(SHEETS.AIRBNB);
  const log = ss.getSheetByName(SHEETS.LOG);
  const list = function (arr) { return SpreadsheetApp.newDataValidation().requireValueInList(arr, true).setAllowInvalid(true).build(); };
  const roomList = SpreadsheetApp.newDataValidation().requireValueInRange(rooms.getRange('A2:A'), true).setAllowInvalid(true).build();
  const col = function (sh, name) { return headerIndex_(sh)[name] + 1; };
  const colRange = function (sh, name) { return sh.getRange(2, col(sh, name), sh.getMaxRows() - 1, 1); };

  colRange(res, '媒体').setDataValidation(list(CHANNELS));
  colRange(res, 'ステータス').setDataValidation(list(STATUSES));
  colRange(res, '部屋').setDataValidation(roomList);
  colRange(res, '支払い状況').setDataValidation(list(PAY_STATUSES));
  colRange(res, '入湯税の徴収').setDataValidation(list(TAX_STATUSES));
  DATE_COLS.forEach(function (n) { colRange(res, n).setNumberFormat('yyyy/mm/dd(ddd)'); });
  colRange(res, '更新日時').setNumberFormat('yyyy/mm/dd hh:mm');
  ['ゲスト支払額', '受取額', '入湯税'].forEach(function (n) { colRange(res, n).setNumberFormat('"¥"#,##0'); });
  ['予約番号', 'リスティングID'].forEach(function (n) { colRange(res, n).setNumberFormat('@'); });
  colRange(res, '要確認').setWrap(true);
  res.setColumnWidth(col(res, '要確認'), 300);
  res.setColumnWidth(col(res, '代表者名'), 160);
  res.setFrozenColumns(2);

  const lastColLetter = letter_(res.getLastColumn());
  const all = res.getRange('A2:' + lastColLetter + res.getMaxRows());
  const s = letter_(col(res, 'ステータス')), t = letter_(col(res, '要確認'));
  res.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$' + s + '2="キャンセル"')
      .setFontColor('#9AA0A6').setRanges([all]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$' + t + '2<>""')
      .setBackground('#FCE8E6').setRanges([all]).build(),
  ]);

  colRange(rooms, '状態').setDataValidation(list(ROOM_STATES));

  colRange(airbnb, 'リスティングID').setNumberFormat('@');
  colRange(airbnb, '部屋').setDataValidation(roomList);
  colRange(airbnb, 'iCal最終取得').setNumberFormat('yyyy/mm/dd hh:mm');
  airbnb.setColumnWidth(col(airbnb, 'リスティングID'), 170);
  airbnb.setColumnWidth(col(airbnb, 'Airbnbでの名前'), 360);
  airbnb.setColumnWidth(col(airbnb, 'iCal URL'), 320);

  colRange(log, '日時').setNumberFormat('yyyy/mm/dd hh:mm');
  log.getRange('J1').setNumberFormat('yyyy/mm/dd hh:mm');
  log.setColumnWidth(col(log, '件名'), 360);
}

function sortReservations_(ss) {
  const sh = ss.getSheetByName(SHEETS.RES);
  const last = sh.getLastRow();
  if (last > 2) sh.getRange(2, 1, last - 1, sh.getLastColumn()).sort({ column: headerIndex_(sh)['チェックイン'] + 1, ascending: true });
}

function headerIndex_(sh) {
  const idx = {};
  sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].forEach(function (h, i) { h = String(h).trim(); if (h && !(h in idx)) idx[h] = i; });
  return idx;
}

function mustSheet_(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh) throw new Error('「' + name + '」タブがない。先に setup を実行して');
  return sh;
}

// ===== 小物 =====

function clean_(s) {
  return String(s || '')
    .replace(/[⁠​-‍﻿­͏]/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t 　]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{2,}/g, '\n');
}

function firstGroup_(s, re) { const m = String(s || '').match(re); return m ? m[1] : ''; }

function allMatches_(s, re) {
  const out = [];
  let m;
  re.lastIndex = 0;
  while ((m = re.exec(s))) out.push(m);
  return out;
}

function resolveStart_(y, m, d, refIso) {
  if (y) return iso_(y, m, d);
  const ref = ymd_(refIso);
  let year = ref.y;
  if (Date.UTC(year, m - 1, d) < utc_(refIso) - 60 * 864e5) year += 1;
  return iso_(year, m, d);
}

function resolveEnd_(y, m, d, startIso) {
  if (y) return iso_(y, m, d);
  let year = ymd_(startIso).y;
  if (Date.UTC(year, m - 1, d) <= utc_(startIso)) year += 1;
  return iso_(year, m, d);
}

function ymd_(iso) { const p = String(iso).split('-').map(Number); return { y: p[0], m: p[1], d: p[2] }; }
function iso_(y, m, d) { return y + '-' + pad2_(m) + '-' + pad2_(d); }
function utc_(iso) { const p = ymd_(iso); return Date.UTC(p.y, p.m - 1, p.d); }
function nights_(a, b) { return Math.round((utc_(b) - utc_(a)) / 864e5); }
function pad2_(n) { return ('0' + n).slice(-2); }
function addDays_(iso, n) { return new Date(utc_(iso) + n * 864e5).toISOString().slice(0, 10); }
// start の夜から end の前の夜まで（チェックアウトの日は含まない）
function nightsOf_(start, end) {
  const out = [];
  for (let d = start; d < end && out.length < 1000; d = addDays_(d, 1)) out.push(d);
  return out;
}
function md_(iso) { if (!iso) return '?'; const p = ymd_(iso); return p.m + '/' + p.d; }
function icsDate_(v) { const m = String(v || '').match(/(\d{4})(\d{2})(\d{2})/); return m ? m[1] + '-' + m[2] + '-' + m[3] : ''; }

function toIso_(x, tz) {
  if (x === '' || x === null || x === undefined) return '';
  if (Object.prototype.toString.call(x) === '[object Date]') return isNaN(x.getTime()) ? '' : Utilities.formatDate(x, tz, 'yyyy-MM-dd');
  const m = String(x).trim().match(/^(\d{4})[\/\-.年](\d{1,2})[\/\-.月](\d{1,2})/);
  return m ? iso_(Number(m[1]), Number(m[2]), Number(m[3])) : '';
}

function fromIso_(iso, tz) { return Utilities.parseDate(iso, tz, 'yyyy-MM-dd'); }

function str_(x) { return (x === null || x === undefined) ? '' : String(x).trim(); }
// 手入力の全角数字（１・２）も数える
function num_(x) {
  const s = typeof x === 'string' ? x.replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).trim() : x;
  const n = Number(s);
  return isFinite(n) ? n : 0;
}
function yen_(s) { return s ? Number(String(s).replace(/,/g, '')) : ''; }
function isBlank_(x) { return x === '' || x === null || x === undefined || (typeof x === 'string' && !x.trim()); }
function isCancelled_(r) { return str_(r.v['ステータス']) === 'キャンセル'; }
function hasData_(r) { return !!(str_(r.v['予約番号']) || r.v['チェックイン'] || str_(r.v['代表者名'])); }
function airbnbUrl_(code) { return 'https://www.airbnb.jp/hosting/reservations/details/' + code; }

function same_(a, b) {
  const n = function (x) {
    if (x === null || x === undefined) return '';
    if (Object.prototype.toString.call(x) === '[object Date]') return 'd' + x.getTime();
    return String(x);
  };
  return n(a) === n(b);
}

function tagsOf_(r) { return String(r.v['要確認'] || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean); }

function addTag_(r, text) {
  const t = tagsOf_(r);
  if (t.indexOf(text) >= 0) return false;
  t.push(text);
  set_(r, '要確認', t.join('\n'));
  return true;
}

function removeTag_(r, prefix) {
  const t = tagsOf_(r);
  const kept = t.filter(function (x) { return x.indexOf(prefix) !== 0; });
  if (kept.length !== t.length) set_(r, '要確認', kept.join('\n'));
}

function shortLabel_(r) {
  return md_(r.v['チェックイン']) + '〜' + md_(r.v['チェックアウト']) + ' ' +
    (str_(r.v['代表者名']) || str_(r.v['予約番号']) || '名前なし') + '（' + (str_(r.v['媒体']) || '?') + '）';
}

function rowLabel_(r) { return (str_(r.v['部屋']) || '部屋未設定') + ' ' + shortLabel_(r); }

function hash_(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(16);
}

function letter_(n) {
  let s = '';
  while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
  return s;
}
