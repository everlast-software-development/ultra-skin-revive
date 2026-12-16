"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { Menu, X } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { navLinks } from "@/lib/data";
import { useBag } from "@/lib/bag";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/** Outline bag and person, drawn to the reference: light, open shapes. */
const iconProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.1,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  className: "h-[clamp(16px,0.94vw,23px)] w-auto",
} as const;

const BagIcon = () => (
  <svg viewBox="0 0 16 18" {...iconProps}>
    <path d="M2 5.2h12l.4 10.9a1 1 0 0 1-1 1H2.6a1 1 0 0 1-1-1L2 5.2Z" />
    <path d="M5 5V3.9a3 3 0 0 1 6 0V5" />
  </svg>
);

const PersonIcon = () => (
  <svg viewBox="0 0 16 18" {...iconProps}>
    <circle cx="8" cy="4.7" r="3.6" />
    <path d="M1 16.6v-1.4a3.6 3.6 0 0 1 3.6-3.6h6.8a3.6 3.6 0 0 1 3.6 3.6v1.4" />
  </svg>
);

/**
 * Fixed header.
 * - At the top of the hero: transparent, white text, white icon pill.
 * - Anywhere further down: plain white bar, dark text, dark icon pill.
 * - Hides while scrolling down, slides back on scroll up. Anchor links keep it
 *   out of the way until the visitor scrolls again, so it never sweeps over the
 *   page or covers the section they asked for.
 * - Below `md`: full-screen menu with staggered links; the page behind is
 *   scroll-locked and inert while it is open.
 */
