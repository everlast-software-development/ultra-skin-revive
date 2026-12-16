# Ultra Skin Revive

A premium, motion-rich landing page for the Ultra Skin Revive skincare brand, built with
**Next.js 16 (App Router)**, **Tailwind CSS v4**, **GSAP 3** (ScrollTrigger, SplitText,
DrawSVG, Draggable, Inertia) and **Lenis** smooth scrolling.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm start       # serve the production build
npm run lint
```

## Structure

```
src/
  app/
    layout.tsx          fonts (Figtree + Libre Caslon Condensed), metadata, SmoothScroll provider
    page.tsx            composes the sections
    globals.css         design tokens (@theme), type utilities (display / title / serif-i / eyebrow)
  components/
    providers/SmoothScroll.tsx   Lenis driven by gsap.ticker, synced with ScrollTrigger
    layout/Header.tsx            fixed header: transparent over hero, frosted after, hide-on-scroll
    layout/Footer.tsx            newsletter band + footer
    sections/*                   Hero, Values, ExploreIntro, CollectionShowcase, Ethos, Offer, Journal, Connect
    collection/*                 ProductCard + draggable ProductCarousel
    anim/*                       SplitReveal, Reveal, Parallax, ImageReveal, DrawLine
    ui/*                         ArrowButton, CircleLink, PillButton, Tag, Logo, icons
  lib/
    gsap.ts             single place where GSAP plugins are registered (+ custom eases)
    data.ts             all copy: products, values, journal posts, footer links
public/images/          WebP photography generated with Figma AI (Figma file: "Ultra Skin Revive — Site Imagery")
```

## Editing content

All text, products and prices live in `src/lib/data.ts`. Product images are in
`public/images/products/` (1024×1280, background colour matches the card colour).

## Motion notes

- Smooth scroll: Lenis (`lerp 0.085`) runs on GSAP's ticker so scroll and ScrollTrigger share one frame loop.
- All animations respect `prefers-reduced-motion`.
- GSAP plugins are imported only from `@/lib/gsap`.
