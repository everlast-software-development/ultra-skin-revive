"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent,
  type SubmitEvent,
} from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { brand, footerColumns } from "@/lib/data";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Muted grey that still passes WCAG AA on white (ink-mute #9a9a9a is only 2.8:1). */
const MUTED = "text-[#767676]";

/** Small print: 14px at 1920, never below 13px. */
const SMALL = "text-[clamp(0.8125rem,0.73vw,1.05rem)] leading-[1.13]";

/** Photo band: how much slower than the page the picture moves (measured: 0.78×). */
const BAND_DRIFT = 0.22;
/** Newsletter card: how much faster than the page it rises (measured: 1.233×). */
const CARD_LEAD = 0.233;

/** Invisible padding around a text link, so it is easy to tap without moving anything. */
const HIT_AREA = "relative before:absolute before:-inset-x-1 before:-inset-y-1.5 before:content-['']";

/** Hairline underline that wipes in from the left on hover and exits to the right. */
const SLIDE_UNDERLINE = cn(
  "bg-[image:linear-gradient(currentColor,currentColor)] bg-no-repeat pb-[0.12em]",
  "bg-[length:0%_1px] bg-[position:100%_100%]",
  "transition-[background-size] duration-500 ease-out-expo",
  "hover:bg-[length:100%_1px] hover:bg-[position:0%_100%]",
  "focus-visible:bg-[length:100%_1px] focus-visible:bg-[position:0%_100%]",
);

const legalLinks = [
  { label: "Privacy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
  { label: "Credits", href: "#credits" },
] as const;

const isExternal = (href: string) => /^https?:\/\//.test(href);

/* ------------------------------------------------------------------ */
/*  Subscribe button: disc + underlined label, one control             */
/* ------------------------------------------------------------------ */

/** Long, thin diagonal arrow with a small head. */
function SubscribeArrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 17 17"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.1}
      aria-hidden
      className={cn(
        "col-start-1 row-start-1 size-[clamp(14px,0.885vw,22px)]",
        "transition-[translate,opacity] duration-700 ease-out-expo",
        className,
      )}
    >
      <path d="M.6 16.4 16 1M11.4 1H16v4.6" />
    </svg>
  );
}

/**
 * Hover (anywhere on the disc or its label): the disc turns white and grows,
 * the label brightens, the arrow slides through, and the whole group leans
 * towards the cursor.
 */
