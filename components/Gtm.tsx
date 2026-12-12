import Script from "next/script";

/**
 * Google タグマネージャー（コンテナ GTM-5H3N2ZRT）。HP（宿・お取り寄せ）の全ページで読み込む。
 * 公式の標準スニペットと同じ内容。<head> の直後にそのまま貼る代わりに、
 * Next.js の Script（afterInteractive）で読み込む。ルートレイアウト（(ja) と [lang]）の両方に置く。
 * 客室オーダー（order/）と予約管理（booking/）は別アプリなので入れていない。
 */
export const GTM_ID = "GTM-5H3N2ZRT";

/** <body> の直後に置く。JavaScript が無効のときの計測用 */
export function GtmNoscript() {
  return (
    <noscript>
      <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
    </noscript>
  );
}

export function GtmScript() {
  return (
    <Script id="gtm" strategy="afterInteractive">
      {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
    </Script>
  );
}
