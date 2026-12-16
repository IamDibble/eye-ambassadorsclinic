"use client";

import { useSyncExternalStore } from "react";

/** One line in the shopper's cart, kept in localStorage. Prices here are for display only —
 * the server re-prices every order from the database at checkout. */
export type CartLine = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  option: string | null;
  unitPrice: number;
  quantity: number;
  maxQty: number;
  needsPrescription: boolean;
};

const STORAGE_KEY = "ea-cart-v1";
const EMPTY: CartLine[] = [];
let lines: CartLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function read(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as CartLine[]) : [];
    return Array.isArray(parsed) ? parsed.filter((l) => l && l.productId && l.quantity > 0) : [];
  } catch {
    return [];
  }
}

function ensureLoaded() {
  if (!loaded && typeof window !== "undefined") {
    lines = read();
    loaded = true;
  }
}

function commit(next: CartLine[]) {
  lines = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked (private mode): the cart still works for this visit.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      lines = read();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  ensureLoaded();
  return lines;
}

const getServerSnapshot = () => EMPTY;

export function lineKey(productId: string, option: string | null) {
  return `${productId}::${option ?? ""}`;
}

export const cart = {
  add(line: Omit<CartLine, "key">) {
    ensureLoaded();
    const key = lineKey(line.productId, line.option);
    const existing = lines.find((l) => l.key === key);
    if (existing) {
      const quantity = Math.min(existing.quantity + line.quantity, line.maxQty);
      commit(lines.map((l) => (l.key === key ? { ...l, ...line, key, quantity } : l)));
    } else {
      commit([...lines, { ...line, key, quantity: Math.min(line.quantity, line.maxQty) }]);
    }
  },
  setQuantity(key: string, quantity: number) {
    ensureLoaded();
    commit(
      lines
        .map((l) => (l.key === key ? { ...l, quantity: Math.max(0, Math.min(quantity, l.maxQty)) } : l))
        .filter((l) => l.quantity > 0),
    );
  },
  remove(key: string) {
    ensureLoaded();
    commit(lines.filter((l) => l.key !== key));
  },
  clear() {
    commit([]);
  },
};

export function useCart() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const count = items.reduce((n, l) => n + l.quantity, 0);
  const subtotal = items.reduce((n, l) => n + l.unitPrice * l.quantity, 0);
  return { items, count, subtotal };
}
