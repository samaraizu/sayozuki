/**
 * 読みもののページ（/standards・/master）の小さな Markdown → HTML。
 * 見出し（# ## ###）・箇条書き（- ）・表（| … |）・段落・**太字**・`コード` だけ。中身はすべてエスケープしてから組み立てる。
 */
export const esc = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (t: string) =>
  esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>');

export function renderMarkdown(md: string): { body: string; toc: { level: number; id: string; text: string }[] } {
  const body: string[] = [];
  const toc: { level: number; id: string; text: string }[] = [];
  let list = false;
  let para: string[] = [];
  let table: string[][] | null = null;
  const cells = (line: string) => line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
  const flushPara = () => {
    if (para.length) body.push('<p>' + para.map(inline).join('<br>') + '</p>');
    para = [];
  };
  const flushList = () => {
    if (list) body.push('</ul>');
    list = false;
  };
  const flushTable = () => {
    if (!table) return;
    const rows = table.filter((r) => !r.every((c) => /^:?-{3,}:?$/.test(c)));
    const [head = [], ...rest] = rows;
    body.push(
      '<div class="tbl"><table><thead><tr>' + head.map((c) => '<th>' + inline(c) + '</th>').join('') + '</tr></thead><tbody>' +
        rest.map((r) => '<tr>' + r.map((c) => '<td>' + inline(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>',
    );
    table = null;
  };
  let n = 0;
  for (const raw of md.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trimEnd();
    if (/^\|.*\|$/.test(line)) {
      if (!table) { flushPara(); flushList(); }
      (table ??= []).push(cells(line));
      continue;
    }
    flushTable();
    const h = line.match(/^(#{1,3}) (.+)$/);
    if (h) {
      flushPara(); flushList();
      const level = h[1].length, id = 's' + ++n;
      if (level <= 2) toc.push({ level, id, text: h[2] });
      body.push(`<h${level} id="${id}">${inline(h[2])}</h${level}>`);
    } else if (/^- /.test(line)) {
      flushPara();
      if (!list) { body.push('<ul>'); list = true; }
      body.push('<li>' + inline(line.slice(2)) + '</li>');
    } else if (!line.trim()) {
      flushPara(); flushList();
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara(); flushList(); flushTable();
  return { body: body.join('\n'), toc };
}

const STYLE = `
  :root { --bg: #0F1218; --panel: #171B23; --text: #ECE9E1; --muted: #A4A9B6; --accent: #7CC4FF; --line: #252B36; }
  html, body { margin: 0; background: var(--bg); color: var(--text); font-family: "Zen Kaku Gothic New", system-ui, -apple-system, "Hiragino Sans", sans-serif; line-height: 1.75; }
  .wrap { max-width: 760px; margin: 0 auto; padding: calc(16px + env(safe-area-inset-top)) 18px 64px; }
  .links { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .back { display: inline-flex; align-items: center; gap: 6px; color: var(--accent); text-decoration: none; font-size: 14px; }
  .meta { margin: 10px 0 0; font-size: 12px; color: var(--muted); display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
  .btn { display: inline-block; padding: 6px 14px; border-radius: 10px; background: var(--accent); color: #0F1218; font-weight: 700; text-decoration: none; font-size: 14px; border: 0; cursor: pointer; }
  .btn.ghost { background: var(--panel); color: var(--text); }
  nav.toc { margin: 16px 0 8px; padding: 12px 14px; background: var(--panel); border-radius: 12px; display: flex; flex-direction: column; gap: 4px; font-size: 14px; }
  nav.toc a { color: var(--text); text-decoration: none; }
  nav.toc a.l1 { font-weight: 700; margin-top: 6px; }
  nav.toc a.l2 { color: var(--muted); padding-left: 12px; }
  h1 { font-size: 22px; margin: 36px 0 8px; padding-top: 8px; border-top: 1px solid var(--line); }
  h1:first-of-type { border-top: 0; margin-top: 20px; }
  h2 { font-size: 17px; margin: 28px 0 6px; color: var(--accent); }
  h3 { font-size: 15px; margin: 20px 0 4px; }
  p { margin: 6px 0; color: var(--muted); font-size: 14px; }
  ul { margin: 6px 0; padding-left: 20px; font-size: 15px; }
  li { margin: 3px 0; }
  strong { color: #FFFFFF; }
  code { font-size: 12px; background: var(--panel); padding: 1px 5px; border-radius: 4px; word-break: break-all; }
  .tbl { overflow-x: auto; margin: 8px 0 12px; -webkit-overflow-scrolling: touch; }
  table { border-collapse: collapse; font-size: 13px; min-width: 100%; }
  th, td { border: 1px solid var(--line); padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: var(--panel); white-space: nowrap; }
  td:first-child { white-space: nowrap; }
  textarea { width: 100%; box-sizing: border-box; min-height: 70vh; margin-top: 12px; padding: 12px; border-radius: 10px; border: 1px solid var(--line); background: #0B0E13; color: var(--text); font: 13px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace; }
  .status { font-size: 13px; color: var(--muted); }
`;

function shell(title: string, inner: string, script = ''): string {
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${esc(title)}｜小夜月 予約</title>
<link rel="icon" href="/favicon.ico" sizes="any">
<style>${STYLE}</style>
</head>
<body>
<div class="wrap">
${inner}
</div>
${script}
</body>
</html>`;
}

export interface PageOptions {
  title: string;
  other: { href: string; label: string };
  /** 編集できるページなら編集画面のURL */
  editHref?: string;
  /** 「最終更新：…」の行 */
  updated?: string;
}

/** 読みもののページ */
export function renderPage(md: string, o: PageOptions): string {
  const { body, toc } = renderMarkdown(md);
  const nav = toc.map((t) => `<a class="l${t.level}" href="#${t.id}">${esc(t.text)}</a>`).join('');
  const meta = o.editHref || o.updated
    ? `<div class="meta">${o.updated ? `<span>${esc(o.updated)}</span>` : ''}${o.editHref ? `<a class="btn" href="${esc(o.editHref)}">編集する</a>` : ''}</div>`
    : '';
  return shell(o.title, `<div class="links"><a class="back" href="/">← 予約管理にもどる</a><a class="back" href="${esc(o.other.href)}">${esc(o.other.label)} →</a></div>
${meta}
<nav class="toc" aria-label="目次">${nav}</nav>
${body}`);
}

/** 編集画面。本文（Markdown）をそのまま直して保存する */
export function renderEditor(md: string, o: { title: string; back: string; saveUrl: string; updated?: string }): string {
  const inner = `<div class="links"><a class="back" href="${esc(o.back)}">← 保存せずにもどる</a></div>
<h1 style="border-top:0;margin-top:16px">${esc(o.title)}を編集</h1>
<p>見出しは「# 」「## 」「### 」、箇条書きは「- 」、表は「| 項目 | 内容 |」、太字は **このように**。${o.updated ? esc(o.updated) : ''}</p>
<p>銀行口座・カード・個人の携帯番号などは書かない。</p>
<form id="f">
<textarea id="body" name="body" spellcheck="false">${esc(md)}</textarea>
<div class="meta"><button class="btn" type="submit">保存する</button><span class="status" id="st"></span></div>
</form>`;
  const script = `<script>
document.getElementById('f').addEventListener('submit', function (e) {
  e.preventDefault();
  var st = document.getElementById('st');
  st.textContent = '保存しています…';
  fetch(${JSON.stringify(o.saveUrl)}, { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ body: document.getElementById('body').value }) })
    .then(function (r) { if (r.status === 401) { location.replace('/login'); return null; } return r.json(); })
    .then(function (j) { if (!j) return; if (j.ok) { location.href = ${JSON.stringify(o.back)}; } else { st.textContent = j.message || '保存できなかった'; } })
    .catch(function () { st.textContent = '保存できなかった。通信を確かめて、もう一度押して'; });
});
</script>`;
  return shell(o.title + 'を編集', inner, script);
}
