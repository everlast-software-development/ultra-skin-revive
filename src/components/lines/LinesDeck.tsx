"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import DrawLine from "@/components/anim/DrawLine";
import SplitReveal from "@/components/anim/SplitReveal";
import { PHONE, distance, rollStyle, useSwipe } from "@/components/lines/useSwipe";
import PillButton from "@/components/ui/PillButton";
import SmartLink from "@/components/ui/SmartLink";
import { gsap, useGSAP } from "@/lib/gsap";
import { lineHref, lines, productsOf } from "@/lib/data";
import { cn } from "@/lib/cn";

/*
 * Measured from the mobile reference, in --u = 1% of the screen width: the card
 * is 63.2 wide and shows 93 of its 104 height above the hairline; the next one
 * waits 54.2 to the right and 12.15 lower, turned 15.3° clockwise.
 */
const CARD = 63.2;
const NEXT = { x: 54.2, y: 12.15, turn: 15.3 };

const deck = lines.map((line) => ({ ...line, count: productsOf(line.slug).length }));
const N = deck.length;

/** one card, `d` places away from the front (0 = upright, 1 = waiting, -1 = gone to the left) */
function pose(d: number): CSSProperties {
  const a = Math.abs(d);
  // gone cards start out 1:1 with the finger, then hurry off the screen
  const x =
    d <= 0
      ? `calc(var(--u)*${(16 * a * a - CARD * a).toFixed(3)} - 50cqw*${(a * a).toFixed(4)})`
      : d <= 1
        ? `calc(var(--u)*${(NEXT.x * d).toFixed(3)})`
        : `calc(var(--u)*${(NEXT.x - 8 * (d - 1)).toFixed(3)} + 50cqw*${(d - 1).toFixed(4)})`;
  const y = NEXT.y * (a < 1 ? a * a : 2 * a - 1);
  return {
    transform: `translate3d(${x}, calc(var(--u)*${y.toFixed(3)}), 0) rotate(${(NEXT.turn * d).toFixed(3)}deg)`,
    zIndex: Math.round(20 - 10 * d),
    visibility: d < -1 || d > 1.95 ? "hidden" : "visible",
  };
}

/** part of the swipe in which each caption line rolls: the second one follows late */
const TOP = [0.08, 0.8] as const;
const ACCENT = [0.2, 0.92] as const;

/** the photo lags a little behind its card */
const drift = (d: number): CSSProperties => ({
  transform: `translate3d(${(gsap.utils.clamp(-1, 1, d) * -5).toFixed(3)}%, 0, 0)`,
});

/** places every card and caption for position `p` */
function render(root: HTMLElement, p: number) {
  const each = (key: string, style: (d: number) => CSSProperties) =>
    root.querySelectorAll<HTMLElement>(`[data-${key}]`).forEach((node) => {
      Object.assign(node.style, style(distance(Number(node.getAttribute(`data-${key}`)), p, N)));
    });
  each("slide", pose);
  each("photo", drift);
  each("top", (d) => rollStyle(d, ...TOP));
  each("accent", (d) => rollStyle(d, ...ACCENT));
}

/**
 * The four lines on phones: a deck of tall photo cards standing on a hairline.
 * Swiping deals the front card off to the left while the tilted one behind it
 * swings upright, all driven by one position (see useSwipe).
 */
