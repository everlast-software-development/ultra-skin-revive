"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from "react";
import Image from "next/image";
import { useLenis } from "lenis/react";
import { ArrowDisc } from "@/components/ui/ArrowButton";
import Logo from "@/components/ui/Logo";
import SmartLink from "@/components/ui/SmartLink";
import { brand, lineHref, lines, navLinks, productsOf, type NavLink } from "@/lib/data";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/** Two lines that cross when the menu is open. */
const MenuIcon = ({ open }: { open: boolean }) => {
  const bar = "absolute inset-x-0 h-px bg-current transition-[translate,rotate] duration-500 ease-out-expo";
  return (
    <span aria-hidden className="relative block h-[7px] w-5">
      <span className={cn(bar, "top-0", open && "translate-y-[3px] rotate-45")} />
      <span className={cn(bar, "bottom-0", open && "-translate-y-[3px] -rotate-45")} />
    </span>
  );
};

/* ------------------------------------------------------------------ */
/*  Shared between the headers of two pages                            */
/* ------------------------------------------------------------------ */

/**
 * Every page brings its own header. Following a link out of the menu leaves the
 * menu up until the next page is there; that page's header starts with it open
 * and lifts it.
 */
let carried = false;
/** The bar drops in on the first page of a visit only. */
let introduced = false;

/** Effects run twice in a row in development: forget things a frame later. */
const nextFrame = (fn: () => void) => void requestAnimationFrame(fn);

/**
 * Path of the page this header belongs to. Not usePathname(): that counts as URL
 * data, which would keep every page with a [slug] from having a static shell.
 */
const noStore = () => () => {};
const usePath = () => useSyncExternalStore(noStore, () => window.location.pathname, () => "");

/** Contact has its own pill in the bar, so it is not repeated between the links. */
const CONTACT = "/contact";
const barLinks = navLinks.filter((l) => l.href !== CONTACT);

const countLabel = (n: number) => `${n} ${n === 1 ? "product" : "products"}`;

const navText = "eyebrow text-[clamp(0.8125rem,0.703vw,1.05rem)] font-semibold leading-[1.35] tracking-normal";

