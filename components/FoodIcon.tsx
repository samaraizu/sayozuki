import type { Icon } from "@/lib/food";

/** 店の料理の絵。絵は public/images/food-icons/。どの店にどの絵を出すかは lib/food.ts の iconOf */
export const FoodIcon = ({ icon, className = "" }: { icon: Icon; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element -- 400バイト前後のSVGなので、変換を通さずそのまま出す
  <img src={`/images/food-icons/${icon}.svg`} alt="" width={80} height={80} loading="lazy" decoding="async" className={className} />
);