function SubscribeButton() {
  const ref = useRef<HTMLButtonElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      if (window.matchMedia("(hover: none)").matches) return;

      const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3" });
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.22);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.22);
      };
      const leave = () => {
        xTo(0);
        yTo(0);
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    },
    { scope: ref },
  );

  return (
    <button
      ref={ref}
      type="submit"
      className={cn(
        "group/sub flex flex-col items-center gap-[clamp(0.75rem,0.83vw,1.25rem)] px-[clamp(1rem,1.25vw,2rem)]",
        "outline-hidden",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "grid size-[clamp(4.75rem,5.42vw,8rem)] place-items-center overflow-hidden rounded-full bg-[#787878] text-paper",
          "transition-[background-color,color,scale] duration-500 ease-out-expo",
          "group-hover/sub:scale-110 group-hover/sub:bg-paper group-hover/sub:text-ink group-active/sub:scale-100",
          "group-focus-visible/sub:bg-paper group-focus-visible/sub:text-ink",
          "group-focus-visible/sub:outline-2 group-focus-visible/sub:outline-offset-4 group-focus-visible/sub:outline-paper",
        )}
      >
        <SubscribeArrow className="group-hover/sub:translate-x-[320%] group-hover/sub:-translate-y-[320%] group-hover/sub:opacity-0" />
        <SubscribeArrow className="-translate-x-[320%] translate-y-[320%] opacity-0 group-hover/sub:translate-x-0 group-hover/sub:translate-y-0 group-hover/sub:opacity-100" />
      </span>
      <span
        className={cn(
          "eyebrow text-[clamp(0.875rem,0.9vw,1.3rem)] tracking-normal text-paper/65",
          "underline decoration-1 underline-offset-[3px]",
          "transition-colors duration-300 group-hover/sub:text-paper group-focus-visible/sub:text-paper",
        )}
      >
        Subscribe
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Newsletter form (client-side only — no network request)            */
/* ------------------------------------------------------------------ */

function NewsletterForm() {
  const inputId = useId();
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);
  const hasSubmitted = useRef(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // Keep keyboard / screen-reader focus somewhere meaningful when the
  // form swaps for the success message (and back).
  useEffect(() => {
    if (done) successRef.current?.focus({ preventScroll: true });
    else if (hasSubmitted.current) inputRef.current?.focus({ preventScroll: true });
  }, [done]);

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = email.trim();
    const message = !value
      ? "Please enter your email address."
      : !EMAIL_RE.test(value)
        ? "That email doesn’t look quite right."
        : null;

    if (message) {
      setError(message);
      inputRef.current?.focus({ preventScroll: true });
      return;
    }
    setError(null);
    hasSubmitted.current = true;
    setDone(true);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    if (error) setError(null);
  };

  const reset = () => {
    setEmail("");
    setDone(false);
  };

  return (
    // both states share one grid cell, so the card keeps its height when they swap
    <div className="grid w-full">
      {/* form layer */}
      <form
        noValidate
        onSubmit={handleSubmit}
        inert={done}
        aria-label="Newsletter sign-up"
        className={cn(
          "col-start-1 row-start-1 flex w-full flex-col items-center",
          "transition-[opacity,translate] duration-700 ease-out-expo",
          done ? "pointer-events-none -translate-y-3 opacity-0" : "translate-y-0 opacity-100",
        )}
      >
        <div className="relative w-full">
          <label htmlFor={inputId} className="sr-only">
            Email address
          </label>
          <input
            ref={inputRef}
            id={inputId}
            type="email"
            name="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            required
            placeholder="Enter your email"
            value={email}
            onChange={handleChange}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              "block h-[clamp(3rem,3.18vw,4.75rem)] w-full rounded-full border border-paper/50 bg-transparent",
              "px-[clamp(1.1rem,1.1vw,1.75rem)] text-left text-paper caret-paper",
              // 16px on touch layouts: anything smaller makes iOS zoom in on focus
              "text-base lg:text-[clamp(0.8125rem,0.86vw,1.3rem)]",
              "outline-hidden transition-[border-color,background-color,box-shadow] duration-500 ease-out-expo",
              "placeholder:text-[0.875rem] placeholder:font-medium placeholder:uppercase placeholder:text-paper/60 lg:placeholder:text-[1em]",
              "hover:border-paper/80 focus:border-paper focus:bg-paper/[0.04] focus-visible:shadow-[0_0_0_1px_var(--color-paper)]",
              "aria-[invalid=true]:border-[#f2b8b5] aria-[invalid=true]:focus-visible:shadow-[0_0_0_1px_#f2b8b5]",
              "autofill:shadow-[inset_0_0_0_100px_#232323] autofill:[-webkit-text-fill-color:var(--color-paper)]",
            )}
          />
          {/* absolutely placed so an error never shifts the layout */}
          <p
            id={errorId}
            role="alert"
            className="absolute inset-x-0 top-full mt-[clamp(0.4rem,0.6vw,0.9rem)] px-[clamp(1.1rem,1.1vw,1.75rem)] text-left text-[clamp(0.8125rem,0.78vw,1.1rem)] leading-tight text-[#f2b8b5]"
          >
            {error}
          </p>
        </div>

        <div className="mt-[clamp(2.5rem,3.36vw,5rem)]">
          <SubscribeButton />
        </div>
      </form>

      {/* success layer */}
      <div className="col-start-1 row-start-1 self-center">
        {done && (
          <div
            className={cn(
              "flex flex-col items-center gap-[clamp(0.75rem,1.1vw,1.6rem)]",
              "translate-y-0 opacity-100 transition-[opacity,translate] delay-150 duration-1000 ease-out-expo",
              "starting:translate-y-4 starting:opacity-0",
            )}
          >
            <span
              aria-hidden
              className="grid size-[clamp(3rem,3.75vw,5.5rem)] place-items-center rounded-full bg-paper text-ink"
            >
              <Check strokeWidth={1.25} className="size-[clamp(20px,1.35vw,32px)]" />
            </span>
            <p
              ref={successRef}
              tabIndex={-1}
              className="serif-i text-[clamp(1.6rem,2.1vw,3rem)] leading-[1.05] outline-hidden"
            >
              You’re on the list —
              <br />
              welcome to the ritual.
            </p>
            <button
              type="button"
              onClick={reset}
              className="rounded-full px-2 py-1 text-[clamp(0.8125rem,0.78vw,1.1rem)] leading-tight text-paper/65 underline decoration-1 underline-offset-[3px] transition-colors duration-300 hover:text-paper"
            >
              Use another email
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Footer                                                             */
/* ------------------------------------------------------------------ */

/** Little "Coming soon" flag shown above a link whose page doesn't exist yet. */
function SoonFlag({ show, className }: { show: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute bottom-full z-10 mb-1.5 whitespace-nowrap rounded-full bg-ink px-3 py-1.5",
        "text-[0.8125rem] leading-none text-paper no-underline",
        "transition-[opacity,translate] duration-500 ease-out-expo",
        show ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0",
        className,
      )}
    >
      Coming soon
    </span>
  );
}

