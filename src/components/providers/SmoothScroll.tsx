"use client";

import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/** Keeps ScrollTrigger in sync with Lenis' virtual scroll position. */
function ScrollTriggerSync() {
  useLenis(() => ScrollTrigger.update());
  return null;
}

/**
 * After a page change the router has already put the new page at the right
 * place (top, anchor, or where the visitor left it): drop any scroll Lenis was
 * still easing towards and measure the new page.
 */
function RouteSync() {
  const pathname = usePathname();
  const lenis = useLenis();
  const last = useRef(pathname);
  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    lenis?.start();
    lenis?.resize();
    lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname, lenis]);
  return null;
}

/**
 * Global smooth scrolling.
 * Lenis is driven by GSAP's ticker (autoRaf: false) so that every
 * ScrollTrigger animation and the scroll itself share one RAF loop.
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    document.documentElement.classList.add("js");

    const update = (time: number) => {
      lenisRef.current?.lenis?.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    // Reduced motion: keep native-feeling scroll (no easing) instead of
    // stopping Lenis — a stopped Lenis clips overflow and blocks scrolling.
    const lenis = lenisRef.current?.lenis;
    if (lenis && prefersReducedMotion()) {
      lenis.options.lerp = 1;
      lenis.options.smoothWheel = false;
    }

    // Fonts and late images change layout: recalc trigger positions.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      gsap.ticker.remove(update);
      window.removeEventListener("load", refresh);
    };
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.4,
        anchors: { offset: -40 },
        stopInertiaOnNavigate: true,
      }}
    >
      <ScrollTriggerSync />
      <Suspense>
        <RouteSync />
      </Suspense>
      {children}
    </ReactLenis>
  );
}
