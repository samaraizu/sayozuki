import { describe, expect, it } from 'vitest';
import { renderMarkdown, renderPage } from '../src/markdown';
import { checkBody } from '../src/docs';

describe('renderMarkdown', () => {
  it('見出し・箇条書き・表・太字を HTML にして、目次を作る', () => {
    const { body, toc } = renderMarkdown('# 大\n\n## 中\n\n- **太字** と `code`\n\n| 項目 | 内容 |\n| --- | --- |\n| 温泉 | 源泉100% |\n\n段落');
    expect(body).toContain('<h1 id="s1">大</h1>');
    expect(body).toContain('<li><strong>太字</strong> と <code>code</code></li>');
    expect(body).toContain('<th>項目</th>');
    expect(body).toContain('<td>源泉100%</td>');
    expect(body).not.toContain('---');
    expect(body).toContain('<p>段落</p>');
    expect(toc.map((t) => t.text)).toEqual(['大', '中']);
  });
  it('HTML はエスケープする', () => {
    const { body } = renderMarkdown('- <script>alert(1)</script>\n\n| <b>x</b> |\n| --- |\n| "y" |');
    expect(body).not.toContain('<script>');
    expect(body).toContain('&lt;script&gt;');
    expect(body).toContain('&lt;b&gt;x&lt;/b&gt;');
    expect(body).toContain('&quot;y&quot;');
  });
  it('編集できるページには「編集する」と最終更新を出す', () => {
    const html = renderPage('# x', { title: 'T', other: { href: '/standards', label: '掲載基準' }, editHref: '/master/edit', updated: '最終更新：2027/01/02 18:00（a@example.com）' });
    expect(html).toContain('href="/master/edit"');
    expect(html).toContain('最終更新：2027/01/02 18:00');
  });
});

describe('checkBody', () => {
  it('空と長すぎる本文は保存しない', () => {
    expect(checkBody('')).toMatch(/空/);
    expect(checkBody('  ')).toMatch(/空/);
    expect(checkBody('x'.repeat(200_001))).toMatch(/長すぎる/);
    expect(checkBody(123)).toMatch(/空/);
    expect(checkBody('# ok')).toBeNull();
  });
});