/**
 * Site footer:
 * - full-bleed product flat-lay band that drifts slower than the page,
 * - dark "Hear more from us" newsletter card overlapping the band
 *   (desktop: rises faster than the page, like the reference),
 * - link columns, wordmark, tagline and legal row.
 */
export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const soonTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [soon, setSoon] = useState<{ href: string; label: string } | null>(null);

  useEffect(() => () => clearTimeout(soonTimer.current), []);

  /** In-page links whose target isn't on the page (yet) say so instead of doing nothing. */
  const handleLink = (e: MouseEvent<HTMLAnchorElement>, href: string, label: string) => {
    if (!href.startsWith("#") || document.getElementById(href.slice(1))) return;
    e.preventDefault();
    e.stopPropagation(); // Lenis would look for the missing anchor
    clearTimeout(soonTimer.current);
    setSoon({ href, label });
    soonTimer.current = setTimeout(() => setSoon(null), 2600);
  };

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: "(min-width: 1024px)",
          motion: "(prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const c = ctx.conditions;
          if (!c?.motion) return;

          // 1 — photo band: the picture moves at 0.78× page speed. Centred when the
          //     band is, so the layer (see --photo-h) covers it all the way through.
          const band = q<HTMLElement>("[data-band]")[0];
          const drift = () => ((window.innerHeight + band.offsetHeight) * BAND_DRIFT) / 2;
          gsap.fromTo(
            q("[data-band-img]"),
            { y: () => -drift() },
            {
              y: drift,
              ease: "none",
              scrollTrigger: {
                trigger: band,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );

          if (c.desktop) {
            // 2 — desktop: the card is a solid panel that overtakes the page (1.233×)
            //     and lands exactly in its layout position when the page bottoms out
            gsap.fromTo(
              q("[data-card-wrap]"),
              { y: () => el.offsetHeight * CARD_LEAD },
              {
                y: 0,
                ease: "none",
                scrollTrigger: {
                  trigger: el,
                  start: "top bottom",
                  end: "bottom bottom",
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              },
            );
          } else {
            // 3 — stacked layouts have no overtaking card: its contents cascade in instead
            gsap.from(q("[data-card-item]"), {
              y: 28,
              autoAlpha: 0,
              duration: 1.2,
              stagger: 0.09,
              scrollTrigger: { trigger: q("[data-card-wrap]")[0], start: "top 80%", once: true },
            });
          }
        },
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <footer
      ref={root}
      className={cn(
        "relative overflow-clip bg-paper text-ink",
        "[--band-h:clamp(22rem,45.85vw,90svh)]",
        // tall enough to cover the band at both ends of its drift
        "[--photo-h:max(calc(var(--band-h)*1.3),calc(var(--band-h)*0.78+22lvh+2.5rem))]",
      )}
    >
      {/* ---------------- photo band ---------------- */}
      <div data-band className="relative h-(--band-h) overflow-hidden bg-lilac">
        <div
          data-band-img
          className="absolute inset-x-0 top-[calc((var(--band-h)-var(--photo-h))/2)] h-(--photo-h) will-change-transform"
        >
          <Image
            src="/images/newsletter/newsletter-flatlay.webp"
            alt="Amber glass jars and bottles with rose-gold lids beside lilac Ultra boxes, arranged on a lilac surface"
            fill
            sizes="(min-width: 1024px) 110vw, (min-width: 640px) 130vw, 220vw"
            className="object-cover"
          />
        </div>
      </div>

      <div className="px-page relative">
        <div className="grid gap-y-14 sm:gap-y-16 lg:grid-cols-[minmax(0,1fr)_37.09vw] lg:gap-x-[3vw] lg:gap-y-0">
          {/* ---------------- newsletter card ---------------- */}
          <div
            data-card-wrap
            className="relative z-10 -mt-16 sm:-mt-24 lg:col-start-2 lg:row-start-1 lg:mt-[calc(var(--band-h)*-0.627)] lg:self-start lg:will-change-transform"
          >
            <section
              id="newsletter"
              aria-labelledby="newsletter-title"
              className={cn(
                "flex flex-col items-center bg-[#232323] text-center text-paper",
                "px-6 pb-10 pt-14 sm:px-10 sm:pb-12 sm:pt-20",
                "lg:px-[3.33vw] lg:pb-[2.5vw] lg:pt-[4.69vw]",
              )}
            >
              <h2
                id="newsletter-title"
                data-card-item
                className="display text-[clamp(2.4rem,10.5vw,3.75rem)] leading-[0.838] tracking-[0.008em] lg:text-[3.86vw]"
              >
                Hear more
                <br />
                from us
              </h2>

              <p
                data-card-item
                className="mt-[clamp(1.1rem,1.82vw,2.75rem)] max-w-[17em] text-[clamp(0.875rem,0.885vw,1.3rem)] leading-[1.2] text-paper/65 lg:leading-[1.12]"
              >
                Skincare tips, early access and new launches — straight to your inbox.
              </p>

              <div data-card-item className="mt-[clamp(2rem,3.4vw,5rem)] w-full max-w-[26rem] lg:max-w-none">
                <NewsletterForm />
              </div>

              <hr
                data-card-item
                className="mt-[clamp(2.5rem,5.16vw,7.5rem)] w-full max-w-[26rem] border-paper/45 lg:max-w-none"
              />

              <p
                data-card-item
                className={cn("mt-[clamp(1.75rem,3.28vw,4.75rem)] max-w-[20em] text-paper/55", SMALL)}
              >
                No spam — only thoughtful notes to help you glow. Unsubscribe anytime.
              </p>
            </section>
          </div>

          {/* ---------------- link columns ---------------- */}
          <nav
            aria-label="Footer"
            className={cn(
              "grid grid-cols-2 content-start gap-x-6 gap-y-10 sm:grid-cols-3",
              "lg:col-start-1 lg:row-start-1 lg:grid-cols-[12.36vw_12.36vw_auto] lg:gap-x-0 lg:pt-[3.33vw]",
            )}
          >
            {footerColumns.map((col, i) => (
              <div key={col.title} className={cn(i === footerColumns.length - 1 && "col-span-2 sm:col-span-1")}>
                <h2 className={cn("eyebrow text-[clamp(0.8125rem,0.7vw,1.05rem)] tracking-normal", MUTED)}>{col.title}</h2>
                <ul className="mt-[clamp(0.75rem,0.82vw,1.25rem)] space-y-[clamp(0.6rem,0.625vw,0.95rem)] text-[clamp(1rem,0.98vw,1.4rem)] leading-[1.35]">
                  {col.links.map((link) => {
                    const external = isExternal(link.href);
                    return (
                      <li key={link.href} className="relative">
                        <SoonFlag show={soon?.href === link.href} className="left-0" />
                        <a
                          href={link.href}
                          {...(external
                            ? { target: "_blank", rel: "noopener noreferrer" }
                            : { onClick: (e) => handleLink(e, link.href, link.label) })}
                          className={cn("text-ink", HIT_AREA, SLIDE_UNDERLINE)}
                        >
                          {link.label}
                          {external && <span className="sr-only"> (opens in a new tab)</span>}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* ---------------- wordmark + legal ---------------- */}
        <div className="mt-20 pb-8 sm:mt-24 lg:mt-[7.7vw] lg:pb-[3.05vw]">
          <a
            href="#top"
            aria-label={`${brand.name} — back to top`}
            className="inline-block text-[clamp(1.6rem,1.54vw,2.4rem)] leading-none transition-opacity duration-300 hover:opacity-70"
          >
            <Logo />
          </a>
          <p className={cn("mt-3 lg:mt-[0.8vw]", SMALL, MUTED)}>
            {brand.tagline}
            <br />
            {brand.subTagline}
          </p>
          <div
            className={cn(
              "mt-8 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between lg:mt-[1.65vw]",
              SMALL,
            )}
          >
            <p>© 2026 {brand.name}. All rights reserved.</p>
            <nav aria-label="Legal">
              <ul className={cn("flex flex-wrap items-center gap-x-6 gap-y-2 lg:gap-x-[1.67vw]", MUTED)}>
                {legalLinks.map((l) => (
                  <li key={l.href} className="relative">
                    <SoonFlag show={soon?.href === l.href} className="left-0 sm:left-auto sm:right-0" />
                    <a
                      href={l.href}
                      onClick={(e) => handleLink(e, l.href, l.label)}
                      className={cn(
                        "underline decoration-1 underline-offset-[3px] transition-colors duration-300 hover:text-ink",
                        HIT_AREA,
                      )}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>

      <p role="status" className="sr-only">
        {soon ? `${soon.label}: this page is coming soon.` : ""}
      </p>
    </footer>
  );
}
