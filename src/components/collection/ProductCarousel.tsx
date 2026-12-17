"use client";

import { useImperativeHandle, useRef, useState, type Ref } from "react";
import ProductCard from "@/components/collection/ProductCard";
import { Draggable, ScrollTrigger, gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { productsOf, type Line } from "@/lib/data";
import { cn } from "@/lib/cn";

export type ProductCarouselHandle = {
  /** advance one card; wraps back to the first card after the last one */
  next: () => void;
  /** go back one card (stops at the first card) */
  prev: () => void;
};

export type ProductCarouselProps = {
  line: Line;
  /** id for the carousel region (target of the title button's aria-controls) */
  id?: string;
  className?: string;
  /** imperative handle: `ref.current?.next()` */
  ref?: Ref<ProductCarouselHandle>;
};

/** how every card sits while the rail is being dragged: always clockwise, whatever the direction */
const HELD = { rotation: 3, scale: 0.9 };
/** share of that pose used for arrow-button, keyboard and trackpad moves */
const SOFT = 0.5;

/**
 * Horizontally draggable product rail (GSAP Draggable + InertiaPlugin).
 *
 * - Drag / flick with inertia, edge resistance and snapping to card edges.
 * - As soon as a drag starts every card leans clockwise and shrinks, holds
 *   that pose for as long as the pointer is down, then eases flat while the
 *   inertia settles. Arrow, keyboard and trackpad moves use a softer version.
 * - Imperative `next()` / `prev()` for the section's arrow button.
 * - Keyboard: ←/→ on the focused rail moves it; ←/→ on a focused card moves
 *   focus to the neighbouring card (which is brought into view).
 * - Horizontal trackpad swipes move the rail.
 * - A click that ends a drag never follows the card link.
 */
export default function ProductCarousel({ line, id, className, ref }: ProductCarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const api = useRef<ProductCarouselHandle | null>(null);
  const products = productsOf(line.slug);
  const hintId = `${line.slug}-carousel-hint`;
  // true shortly before the rail scrolls into view: load every photo (also the
  // cards clipped off to the side and the hover shots) so none of them pops in
  const [near, setNear] = useState(false);

  useImperativeHandle(
    ref,
    () => ({
      next: () => api.current?.next(),
      prev: () => api.current?.prev(),
    }),
    [],
  );

  useGSAP(
    () => {
      const root = rootRef.current;
      const track = trackRef.current;
      if (!root || !track) return;

      // on phones the swipe sliders take over and this rail is not displayed: nothing to measure or load
      const mm = gsap.matchMedia();
      mm.add("(min-width: 48rem)", () => {
        const reduce = prefersReducedMotion();
        const slides = gsap.utils.toArray<HTMLElement>("[data-slide]", track);
        const tilts = gsap.utils.toArray<HTMLElement>("[data-tilt]", track);
        const getX = () => Number(gsap.getProperty(track, "x")) || 0;

        /* ---------------- geometry: bounds + snap points ---------------- */
        let minX = 0;
        let points: number[] = [0];

        const measure = () => {
          // from layout offsets: scrollWidth would also count the tilted corners
          const last = slides[slides.length - 1];
          const width = last ? last.offsetLeft + last.offsetWidth : 0;
          minX = Math.min(0, root.clientWidth - width);
          const raw = slides.map((s) => Math.round(Math.max(minX, -s.offsetLeft)));
          raw.push(minX);
          // unique, ordered from the start (0) to the end (minX)
          points = Array.from(new Set(raw)).sort((a, b) => b - a);
        };

        const nearestIndex = (x: number) => {
          let best = 0;
          let dist = Infinity;
          points.forEach((p, i) => {
            const d = Math.abs(p - x);
            if (d < dist) {
              dist = d;
              best = i;
            }
          });
          return best;
        };

        measure();

        /* ---------------- tilt ---------------- */
        let settleCall: gsap.core.Tween | null = null;

        /** 0 = flat, 1 = the full "held" pose */
        const tilt = (amount: number, duration = amount ? 0.35 : 0.6) => {
          if (reduce) return;
          settleCall?.kill();
          settleCall = null;
          gsap.to(tilts, {
            rotation: HELD.rotation * amount,
            scale: 1 - (1 - HELD.scale) * amount,
            duration,
            ease: amount ? "power2.out" : "power3.out",
            overwrite: true,
          });
        };

        /** lean softly, then level out while the rail is still gliding */
        const nudge = () => {
          if (reduce) return;
          tilt(SOFT, 0.25);
          settleCall = gsap.delayedCall(0.28, () => tilt(0));
        };

        /* ---------------- dragging ---------------- */
        let target = 0; // index the rail is heading to when tweening via goTo
        let dragged = false;
        let releaseTimer = 0;
        let wheelTimer = 0;
        let wheeling = false;
        let goTween: gsap.core.Tween | null = null;

        const [drag] = Draggable.create(track, {
          type: "x",
          inertia: true,
          bounds: { minX, maxX: 0 },
          edgeResistance: 0.8,
          dragClickables: true,
          // (allowNativeTouchScrolling stays unset: "true" would turn touch-action into
          // "manipulation", and a swipe to the right into the browser's "back")
          minimumMovement: 6,
          zIndexBoost: false,
          cursor: "grab",
          activeCursor: "grabbing",
          maxDuration: 1.2,
          snap: { x: (value: number) => points[nearestIndex(value)] ?? 0 },
          onPress() {
            window.clearTimeout(releaseTimer);
            window.clearTimeout(wheelTimer);
            if (wheeling) {
              wheeling = false;
              tilt(0);
            }
            dragged = false;
            goTween?.kill();
            goTween = null;
          },
          onDragStart() {
            dragged = true;
            tilt(1);
          },
          onRelease() {
            if (dragged) {
              tilt(0);
              releaseTimer = window.setTimeout(() => (dragged = false), 80);
              return;
            }
            // a plain press may have stopped a tween mid-way: settle on a card edge
            const i = nearestIndex(getX());
            if (Math.abs((points[i] ?? 0) - getX()) > 1) goTo(i, false);
          },
        });

        /** index the rail currently rests on (or is travelling to) */
        const currentIndex = () => {
          if (goTween?.isActive()) return target;
          return nearestIndex(drag?.isThrowing ? drag.endX : getX());
        };

        function goTo(i: number, lean = true) {
          if (!drag) return;
          target = gsap.utils.clamp(0, points.length - 1, i);
          const x = points[target] ?? 0;
          drag.tween?.kill();
          goTween?.kill();
          if (lean && Math.abs(x - getX()) > 1) nudge();
          goTween = gsap.to(track, {
            x,
            duration: reduce ? 0 : 1,
            ease: "power3.out",
            onUpdate: () => {
              drag.update();
            },
            onComplete: () => {
              drag.update();
              goTween = null;
            },
          });
        }

        api.current = {
          next: () => {
            const i = currentIndex();
            goTo(i >= points.length - 1 ? 0 : i + 1);
          },
          prev: () => goTo(currentIndex() - 1),
        };

        // swallow the click that ends a drag (links must not open after a drag)
        const onClickCapture = (e: MouseEvent) => {
          if (!dragged) return;
          e.preventDefault();
          e.stopPropagation();
        };

        /* ---------------- keyboard ---------------- */
        const onKeyDown = (e: KeyboardEvent) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          const dir = e.key === "ArrowRight" ? 1 : -1;
          const slide = (e.target as HTMLElement).closest<HTMLElement>("[data-slide]");
          if (slide) {
            const neighbour = slides[slides.indexOf(slide) + dir];
            neighbour?.querySelector<HTMLElement>("a[href]")?.focus({ preventScroll: true });
          } else {
            goTo(currentIndex() + dir);
          }
        };

        // keep a keyboard-focused card fully in view
        const onFocusIn = (e: FocusEvent) => {
          const el = e.target as HTMLElement;
          const slide = el.closest<HTMLElement>("[data-slide]");
          if (!slide || !el.matches(":focus-visible")) return;
          const left = getX() + slide.offsetLeft;
          const right = left + slide.offsetWidth;
          if (left >= -1 && right <= root.clientWidth + 1) return;
          goTo(nearestIndex(-slide.offsetLeft));
        };

        /* ---------------- trackpad horizontal swipe ---------------- */
        const onWheel = (e: WheelEvent) => {
          if (!drag || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
          e.preventDefault();
          goTween?.kill();
          goTween = null;
          drag.tween?.kill();
          gsap.set(track, { x: gsap.utils.clamp(minX, 0, getX() - e.deltaX) });
          drag.update();
          if (!wheeling) tilt(SOFT);
          wheeling = true;
          window.clearTimeout(wheelTimer);
          wheelTimer = window.setTimeout(() => {
            wheeling = false;
            tilt(0);
            goTo(nearestIndex(getX()), false);
          }, 160);
        };

        track.addEventListener("click", onClickCapture, true);
        root.addEventListener("keydown", onKeyDown);
        root.addEventListener("focusin", onFocusIn);
        root.addEventListener("wheel", onWheel, { passive: false });

        /* ---------------- resize: new bounds + snap points ---------------- */
        const ro = new ResizeObserver(() => {
          if (!drag) return;
          const i = currentIndex();
          measure();
          drag.applyBounds({ minX, maxX: 0 });
          if (drag.isDragging || drag.isThrowing) return;
          goTween?.kill();
          goTween = null;
          gsap.set(track, { x: points[Math.min(i, points.length - 1)] ?? 0 });
          drag.update();
        });
        ro.observe(root);

        /* ---------------- photos: load just before they are needed ---------------- */
        ScrollTrigger.create({
          trigger: root,
          start: "top bottom+=120%",
          once: true,
          onEnter: () => setNear(true),
        });

        /* ---------------- entrance: the rail comes in leaning and settles flat ---------------- */
        if (!reduce) {
          gsap.from(tilts, {
            rotation: HELD.rotation,
            scale: HELD.scale,
            duration: 1.1,
            stagger: 0.06,
            ease: "power3.out",
            scrollTrigger: { trigger: root, start: "top bottom", toggleActions: "play none none none" },
          });
        }

        return () => {
          settleCall?.kill();
          ro.disconnect();
          window.clearTimeout(releaseTimer);
          window.clearTimeout(wheelTimer);
          track.removeEventListener("click", onClickCapture, true);
          root.removeEventListener("keydown", onKeyDown);
          root.removeEventListener("focusin", onFocusIn);
          root.removeEventListener("wheel", onWheel);
          drag?.kill();
          api.current = null;
        };
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [line.slug] },
  );

  return (
    <div
      ref={rootRef}
      id={id}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${line.name} products`}
      aria-describedby={hintId}
      tabIndex={0}
      className={cn(
        "@container relative rounded-[10px] [--gap:clamp(0.5rem,0.6vw,1rem)] focus-visible:outline-offset-8",
        className,
      )}
    >
      <p id={hintId} className="sr-only">
        Drag, swipe or use the left and right arrow keys to browse {products.length}{" "}
        products.
      </p>
      <ul
        ref={trackRef}
        role="list"
        className="flex w-max cursor-grab touch-pan-y gap-(--gap) active:cursor-grabbing"
      >
        {products.map((product) => (
          // exactly two cards per rail width on desktop, never narrower than 14–15rem
          <li
            key={product.id}
            data-slide
            className="w-[max(15rem,calc((100cqw-var(--gap))/2))] shrink-0 lg:w-[max(14rem,calc((100cqw-var(--gap))/2))]"
          >
            <div data-tilt className="will-change-transform">
              <ProductCard
                product={product}
                tag={line.name}
                cardClass={line.cardClass}
                eager={near}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
