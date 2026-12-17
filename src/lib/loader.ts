import { gsap } from "@/lib/gsap";
import { LOADER_FADE, LOADER_OUT, LOADING, TIMING } from "@/lib/loader-boot";

/**
 * The loading screen (components/layout/Loader.tsx) plays on the first page of
 * a browser session only. The inline script in app/layout.tsx decides that
 * before the first paint and marks <html> with `loading`; that class is the
 * flag late subscribers read, and LOADER_READY the event they can wait for.
 *
 * While the screen is up, GSAP's global timeline is paused: every entrance
 * that starts on load (header and hero intros, SplitReveal "load" headings,
 * ScrollTriggers already in view, the hero slideshow clock, the other pages'
 * openings) is created as usual, renders its start state behind the screen
 * and plays from its first frame as the screen leaves. Code that animates
 * without GSAP can wait with onLoaderDone().
 */

export { LOADER_FADE, LOADER_OUT, LOADING, TIMING };

/** Fired on window when the loading screen starts to reveal the page. */
export const LOADER_READY = "revive:ready";

declare global {
  interface Window {
    /** performance.now() of the screen's first frame, set by the inline script */
    __reviveT0?: number;
  }
}

/** True while the loading screen still holds the page. */
export const isLoading = () =>
  typeof document !== "undefined" && document.documentElement.classList.contains(LOADING);

/** performance.now() at the screen's first frame. */
export const loaderStart = () =>
  typeof window === "undefined" ? 0 : (window.__reviveT0 ?? performance.now());

let held = false;
let revealed = false;

/**
 * Runs `cb` once the page is revealed: right away when no loading screen is
 * playing (later pages, client navigations, no screen this session),
 * otherwise as soon as it starts to leave. Returns an unsubscribe.
 */
export function onLoaderDone(cb: () => void): () => void {
  if (!isLoading()) {
    cb();
    return () => {};
  }
  const run = () => cb();
  window.addEventListener(LOADER_READY, run, { once: true });
  return () => window.removeEventListener(LOADER_READY, run);
}

/**
 * Hands the page over: GSAP time runs again, the scroll lock (html.loading)
 * goes and onLoaderDone() subscribers fire. Safe to call more than once.
 * The screen stays displayed through html.loader-out until its component
 * removes it; with `fade`, CSS fades it out instead (fallback path).
 */
export function revealPage({ fade = false }: { fade?: boolean } = {}) {
  const root = document.documentElement;
  if (root.classList.contains(LOADING)) {
    root.classList.add(LOADER_OUT);
    if (fade) {
      root.classList.add(LOADER_FADE);
      window.setTimeout(() => root.classList.remove(LOADER_OUT, LOADER_FADE), 600);
    }
    root.classList.remove(LOADING);
  }
  if (held) {
    held = false;
    gsap.globalTimeline.resume();
  }
  if (!revealed) {
    revealed = true;
    window.dispatchEvent(new Event(LOADER_READY));
  }
}

// Evaluated with the root layout's client code, before anything hydrates.
if (typeof window !== "undefined" && isLoading()) {
  held = true;
  gsap.globalTimeline.pause();
  // last resort: never leave the site frozen behind the screen
  const left = loaderStart() + TIMING.hard * 1000 - performance.now();
  window.setTimeout(() => revealPage({ fade: true }), Math.max(0, left));
}
