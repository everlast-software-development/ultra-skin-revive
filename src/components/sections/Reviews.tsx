"use client";

import { useRef } from "react";
import SplitReveal from "@/components/anim/SplitReveal";
import { reviews, type Review } from "@/lib/data";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/* ------------------------------------------------------------------ */
/*  tones: three cards, three temperatures of the palette              */
/* ------------------------------------------------------------------ */

type Tone = { card: string; glyph: string };

const tones: Tone[] = [
  { card: "bg-sand text-ink", glyph: "text-[#c9a68c]" },
  { card: "bg-paper text-ink", glyph: "text-[#dcc5b2]" },
  { card: "bg-night-soft text-paper shadow-[inset_0_0_0_1px_rgb(255_255_255/0.09)]", glyph: "text-[#c9a68c]" },
];

/**
 * Scroll drift of the two small cards on desktop: extra distance travelled per
 * scrolled pixel (the big card is the anchor and stays put).
 */
const DRIFT = [0.06, 0.15];

/**
 * SplitReveal's line masks are padded for the italic overhangs, with equal
 * negative margins; between stacked lines those margins collapse and add 0.16em
 * to the leading. A clip-path gives the same overhang without touching layout,
 * so the quotes keep their exact line pitch once split.
 */
const EXACT_LEADING =
  "[&_.split-line-mask]:m-0! [&_.split-line-mask]:p-0! [&_.split-line-mask]:overflow-visible! [&_.split-line-mask]:[clip-path:inset(-0.16em_-0.18em_-0.1em)]";

/* ------------------------------------------------------------------ */
/*  quote                                                              */
/* ------------------------------------------------------------------ */

/**
 * The review word for word, its key phrase in the italic serif with a hairline
 * underline. The underline's length is `--mark` (set on the blockquote), so it
 * can draw in even after SplitText has sliced the phrase into one piece per line.
 */
