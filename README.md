# Ultra Skin Revive

Website for Ultra Skin Revive: aesthetic injectables, devices, makeup and skin care. Built with
**Next.js 16 (App Router)**, **Tailwind CSS v4**, **GSAP 3** (ScrollTrigger, SplitText, DrawSVG,
Draggable, Inertia) and **Lenis** smooth scrolling.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm start       # serve the production build
npm run lint
```

Set `NEXT_PUBLIC_SITE_URL` to the public address when deploying (used for share images and links).

## Pages

| Route              | What                                                            |
| ------------------ | --------------------------------------------------------------- |
| `/`                | landing page: hero, values, the four lines, about, reviews       |
| `/lines/[slug]`    | one line with all its products                                  |
| `/products/[slug]` | product page                                                    |
| `/contact`         | contact details, map and the "Send your question" form          |

## Editing content

- `src/lib/data.ts`: copy, contact details, social links, lines, reviews. Social icons appear as
  soon as their `href` is filled in.
- `src/lib/products.ts`: the catalogue (names, prices, SKUs and texts as on ultraskinrevive.com).
- `public/images/products/<id>.webp` is the portrait crop for cards, `<id>-wide.webp` the whole photo.
- `public/images/brand.webp` is the original logo, `brand-logo.webp` the trimmed one the site uses.

When you replace a photo, give it a new file name: Next.js caches optimised images by name.

## Not connected yet

- **Contact form:** opens the visitor's own email app with the message filled in. Nothing is sent by
  the site itself.
- **Shop:** there is no cart, account or checkout. "Ask about this product" opens the contact form with
  the product as its subject.

## Structure

```
src/
  app/                  routes, fonts, metadata, design tokens (globals.css)
  components/
    layout/             header, footer
    sections/           sections of the landing page
    lines/              the lines on the landing page (phone sliders) and the line pages
    product/            product page
    contact/            contact page
    collection/         product card and draggable rail
    anim/               SplitReveal, Reveal, Parallax, ImageReveal, DrawLine
    ui/                 buttons, links, logo, icons
    providers/          SmoothScroll: Lenis driven by gsap.ticker, synced with ScrollTrigger
  lib/                  data, products, GSAP setup
```

## Motion notes

- Lenis runs on GSAP's ticker, so scroll and ScrollTrigger share one frame loop.
- GSAP plugins are imported only from `@/lib/gsap`.
- All animations respect `prefers-reduced-motion`.
