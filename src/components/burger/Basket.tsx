"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import {
  formatPrice,
  getDisplayPrice,
  parsePrice,
  type HomeMenuItem,
  type MenuSize,
  type PriceTier,
} from "@/lib/types";
import { Price, useArabic } from "../Language";
import { burgerRecipes } from "./motion";
import "./story.css";

const BASKET_KEY = "km-basket-v2";
const LEGACY_KEY = (id: string) => "km-basket-" + id;

export interface BasketEntry {
  key: string;
  item: HomeMenuItem;
  size?: MenuSize;
  count: number;
  unitPrice: string;
  unitAmount: number;
  lineTotal: string;
  lineAmount: number;
}

export function makeLineKey(itemId: string, sizeLabel?: string): string {
  return sizeLabel ? `${itemId}::${sizeLabel}` : itemId;
}

export function splitLineKey(key: string): { itemId: string; sizeLabel?: string } {
  const index = key.indexOf("::");
  if (index === -1) return { itemId: key };
  return { itemId: key.slice(0, index), sizeLabel: key.slice(index + 2) };
}

export function getSizePrice(item: HomeMenuItem, size: MenuSize | undefined, priceTier: PriceTier): string {
  if (size && item.signaturePrice && parsePrice(size.price) > parsePrice(item.signaturePrice)) {
    return size.price;
  }
  if (priceTier === "signature" && item.signaturePrice) return item.signaturePrice;
  if (size) return size.price;
  return getDisplayPrice(item, priceTier);
}

export function useBurgerBasket(items: HomeMenuItem[], priceTier: PriceTier = "takeaway") {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved: Record<string, number> = {};
      const raw = localStorage.getItem(BASKET_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        for (const [key, value] of Object.entries(parsed)) {
          const num = Number(value);
          if (Number.isSafeInteger(num) && num > 0) saved[key] = num;
        }
      }
      // Preserve any legacy burger-only basket entries saved before v2.
      for (const id of burgerRecipes.keys()) {
        const legacy = Number(localStorage.getItem(LEGACY_KEY(id)));
        if (Number.isSafeInteger(legacy) && legacy > 0 && !saved[id]) {
          saved[id] = legacy;
        }
      }
      setCounts(saved);
    } catch {
      /* Private browsing or corrupted storage falls back to session state. */
    } finally {
      setHydrated(true);
    }
  }, []);

  function persist(next: Record<string, number>) {
    try {
      const clean: Record<string, number> = {};
      for (const [key, value] of Object.entries(next)) {
        if (value > 0) clean[key] = value;
      }
      if (Object.keys(clean).length) localStorage.setItem(BASKET_KEY, JSON.stringify(clean));
      else localStorage.removeItem(BASKET_KEY);

      // Clean legacy per-burger keys once migrated into v2.
      for (const id of burgerRecipes.keys()) {
        if (clean[id]) localStorage.setItem(LEGACY_KEY(id), String(clean[id]));
        else localStorage.removeItem(LEGACY_KEY(id));
      }
    } catch {
      /* Keep the current session usable without persistent storage. */
    }
  }

  function update(key: string, value: number) {
    setCounts((previous) => {
      const next = { ...previous };
      if (value > 0) next[key] = value;
      else delete next[key];
      persist(next);
      return next;
    });
  }

  function add(itemId: string, quantity = 1, sizeLabel?: string) {
    const key = makeLineKey(itemId, sizeLabel);
    setCounts((previous) => {
      const next = { ...previous, [key]: (previous[key] ?? 0) + quantity };
      persist(next);
      return next;
    });
  }

  function clear() {
    setCounts({});
    persist({});
  }

  const itemMap = new Map(items.map((item) => [item.id, item]));
  const entries: BasketEntry[] = [];
  for (const [key, qty] of Object.entries(counts)) {
    if (qty <= 0) continue;
    const { itemId, sizeLabel } = splitLineKey(key);
    const item = itemMap.get(itemId);
    if (!item) continue;
    const size = sizeLabel ? item.sizes.find((entry) => entry.label === sizeLabel) : undefined;
    const unitPrice = getSizePrice(item, size, priceTier);
    const unitAmount = parsePrice(unitPrice);
    const lineAmount = unitAmount * qty;
    entries.push({
      key,
      item,
      size,
      count: qty,
      unitPrice,
      unitAmount,
      lineTotal: formatPrice(lineAmount),
      lineAmount,
    });
  }

  const lines = items.filter((item) => entries.some((entry) => entry.item.id === item.id));
  const count = entries.reduce((sum, entry) => sum + entry.count, 0);
  const subtotalAmount = entries.reduce((sum, entry) => sum + entry.lineAmount, 0);
  const subtotal = formatPrice(subtotalAmount);

  function itemCount(itemId: string): number {
    return entries
      .filter((entry) => entry.item.id === itemId)
      .reduce((sum, entry) => sum + entry.count, 0);
  }

  return {
    hydrated,
    lines,
    entries,
    counts,
    count,
    subtotal,
    subtotalAmount,
    itemCount,
    update,
    add,
    clear,
  };
}

export type Basket = ReturnType<typeof useBurgerBasket>;

export function total(item: HomeMenuItem, count: number, unitPrice?: string) {
  return formatPrice(parsePrice(unitPrice ?? item.price) * count);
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

export function BasketLine({
  item,
  entry,
  basket,
}: {
  item?: HomeMenuItem;
  entry?: BasketEntry;
  basket: Basket;
}) {
  const ar = useArabic();
  const resolved = entry ?? (item
    ? {
        key: item.id,
        item,
        size: undefined,
        count: basket.counts[item.id] ?? 0,
        lineTotal: total(item, basket.counts[item.id] ?? 0),
      }
    : null);
  if (!resolved || resolved.count <= 0) return null;

  const sizeLabel = resolved.size ? (ar ? resolved.size.labelAr ?? resolved.size.label : resolved.size.label) : null;

  return (
    <div className="basket-line">
      <img width={64} height={64} src={resolved.item.image} alt="" />
      <div>
        <strong>{ar ? resolved.item.nameAr : resolved.item.name}</strong>
        {sizeLabel && <span className="basket-line-option">{sizeLabel}</span>}
        <div className="basket-line-price">
          <Price value={resolved.lineTotal} />
        </div>
      </div>
      <Quantity
        removable
        value={resolved.count}
        change={(value) => basket.update(resolved.key, value)}
      />
    </div>
  );
}