function QuoteText({ review }: { review: Review }) {
  const { quote, highlight } = review;
  const found = quote.indexOf(highlight);
  if (found < 0) return quote;
  // Punctuation touching the phrase joins it (and takes its italic, as it should):
  // SplitText measures words as separate boxes, so "results" + "!" across the
  // span's edge could otherwise be broken onto two lines.
  const start = found - (quote.slice(0, found).match(/\S*$/)?.[0].length ?? 0);
  const end = found + highlight.length + (quote.slice(found + highlight.length).match(/^\S*/)?.[0].length ?? 0);
  return (
    <>
      {quote.slice(0, start)}
      <span
        className={cn(
          "serif-i text-[1.14em] leading-none tracking-[0.005em]",
          "bg-[linear-gradient(currentColor,currentColor)] bg-[length:var(--mark)_1px] bg-[position:0_87%] bg-no-repeat",
        )}
      >
        {quote.slice(start, end)}
      </span>
      {quote.slice(end)}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  card                                                               */
/* ------------------------------------------------------------------ */

/**
 * A photo-free review card: an oversized italic quote mark, the review with its
 * key phrase picked out, then a hairline and the reviewer's name with a short
 * caption. `big` is the feature card of the desktop composition.
 */
function ReviewCard({
  review,
  index,
  tone,
  big = false,
  className,
}: {
  review: Review;
  index: number;
  tone: Tone;
  big?: boolean;
  className?: string;
}) {
  return (
    <figure
      data-card
      className={cn(
        "group/card relative flex flex-col rounded-[12px]",
        "transition-[translate] duration-700 ease-out-expo hover:-translate-y-1.5",
        // phones: cards of the swipe rail
        "max-sm:w-[82vw] max-sm:shrink-0 max-sm:snap-start",
        "px-5 pb-6 pt-6",
        big
          ? "sm:px-9 sm:pb-9 sm:pt-9 lg:px-[clamp(1.75rem,2.6vw,4.25rem)] lg:pb-[clamp(1.5rem,2.35vw,3.75rem)] lg:pt-[clamp(1.75rem,2.6vw,4.25rem)]"
          : "sm:px-7 sm:pb-7 sm:pt-7 lg:px-[clamp(1.1rem,1.6vw,2.5rem)] lg:pb-[clamp(1.1rem,1.5vw,2.4rem)] lg:pt-[clamp(1.25rem,1.7vw,2.7rem)]",
        tone.card,
        className,
      )}
    >
      <div className="flex items-start justify-between">
        {/* the glyph's ink sits .06–.35em down its line box, .17em in from its left edge */}
        <span
          aria-hidden
          data-glyph
          className={cn(
            "serif-i pointer-events-none block h-[0.4em] select-none leading-none -ml-[0.17em]",
            "transition-[rotate] duration-700 ease-out-expo group-hover/card:-rotate-6",
            "text-[5.5rem]",
            big ? "sm:text-[9.5rem] lg:text-[14.5vw]" : "sm:text-[6.5rem] lg:text-[6.4vw]",
            tone.glyph,
          )}
        >
          &ldquo;
        </span>
        <span
          aria-hidden
          className="eyebrow pt-[0.2em] tabular-nums opacity-60 lg:text-[clamp(0.6875rem,0.68vw,1rem)]"
        >
          ({String(index + 1).padStart(2, "0")})
        </span>
      </div>

      <blockquote
        data-quote
        className={cn(
          "text-pretty [--mark:100%] motion-safe:[.js_&]:[--mark:0%]",
          "mt-6 text-[1.0625rem] leading-[1.42]",
          big
            ? "sm:mt-auto sm:pt-12 sm:text-[1.5rem] sm:font-light sm:leading-[1.3] sm:tracking-[-0.01em] lg:pt-[4vw] lg:text-[clamp(1.2rem,1.88vw,3rem)]"
            : "sm:mt-7 sm:text-[1rem] lg:mt-[clamp(1.1rem,1.6vw,2.6rem)] lg:text-[clamp(0.875rem,1.04vw,1.6rem)] lg:leading-[1.38]",
          EXACT_LEADING,
        )}
      >
        <SplitReveal as="p" stagger={0.07} start="top 90%">
          <QuoteText review={review} />
        </SplitReveal>
      </blockquote>

      <figcaption
        className={cn(
          "mt-auto pt-7",
          big ? "sm:mt-0 sm:pt-10 lg:pt-[clamp(1.75rem,2.5vw,4rem)]" : "lg:pt-[clamp(1.5rem,2vw,3.25rem)]",
        )}
      >
        <span aria-hidden data-rule className="block h-px bg-current opacity-20" />
        <span
          className={cn(
            // the caption drops under the name when the two don't fit side by side
            "flex flex-wrap items-end justify-between gap-x-4 gap-y-2",
            big ? "pt-5 lg:pt-[clamp(1rem,1.35vw,2.1rem)]" : "pt-4 lg:pt-[clamp(0.85rem,1.1vw,1.75rem)]",
          )}
        >
          <span
            className={cn(
              "serif-i whitespace-nowrap leading-none",
              big
                ? "text-[1.5rem] sm:text-[1.85rem] lg:text-[clamp(1.5rem,1.85vw,2.9rem)]"
                : "text-[1.5rem] lg:text-[clamp(1.2rem,1.36vw,2.1rem)]",
            )}
          >
            {review.name}
            <span className="sr-only">, </span>
          </span>
          <span className="eyebrow whitespace-nowrap pb-[0.15em] opacity-80 lg:text-[clamp(0.6875rem,0.68vw,1rem)]">
            {review.topic}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/*  section                                                            */
/* ------------------------------------------------------------------ */

/**
 * "our customer REVIEWS" — dark editorial band of three photo-free cards: the
 * feature review large on the left, the heading and two more on the right
 * drifting at their own speeds. The quotes rise in line by line, their key
 * phrase underlined after them. Below lg the big card sits above the pair; on
 * phones the three become a swipe rail whose next card peeks in tilted and
 * straightens as it arrives, with a hairline track showing where you are.
 */
export default function Reviews() {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [first, ...others] = reviews;

  useGSAP(
    () => {
      const section = root.current;
      const el = rail.current;
      if (!section || !el) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]", section);
      const mm = gsap.matchMedia();

      /* ------------- reveals, the same on every breakpoint ------------- */
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        cards.forEach((card) => {
          const glyph = card.querySelector<HTMLElement>("[data-glyph]");
          const quote = card.querySelector<HTMLElement>("[data-quote]");
          const rule = card.querySelector<HTMLElement>("[data-rule]");
          if (glyph) {
            gsap.from(glyph, {
              autoAlpha: 0,
              yPercent: 45,
              rotate: -14,
              transformOrigin: "30% 70%",
              duration: 1.5,
              scrollTrigger: { trigger: card, start: "top 90%", toggleActions: "play none none none" },
            });
          }
          if (quote) {
            gsap.fromTo(
              quote,
              { "--mark": "0%" },
              {
                "--mark": "100%",
                duration: 1.1,
                delay: 0.75,
                ease: "reviveInOut",
                scrollTrigger: { trigger: quote, start: "top 90%", toggleActions: "play none none none" },
              },
            );
          }
          if (rule) {
            gsap.from(rule, {
              scaleX: 0,
              transformOrigin: "0% 50%",
              duration: 1.3,
              delay: 0.2,
              ease: "reviveInOut",
              scrollTrigger: { trigger: rule, start: "top 98%", toggleActions: "play none none none" },
            });
          }
        });
      });

      /* ------------- layout-specific motion ------------- */
      mm.add(
        {
          wide: "(min-width: 1024px)",
          phone: "(max-width: 639.98px)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { wide = false, phone = false, reduce = false } = ctx.conditions ?? {};

          if (phone) {
            // hairline track under the rail: follows the swipe (input-driven, so kept for reduced motion)
            const thumb = section.querySelector<HTMLElement>("[data-thumb]");
            const pose = () => {
              const visible = el.clientWidth / el.scrollWidth;
              if (thumb) {
                thumb.style.width = `${visible * 100}%`;
                gsap.set(thumb, { xPercent: (100 * el.scrollLeft) / el.clientWidth });
              }
              if (reduce) return;
              const start = parseFloat(getComputedStyle(el).paddingLeft);
              const end = el.scrollWidth - el.clientWidth;
              cards.forEach((card) => {
                // scroll offset at which the card has arrived (the last one can only reach the end)
                const rest = Math.min(card.offsetLeft - start, end);
                const ahead = gsap.utils.clamp(0, 1, (rest - el.scrollLeft) / card.offsetWidth);
                gsap.set(card, { rotation: 4 * ahead, y: 18 * ahead, transformOrigin: "0% 50%" });
              });
            };
            pose();
            el.addEventListener("scroll", pose, { passive: true });
            window.addEventListener("resize", pose);
            return () => {
              el.removeEventListener("scroll", pose);
              window.removeEventListener("resize", pose);
              if (thumb) thumb.style.removeProperty("width");
            };
          }

          if (reduce) return;

          if (wide) {
            // the small cards drift at their own speeds while the pair crosses the screen
            const pair = section.querySelector<HTMLElement>("[data-pair]");
            if (!pair) return;
            gsap.utils.toArray<HTMLElement>("[data-card]", pair).forEach((card, i) => {
              const reach = () => ((DRIFT[i] ?? 0.1) * (window.innerHeight + pair.offsetHeight)) / 2;
              gsap.fromTo(
                card,
                { y: () => reach() },
                {
                  y: () => -reach(),
                  ease: "none",
                  scrollTrigger: {
                    trigger: pair,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                    invalidateOnRefresh: true,
                  },
                },
              );
            });
            return;
          }

          // tablet: the stacked cards rise in
          cards.forEach((card, i) => {
            gsap.from(card, {
              autoAlpha: 0,
              y: 48,
              duration: 1.4,
              delay: (i % 2) * 0.08,
              scrollTrigger: { trigger: card, start: "top 92%", toggleActions: "play none none none" },
            });
          });
        },
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative overflow-x-clip bg-night py-[clamp(4.5rem,6.67vw,8.75rem)] text-paper"
    >
      <div
        className={cn(
          "grid grid-cols-1 gap-y-5 sm:px-page",
          "lg:grid-cols-[minmax(0,823fr)_minmax(0,871fr)] lg:grid-rows-[auto_1fr] lg:gap-x-[2.5vw] lg:gap-y-0",
        )}
      >
        {/* heading — right column, row 1 */}
        <header className="px-page pb-6 text-center sm:px-0 sm:pb-8 lg:col-start-2 lg:row-start-1 lg:pb-0 lg:pt-[2.6vw]">
          <h2 id="reviews-heading">
            <SplitReveal
              as="span"
              by="chars"
              stagger={0.025}
              start="top 96%"
              className="serif-i flow-root text-[clamp(3.4rem,5.42vw,8.6rem)] leading-none"
            >
              our customer
            </SplitReveal>{" "}
            <SplitReveal
              as="span"
              delay={0.08}
              start="top 98%"
              className="display -mt-[0.08em] flow-root text-[clamp(3.1rem,4.6vw,7.3rem)]"
            >
              Reviews
            </SplitReveal>
          </h2>
        </header>

        {/* phones: swipe rail · sm and up: the wrapper dissolves into the grid */}
        <div
          ref={rail}
          role="group"
          aria-label="Customer reviews"
          tabIndex={0}
          className={cn(
            "relative flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-page pb-6 pt-1 [scroll-padding-inline:var(--page-x)] [scrollbar-width:none]",
            "focus-visible:outline-offset-[-4px] sm:contents",
          )}
        >
          <ReviewCard
            review={first}
            index={0}
            tone={tones[0]}
            big
            className="lg:col-start-1 lg:row-span-2 lg:row-start-1"
          />
          <div
            data-pair
            className="contents gap-5 sm:grid sm:grid-cols-2 lg:col-start-2 lg:row-start-2 lg:mt-[4vw] lg:gap-[1.22vw]"
          >
            {others.map((review, i) => (
              <ReviewCard
                key={review.name}
                review={review}
                index={i + 1}
                tone={tones[i + 1]}
                className="motion-safe:lg:will-change-transform"
              />
            ))}
          </div>
        </div>

        {/* phones: where you are in the rail */}
        <div aria-hidden className="mx-page -mt-1 h-px bg-paper/15 sm:hidden">
          <div data-thumb className="h-full w-1/3 bg-paper/70" />
        </div>
      </div>
    </section>
  );
}
