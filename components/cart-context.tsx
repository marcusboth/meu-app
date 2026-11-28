"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { MAX_QTY, productById, type Product } from "@/lib/products";

type CartLine = { id: string; qty: number };
export type ResolvedLine = CartLine & { product: Product };

const STORAGE_KEY = "vidrado:cart:v1";
const EMPTY: CartLine[] = [];

// Pequeno store externo: a sacola persiste no localStorage e sincroniza entre abas.
let snapshot: CartLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function isValid(l: unknown): l is CartLine {
  if (typeof l !== "object" || l === null) return false;
  const { id, qty } = l as Record<string, unknown>;
  return (
    typeof id === "string" &&
    productById.has(id) &&
    Number.isInteger(qty) &&
    (qty as number) >= 1 &&
    (qty as number) <= MAX_QTY
  );
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (Array.isArray(parsed)) snapshot = parsed.filter(isValid);
  } catch {
    snapshot = EMPTY;
  }
}

function commit(next: CartLine[]) {
  snapshot = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage indisponível (modo privado, cota): a sacola vale só nesta sessão.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      loaded = false;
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
  load();
  return snapshot;
}

type CartApi = {
  lines: ResolvedLine[];
  count: number;
  subtotalCents: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  add: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartApi | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  const [isOpen, setOpen] = useState(false);

  const add = useCallback((id: string) => {
    if (!productById.has(id)) return;
    const current = getSnapshot();
    const found = current.find((l) => l.id === id);
    commit(
      found
        ? current.map((l) => (l.id === id ? { ...l, qty: Math.min(l.qty + 1, MAX_QTY) } : l))
        : [...current, { id, qty: 1 }],
    );
    setOpen(true);
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    commit(
      getSnapshot().flatMap((l) =>
        l.id !== id ? [l] : qty <= 0 ? [] : [{ ...l, qty: Math.min(qty, MAX_QTY) }],
      ),
    );
  }, []);

  const clear = useCallback(() => commit(EMPTY), []);
  const openCart = useCallback(() => setOpen(true), []);
  const closeCart = useCallback(() => setOpen(false), []);

  const value = useMemo<CartApi>(() => {
    const lines = raw.flatMap((l) => {
      const product = productById.get(l.id);
      return product ? [{ ...l, product }] : [];
    });
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotalCents: lines.reduce((sum, l) => sum + l.qty * l.product.priceCents, 0),
      isOpen,
      openCart,
      closeCart,
      add,
      setQty,
      clear,
    };
  }, [raw, isOpen, openCart, closeCart, add, setQty, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart deve ser usado dentro de <CartProvider>");
  return ctx;
}