export default function Header() {
  const ref = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const count = useBag().length;

  /* ------------------------------------------------ hide / show on scroll */
  const lastY = useRef(0);
  /** true from the click on an in-page link until the visitor scrolls again */
  const anchored = useRef(false);

  const track = (scroll: number) => {
    const vh = window.innerHeight;
    const dy = scroll - lastY.current;
    if (!anchored.current && Math.abs(dy) <= 6) return;
    lastY.current = scroll;
    // the bar stays put until the headline is about to slide under the nav
    const past = scroll > Math.max(72, vh * 0.18);
    const show = !past || (dy < 0 && !anchored.current);
    setHidden(!show);
    // Clear only at the top of the hero; called back further down it is solid, so
    // the nav never sits on the headline or the white pill. Going down it leaves
    // as it is and changes once out of sight.
    if (!past || (anchored.current && scroll < vh)) setSolid(false);
    else if (show || scroll > vh) setSolid(true);
  };

  const lenis = useLenis(({ scroll }) => track(scroll));

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (!link || link.hash.length < 2 || link.pathname !== window.location.pathname) return;
      if (document.getElementById(link.hash.slice(1))) anchored.current = true;
    };
    const release = () => {
      anchored.current = false;
    };
    const inputs = ["wheel", "touchmove", "pointerdown", "keydown"] as const;
    document.addEventListener("click", onClick);
    inputs.forEach((type) => window.addEventListener(type, release, { passive: true }));
    return () => {
      document.removeEventListener("click", onClick);
      inputs.forEach((type) => window.removeEventListener(type, release));
    };
  }, []);

  /* --------------------------------------------------------------- intro */
  useGSAP(
    () => {
      track(window.scrollY); // reloaded part-way down the page
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        "[data-header-item]",
        { y: -24, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 1.2, stagger: 0.08, delay: 0.35 },
      );
    },
    { scope: ref },
  );

  /* --------------------------------------------------------- mobile menu */
  useGSAP(
    () => {
      const el = menuRef.current;
      menuTl.current = gsap
        .timeline({
          paused: true,
          onReverseComplete: () => {
            gsap.set(el, { display: "none" });
          },
        })
        .fromTo(
          el,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "reviveInOut" },
          0,
        )
        .fromTo("[data-menu-link]", { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.06 }, 0.25)
        .fromTo("[data-menu-note]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 0.7);
      return () => {
        menuTl.current = null;
      };
    },
    { scope: menuRef },
  );

  useEffect(() => {
    const tl = menuTl.current;
    if (!tl) return;
    const reduce = prefersReducedMotion();

    if (!open) {
      lenis?.start();
      if (tl.progress() > 0) tl.timeScale(reduce ? 100 : 1.6).reverse();
      return;
    }

    lenis?.stop();
    gsap.set(menuRef.current, { display: "flex" });
    tl.timeScale(reduce ? 100 : 1).play();

    // nothing behind the menu can be reached while it covers the page
    const behind = document.querySelectorAll<HTMLElement>("main, main ~ footer");
    behind.forEach((el) => {
      el.inert = true;
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const desktop = window.matchMedia("(min-width: 768px)");
    const onDesktop = () => desktop.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      behind.forEach((el) => {
        el.inert = false;
      });
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open, lenis]);

  const followMenuLink = () => {
    // unlock before Lenis handles this same click, or it ignores the link
    lenis?.start();
    setOpen(false);
  };

  const dark = solid || open;
  const chip = cn(
    "transition-colors duration-200",
    dark ? "bg-[#333] text-paper" : "bg-paper text-[#333]",
  );
  const iconLink = cn(
    "relative grid h-full flex-1 place-items-center rounded-full",
    "transition-opacity duration-300 hover:opacity-60 focus-visible:-outline-offset-4",
  );

  return (
    <>
      <header
        ref={ref}
        className={cn(
          "fixed inset-x-0 top-0 z-50",
          // Tailwind's translate-* sets the `translate` property, not `transform`
          "transition-[translate,background-color,color,box-shadow] duration-[500ms,200ms,200ms,200ms] ease-out-expo",
          // keyboard focus always brings it back
          hidden && !open
            ? "-translate-y-[calc(100%+0.75rem)] has-[:focus-visible]:translate-y-0"
            : "translate-y-0",
          solid && !open
            ? "bg-paper shadow-[0_2px_6px_rgb(0_0_0/0.045)]"
            : "bg-transparent shadow-none",
          dark ? "text-ink" : "text-paper",
        )}
      >
        <div className="px-page flex h-[clamp(4.5rem,4.583vw,6.75rem)] items-center justify-between">
          <a
            href="#top"
            data-header-item
            data-reveal="fade"
            aria-label="Ultra Skin Revive — home"
            className="py-2 text-[clamp(1.45rem,1.2vw,1.8rem)]"
          >
            <Logo />
          </a>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-[clamp(1.75rem,2.5vw,3.75rem)]">
              {navLinks.map((l) => (
                <li key={l.href} data-header-item data-reveal="fade">
                  <a
                    href={l.href}
                    className={cn(
                      "group/nav eyebrow relative block overflow-hidden font-semibold",
                      "text-[clamp(0.8125rem,0.703vw,1.05rem)] leading-[1.35] tracking-normal",
                    )}
                  >
                    <span className="block transition-transform duration-500 ease-out-expo group-hover/nav:-translate-y-full">
                      {l.label}
                    </span>
                    <span
                      aria-hidden
                      className="absolute inset-x-0 top-0 block translate-y-full transition-transform duration-500 ease-out-expo group-hover/nav:translate-y-0"
                    >
                      {l.label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2" data-header-item data-reveal="fade">
            <div
              className={cn(
                "flex h-[clamp(2.75rem,2.84vw,4.2rem)] w-[clamp(7.25rem,7.71vw,11.4rem)] items-center rounded-full",
                "px-[clamp(0.375rem,0.42vw,0.6rem)]",
                chip,
              )}
            >
              <a
                href="#shop"
                aria-label={
                  count ? `Shopping bag, ${count} ${count === 1 ? "item" : "items"}` : "Shopping bag"
                }
                className={iconLink}
              >
                <span className="relative">
                  <BagIcon />
                  {count > 0 && (
                    <span
                      aria-hidden
                      className={cn(
                        "absolute -right-2.5 -top-2 grid size-[15px] place-items-center rounded-full text-[9px] font-semibold leading-none transition-colors duration-300",
                        dark ? "bg-paper text-ink" : "bg-ink text-paper",
                      )}
                    >
                      {count}
                    </span>
                  )}
                </span>
              </a>
              <span aria-hidden className="h-[clamp(18px,1.15vw,28px)] w-px bg-current/30" />
              <a href="#newsletter" aria-label="Sign up" className={iconLink}>
                <PersonIcon />
              </a>
            </div>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className={cn("grid size-11 place-items-center rounded-full md:hidden", chip)}
            >
              {open ? (
                <X className="size-5" strokeWidth={1.25} />
              ) : (
                <Menu className="size-5" strokeWidth={1.25} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* mobile menu — display:none while closed, so it is never in the tab order */}
      <nav
        ref={menuRef}
        id="mobile-menu"
        aria-label="Menu"
        data-lenis-prevent
        className="px-page fixed inset-0 z-40 hidden flex-col justify-between gap-8 overflow-y-auto bg-paper pb-8 pt-[clamp(5.5rem,16svh,8rem)] text-ink md:hidden!"
        style={{ clipPath: "inset(0% 0% 100% 0%)" }}
      >
        <ul className="space-y-[clamp(0.1rem,1svh,0.5rem)]">
          {navLinks.map((l) => (
            <li key={l.href} className="overflow-hidden">
              <a
                data-menu-link
                href={l.href}
                onClick={followMenuLink}
                className="display block py-[0.08em] text-[clamp(2.25rem,min(13vw,9svh),3.75rem)]"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <p data-menu-note className="text-sm text-ink-soft">
          Honest formulas. <span className="serif-i text-lg text-ink">Visible results.</span>
        </p>
      </nav>
    </>
  );
}
