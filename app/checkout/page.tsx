"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useCart } from "@/components/cart-context";
import { FREE_SHIPPING_FROM_CENTS, formatBRL, shippingCents } from "@/lib/products";

type Order = { orderId: string; totalCents: number };

const field =
  "mt-1 w-full rounded-sm border border-line bg-white px-3 py-2.5 focus-visible:outline-2 focus-visible:outline-cobalt";

export default function CheckoutPage() {
  const { lines, subtotalCents, clear } = useCart();
  const [payment, setPayment] = useState<"pix" | "card">("pix");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);

  const shipping = shippingCents(subtotalCents);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map(({ id, qty }) => ({ id, qty })),
          customer: { name: data.get("name"), email: data.get("email") },
          payment,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Não foi possível finalizar o pedido.");
      setOrder({ orderId: json.orderId, totalCents: json.totalCents });
      clear();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível finalizar o pedido.");
    } finally {
      setSubmitting(false);
    }
  }

  if (order) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20">
        <h1 className="font-display text-4xl font-semibold tracking-tight">
          Pedido {order.orderId} recebido
        </h1>
        <p className="mt-4 text-lg text-ink/80">
          Total de {formatBRL(order.totalCents)}. Este é um pedido de demonstração: nenhum
          pagamento foi feito e nenhuma peça será enviada.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-sm bg-cobalt px-6 py-3 font-medium text-white hover:brightness-110"
        >
          Voltar à coleção
        </Link>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20">
        <h1 className="font-display text-4xl font-semibold tracking-tight">Sua sacola está vazia</h1>
        <p className="mt-4 text-lg text-ink/80">Adicione uma peça da coleção para finalizar a compra.</p>
        <Link
          href="/#colecao"
          className="mt-8 inline-block rounded-sm border border-ink px-6 py-3 font-medium hover:bg-ink hover:text-paper"
        >
          Ver a coleção
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-12 lg:grid-cols-[1fr_24rem]">
      <form onSubmit={onSubmit} className="space-y-6">
        <h1 className="font-display text-4xl font-semibold tracking-tight">Finalizar compra</h1>

        <label className="block">
          <span className="text-sm font-medium">Nome completo</span>
          <input name="name" required minLength={2} autoComplete="name" className={field} />
        </label>
        <label className="block">
          <span className="text-sm font-medium">E-mail</span>
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>

        <fieldset>
          <legend className="text-sm font-medium">Pagamento</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {(
              [
                ["pix", "Pix"],
                ["card", "Cartão de crédito"],
              ] as const
            ).map(([value, label]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-center gap-3 rounded-sm border px-3 py-3 ${
                  payment === value ? "border-ink bg-white" : "border-line"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value={value}
                  checked={payment === value}
                  onChange={() => setPayment(value)}
                  className="accent-cobalt"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="border-l-4 border-red-700 bg-red-50 px-4 py-3 text-red-900">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-sm bg-cobalt px-4 py-3.5 font-medium text-white hover:brightness-110 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
        >
          {submitting ? "Enviando pedido…" : `Confirmar pedido de ${formatBRL(subtotalCents + shipping)}`}
        </button>
      </form>

      <aside aria-label="Resumo do pedido" className="h-fit border border-line bg-white p-5">
        <h2 className="font-display text-xl font-semibold">Resumo</h2>
        <ul className="mt-4 divide-y divide-line">
          {lines.map(({ id, qty, product }) => (
            <li key={id} className="flex items-center gap-3 py-3">
              <Image src={product.image} alt="" width={56} height={56} unoptimized className="size-14" />
              <div className="flex-1">
                <p className="font-medium">{product.name}</p>
                <p className="text-sm text-ink/70">Quantidade: {qty}</p>
              </div>
              <p className="tabular-nums">{formatBRL(product.priceCents * qty)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-line pt-4">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">{formatBRL(subtotalCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Frete</dt>
            <dd className="tabular-nums">{shipping === 0 ? "Grátis" : formatBRL(shipping)}</dd>
          </div>
          <div className="flex justify-between text-lg font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatBRL(subtotalCents + shipping)}</dd>
          </div>
        </dl>
        {shipping > 0 && (
          <p className="mt-3 text-sm text-ink/70">
            Frete grátis em compras a partir de {formatBRL(FREE_SHIPPING_FROM_CENTS)}.
          </p>
        )}
      </aside>
    </div>
  );
}
