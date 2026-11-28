import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { MAX_QTY, productById, shippingCents } from "@/lib/products";

type Item = { id: string; qty: number };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return bad("Corpo da requisição inválido.");
  }
  if (!isRecord(body) || !Array.isArray(body.items) || !isRecord(body.customer)) {
    return bad("Dados do pedido incompletos.");
  }

  const name = typeof body.customer.name === "string" ? body.customer.name.trim() : "";
  const email = typeof body.customer.email === "string" ? body.customer.email.trim() : "";
  if (name.length < 2 || name.length > 120) return bad("Informe seu nome.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return bad("Informe um e-mail válido.");
  }
  if (body.payment !== "pix" && body.payment !== "card") {
    return bad("Escolha uma forma de pagamento.");
  }
  if (body.items.length === 0 || body.items.length > 50) return bad("Sua sacola está vazia.");

  // O servidor nunca confia em preço vindo do navegador: recalcula tudo pelo catálogo.
  let subtotalCents = 0;
  const items: Item[] = [];
  for (const raw of body.items) {
    if (!isRecord(raw) || typeof raw.id !== "string") return bad("Item inválido.");
    const product = productById.get(raw.id);
    const qty = raw.qty;
    if (!product || typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      return bad("Item inválido.");
    }
    subtotalCents += product.priceCents * qty;
    items.push({ id: product.id, qty });
  }

  const shipping = shippingCents(subtotalCents);

  // TODO (produção): criar a cobrança no gateway (Pix, cartão), gravar o pedido
  // no banco e só então responder. Aqui o pedido é apenas simulado.
  return NextResponse.json(
    {
      orderId: `VD-${randomUUID().slice(0, 8).toUpperCase()}`,
      status: "awaiting_payment",
      subtotalCents,
      shippingCents: shipping,
      totalCents: subtotalCents + shipping,
      items,
    },
    { status: 201 },
  );
}
