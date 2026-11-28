import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart-context";
import { CartDrawer } from "@/components/cart-drawer";
import { Header } from "@/components/header";

const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const body = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Vidrado: cerâmica feita à mão", template: "%s · Vidrado" },
  description: "Loja fictícia de cerâmica artesanal, criada como modelo de e-commerce em Next.js.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <CartDrawer />
        </CartProvider>
        <footer className="border-t border-line px-5 py-8 text-center text-sm text-ink/70">
          Vidrado é uma loja fictícia para demonstração. Nenhum pagamento é processado.
        </footer>
      </body>
    </html>
  );
}
