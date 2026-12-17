import DrawLine from "@/components/anim/DrawLine";
import ImageReveal from "@/components/anim/ImageReveal";
import Parallax from "@/components/anim/Parallax";
import Reveal from "@/components/anim/Reveal";
import SplitReveal from "@/components/anim/SplitReveal";
import Tag from "@/components/ui/Tag";
import { getProduct, productsOf, type Line, type LineSlug } from "@/lib/data";
import { cn } from "@/lib/cn";

/** A second, smaller photo laid over the corner of the large one. */
const companions: Record<LineSlug, string> = {
  "aesthetic-injectables": "exoscalp-therapy",
  devices: "mesopulse-injector",
  makeup: "ultraliquid-lipstick",
  "skin-care": "dna-repair-serum",
};

/** Hairline that rises from the left margin and lands on the photo. */
const ARC = "M1 148C92 22 246 -22 372 26C430 48 470 84 498 130";
const ARC_HEAD = "M489.6 127.4L498 130L500 121.4";

/** One SplitReveal per line; flow-root keeps its mask margins from collapsing. */
const line1 = "flow-root whitespace-nowrap";

/**
 * Opening of a line page.
 * Desktop (measured in vw, so it scales as one piece): the photo stands at the
 * right edge of the page from top to bottom, under the header's icon pill. The
 * title is anchored to it: caps up to the photo, the italic line runs into it.
 * Below lg: the photo hangs from the right edge and the title stands on its foot.
 *
 * The title only crosses the lower part of the photo: that is where all four
 * have a light, quiet backdrop behind the dark type.
 */
export default function LineHero({ line }: { line: Line }) {
  const items = productsOf(line.slug);
  const companion = getProduct(companions[line.slug])!;

  return (
    <section aria-labelledby="line-title" className="relative text-ink lg:h-[50vw]">
      <DrawLine
        d={ARC}
        head={ARC_HEAD}
        viewBox="0 0 500 150"
        scrub={false}
        start="top bottom"
        className="absolute left-[12vw] top-[7.9vw] z-20 hidden h-[13.2vw] w-[44vw] lg:block"
      />

      {/* large photo */}
      <div className="ml-[18vw] pt-[clamp(4.5rem,4.583vw,6.75rem)] md:ml-[30vw] lg:absolute lg:right-0 lg:top-0 lg:ml-0 lg:w-[35vw] lg:pt-0">
        <ImageReveal
          src={line.photo.src}
          alt={line.photo.alt}
          style={{ objectPosition: line.photo.position }}
          sizes="(min-width: 1024px) 40vw, 95vw"
          preload
          fetchPriority="high"
          from="bottom"
          start="top bottom"
          parallax
          zoom={1.22}
          className={cn("aspect-[4/5] w-full lg:aspect-auto lg:h-[50vw]", line.cardClass)}
        />
      </div>

      {/* small photo, rising a little faster than the page */}
      <div className="absolute bottom-[-5.5vw] left-[56.4vw] z-10 hidden w-[12.6vw] lg:block">
        <Parallax speed={-0.07}>
          <ImageReveal
            src={companion.image}
            alt={companion.name}
            sizes="14vw"
            from="top"
            start="top bottom"
            duration={1.7}
            className={cn("aspect-[385/500] w-full", line.cardClass)}
          />
        </Parallax>
      </div>

      <h1
        id="line-title"
        className={cn(
          "relative z-20 -mt-[0.5em] px-page text-[11.4vw] md:text-[10vw]",
          "lg:absolute lg:right-[27.4vw] lg:top-[20.6vw] lg:mt-0 lg:px-0 lg:text-right lg:text-[7vw]",
        )}
      >
        <SplitReveal
          as="span"
          trigger="load"
          delay={0.35}
          className={cn("display leading-[0.95]! lg:pr-[10.6vw]", line1)}
        >
          {line.titleTop}
        </SplitReveal>{" "}
        <SplitReveal
          as="span"
          by="chars"
          trigger="load"
          delay={0.55}
          stagger={0.03}
          className={cn("serif-i -mt-[0.12em] text-[1.5em] leading-[1.05]", line1)}
        >
          {line.titleAccent}
        </SplitReveal>
      </h1>

      <Reveal
        stagger={0.1}
        y={24}
        delay={0.75}
        start="top bottom"
        className={cn(
          "px-page mt-6 max-w-[38rem]",
          "lg:absolute lg:bottom-[5.2vw] lg:left-0 lg:mt-0 lg:w-[calc(var(--page-x)+27vw)] lg:max-w-none lg:pr-0!",
        )}
      >
        <ul className="flex flex-wrap gap-2">
          <li>
            <Tag className="h-8! px-4! text-[clamp(0.8125rem,0.73vw,1.05rem)]!">{items.length} products</Tag>
          </li>
          {items.every((p) => p.professional) && (
            <li>
              <Tag className="h-8! px-4! text-[clamp(0.8125rem,0.73vw,1.05rem)]!">For professional use only</Tag>
            </li>
          )}
        </ul>
        <p className="mt-5 text-pretty text-[clamp(0.9375rem,0.94vw,1.25rem)] leading-[1.4] lg:mt-[1.3vw] lg:max-w-[23vw]">
          {line.intro}
        </p>
      </Reveal>
    </section>
  );
}
