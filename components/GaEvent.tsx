"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/** 押したときに GA4 のイベントを送る。gtag が無ければ何もしない。氏名・メール・電話などは渡さないこと */
export function sendGa(name: string, params: Record<string, unknown>) {
  window.gtag?.("event", name, params);
}

/**
 * 表示されたときに GA4 のイベントを1回だけ送る。
 * once を渡すと、同じタブで再読み込みしても送り直さない（予約番号など）。
 * gtag は layout の GoogleAnalytics が読み込み後に用意するので、出てくるまで少し待つ。
 */
export function GaEvent({ name, params, once }: { name: string; params?: Record<string, unknown>; once?: string }) {
  const json = JSON.stringify(params ?? {});
  useEffect(() => {
    const key = once ? `ga:${name}:${once}` : null;
    try {
      if (key && sessionStorage.getItem(key)) return;
    } catch {}
    let tries = 0;
    const timer = setInterval(() => {
      if (typeof window.gtag === "function") {
        clearInterval(timer);
        window.gtag("event", name, JSON.parse(json));
        try {
          if (key) sessionStorage.setItem(key, "1");
        } catch {}
      } else if (++tries > 50) {
        clearInterval(timer); // 10秒待っても無い（開発中・ブロックされている）
      }
    }, 200);
    return () => clearInterval(timer);
  }, [name, json, once]);
  return null;
}
