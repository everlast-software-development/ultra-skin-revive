"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import Logo from "@/components/ui/Logo";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { LOADER_FADE, LOADER_OUT, TIMING, isLoading, loaderStart, revealPage } from "@/lib/loader";

/** The Values portrait blob, drawn on a 512 grid and stretched to the same 62 × 56 box. */
const BLOB_PATH =
  "M295 3C375 -8 425 60 455 160L500 315C530 410 490 500 400 485L120 420C20 395 -20 300 15 225C40 170 100 115 175 55C215 22 255 5 295 3Z";
/** Shortest distance from the centre of the box to the blob's edge, as a share of the box width (measured: 0.338). */
const INNER_REACH = 0.33;

/** The Values hairline that sweeps over and lands on the blob, with its arrowhead (330 × 340 box). */
const ARC = "M0.5 13.6C192.3 -34.5 330 52.5 330 196.2C330 245.1 309 293.9 270 339.5";
const ARC_HEAD = "M269.4 334.6L270 339.5L275 339.1";

/** From the About copy: "safe, effective, and affordable aesthetic solutions". */
const WORDS = ["Safe,", "effective,", "and affordable"];

/** BLOB_PATH as commands with absolute points, so it can be re-projected in px. */
const BLOB_SEGMENTS = (BLOB_PATH.match(/[MCLZ][^MCLZ]*/g) ?? []).map((seg) => ({
  cmd: seg[0],
  nums: seg.slice(1).trim().split(/\s+/).filter(Boolean).map(Number),
}));

/** The blob centred on (cx, cy) at `sx` × `sy` px per grid unit, as path data. */
const blobAt = (cx: number, cy: number, sx: number, sy: number) =>
  BLOB_SEGMENTS.map(
    ({ cmd, nums }) =>
      cmd + nums.map((n, i) => (i % 2 ? cy + (n - 256) * sy : cx + (n - 256) * sx).toFixed(1)).join(" "),
  ).join("");

