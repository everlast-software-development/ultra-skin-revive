"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import SplitReveal from "@/components/anim/SplitReveal";
import { PHONE, distance, rollStyle, useSwipe } from "@/components/lines/useSwipe";
import ArrowButton from "@/components/ui/ArrowButton";
import PillButton from "@/components/ui/PillButton";
import SmartLink from "@/components/ui/SmartLink";
import { gsap, useGSAP } from "@/lib/gsap";
import { formatPrice, getLine, picks, productHref, type Product } from "@/lib/data";
import { cn } from "@/lib/cn";

/*
 * Measured from the mobile reference, in --u = 1% of the screen width. The blob
 * is a capsule (67 × 116.6) leaning 12.8° to the right. The two crescents are
 * one and the same capsule behind it, leaning 22.6°: what sticks out at the top
 * right and bottom left tapers to points all by itself.
 */
const BLOB = { w: 67, h: 116.6, lean: 12.8 };
const CRESCENT_LEAN = 22.6;
const GAP = 80.2; // from one blob to the next
/** upright box around the leaning capsule, plus room for the photo to drift */
const DRIFT = 5;
const BOX = { w: 78 + 2 * DRIFT, h: 116 };

const N = picks.length;
const capsule =
  "absolute top-1/2 left-1/2 block h-[calc(var(--u)*116.6)] w-[calc(var(--u)*67)] -translate-1/2 rounded-full";

/** centre of the product in its whole photo (0–1), where that is not the middle */
const CENTRE: Record<string, number> = {
  "reglow-booster": 0.5,
  "ultralipstick-red": 0.55,
  "superfine-bb-cushion": 0.45,
  "nightrepair-cream": 0.485,
};

/** `object-position` that brings the product to the middle of the blob */
function focus({ id, wide }: Product) {
  const photo = (BOX.h * wide.width) / wide.height;
  const at = (BOX.w / 2 - (CENTRE[id] ?? 0.5) * photo) / (BOX.w - photo);
  return `${(gsap.utils.clamp(0, 1, at) * 100).toFixed(1)}% 50%`;
}

/* ---------------- one slide, `d` places from the middle ---------------- */

const place = (d: number): CSSProperties => ({
  transform: `translate3d(calc(var(--u)*${(GAP * d).toFixed(3)}), 0, 0)`,
  visibility: Math.abs(d) < 2 ? "visible" : "hidden",
});

/** the photo drifts against the swipe */
const photo = (d: number): CSSProperties => ({
  transform: `translate3d(calc(var(--u)*${(gsap.utils.clamp(-1, 1, d) * -DRIFT).toFixed(3)}), 0, 0)`,
});

/** the crescents open up mid-swipe and close again when a slide lands */
const crescent = (d: number): CSSProperties => ({
  transform: `rotate(${(CRESCENT_LEAN + 7 * Math.sin(Math.PI * Math.abs(d % 1))).toFixed(3)}deg)`,
});

function render(root: HTMLElement, p: number) {
  const each = (key: string, style: (d: number) => CSSProperties) =>
    root.querySelectorAll<HTMLElement>(`[data-${key}]`).forEach((node) => {
      Object.assign(node.style, style(distance(Number(node.getAttribute(`data-${key}`)), p, N)));
    });
  each("slide", place);
  each("photo", photo);
  each("crescent", crescent);
  each("caption", (d) => rollStyle(d));
}

/**
 * "Our picks" on phones: slanted photo blobs, each hugged by two crescents in
 * the colour of its line. The neighbours' crescents peek in at both edges.
 */
