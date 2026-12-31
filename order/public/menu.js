// /menu（一覧）と /menu/<slug>（1品の紹介）。客室QRなしで開ける公開ページ。Airbnb のゲストに食事を聞くメッセージにも載せる
import { DISHES, DISH_CATS, dishBySlug, dishFor, pickD } from './dishes.js';
import { slidesOf, galleryHtml, dishBodyHtml, bindGallery, underageHtml } from './dish-view.js';
import { esc, yen, initialLang, setLang, pageHeader, loadPublicMenu, dishName } from './page-common.js';

const L = {
  title: { ja: 'お部屋でのお食事', en: 'In-room dining', zht: '客房用餐', zhs: '客房用餐' , ko: '객실 식사' },
  lead: {
    ja: '小夜月では、夕食・朝食・お飲み物・お菓子をお部屋までお届けします。夕食と朝食は仕込みが要るため、ご予約のときにお申し込みいただく事前予約制です。',
    en: 'We bring dinner, breakfast, drinks and sweets to your room. Dinner and breakfast are prepared to order, so they are booked together with your stay.', zht: '晚餐、早餐、飲品與點心皆可送到您的房間。晚餐與早餐需事先準備，請於訂房時一併預約。', zhs: '晚餐、早餐、饮品与点心均可送到您的房间。晚餐与早餐需提前准备，请在订房时一并预订。', ko: '저녁, 아침 식사, 음료, 과자를 객실로 가져다드립니다. 저녁과 아침 식사는 준비가 필요하여 숙박 예약 시 함께 신청해 주세요.'
  },
  ctaPrep: {
    ja: '夕食・朝食はご予約のときにお申し込みください。Airbnbでご予約の方には、宿からメッセージでお伺いします。仕込みの都合で、当日のお申し込みは承れません。',
    en: 'Please add dinner and breakfast when you book. If you booked on Airbnb, we will ask you by message. We cannot prepare meals requested on the day.', zht: '晚餐與早餐請於訂房時預約。透過 Airbnb 訂房的客人，我們會以訊息詢問。因需事先準備，恕不接受當日預約。', zhs: '晚餐与早餐请在订房时预订。通过 Airbnb 订房的客人，我们会以消息询问。因需提前准备，恕不接受当日预订。', ko: '저녁과 아침 식사는 숙박 예약 시 신청해 주세요. Airbnb로 예약하신 분께는 메시지로 여쭤보겠습니다. 준비 관계로 당일 신청은 받지 않습니다.'
  },
  ctaRoom: { ja: 'ご滞在中は、お部屋のQRコードからいつでもご注文いただけます。', en: 'During your stay, order any time from the QR code in your room.', zht: '住宿期間，可隨時掃描房內的 QR Code 點餐。', zhs: '住宿期间，可随时扫描房内的二维码点餐。', ko: '숙박 중에는 객실의 QR 코드로 언제든지 주문하실 수 있습니다.' },
  all: { ja: 'メニューをすべて見る', en: 'See the full menu', zht: '查看完整菜單', zhs: '查看完整菜单', ko: '전체 메뉴 보기' },
  notFound: { ja: 'このページは見つかりませんでした。', en: 'This page could not be found.', zht: '找不到此頁面。', zhs: '找不到此页面。', ko: '페이지를 찾을 수 없습니다.' },
  foot: { ja: '価格は税込です。内容は仕入れによって変わることがあります。', en: 'Prices include tax. Contents may change with the season.', zht: '價格含稅。內容可能依食材供應而變動。', zhs: '价格含税。内容可能依食材供应而变动。', ko: '가격은 세금 포함입니다. 재료 수급에 따라 내용이 바뀔 수 있습니다.' }
};
const l = (k) => pickD(L[k], S.lang);

const S = { lang: initialLang(), menu: null, idx: 0 };
const root = document.getElementById('pg');
const slug = decodeURIComponent(location.pathname.replace(/^\/menu\/?/, '').replace(/\/$/, ''));

/**
 * 載せる品：Squareのメニュー（/api/public/menu）のうち詳細ページのあるもの。読めなければ dishes.js の分だけ。
 * 一時停止中・下書きの品は一覧に出さないが、URL を直接開けば見られる（公開前の下見用）
 */
function entries() {
  if (!S.menu) return DISHES.map((dish) => ({ dish, item: null, group: dish.cat }));
  const cats = S.menu.categories || [];
  return S.menu.items
    .map((item) => {
      const cat = cats.find((c) => c.name === item.category);
      return { item, dish: dishFor(item, cat), group: item.category, cat };
    })
    .filter((e) => e.dish);
}

