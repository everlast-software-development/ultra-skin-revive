"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import { Leaf, Stethoscope } from "lucide-react";
import SplitReveal from "@/components/anim/SplitReveal";
import SmartLink from "@/components/ui/SmartLink";
import Tag from "@/components/ui/Tag";
import AskPill from "@/components/product/AskPill";
import ShareButton from "@/components/product/ShareButton";
import { giantWords, shadesOf, splitName } from "@/components/product/look";
import { formatPrice, lineHref, productHref, type Line, type Product } from "@/lib/data";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/cn";

type Props = {
  product: Product;
  line: Line;
  /** neighbours in the same line */
  prev: Product;
  next: Product;
};

/**
 * Geometry. The photo is a capsule (the shape of an ampoule) standing on a pale
 * circle; everything is placed from its centre (--cx), width (--pw) and foot.
 * Phones stack the stage on top of the copy; from `lg` the stage is the whole
 * section and the copy sits in the empty corner under the first word.
 */
const geometry = cn(
  "[--head:clamp(4.5rem,4.583vw,6.75rem)] [--ph:calc(var(--pw)*1.457)]",
  "[--cx:50vw] [--pw:min(68vw,39svh)] md:[--pw:min(52vw,36svh)]",
  "lg:[--cx:53.5vw] lg:[--h:max(40rem,min(100svh,66vw))]",
  "lg:[--foot:clamp(2.25rem,3.2vw,4.5rem)] lg:[--pw:min(29vw,calc((var(--h)-var(--head)-var(--foot)-6rem)/1.457))]",
);

/** One giant word, letter by letter, so the letters can rise in turn. */
function Letters({ text }: { text: string }) {
  return Array.from(text).map((c, i) => (
    <span key={i} data-letter className="inline-block whitespace-pre will-change-transform">
      {c}
    </span>
  ));
}

function StageArrow({ to, side }: { to: Product; side: "prev" | "next" }) {
  return (
    <SmartLink
      href={productHref(to.id)}
      aria-label={`${side === "prev" ? "Previous" : "Next"} product: ${to.shortName}`}
      className={cn(
        "group/step pointer-events-auto absolute top-[calc(100%-var(--ph)/2)] grid size-11 -translate-y-1/2 place-items-center rounded-full",
        side === "prev"
          ? "left-[calc((var(--cx)-var(--pw)/2)/2)] -translate-x-1/2 lg:left-[calc(var(--cx)-var(--pw)/2-2.9vw)]"
          : "left-[calc(var(--cx)+var(--pw)/2+(100vw-var(--cx)-var(--pw)/2)/2)] -translate-x-1/2 lg:left-[calc(var(--cx)+var(--pw)/2+2.9vw)]",
      )}
    >
      <svg
        viewBox="0 0 24 12"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.2}
        aria-hidden
        className={cn(
          "w-[clamp(1.25rem,1.6vw,2rem)] transition-[translate] duration-500 ease-out-expo",
          side === "prev"
            ? "group-hover/step:-translate-x-1.5"
            : "rotate-180 group-hover/step:translate-x-1.5",
        )}
      >
        <path d="M23.5 6H1M6 1 1 6l5 5" vectorEffect="non-scaling-stroke" />
      </svg>
    </SmartLink>
  );
}

/**
 * First screen of a product page: the product between two giant pale words, the
 * first one behind it and off the left edge, the last one in front of it and
 * off the right edge, with its name, price and the way to ask about it.
 * - Load: the circle grows, the capsule opens upwards, the letters rise.
 * - Scroll (scrubbed): the words part, the photo lags behind.
 */
