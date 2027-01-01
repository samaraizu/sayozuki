"use client";

import type { ReactNode } from "react";

/** 客室カードで選んだ部屋を、同じページの予約ブロック（Reservation）へ伝えるイベント。detail は lib/site.ts の部屋名 */
export const PICK_ROOM = "sayozuki:pick-room";

/** 客室のカード。タップすると予約ブロックへ移り、その部屋を選んだ状態にする */
export function RoomLink({ room, href, className, children }: { room: string; href: string; className: string; children: ReactNode }) {
  return (
    <a href={href} className={className} onClick={() => window.dispatchEvent(new CustomEvent(PICK_ROOM, { detail: room }))}>
      {children}
    </a>
  );
}
