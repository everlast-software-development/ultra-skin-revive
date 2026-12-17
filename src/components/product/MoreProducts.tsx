import ProductCard from "@/components/collection/ProductCard";
import Reveal from "@/components/anim/Reveal";
import SplitReveal from "@/components/anim/SplitReveal";
import ArrowButton from "@/components/ui/ArrowButton";
import { lineHref, type Line, type Product } from "@/lib/data";

/** "More from <line>": four across on desktop, a swipeable rail on smaller screens. */
export default function MoreProducts({ line, products }: { line: Line; products: Product[] }) {
  return (
    <section aria-labelledby="more-heading" className="overflow-hidden bg-paper py-16 md:py-24 lg:py-[clamp(6rem,8.5vw,12rem)]">
      <div className="px-page flex items-end justify-between gap-6">
        <SplitReveal as="h2" id="more-heading" className="text-[clamp(2.25rem,3.34vw,5.75rem)] leading-[1.02]">
          <span className="title">More from</span>
          <br />
          <span className="serif-i text-[1.02em] leading-none">{line.name}</span>
        </SplitReveal>
        <ArrowButton href={lineHref(line.slug)} label={`All ${line.name}`} direction="up-right" />
      </div>

      <Reveal y={60} start="top 92%" className="mt-8 lg:mt-[clamp(2rem,2.9vw,5rem)]">
        <ul
          role="list"
          className="px-page flex snap-x snap-mandatory scroll-px-(--page-x) gap-[clamp(0.5rem,0.6vw,1rem)] overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:overflow-visible [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => (
            <li key={product.id} className="w-[min(66vw,17rem)] shrink-0 snap-start lg:w-auto">
              <ProductCard
                product={product}
                tag={line.name}
                cardClass={line.cardClass}
                sizes="(min-width: 1024px) 23vw, (min-width: 420px) 17rem, 66vw"
              />
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
