"use client";

import { useEffect, useState } from "react";
import { ledgerName, type Availability } from "@/lib/availability";

// 客室カードは6枚あるので、空室の読み込みは1回にまとめる
let shared: Promise<Availability | null> | null = null;
const load = () =>
  (shared ??= fetch("/api/availability")
    .then((r) => r.json())
    .then((d) => (d?.ok ? (d as Availability) : null))
    .catch(() => null));

/**
 * 客室カードに出す「いまHPから予約できない部屋」の印。予約管理の台帳（/api/availability）を見て出す。
 * - 台帳で「販売可」でない部屋 → closed（受付準備中）
 * - 台帳にない部屋 → unknown（宿で確認）
 * 予約できる部屋と、台帳が読めないときは何も出さない。
 */
export function RoomSaleBadge({ room, labels }: { room: string; labels: { closed: string; unknown: string } }) {
  const [text, setText] = useState("");
  useEffect(() => {
    let alive = true;
    load().then((data) => {
      if (!alive || !data) return;
      const entry = data.rooms.find((r) => r.name === ledgerName(room));
      setText(!entry ? labels.unknown : entry.state !== "販売可" ? labels.closed : "");
    });
    return () => {
      alive = false;
    };
  }, [room, labels.closed, labels.unknown]);
  if (!text) return null;
  return <span className="self-start rounded-lg border border-dashed border-dash px-2.5 py-0.5 text-[12px] text-slate">{text}</span>;
}