function groups() {
  if (!S.menu) return Object.entries(DISH_CATS).map(([key, label]) => ({ key, label, prep: DISHES.some((d) => d.cat === key && d.prep) }));
  return (S.menu.categories || [])
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((c) => ({ key: c.name, label: { ja: c.name, ...(c.names || {}) }, prep: Boolean(c.preorder) }));
}

function viewDish(d, item) {
  const slides = slidesOf(d, item);
  const name = dishName(d, item, S.lang);
  document.title = `${name} | 小夜月 Sayozuki`;
  const cta = d.prep ? `<div class="pg-cta"><p>${esc(l('ctaPrep'))}</p></div>` : `<div class="pg-cta"><p>${esc(l('ctaRoom'))}</p></div>`;
  return `<main class="pg-main">${galleryHtml(slides, Math.min(S.idx, slides.length - 1), S.lang)}
    ${dishBodyHtml(d, S.lang, { name, price: item ? item.price : null, extra: item && item.alcohol ? underageHtml(S.lang) : '' })}
    ${cta}
    <div class="pg-sec" style="margin-top:14px"><a class="btn-ghost" href="/menu?lang=${S.lang}">${esc(l('all'))}</a></div>
    <p class="pg-foot">${esc(l('foot'))}</p></main>`;
}

function viewIndex() {
  document.title = `${l('title')} | 小夜月 Sayozuki`;
  // 一時停止・下書きの品は一覧に出さない（URL を開けば下見できる）
  const list = entries().filter((e) => !(e.item && (e.item.paused || e.item.draft)));
  const sections = groups()
    .map((g) => {
      const es = list.filter((e) => e.group === g.key);
      if (!es.length) return '';
      const cards = es
        .map(({ dish: d, item }) => {
          const first = slidesOf(d, item)[0];
          const ph = first.src ? `<img src="${esc(first.src)}" alt="" loading="lazy">` : galleryHtml([first], 0, S.lang);
          return `<a class="mcard" href="/menu/${encodeURIComponent(d.slug)}?lang=${S.lang}"><span class="ph">${ph}</span>
            <span class="tx"><span class="t">${esc(dishName(d, item, S.lang))}</span><span class="s">${esc(pickD(d.kicker, S.lang))}</span>
            <span class="p">${item ? yen(item.price) : ''}${pickD(d.portion, S.lang) ? ` <span class="s">${esc(pickD(d.portion, S.lang))}</span>` : ''}</span></span></a>`;
        })
        .join('');
      const prep = g.prep ? `<span class="dv-badge prep" style="margin-left:8px">${esc(pickD({ ja: '事前予約制', en: 'Pre-order', zht: '需事先預約', zhs: '需提前预订', ko: '사전 예약제' }, S.lang))}</span>` : '';
      return `<h2 class="cat-title" style="margin-top:22px">${esc(pickD(g.label, S.lang))}${prep}</h2>${cards}`;
    })
    .join('');
  return `<main class="pg-main">
    <section class="mh"><p class="en">IN-ROOM DINING</p><h1>${esc(l('title'))}</h1><p>${esc(l('lead'))}</p></section>
    <div class="pg-cta"><p>${esc(l('ctaPrep'))}</p></div>
    <div class="pg-sec">${sections}</div>
    <p class="pg-foot">${esc(l('foot'))}</p></main>`;
}

function render() {
  setLang(S.lang);
  const hit = slug ? entries().find((e) => e.dish.slug === slug) || (dishBySlug(slug) && { dish: dishBySlug(slug), item: null }) : null;
  // メニューを読み込む前は、dishes.js に無い URL でも「見つからない」を出さずに待つ
  const waiting = slug && !hit && !S.loaded;
  const body = !slug ? viewIndex() : hit ? viewDish(hit.dish, hit.item) : waiting ? '' : `<main class="pg-main"><div class="center-msg">${esc(l('notFound'))}</div></main>`;
  root.innerHTML = pageHeader(S.lang) + body;
  bindGallery(root, () => S.idx, (i) => { S.idx = i; render(); });
}

root.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const { act, id } = el.dataset;
  if (act === 'lang') { S.lang = id; render(); }
  if (act === 'dv-prev') { S.idx = Math.max(0, S.idx - 1); render(); }
  if (act === 'dv-next') { S.idx += 1; render(); }
});

render();
loadPublicMenu().then((m) => { S.menu = m; S.loaded = true; render(); });
