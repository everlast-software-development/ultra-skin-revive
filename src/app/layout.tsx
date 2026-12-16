import type { Metadata, Viewport } from "next";
import { Figtree, Libre_Caslon_Condensed } from "next/font/google";
import SmoothScroll from "@/components/providers/SmoothScroll";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const caslon = Libre_Caslon_Condensed({
  variable: "--font-caslon",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  adjustFontFallback: false, // Next has no override metrics for this family
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Ultra Skin Revive — Honest skincare that truly works",
    template: "%s · Ultra Skin Revive",
  },
  description:
    "Clean, conscious, high-performance skincare. Fully disclosed formulas with proven botanical actives — kind to your skin and the planet.",
  keywords: ["skincare", "clean beauty", "serum", "botanical", "vegan skincare"],
  openGraph: {
    title: "Ultra Skin Revive",
    description: "Clean, conscious, high-performance skincare.",
    type: "website",
    images: ["/images/hero/hero-serum.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${caslon.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* flag JS early so reveal-on-scroll content can start hidden without a flash */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
      </head>
      <body className="min-h-dvh bg-paper text-ink">
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
