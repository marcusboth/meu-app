import { createHmac, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { MAX_QTY, productById, shippingCents } from "@/lib/products";

type Item = { id: string; qty: number };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

// Fingerprint pseudonimizado: HMAC de IP + User-Agent + Accept-Language.
// Sem FINGERPRINT_SECRET definido, retorna null (um hash sem segredo seria fraco).
function requestFingerprint(headers: Headers): string | null {
  const secret = process.env.FINGERPRINT_SECRET;
  if (!secret) return null;
  const raw = [
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "",
    headers.get("user-agent") ?? "",
    headers.get("accept-language") ?? "",
  ].join("|");
  return createHmac("sha256", secret).update(raw).digest("hex").slice(0, 16);
}

// Geolocalização aproximada (baseada em IP) pelos headers que o CloudFront
// repassa ao Amplify. Só país, região e cidade: latitude/longitude ficam de fora
// de propósito (minimização de dados, LGPD). Qualquer campo pode vir ausente.
const toNumber = (v: string | null): number | null => {
  if (v === null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

// Geolocalização aproximada (baseada em IP) pelos headers que o CloudFront
// repassa ao Amplify. Qualquer campo pode vir ausente (null).
function requestGeo(headers: Headers) {
  return {
    country: headers.get("cloudfront-viewer-country"),
    region: headers.get("cloudfront-viewer-country-region"),
    city: headers.get("cloudfront-viewer-city"),
    latitude: toNumber(headers.get("cloudfront-viewer-latitude")),
    longitude: toNumber(headers.get("cloudfront-viewer-longitude")),
  };
}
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
  const totalCents = subtotalCents + shipping;
  const orderId = `VD-${randomUUID().slice(0, 8).toUpperCase()}`;

  // Log estruturado (JSON em uma linha) para o CloudWatch Logs.
  // Não grava nome, e-mail nem IP em texto puro.
  console.log(
    JSON.stringify({
      event: "checkout_created",
      orderId,
      payment: body.payment,
      totalCents,
      itemCount: items.length,
      fingerprint: requestFingerprint(request.headers),
      geo: requestGeo(request.headers),
    }),
  );

  // TODO (produção): criar a cobrança no gateway (Pix, cartão), gravar o pedido
  // no banco e só então responder. Aqui o pedido é apenas simulado.
  return NextResponse.json(
    {
      orderId,
      status: "awaiting_payment",
      subtotalCents,
      shippingCents: shipping,
      totalCents,
      items,
    },
    { status: 201 },
  );
}
