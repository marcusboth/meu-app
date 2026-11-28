import Image from "next/image";
import { Catalog } from "@/components/catalog";
import { formatBRL, products } from "@/lib/products";

export default function Home() {
  const featured = products[0];

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 lg:grid-cols-2 lg:py-20">
        <div>
          <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            Cerâmica feita à mão, em lotes de vinte peças.
          </h1>
          <p className="mt-6 max-w-[46ch] text-lg text-ink/80">
            Cada peça é torneada, esmaltada e queimada no nosso ateliê. Quando um lote
            acaba, a próxima fornada só sai no mês seguinte.
          </p>
          <a
            href="#colecao"
            className="mt-8 inline-block rounded-sm bg-cobalt px-6 py-3 font-medium text-white hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
          >
            Ver a coleção
          </a>
        </div>
        <figure>
          <Image
            src={featured.image}
            alt={`${featured.name}, caneca de cerâmica celadon`}
            width={600}
            height={600}
            unoptimized
            priority
            className="aspect-square w-full"
          />
          <figcaption className="mt-3 flex justify-between text-sm text-ink/75">
            <span>{featured.name}</span>
            <span className="tabular-nums">{formatBRL(featured.priceCents)}</span>
          </figcaption>
        </figure>
      </section>

      <Catalog items={products} />
    </>
  );
}