/**
 * Loading screen, first page of a browser session only (see lib/loader.ts).
 *
 * Intro, pure CSS so it starts with the first paint (globals.css, "Loading
 * screen"): on cream, a hairline traces the Values blob, its arc sweeps in
 * and lands on it, the logo rises inside and "Safe, effective, and
 * affordable" follows word by word.
 *
 * Reveal, as soon as the window has loaded and the fonts are in (between
 * TIMING.min and TIMING.cap): the logo and words leave upwards, the page pours
 * into the drawn blob, holds there for a beat, then the blob opens past the
 * edges of the screen, the way the hero's slides open. GSAP's clock (paused
 * behind the screen) starts again at that moment, so the page's own entrances
 * play as it comes into view. Reduced motion: a static screen and a short fade.
 *
 * The overlay is decorative (aria-hidden, nothing focusable); it lets clicks
 * through as soon as the reveal starts and leaves the DOM when it ends.
 */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);

  // Lenis would still scroll the page programmatically under html.loading's overflow lock
  useEffect(() => {
    lenisRef.current = lenis;
    if (lenis && isLoading()) lenis.stop();
  }, [lenis]);

  useEffect(() => {
    const html = document.documentElement;
    const el = root.current;
    const finish = () => {
      html.classList.remove(LOADER_OUT, LOADER_FADE);
      setGone(true);
    };

    // not the first page of the session (or the fallback already took over)
    if (!el || !isLoading()) {
      revealPage();
      finish();
      return;
    }

    const reduce = prefersReducedMotion();
    const t0 = loaderStart();
    const timers: number[] = [];
    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;

    /** Resolves `s` seconds after the screen's first frame. */
    const at = (s: number) =>
      new Promise<void>((resolve) => {
        timers.push(window.setTimeout(resolve, Math.max(0, t0 + s * 1000 - performance.now())));
      });
    const loaded =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((resolve) => window.addEventListener("load", () => resolve(), { once: true }));
    const ready = Promise.all([loaded, document.fonts.ready, at(reduce ? TIMING.reducedMin : TIMING.min)]);

    const leave = () => {
      if (cancelled) return;
      revealPage();
      lenisRef.current?.start();

      if (reduce) {
        tl = gsap.timeline({ onComplete: finish }).to(el, { autoAlpha: 0, duration: 0.4, ease: "none" });
        return;
      }

      const veil = el.querySelector<HTMLElement>("[data-loader-veil]");
      const outline = el.querySelector<SVGSVGElement>("[data-loader-outline]");
      if (!veil || !outline) return finish();
      // GSAP takes over from the CSS intro: settle it on its end state (normally it already is;
      // not when the tab loaded in the background, where CSS time stands still)
      el.getAnimations({ subtree: true }).forEach((a) => {
        if (a.effect?.getTiming().iterations !== Infinity) a.finish();
      });
      outline.querySelector<SVGPathElement>("[data-loader-trace]")?.style.setProperty("stroke-dasharray", "none");
      const arc = el.querySelectorAll<SVGPathElement>("[data-loader-arc] path");

      // the hole is projected from where the drawn outline is now, in the veil's own px
      const box = outline.getBoundingClientRect();
      const w = veil.clientWidth;
      const h = veil.clientHeight;
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      const sx = box.width / 512;
      const sy = box.height / 512;
      const far = Math.max(Math.hypot(cx, cy), Math.hypot(w - cx, cy), Math.hypot(cx, h - cy), Math.hypot(w - cx, h - cy));
      const open = (far / (INNER_REACH * box.width)) * 1.04;

      /** hole: the page filling the drawn blob (0 → 1); grow: the blob and its outline opening up (1 → open) */
      const state = { hole: 0, grow: 1 };
      const draw = () => {
        const k = state.hole * state.grow;
        veil.style.clipPath = `path(evenodd, "M0 0H${w}V${h}H0Z${blobAt(cx, cy, sx * k, sy * k)}")`;
        outline.style.setProperty("--grow", state.grow.toFixed(4));
      };

      // the logo is clear of the centre before the page starts pouring in there; the words
      // travel further than their height so no italic descender is left in the mask
      tl = gsap
        .timeline({ onComplete: finish })
        .to(el.querySelectorAll("[data-loader-out]"), { yPercent: -150, duration: 0.36, ease: "power2.inOut", stagger: 0.035 }, 0)
        .to(arc, { strokeDashoffset: -1, duration: 0.4, ease: "power2.in" }, 0)
        .to(el.querySelector("[data-loader-orbit]"), { autoAlpha: 0, duration: 0.2, ease: "none" }, 0)
        .to(state, { hole: 1, duration: 0.5, ease: "revive", onUpdate: draw }, 0.22)
        .to(state, { grow: open, duration: 0.75, ease: "reviveInOut", onUpdate: draw }, 0.58)
        .to(outline, { autoAlpha: 0, duration: 0.25, ease: "none" }, 1.05);
    };

    Promise.race([ready, at(reduce ? TIMING.reducedCap : TIMING.cap)]).then(leave);

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      tl?.kill();
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={root} className="loader" aria-hidden="true">
      <div data-loader-veil className="absolute inset-0 bg-cream" />

      <div className="px-page absolute inset-0 flex flex-col items-center justify-center gap-[clamp(1.5rem,4.2vmin,2.75rem)]">
        <div className="loader-stage relative aspect-[62/56] w-(--blob-w)">
          <svg data-loader-outline viewBox="0 0 512 512" preserveAspectRatio="none" className="loader-outline">
            <path data-loader-trace className="loader-trace" d={BLOB_PATH} pathLength={1} />
            <g data-loader-orbit>
              <path className="loader-orbit" d={BLOB_PATH} pathLength={1} />
            </g>
          </svg>
          <svg data-loader-arc viewBox="0 0 330 340" className="loader-arc">
            <path d={ARC} pathLength={1} />
            <path d={ARC_HEAD} pathLength={1} />
          </svg>
          <span className="loader-mark">
            <span data-loader-out className="block">
              <span className="loader-rise block" style={{ animationDelay: "0.12s" }}>
                <Logo className="h-auto! w-full" />
              </span>
            </span>
          </span>
        </div>

        <p className="serif-i text-[clamp(1.125rem,2.5vmin,1.75rem)] leading-none">
          <span className="split-line-mask block whitespace-nowrap">
            {WORDS.map((word, i) => (
              <Fragment key={word}>
                {i > 0 && " "}
                <span data-loader-out className="inline-block">
                  <span className="loader-rise inline-block" style={{ animationDelay: `${0.3 + i * 0.08}s` }}>
                    {word}
                  </span>
                </span>
              </Fragment>
            ))}
          </span>
        </p>
      </div>
    </div>
  );
}
