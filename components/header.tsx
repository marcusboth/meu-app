"use client";

import Link from "next/link";
import { useCart } from "./cart-context";

export function Header() {
  const { count, openCart } = useCart();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight">
          Vidrado
        </Link>
        <button
          type="button"
          onClick={openCart}
          className="flex items-center gap-2 rounded-sm px-3 py-2 text-sm font-medium hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
        >
          Sacola
          <span
            aria-label={`${count} ${count === 1 ? "item" : "itens"} na sacola`}
            className="grid min-w-6 place-items-center rounded-full bg-ink px-1.5 text-xs leading-6 text-paper"
          >
            {count}
          </span>
        </button>
      </div>
    </header>
  );
}
