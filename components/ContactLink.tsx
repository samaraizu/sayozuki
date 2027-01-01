"use client";

import type { ComponentProps } from "react";
import { sendGa } from "@/components/GaEvent";

/**
 * 問い合わせへのリンク。押されたら GA4 に contact_click を送る（GA4 でキーイベントにする）。
 * method は手段、place は押された場所
 */
export function ContactLink({
  method,
  place,
  ...rest
}: ComponentProps<"a"> & { method: "line" | "form" | "tel"; place: "header" | "top" | "contact" | "footer" }) {
  return <a {...rest} onClick={() => sendGa("contact_click", { method, place })} />;
}
