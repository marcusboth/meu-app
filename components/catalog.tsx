"use client";

import Image from "next/image";
import { useState } from "react";
import { formatBRL, type Product } from "@/lib/products";
import { useCart } from "./cart-context";

const TABS = ["Todos", "Mesa", "Casa"] as const;
type Tab = (typeof TABS)[number];

export function Catalog({ items }: { items: Product[] }) {
  const [tab, setTab] = useState<Tab>("Todos");
  const { add } = useCart();

  const countOf = (t: Tab) => (t === "Todos" ? items.length : items.filter((p) => p.category === t).length);
  const visible = tab === "Todos" ? items : items.filter((p) => p.category === tab);

  return (
    <section id="colecao" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-16">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <h2 className="font-display text-3xl font-semibold tracking-tight">A coleção</h2>
        <div className="flex gap-1" role="group" aria-label="Filtrar por categoria">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tab === t}
              onClick={() => setTab(t)}
              className={`rounded-sm px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-cobalt ${
                tab === t ? "bg-ink text-paper" : "hover:bg-ink/5"
              }`}
            >
              {t} ({countOf(t)})
            </button>
          ))}
        </div>
      </div>

      <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => (
          <li key={p.id} className="flex flex-col">
            <Image
              src={p.image}
              alt={`${p.name}, peça de cerâmica`}
              width={600}
              height={600}
              unoptimized
              className="aspect-square w-full"
            />
            <div className="mt-4 flex items-baseline justify-between gap-4">
              <h3 className="font-display text-xl font-semibold">{p.name}</h3>
              <p className="tabular-nums">{formatBRL(p.priceCents)}</p>
            </div>
            <p className="mt-1 max-w-[40ch] text-ink/75">{p.description}</p>
            <button
              type="button"
              onClick={() => add(p.id)}
              className="mt-4 rounded-sm border border-ink px-4 py-2.5 text-sm font-medium hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
            >
              Adicionar à sacola
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
