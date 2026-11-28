"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { MAX_QTY, formatBRL } from "@/lib/products";
import { useCart } from "./cart-context";

const stepper =
  "grid size-8 place-items-center border border-line text-lg leading-none hover:bg-ink/5 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-cobalt";

export function CartDrawer() {
  const { lines, subtotalCents, isOpen, closeCart, setQty } = useCart();
  const ref = useRef<HTMLDialogElement>(null);

  // <dialog> nativo: foco preso no painel e Esc fecham sem biblioteca.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      onClose={closeCart}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeCart();
      }}
      aria-label="Sacola de compras"
      className="fixed inset-y-0 right-0 m-0 h-dvh max-h-none w-full max-w-md bg-paper p-0 text-ink backdrop:bg-ink/40"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-xl font-semibold">Sua sacola</h2>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-sm px-2 py-1 text-sm hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-cobalt"
          >
            Fechar
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-start gap-4 px-5 py-8">
            <p className="max-w-xs text-ink/80">
              Sua sacola está vazia. Escolha uma peça na coleção para começar.
            </p>
            <button
              type="button"
              onClick={closeCart}
              className="rounded-sm border border-ink px-4 py-2 text-sm font-medium hover:bg-ink hover:text-paper"
            >
              Ver a coleção
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {lines.map(({ id, qty, product }) => (
                <li key={id} className="flex gap-4 py-4">
                  <Image
                    src={product.image}
                    alt=""
                    width={88}
                    height={88}
                    unoptimized
                    className="size-22 shrink-0"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex justify-between gap-3">
                      <p className="font-medium">{product.name}</p>
                      <p className="tabular-nums">{formatBRL(product.priceCents * qty)}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className={stepper}
                          aria-label={`Diminuir quantidade de ${product.name}`}
                          onClick={() => setQty(id, qty - 1)}
                        >
                          −
                        </button>
                        <span className="w-6 text-center tabular-nums" aria-live="polite">
                          {qty}
                        </span>
                        <button
                          type="button"
                          className={stepper}
                          aria-label={`Aumentar quantidade de ${product.name}`}
                          disabled={qty >= MAX_QTY}
                          onClick={() => setQty(id, qty + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setQty(id, 0)}
                        className="text-sm underline underline-offset-4 hover:text-cobalt"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-3 border-t border-line px-5 py-5">
              <div className="flex justify-between text-lg font-medium">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatBRL(subtotalCents)}</span>
              </div>
              <p className="text-sm text-ink/70">O frete é calculado na próxima etapa.</p>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="block rounded-sm bg-cobalt px-4 py-3 text-center font-medium text-white hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
              >
                Finalizar compra
              </Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
