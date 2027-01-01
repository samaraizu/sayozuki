import Script from "next/script";

/**
 * Microsoft Clarity（ヒートマップ・セッション録画）。プロジェクトID zrrbwmtbxu。
 * 公式スニペットと同じ内容を Next.js の Script（afterInteractive）で読み込む。
 * 本番ビルドのときだけ読み込む（next dev では送らない）。
 * 氏名・住所・連絡先が出るところには data-clarity-mask="true" を付けて、録画に文字が残らないようにする。
 * ルートレイアウト（(ja) と [lang]）の両方に置く。order/ と booking/ は別アプリなので入れていない。
 */
export const CLARITY_ID = "zrrbwmtbxu";

export function ClarityScript() {
  if (process.env.NODE_ENV !== "production") return null;
  return (
    <Script id="clarity" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}
    </Script>
  );
}
