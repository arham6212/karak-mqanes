"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { HomeMenuItem } from "@/lib/types";
import { Price, useArabic } from "../Language";

const storageKey = "km-basket-beef-burger";
export function useBurgerBasket(items: HomeMenuItem[]) {
  const item = items.find((entry) => entry.id === "beef-burger");
  const [count, setCount] = useState(0);
  useEffect(() => {
    try {
      const stored = Number(localStorage.getItem(storageKey));
      if (Number.isSafeInteger(stored) && stored > 0) setCount(stored);
    } catch {
      /* Private browsing can disable storage. */
    }
  }, []);

  function update(value: number) {
    setCount(value);
    try {
      if (value) localStorage.setItem(storageKey, String(value));
      else localStorage.removeItem(storageKey);
    } catch {
      /* Keep the current session usable without persistent storage. */
    }
  }
  return item ? { item, count, update } : null;
}
export type Basket = NonNullable<ReturnType<typeof useBurgerBasket>>;

export function total(item: HomeMenuItem, count: number) {
  return "QAR " + Number(item.price.replace("QAR ", "")) * count;
}
export function Quantity({
  value,
  change,
  removable = false,
}: {
  value: number;
  change: (n: number) => void;
  removable?: boolean;
}) {
  const ar = useArabic();
  const remove = removable && value === 1;
  return (
    <div className="burger-quantity">
      <button
        type="button"
        disabled={!removable && value === 1}
        aria-label={
          remove ? (ar ? "حذف من السلة" : "Remove from basket") : ar ? "تقليل الكمية" : "Decrease quantity"
        }
        onClick={() => change(value - 1)}
      >
        {remove ? <Trash2 size={16} /> : <Minus size={17} />}
      </button>
      <strong aria-live="polite">{value}</strong>
      <button
        type="button"
        aria-label={ar ? "زيادة الكمية" : "Increase quantity"}
        onClick={() => change(value + 1)}
      >
        <Plus size={17} />
      </button>
    </div>
  );
}

export function BasketLine({ basket: { item, count, update } }: { basket: Basket }) {
  const ar = useArabic();
  return (
    <div className="basket-line">
      <img width={64} height={64} src={item.image} alt="" />
      <div>
        <strong>{ar ? item.nameAr : item.name}</strong>
        <div>
          <Price value={total(item, count)} />
        </div>
      </div>
      <Quantity removable value={count} change={update} />
    </div>
  );
}
