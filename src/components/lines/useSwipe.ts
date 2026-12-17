"use client";

import { useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { Draggable, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";

/** exact complement of Tailwind's `md:` */
export const PHONE = "not all and (min-width: 48rem)";

const mod = (i: number, n: number) => ((i % n) + n) % n;

/** signed distance (in slides) from the current position `p` to slide `i`, the short way round */
export const distance = (i: number, p: number, n: number) => mod(i - p + n / 2, n) - n / 2;

type Options = {
  /** the whole slider: slides, captions */
  root: RefObject<HTMLElement | null>;
  /** the surface the finger moves over; slides inside carry `data-slide` */
  stage: RefObject<HTMLElement | null>;
  count: number;
  /** px the finger travels per slide */
  step: (stage: HTMLElement) => number;
  /** places everything for position `p` (0 = first slide, 1.5 = halfway between the 2nd and 3rd) */
  render: (root: HTMLElement, p: number) => void;
  /** slides one flick may travel */
  reach?: number;
};

type Api = { by: (delta: number) => void };

/**
 * Endless swipe slider for phones, driven by one number: the position `p`.
 *
 * GSAP Draggable moves an element that is never shown, with inertia and
 * snapping; its x becomes `p`, and `render(p)` places the slides. That keeps
 * rotation, depth and captions glued to the finger in both directions.
 *
 * Vertical swipes stay with the page (touch-action: pan-y), a swipe never
 * opens a link, and a tap on a neighbouring slide brings it to the middle.
 * With reduced motion a swipe or button simply switches to the next slide.
 */
export function useSwipe({ root: rootRef, stage: stageRef, count, step, render, reach = 1 }: Options) {
  const api = useRef<Api | null>(null);
  // survives a trip to the desktop layout and back (tablet rotation)
  const resting = useRef(0);
  const [active, setActive] = useState(0);
  // true shortly before the slider scrolls into view: load every photo
  const [near, setNear] = useState(false);

  useGSAP(
    () => {
      const root = rootRef.current;
      const stage = stageRef.current;
      if (!root || !stage) return;
      const mm = gsap.matchMedia();

      mm.add({ phone: PHONE, reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
        const { phone = false, reduce = false } = ctx.conditions ?? {};
        if (!phone) return;

        const ghost = document.createElement("div");
        let size = step(stage) || 1;
        let p = resting.current;
        let shown = mod(Math.round(p), count);
        let tween: gsap.core.Tween | null = null;
        let goal = p; // where `tween` is heading

        const apply = () => {
          p = -(Number(gsap.getProperty(ghost, "x")) || 0) / size;
          render(root, p);
          const now = mod(Math.round(p), count);
          if (now !== shown) {
            shown = now;
            setActive(now);
          }
        };
        const place = (at: number) => {
          gsap.set(ghost, { x: -at * size });
          drag.update();
          apply();
        };

        /* ---------------- dragging ---------------- */
        let from = 0; // slide the drag started on
        let dragged = false;
        let swallow = false; // the next click belongs to a drag
        let releaseTimer = 0;

        /** where a drag that would coast from `p` to `end` comes to rest */
        const settle = (end: number) => {
          let to = Math.round(end);
          // a short but deliberate flick always reaches the next slide in its direction
          if (end - p > 0.05) to = Math.max(to, Math.ceil(p));
          else if (end - p < -0.05) to = Math.min(to, Math.floor(p));
          return gsap.utils.clamp(from - reach, from + reach, to);
        };

        const [drag] = Draggable.create(ghost, {
          type: "x",
          trigger: stage,
          inertia: !reduce,
          dragClickables: true,
          // (allowNativeTouchScrolling stays unset: "true" would turn touch-action into
          // "manipulation", and a swipe to the right into the browser's "back")
          minimumMovement: 6,
          zIndexBoost: false,
          cursor: "grab",
          activeCursor: "grabbing",
          minDuration: 0.45,
          maxDuration: 1.1,
          snap: reduce ? undefined : { x: (end: number) => -settle(-end / size) * size },
          onPress() {
            window.clearTimeout(releaseTimer);
            tween?.kill();
            tween = null;
            from = Math.round(p);
            dragged = false;
            // a tap that catches the slider in full flight only stops it
            swallow = Math.abs(p - from) > 0.03;
          },
          onDragStart() {
            dragged = true;
            swallow = true;
          },
          onDrag() {
            if (!reduce) apply();
          },
          onThrowUpdate: apply,
          onRelease() {
            releaseTimer = window.setTimeout(() => (swallow = false), 80);
            if (reduce) {
              const moved = this.x - this.startX;
              place(dragged && Math.abs(moved) > 30 ? from - Math.sign(moved) : from);
            } else if (!dragged && Math.abs(p - from) > 0.001) {
              go(from);
            }
          },
        });
        if (!drag) return;

        function go(to: number) {
          drag?.tween?.kill();
          tween?.kill();
          goal = to;
          if (reduce) {
            place(to);
            return;
          }
          tween = gsap.to(ghost, {
            x: -to * size,
            duration: 1.05,
            ease: "power3.out",
            onUpdate: apply,
            onComplete: () => {
              drag?.update();
              tween = null;
            },
          });
        }

        /** slide it rests on, or is travelling to */
        const heading = () => {
          if (tween) return goal;
          return Math.round(drag.isThrowing ? -drag.endX / size : p);
        };
        api.current = { by: (delta) => go(heading() + delta) };

        /* ---------------- taps ---------------- */
        const onClick = (e: MouseEvent) => {
          const slide = (e.target as HTMLElement).closest<HTMLElement>("[data-slide]");
          const off = slide ? Math.round(distance(Number(slide.dataset.slide), p, count)) : 0;
          if (!swallow && !off) return;
          e.preventDefault();
          e.stopPropagation();
          if (!swallow) go(Math.round(p) + off);
        };

        /* ---------------- sideways trackpad swipe (narrow desktop windows) ---------------- */
        let wheelTimer = 0;
        const onWheel = (e: WheelEvent) => {
          if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
          e.preventDefault();
          drag.tween?.kill();
          tween?.kill();
          tween = null;
          if (!reduce) place(p + e.deltaX / size);
          const way = Math.sign(e.deltaX);
          window.clearTimeout(wheelTimer);
          wheelTimer = window.setTimeout(() => go(Math.round(p + (reduce ? way : 0))), 140);
        };

        stage.addEventListener("click", onClick, true);
        stage.addEventListener("wheel", onWheel, { passive: false });

        // the slides are placed in CSS units, only the finger's step is in px
        const ro = new ResizeObserver(() => {
          const at = heading();
          size = step(stage) || 1;
          if (drag.isDragging) return;
          drag.tween?.kill();
          tween?.kill();
          tween = null;
          place(at);
        });
        ro.observe(stage);

        ScrollTrigger.create({
          trigger: stage,
          start: "top bottom+=120%",
          once: true,
          onEnter: () => setNear(true),
        });

        return () => {
          resting.current = heading();
          window.clearTimeout(releaseTimer);
          window.clearTimeout(wheelTimer);
          ro.disconnect();
          stage.removeEventListener("click", onClick, true);
          stage.removeEventListener("wheel", onWheel);
          tween?.kill();
          drag.kill();
          api.current = null;
        };
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [count] },
  );

  const by = (delta: number) => api.current?.by(delta);

  /** ← / → anywhere inside the slider; focus follows when it was on a slide */
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const delta = e.key === "ArrowRight" ? 1 : -1;
    const slide = (e.target as HTMLElement).closest<HTMLElement>("[data-slide]");
    if (slide) {
      const next = mod(Number(slide.dataset.slide) + delta, count);
      stageRef.current
        ?.querySelector<HTMLElement>(`[data-slide="${next}"] a`)
        ?.focus({ preventScroll: true });
    }
    by(delta);
  };

  return { active, near, next: () => by(1), prev: () => by(-1), onKeyDown };
}

/* ------------------------------------------------------------------ */
/*  Captions                                                           */
/* ------------------------------------------------------------------ */

/**
 * Captions roll through a mask like a counter: offset of one caption, in
 * heights of the mask, while its slide is `d` slides away. `from`/`to` is the
 * part of the swipe in which the line moves (so a second line can follow late).
 */
export function roll(d: number, from = 0.12, to = 0.88) {
  if (Math.abs(d) >= 1) return null; // out of sight
  const t = gsap.utils.clamp(0, 1, ((d <= 0 ? -d : 1 - d) - from) / (to - from));
  const eased = t * t * (3 - 2 * t);
  return d <= 0 ? -eased : 1 - eased;
}

export const rollStyle = (d: number, from?: number, to?: number) => {
  const y = roll(d, from, to);
  return {
    transform: `translateY(${((y ?? 1) * 140).toFixed(2)}%)`,
    // gone by the time it meets the line above or below
    opacity: Number(Math.max(0, 1 - Math.abs(y ?? 1) * 1.8).toFixed(3)),
    visibility: y === null ? ("hidden" as const) : ("visible" as const),
  };
};