export default function PicksSlider() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  const { active, near, next, prev, onKeyDown } = useSwipe({
    root,
    stage,
    count: N,
    step: (el) => ((el.querySelector<HTMLElement>("[data-crescent]")?.offsetWidth ?? 0) / BLOB.w) * GAP,
    render,
    reach: 2,
  });
  const product = picks[active] ?? picks[0];

  // entrance: the blobs glide in from the right and their crescents swing out from behind them
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${PHONE} and (prefers-reduced-motion: no-preference)`, () => {
        const scrollTrigger = {
          trigger: stage.current,
          start: "top 75%",
          toggleActions: "play none none none",
        };
        gsap.from("[data-glide]", { x: "45vw", duration: 1.6, ease: "revive", scrollTrigger });
        gsap.from("[data-swing]", {
          rotation: BLOB.lean - CRESCENT_LEAN,
          duration: 1.5,
          delay: 0.35,
          ease: "revive",
          scrollTrigger,
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-labelledby="picks-heading"
      onKeyDown={onKeyDown}
      className="@container relative overflow-x-clip pt-14 pb-20"
    >
      <div className="px-page">
        <SplitReveal
          as="h2"
          id="picks-heading"
          start="top 92%"
          className="display text-[clamp(3.25rem,16.4cqw,5.5rem)] leading-[0.86]! tracking-[-0.02em]! text-ink"
        >
          Our picks
        </SplitReveal>
        <SplitReveal
          as="p"
          start="top 94%"
          delay={0.1}
          className="mt-4 max-w-[19em] text-base leading-[1.15] text-ink-soft [&_.split-line-mask]:m-0! [&_.split-line-mask]:p-0!"
        >
          Enhance your natural glow with professional solutions.
        </SplitReveal>
        <div className="mt-5 flex gap-2">
          <ArrowButton label="Previous pick" magnetic={false} className="-scale-x-100" onClick={prev} />
          <ArrowButton label="Next pick" magnetic={false} onClick={next} />
        </div>
      </div>

      {/* --u: 1% of the width, held back on landscape phones so a blob always fits the screen */}
      <div className="mt-5 [--u:min(1cqw,5.4px,0.8svh)]">
        <div
          ref={stage}
          className="relative h-[calc(var(--u)*116)] cursor-grab touch-pan-y select-none active:cursor-grabbing"
        >
          <div data-glide className="absolute inset-0">
            {picks.map((item, i) => {
              const d = distance(i, 0, N);
              const line = getLine(item.line);
              return (
                <div
                  key={item.id}
                  data-slide={i}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${N}`}
                  aria-hidden={i !== active}
                  style={place(d)}
                  className="pointer-events-none absolute inset-0 will-change-transform"
                >
                  <span aria-hidden className={capsule}>
                    <span data-crescent={i} style={crescent(d)} className="block size-full">
                      <span
                        data-swing
                        className="block size-full rounded-full"
                        style={{ backgroundColor: line?.accent }}
                      />
                    </span>
                  </span>

                  <SmartLink
                    href={productHref(item.id)}
                    tabIndex={i === active ? undefined : -1}
                    draggable={false}
                    className={cn(
                      capsule,
                      "pointer-events-auto isolate rotate-[12.8deg] cursor-[inherit] overflow-hidden outline-offset-4 outline-ink",
                      line?.cardClass,
                    )}
                  >
                    {/* turned back upright: the photo stays level inside the leaning shape */}
                    <span
                      className="absolute top-1/2 left-1/2 block -translate-1/2 -rotate-[12.8deg]"
                      style={{ width: `calc(var(--u)*${BOX.w})`, height: `calc(var(--u)*${BOX.h})` }}
                    >
                      <span data-photo={i} style={photo(d)} className="absolute inset-0 block">
                        <Image
                          src={item.wide.src}
                          alt={item.name}
                          fill
                          sizes={`(max-width: 47.99rem) ${Math.round((BOX.h * item.wide.width) / item.wide.height)}vw, 1px`}
                          loading={near ? "eager" : "lazy"}
                          draggable={false}
                          className="object-cover"
                          style={{ objectPosition: focus(item) }}
                        />
                      </span>
                    </span>
                  </SmartLink>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ------------------------------ caption ------------------------------ */}
      <div className="px-page">
        <div className="mt-6 grid [clip-path:inset(-0.2rem_-0.5rem)]">
          {picks.map((item, i) => (
            <div
              key={item.id}
              data-caption={i}
              aria-hidden={i !== active}
              style={rollStyle(distance(i, 0, N))}
              className="flex items-start justify-between gap-5 [grid-area:1/1]"
            >
              <div className="min-w-0">
                <h3 className="title text-[1.625rem] leading-[1.08] text-balance text-ink">
                  {item.shortName}
                </h3>
                <p className="serif-i mt-0.5 text-[1.25rem] leading-[1.2] text-ink-soft">
                  {getLine(item.line)?.name}
                </p>
                {item.professional && (
                  <p className="mt-1 text-[0.8125rem] leading-[1.25] text-pretty text-ink-soft">
                    {item.usage.body}
                  </p>
                )}
              </div>
              <p className="shrink-0 text-[1.625rem] leading-[1.08] tracking-[-0.02em] text-ink tabular-nums">
                <span className="sr-only">Price </span>
                {formatPrice(item.price)}
              </p>
            </div>
          ))}
        </div>
        <p aria-live="polite" className="sr-only">
          {`${product.shortName}, ${formatPrice(product.price)}, pick ${active + 1} of ${N}`}
        </p>

        <PillButton
          href={productHref(product.id)}
          className="mx-auto mt-7 w-[min(62%,18rem)] border-ink/70!"
        >
          Explore<span className="sr-only"> {product.shortName}</span>
        </PillButton>
      </div>
    </section>
  );
}