/** Nav label that rolls over on hover. */
function RollingLabel({ children }: { children: string }) {
  return (
    <span className={cn("relative block overflow-hidden", navText)}>
      <span className="block transition-transform duration-500 ease-out-expo group-hover/nav:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 block translate-y-full transition-transform duration-500 ease-out-expo group-hover/nav:translate-y-0"
      >
        {children}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  "Lines" dropdown (from md up)                                      */
/* ------------------------------------------------------------------ */

type LinesMenuProps = {
  link: NavLink;
  pathname: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/**
 * A disclosure button with a white panel: the four lines, each with its photo.
 * Opens on hover, on keyboard focus and on click. Esc or leaving it closes it.
 */
function LinesMenu({ link, pathname, open, onOpenChange }: LinesMenuProps) {
  const root = useRef<HTMLLIElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const timer = useRef<number>(undefined);
  /** opened by merely pointing at it: the click that follows must not close it again */
  const byHover = useRef(false);
  /** focus is being handed back to the button: don't take it for a visit */
  const handingBack = useRef(false);
  const panelId = useId();

  const show = () => {
    window.clearTimeout(timer.current);
    onOpenChange(true);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    byHover.current = false;
    onOpenChange(false);
  };
  // a moment of grace, so a diagonal move towards the panel doesn't lose it
  const hideSoon = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(hide, 240);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  useGSAP(
    () => {
      tl.current = gsap
        .timeline({ paused: true })
        .set(panel.current, { visibility: "visible" }, 0)
        // the sides and the foot reach past the edge to leave room for the shadow
        .fromTo(
          panel.current,
          { clipPath: "inset(0% -10% 100% -10%)" },
          { clipPath: "inset(0% -10% -20% -10%)", duration: 0.8, ease: "reviveInOut" },
          0,
        )
        .fromTo("[data-line-photo]", { scale: 1.3 }, { scale: 1, duration: 1.3, stagger: 0.05 }, 0.12)
        .fromTo("[data-line-text]", { yPercent: 115 }, { yPercent: 0, duration: 0.9, stagger: 0.05 }, 0.34);
      return () => {
        tl.current = null;
      };
    },
    { scope: root },
  );

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    const reduce = prefersReducedMotion();
    if (open) t.timeScale(reduce ? 100 : 1).play();
    else if (t.progress() > 0) t.timeScale(reduce ? 100 : 2.4).reverse();
  }, [open]);

  return (
    <li
      ref={root}
      className="flex h-full items-center"
      onPointerEnter={(e) => {
        if (e.pointerType === "touch") return;
        if (!open) byHover.current = true;
        show();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") hideSoon();
      }}
      onFocus={(e) => {
        if (handingBack.current || !e.target.matches(":focus-visible")) return;
        show();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) hide();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          hide();
          handingBack.current = true;
          button.current?.focus();
          handingBack.current = false;
        } else if (e.key === "ArrowDown" && e.target === button.current) {
          e.preventDefault();
          show();
          // the panel becomes focusable when its timeline starts
          nextFrame(() => nextFrame(() => panel.current?.querySelector("a")?.focus()));
        }
      }}
    >
      {/* the intro moves the button, not the <li>: a transform there would trap the panel */}
      <button
        ref={button}
        type="button"
        data-header-item
        data-reveal="fade"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          if (open && !byHover.current) hide();
          else show();
          byHover.current = false;
        }}
        className="group/nav flex h-11 cursor-pointer items-center gap-[0.45em]"
      >
        <RollingLabel>{link.label}</RollingLabel>
        <svg
          viewBox="0 0 9 5"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.3}
          aria-hidden
          className={cn(
            "w-[clamp(7px,0.44vw,10px)] transition-[rotate] duration-500 ease-out-expo",
            open && "rotate-180",
          )}
        >
          <path d="M.6.6 4.5 4.2 8.4.6" />
        </svg>
      </button>

      <div
        ref={panel}
        id={panelId}
        className={cn(
          "invisible absolute left-1/2 top-full w-[clamp(42rem,50vw,66rem)] -translate-x-1/2",
          "rounded-[clamp(10px,0.63vw,14px)] bg-paper text-ink shadow-[0_2rem_4rem_-1.5rem_rgb(0_0_0/0.28)]",
          "p-[clamp(0.75rem,0.84vw,1.25rem)]",
          // keeps the pointer inside on its way down
          "before:absolute before:inset-x-0 before:bottom-full before:h-3",
        )}
        style={{ clipPath: "inset(0% -10% 100% -10%)" }}
      >
        <ul className="grid grid-cols-4 gap-[clamp(0.5rem,0.63vw,0.9rem)]">
          {lines.map((line) => {
            const href = lineHref(line.slug);
            const current = pathname === href;
            return (
              <li key={line.slug}>
                <SmartLink
                  href={href}
                  onClick={hide}
                  aria-current={current ? "page" : undefined}
                  className="group/arrow block rounded-[clamp(6px,0.42vw,10px)]"
                >
                  <span className="relative block aspect-[4/5] overflow-hidden rounded-[clamp(6px,0.42vw,10px)] bg-taupe">
                    <span data-line-photo className="absolute inset-0 block">
                      <Image
                        src={line.card.src}
                        alt=""
                        fill
                        sizes="(min-width: 1344px) 12vw, 10rem"
                        style={{ objectPosition: line.card.position }}
                        className="object-cover transition-[scale] duration-[1200ms] ease-out-expo group-hover/arrow:scale-105"
                      />
                    </span>
                    <ArrowDisc
                      variant="light"
                      size="sm"
                      direction="up-right"
                      className={cn(
                        "absolute! bottom-2 right-2 scale-50 opacity-0 transition-[opacity,scale] duration-500 ease-out-expo",
                        "group-hover/arrow:scale-100 group-hover/arrow:opacity-100",
                        "group-focus-visible/arrow:scale-100 group-focus-visible/arrow:opacity-100",
                      )}
                    />
                  </span>
                  <span className="block overflow-hidden px-1 pb-1 pt-[clamp(0.65rem,0.73vw,1.1rem)]">
                    <span data-line-text className="block">
                      <span
                        className={cn(
                          "block text-[clamp(0.875rem,0.94vw,1.25rem)] leading-[1.2]",
                          current && "underline decoration-1 underline-offset-[0.2em]",
                        )}
                      >
                        {line.name}
                      </span>
                      <span className="mt-0.5 block text-[clamp(0.8125rem,0.78vw,1.05rem)] leading-[1.3] text-ink-soft">
                        {countLabel(productsOf(line.slug).length)}
                      </span>
                    </span>
                  </span>
                </SmartLink>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/*  Header                                                             */
/* ------------------------------------------------------------------ */

/**
 * Fixed header.
 * - mode "hero" (a dark photo under it): at the top transparent with white text
 *   and a white "Contact" pill; further down a plain white bar, dark text, dark pill.
 * - mode "solid" (a light page under it): dark from the start, and the white bar
 *   only appears once there is content passing beneath it.
 * - Hides while scrolling down, slides back on scroll up. Anchor links keep it
 *   out of the way until the visitor scrolls again, so it never sweeps over the
 *   page or covers the section they asked for.
 * - From `md`: "Lines" opens a panel with the four lines.
 * - Below `md`: full-screen menu with staggered links; the page behind is
 *   scroll-locked and inert while it is open.
 */
export default function Header({ mode = "hero" }: { mode?: "hero" | "solid" }) {
  const ref = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const pathname = usePath();
  const onLight = mode === "solid";
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  /** the white menu is (still) behind the bar */
  const [covered, setCovered] = useState(false);
  const [linesOpen, setLinesOpen] = useState(false);
  const menuId = useId();

  /* ------------------------------------------------ hide / show on scroll */
  const lastY = useRef(0);
  /** true from the click on an in-page link until the visitor scrolls again */
  const anchored = useRef(false);

  const track = (scroll: number) => {
    const vh = window.innerHeight;
    const dy = scroll - lastY.current;
    if (!anchored.current && Math.abs(dy) <= 6 && scroll > 1) return;
    lastY.current = scroll;
    // hero: the bar stays put until the headline is about to slide under the nav;
    // light pages: it makes way at once, their title starts right below it
    const past = scroll > (onLight ? 8 : Math.max(72, vh * 0.18));
    const show = !past || (dy < 0 && !anchored.current);
    setHidden(!show);
    if (!show) setLinesOpen(false);
    // Clear only at the top; called back further down it is a white bar, so the
    // nav never sits on the content. Going down it leaves as it is and changes
    // once out of sight.
    if (!past || (anchored.current && scroll < vh)) setScrolled(false);
    else if (show || scroll > vh) setScrolled(true);
  };

  const lenis = useLenis(({ scroll }) => track(scroll));

  useEffect(() => {
    const onClick = (e: globalThis.MouseEvent) => {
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
      // Start counting from the top: a page opened part-way down (reload, back,
      // "/#about" from elsewhere) keeps the bar out of the way. A frame later,
      // because the router is only now moving the new page to its place.
      lastY.current = 0;
      const id = requestAnimationFrame(() => {
        introduced = true;
        lastY.current = 0;
        track(window.scrollY);
      });
      const items = "[data-header-item]";
      if (introduced || prefersReducedMotion()) gsap.set(items, { autoAlpha: 1 });
      else {
        gsap.fromTo(
          items,
          { y: -24, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 1.2, stagger: 0.08, delay: 0.35 },
        );
      }
      return () => cancelAnimationFrame(id);
    },
    { scope: ref },
  );

  /* ------------------------------------------------- the page under the menu */

  // A page left behind is kept in memory: nothing may still be open on return.
  useLayoutEffect(
    () => () => {
      setOpen(false);
      setCovered(false);
      setLinesOpen(false);
    },
    [],
  );

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    return () => lenis?.start();
  }, [open, lenis]);

  /** A link inside the menu (or the logo above it) was followed. */
  const follow = (e: MouseEvent<HTMLElement>) => {
    const link = e.target instanceof Element ? e.target.closest("a") : null;
    if (!link || link.origin !== window.location.origin) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.pathname === window.location.pathname) {
      // unlock before Lenis handles this same click, or it ignores the link
      lenis?.start();
      setOpen(false);
      return;
    }
    carried = true;
    // the next page never came: give this one back
    window.setTimeout(() => {
      if (!carried) return;
      carried = false;
      setOpen(false);
    }, 6000);
  };

  /* --------------------------------------------------------- mobile menu */
  useGSAP(
    () => {
      const el = menuRef.current;
      const tl = gsap
        .timeline({
          paused: true,
          onReverseComplete: () => {
            gsap.set(el, { display: "none" });
            setCovered(false);
          },
        })
        .fromTo(
          el,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "reviveInOut" },
          0,
        )
        .fromTo("[data-menu-link]", { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.05 }, 0.25)
        .fromTo("[data-menu-note]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 0.7);
      menuTl.current = tl;

      if (carried) {
        nextFrame(() => (carried = false));
        setCovered(true);
        gsap.set(el, { display: "flex" });
        tl.progress(1)
          .timeScale(prefersReducedMotion() ? 100 : 1.6)
          .reverse();
      }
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
      if (tl.progress() > 0 && !tl.reversed()) tl.timeScale(reduce ? 100 : 1.6).reverse();
      return;
    }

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
  }, [open]);

  const toggleMenu = () => {
    if (!open) setCovered(true);
    setOpen(!open);
  };

  const dark = onLight || scrolled || covered;
  const chip = cn(
    "transition-colors duration-200",
    dark ? "bg-[#333] text-paper" : "bg-paper text-[#333]",
  );
  const current = (href: string) => (pathname === href ? "page" : undefined);

  return (
    <>
      <header
        ref={ref}
        className={cn(
          "fixed inset-x-0 top-0 z-50 [--bar:clamp(4.5rem,4.583vw,6.75rem)]",
          // Tailwind's translate-* sets the `translate` property, not `transform`
          "transition-[translate,background-color,color,box-shadow] duration-[500ms,200ms,200ms,200ms] ease-out-expo",
          // keyboard focus always brings it back
          hidden && !open
            ? "-translate-y-[calc(100%+0.75rem)] has-[:focus-visible]:translate-y-0"
            : "translate-y-0",
          scrolled && !covered
            ? "bg-paper shadow-[0_2px_6px_rgb(0_0_0/0.045)]"
            : "bg-transparent shadow-none",
          dark ? "text-ink" : "text-paper",
        )}
      >
        <div className="px-page flex h-(--bar) items-center justify-between">
          <SmartLink
            href="/"
            data-header-item
            data-reveal="fade"
            aria-label="Ultra Skin Revive — home"
            aria-current={current("/")}
            onClick={(e) => {
              if (open) follow(e);
            }}
            className="rounded-sm"
          >
            <Logo className="h-[clamp(2.75rem,2.9vw,4rem)]!" />
          </SmartLink>

          <nav aria-label="Primary" className="hidden h-full md:block">
            <ul className="flex h-full items-center gap-[clamp(1.75rem,2.5vw,3.75rem)]">
              {barLinks.map((l) =>
                l.children ? (
                  <LinesMenu
                    key={l.href}
                    link={l}
                    pathname={pathname}
                    open={linesOpen}
                    onOpenChange={setLinesOpen}
                  />
                ) : (
                  <li key={l.href} data-header-item data-reveal="fade">
                    <SmartLink
                      href={l.href}
                      aria-current={current(l.href)}
                      className="group/nav flex h-11 items-center"
                    >
                      <RollingLabel>{l.label}</RollingLabel>
                    </SmartLink>
                  </li>
                ),
              )}
            </ul>
          </nav>

          {/* from md: the way to the contact page; on phones the menu takes this place */}
          <SmartLink
            href={CONTACT}
            data-header-item
            data-reveal="fade"
            aria-current={current(CONTACT)}
            className={cn(
              "group/nav hidden h-[clamp(2.75rem,2.84vw,4.2rem)] w-[clamp(7.25rem,7.71vw,11.4rem)] items-center justify-center rounded-full md:flex",
              chip,
            )}
          >
            <RollingLabel>Contact</RollingLabel>
          </SmartLink>
          <button
            ref={toggleRef}
            type="button"
            data-header-item
            data-reveal="fade"
            onClick={toggleMenu}
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "Close menu" : "Open menu"}
            className={cn("grid size-11 shrink-0 cursor-pointer place-items-center rounded-full md:hidden", chip)}
          >
            <MenuIcon open={open} />
          </button>
        </div>
      </header>

      {/* mobile menu — display:none while closed, so it is never in the tab order */}
      <nav
        ref={menuRef}
        id={menuId}
        aria-label="Menu"
        data-lenis-prevent
        onClick={follow}
        className={cn(
          "px-page fixed inset-0 z-40 hidden flex-col justify-between gap-6 overflow-y-auto bg-paper text-ink md:hidden!",
          "pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[clamp(5.25rem,14svh,8.5rem)]",
        )}
        style={{ clipPath: "inset(0% 0% 100% 0%)" }}
      >
        <ul className="space-y-[clamp(0rem,0.9svh,0.6rem)]">
          {navLinks.map((l) => (
            <li key={l.href}>
              <span className="block overflow-hidden">
                <SmartLink
                  data-menu-link
                  href={l.href}
                  aria-current={current(l.href)}
                  className="display block py-[0.08em] text-[clamp(2.25rem,min(13vw,7.8svh),4rem)]"
                >
                  {l.label}
                </SmartLink>
              </span>
              {l.children && (
                <ul className="pb-[clamp(0.35rem,1.2svh,1rem)] pt-[clamp(0.1rem,0.5svh,0.5rem)]">
                  {lines.map((line) => (
                    <li key={line.slug} className="overflow-hidden">
                      <SmartLink
                        data-menu-link
                        href={lineHref(line.slug)}
                        aria-current={current(lineHref(line.slug))}
                        className="group/sub flex h-11 items-center gap-2.5"
                      >
                        <span className="serif-i text-[1.625rem] leading-none underline decoration-transparent decoration-1 underline-offset-[0.14em] group-aria-[current=page]/sub:decoration-current">
                          {line.name}
                        </span>
                        <span className="text-[0.8125rem] tabular-nums text-ink-soft">
                          <span aria-hidden>{productsOf(line.slug).length}</span>
                          <span className="sr-only">{countLabel(productsOf(line.slug).length)}</span>
                        </span>
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        <div data-menu-note className="flex flex-wrap items-center justify-between gap-x-6 border-t border-line pt-2">
          <a
            href={`mailto:${brand.email}`}
            className="flex min-h-11 items-center text-[0.9375rem] underline decoration-1 underline-offset-[0.2em]"
          >
            {brand.email}
          </a>
          <p className="serif-i text-xl leading-none">Natural confidence.</p>
        </div>
      </nav>
    </>
  );
}