export default function ProductHero({ product, line, prev, next }: Props) {
  const root = useRef<HTMLElement>(null);
  const { back, front } = giantWords(product);
  const { prefix, title, rating } = splitName(product);
  const shades = shadesOf(product.id);
  const NoteIcon = product.professional ? Stethoscope : Leaf;

  useGSAP(
    () => {
      const section = root.current;
      if (!section || prefersReducedMotion()) return;
      const q = gsap.utils.selector(section);

      gsap.set(q("[data-word]"), { visibility: "visible" });
      gsap
        .timeline({ defaults: { ease: "revive" } })
        .fromTo("[data-halo]", { scale: 0.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.8 }, 0.05)
        .from(q("[data-word=back] [data-letter]"), { yPercent: 112, duration: 1.3, stagger: 0.045 }, 0.1)
        .fromTo(
          "[data-capsule]",
          { clipPath: "inset(100% 0% 0% 0% round 999px)" },
          { clipPath: "inset(0% 0% 0% 0% round 999px)", duration: 1.5, ease: "reviveInOut" },
          0.1,
        )
        .fromTo("[data-photo]", { scale: 1.3 }, { scale: 1, duration: 2 }, 0.25)
        .from(
          q("[data-word=front] [data-letter]"),
          { yPercent: 125, rotate: 5, duration: 1.4, stagger: 0.045 },
          0.75,
        )
        .fromTo(
          "[data-intro]",
          { y: 24, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 1.2, stagger: 0.07 },
          0.6,
        );

      const mm = gsap.matchMedia();
      mm.add({ wide: "(min-width: 1024px)", narrow: "(max-width: 1023.98px)" }, (ctx) => {
        const k = ctx.conditions?.wide ? 1 : 0.55;
        const vh = (n: number) => () => (window.innerHeight * n * k) / 100;
        const vw = (n: number) => () => (window.innerWidth * n * k) / 100;
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: "[data-stage]",
              start: "top top",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          .fromTo("[data-drift=back]", { x: 0, y: 0 }, { x: vw(-9), y: vh(16) }, 0)
          .fromTo("[data-drift=front]", { x: 0, y: 0 }, { x: vw(9), y: vh(-9) }, 0)
          .fromTo("[data-drift=halo]", { y: 0 }, { y: vh(10) }, 0)
          .fromTo("[data-drift=photo]", { scale: 1.06, yPercent: -2 }, { scale: 1.06, yPercent: 2 }, 0);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="product-title"
      className={cn("relative isolate overflow-hidden bg-cream text-ink lg:h-(--h)", geometry)}
      style={{ "--back": back.em, "--front": front.em } as CSSProperties}
    >
      {/* ------------------------------------------------------------ stage */}
      <div
        data-stage
        className={cn(
          "relative h-[calc(var(--head)+3.25rem+var(--ph))]",
          "lg:absolute lg:inset-x-0 lg:top-0 lg:h-[calc(var(--h)-var(--foot))]",
        )}
      >
        {/* pale circle */}
        <div
          data-drift="halo"
          aria-hidden
          className="absolute left-(--cx) top-[calc(100%-var(--ph)/2)] -z-20 size-0"
        >
          <div className="absolute size-[calc(var(--pw)*1.16)] -translate-x-1/2 -translate-y-1/2 lg:size-[calc(var(--pw)*1.34)]">
            <div data-halo data-reveal="fade" className="size-full rounded-full bg-[#eadfd2]" />
          </div>
        </div>

        {/* first word, behind the product */}
        <div
          data-drift="back"
          aria-hidden
          className={cn(
            "pointer-events-none absolute left-[-6vw] top-[calc(var(--head)+1.5rem)] -z-10",
            "text-[length:min(calc(106vw/var(--back)),38vw)] lg:left-[-1.6vw] lg:top-[calc(var(--head)+1.75rem)]",
            "lg:text-[length:min(calc(93vw/var(--back)),calc(var(--h)*0.38))]",
          )}
        >
          <div
            data-word="back"
            className="split-hide display overflow-clip whitespace-nowrap py-[0.02em] leading-[0.71]! tracking-[-0.02em]! text-paper"
          >
            <Letters text={back.text} />
          </div>
        </div>

        {/* the product */}
        <div className="absolute bottom-0 left-(--cx) h-(--ph) w-(--pw) -translate-x-1/2">
          <div
            data-capsule
            className="size-full overflow-hidden rounded-full bg-[#dcc9b2] motion-safe:[.js_&]:[clip-path:inset(100%_0%_0%_0%_round_999px)]"
          >
            <div data-photo className="size-full will-change-transform">
              <div data-drift="photo" className="relative size-full will-change-transform">
                <Image
                  src={product.image}
                  alt={`${product.name}, product photo on beige silk`}
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 31vw, (min-width: 768px) 55vw, 72vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* last word, in front */}
        <div
          data-drift="front"
          aria-hidden
          className={cn(
            "pointer-events-none absolute bottom-[-0.12em] left-[calc(var(--cx)-4vw)] z-10",
            "text-[length:min(calc(64vw/var(--front)),38vw)] lg:bottom-[calc(var(--ph)*0.06-0.16em)] lg:left-[calc(var(--cx)+var(--pw)*0.12)]",
            "lg:text-[length:min(calc(46vw/var(--front)),calc(var(--h)*0.3))]",
          )}
        >
          <div
            data-word="front"
            className="split-hide serif-i overflow-clip whitespace-nowrap px-[0.12em] pb-[0.22em] pt-[0.1em] leading-[0.78] text-paper"
          >
            <Letters text={front.text} />
          </div>
        </div>

        <nav
          aria-label={`More ${line.name}`}
          data-intro
          data-reveal="fade"
          className="pointer-events-none absolute inset-0 z-20"
        >
          <StageArrow to={prev} side="prev" />
          <StageArrow to={next} side="next" />
        </nav>
      </div>

      {/* ------------------------------------------------------------- copy */}
      <div
        className={cn(
          "relative z-20 px-page pb-12 pt-8",
          "md:grid md:grid-cols-2 md:items-end md:gap-x-10 lg:block",
          "lg:absolute lg:bottom-(--foot) lg:left-(--page-x) lg:w-[25.5vw] lg:p-0",
        )}
      >
        <div>
          <SmartLink
            href={lineHref(line.slug)}
            data-intro
            data-reveal="fade"
            className="eyebrow relative hidden w-fit text-[clamp(0.8125rem,0.8vw,1.05rem)] tracking-normal underline decoration-1 underline-offset-[0.3em] before:absolute before:-inset-3 before:content-[''] lg:block"
          >
            {line.name}
          </SmartLink>

          <SplitReveal
            as="h1"
            id="product-title"
            trigger="load"
            delay={0.65}
            className="text-balance text-[clamp(1.625rem,6.9vw,2.5rem)] leading-[1.04] lg:mt-[clamp(1rem,1.5vw,2rem)] lg:text-[clamp(1.9rem,2.75vw,4.25rem)]"
          >
            {prefix && (
              <>
                <span className="serif-i text-[0.72em] leading-none">{prefix}</span> <br />
              </>
            )}
            <span className="title leading-[inherit]!">
              {title}
              {rating && (
                <>
                  {" "}
                  <span className="whitespace-nowrap">{rating}</span>
                </>
              )}
            </span>
          </SplitReveal>

          <div
            data-intro
            data-reveal="fade"
            className="mt-3 flex min-h-11 items-center justify-between gap-4 lg:mt-[clamp(0.5rem,0.8vw,1.1rem)]"
          >
            <p className="text-[clamp(1.125rem,4.8vw,1.5rem)] tabular-nums lg:text-[clamp(1.125rem,1.3vw,2rem)]">
              <span className="sr-only">Price </span>
              {formatPrice(product.price)}
            </p>
            {shades ? (
              <ul aria-label="Shades" className="-mr-2 flex">
                {shades.map((s) => {
                  const current = s.id === product.id;
                  return (
                    <li key={s.id}>
                      <SmartLink
                        href={productHref(s.id)}
                        aria-label={`${s.name}${current ? ", this shade" : ""}`}
                        aria-current={current ? "page" : undefined}
                        className="group/dot grid size-11 place-items-center rounded-full"
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "size-7 rounded-full ring-1 ring-offset-[3px] ring-offset-cream transition-[scale] duration-500 ease-out-expo group-hover/dot:scale-110",
                            current ? "ring-ink" : "ring-transparent",
                          )}
                          style={{ backgroundColor: s.color }}
                        />
                      </SmartLink>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <SmartLink
                href={lineHref(line.slug)}
                className="relative before:absolute before:-inset-2 before:content-[''] lg:hidden"
              >
                <Tag>{line.name}</Tag>
              </SmartLink>
            )}
          </div>

          <p
            data-intro
            data-reveal="fade"
            className="hidden max-w-[24em] text-pretty text-[clamp(0.8125rem,0.95vw,1.25rem)] leading-[1.3] lg:mt-[clamp(0.6rem,0.9vw,1.2rem)] lg:block"
          >
            {product.short}
          </p>
        </div>

        <div
          data-intro
          data-reveal="fade"
          className="mt-6 flex items-center gap-3 md:mt-0 lg:min-w-[20.5rem] lg:mt-[clamp(1.25rem,2vw,2.75rem)]"
        >
          <ShareButton name={product.name} className="size-[clamp(3.5rem,3.65vw,5rem)]!" />
          <AskPill product={product} className="flex-1" />
        </div>
      </div>

      {/* note beside the product; on phones it follows the description */}
      <div
        data-intro
        data-reveal="fade"
        className="absolute right-(--page-x) top-[calc(var(--h)*0.44)] hidden w-[15.5vw] lg:block"
      >
        <span aria-hidden className="grid size-[clamp(2.75rem,3.34vw,5rem)] place-items-center rounded-full bg-ink text-paper">
          <NoteIcon strokeWidth={1.2} className="size-[42%]" />
        </span>
        <p className="serif-i mt-[clamp(0.75rem,1vw,1.5rem)] text-pretty text-[clamp(1.0625rem,1.3vw,1.9rem)] leading-[1.15]">
          {product.usage.body}
        </p>
      </div>
    </section>
  );
}