export default function LinesDeck() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  const { active, near, onKeyDown } = useSwipe({
    root,
    stage,
    count: N,
    step: (el) => (el.querySelector<HTMLElement>("[data-slide]")?.offsetWidth ?? 0) * 0.95,
    render,
  });
  const line = deck[active] ?? deck[0];

  // entrance: the cards rise from behind the hairline, the one at the back last
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${PHONE} and (prefers-reduced-motion: no-preference)`, () => {
        const scrollTrigger = {
          trigger: stage.current,
          start: "top 72%",
          toggleActions: "play none none none",
        };
        gsap.from("[data-rise]", {
          yPercent: 104,
          rotation: (i) => (i ? 10 : 4),
          duration: 1.5,
          stagger: 0.14,
          ease: "revive",
          scrollTrigger,
        });
        gsap.from("[data-floor]", { scaleX: 0, duration: 1.4, ease: "reviveInOut", scrollTrigger });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Our lines"
      onKeyDown={onKeyDown}
      className="@container relative bg-paper pt-6 pb-[4.5rem]"
    >
      {/* --u: 1% of the width, held back on landscape phones so a card always fits the screen */}
      <div className="[--u:min(1cqw,5.4px,0.95svh)]">
        <SplitReveal
          as="p"
          start="top 92%"
          className="max-w-[calc(14.4em+2*var(--page-x))] px-page text-[0.9375rem] leading-[0.98] text-ink-soft uppercase [&_.split-line-mask]:m-0! [&_.split-line-mask]:p-0!"
        >
          Our diverse services ensure complete solutions in one place.
        </SplitReveal>

        {/* ------------------------------ cards ------------------------------ */}
        <div
          ref={stage}
          className="relative mt-[calc(var(--u)*19)] h-[calc(var(--u)*99)] cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing"
        >
          {deck.map((item, i) => {
            const d = distance(i, 0, N);
            return (
              <div
                key={item.slug}
                data-slide={i}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${N}`}
                aria-hidden={i !== active}
                style={pose(d)}
                className="absolute top-[calc(var(--u)*6)] left-[calc(50%-var(--u)*31.6)] h-[calc(var(--u)*104)] w-[calc(var(--u)*63.2)] will-change-transform"
              >
                <SmartLink
                  href={lineHref(item.slug)}
                  tabIndex={i === active ? undefined : -1}
                  draggable={false}
                  data-rise
                  className="relative block size-full cursor-[inherit] overflow-hidden rounded-[calc(var(--u)*4.3)] focus-visible:-outline-offset-8 focus-visible:outline-paper"
                >
                  <span className="sr-only">{item.name}: </span>
                  <span data-photo={i} style={drift(d)} className="absolute inset-y-0 -inset-x-[6%]">
                    <Image
                      src={item.card.src}
                      alt={item.card.alt}
                      fill
                      sizes="(max-width: 47.99rem) 78vw, 1px"
                      loading={near ? "eager" : "lazy"}
                      draggable={false}
                      className="object-cover"
                      style={{ objectPosition: item.card.position }}
                    />
                  </span>
                </SmartLink>
              </div>
            );
          })}
        </div>
        <span data-floor aria-hidden className="ml-(--page-x) block h-px origin-left bg-ink/15" />
      </div>

      {/* ------------------------------ caption ------------------------------ */}
      <div className="px-page">
        <div className="mt-5 flex items-end justify-between gap-4 text-[2.375rem] leading-none text-ink">
          <div className="min-w-0 flex-1">
            {deck.map((item, i) => (
              <h3 key={item.slug} className={i === active ? "sr-only" : "hidden"}>
                {item.name}
              </h3>
            ))}
            <Roll attr="top" className="title leading-[inherit]" items={deck.map((l) => l.titleTop)} />
            <Roll
              attr="accent"
              className="serif-i text-[1.02em] leading-[1.06] [clip-path:inset(0_-0.2em_-0.24em)]!"
              items={deck.map((l) => l.titleAccent)}
            />
          </div>
          <Roll
            attr="accent"
            className="mb-[0.4em] text-right text-[0.9375rem] leading-[1.2] text-ink-soft tabular-nums"
            items={deck.map((l) => `${l.count} products`)}
          />
        </div>
        <p aria-live="polite" className="sr-only">
          {`${line.name}, line ${active + 1} of ${N}, ${line.count} products`}
        </p>

        <PillButton
          href={lineHref(line.slug)}
          className="mx-auto mt-8 w-[min(62%,18rem)] border-ink/70!"
        >
          Explore<span className="sr-only"> {line.name}</span>
        </PillButton>
      </div>

      {/* thin diagonal that leads on to the next slider */}
      <DrawLine
        d="M100 0 0 100"
        viewBox="0 0 100 100"
        className="absolute right-[8.7cqw] bottom-[-2.25rem] size-[22.5cqw] text-ink/25"
      />
    </section>
  );
}

/** one masked line whose text rolls along with the swipe */
function Roll({ attr, items, className }: { attr: "top" | "accent"; items: string[]; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("grid [clip-path:inset(-0.1em_-0.2em_0)]", className)}
    >
      {items.map((text, i) => (
        <span
          key={i}
          {...{ [`data-${attr}`]: i }}
          style={rollStyle(distance(i, 0, N), ...(attr === "top" ? TOP : ACCENT))}
          className="[grid-area:1/1] whitespace-nowrap"
        >
          {text}
        </span>
      ))}
    </div>
  );
}
