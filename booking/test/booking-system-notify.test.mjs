// 通知の送り分け（sendNotes_）のテスト：満室アラートは Slack だけ、ほかはメールとSlack
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert';
import { test } from 'node:test';

const src = fs.readFileSync(new URL('../booking-system/Code.js', import.meta.url), 'utf8');

function run(notes, props = { NOTIFY_TO: 'a@example.com', SLACK_WEBHOOK_URL: 'https://hooks.example/x' }) {
  const mails = [];
  const slacks = [];
  const ctx = vm.createContext({
    console,
    Logger: { log() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || '' }) },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'owner@example.com' }) },
    GmailApp: { sendEmail: (to, subject, body) => mails.push({ to, subject, body }) },
    UrlFetchApp: { fetch: (url, o) => { slacks.push(JSON.parse(o.payload).text); return { getResponseCode: () => 200, getContentText: () => 'ok' }; } },
  });
  vm.runInContext(src + '\n;this.__x = { sendNotes_ };', ctx);
  ctx.__x.sendNotes_({ getUrl: () => 'https://sheet.example' }, notes);
  return { mails, slacks };
}

const FULL = '満室アラート：Expedia「Quadruple Room - Standard」の 1/22・1/23 を閉じて（「閉じる作業」タブ）';
const BOOK = '新しい予約：蔵王 1/22〜1/25 テスト 太郎（Airbnb）';

test('満室アラートだけの回：メールは出さず、Slackにだけ出す', () => {
  const r = run([FULL]);
  assert.strictEqual(r.mails.length, 0);
  assert.strictEqual(r.slacks.length, 1);
  assert.ok(r.slacks[0].includes('満室アラート'));
});

test('予約と満室アラートが一緒の回：メールは予約だけ、Slackは両方', () => {
  const r = run([BOOK, FULL]);
  assert.strictEqual(r.mails.length, 1);
  assert.strictEqual(r.mails[0].to, 'owner@example.com,a@example.com');
  assert.ok(r.mails[0].subject.includes('新しい予約'));
  assert.ok(!r.mails[0].body.includes('満室アラート'));
  assert.ok(r.slacks[0].includes('要確認 2件'));
  assert.ok(r.slacks[0].includes('新しい予約') && r.slacks[0].includes('満室アラート'));
});

test('満室アラートが無い回：これまでどおりメールとSlackの両方', () => {
  const r = run([BOOK]);
  assert.strictEqual(r.mails.length, 1);
  assert.strictEqual(r.slacks.length, 1);
});

test('通知が無い回：何も送らない', () => {
  const r = run([]);
  assert.strictEqual(r.mails.length + r.slacks.length, 0);
});
