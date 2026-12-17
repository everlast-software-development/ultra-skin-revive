import type { Metadata, Viewport } from "next";
import { Figtree, Libre_Caslon_Condensed } from "next/font/google";
import Loader from "@/components/layout/Loader";
import SmoothScroll from "@/components/providers/SmoothScroll";
import { LOADER_BOOT_SCRIPT } from "@/lib/loader-boot";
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
    default: "Ultra Skin Revive — Science-driven beauty care",
    template: "%s · Ultra Skin Revive",
  },
  description:
    "Effective, safe and accessible aesthetic solutions: injectables, devices, makeup and skin care with visible results at smart, affordable prices.",
  keywords: [
    "aesthetic injectables",
    "aesthetic devices",
    "professional makeup",
    "skin care",
    "Dubai",
    "Abu Dhabi",
  ],
  openGraph: {
    title: "Ultra Skin Revive",
    description: "Natural confidence. Science-driven beauty care.",
    type: "website",
    images: ["/images/hero/hero-freckles.webp"],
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
        {/* before the first paint: flag JS (reveal-on-scroll content can start hidden
            without a flash) and, on the first page of a session, raise the loading screen */}
        <script dangerouslySetInnerHTML={{ __html: LOADER_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-paper text-ink">
        <SmoothScroll>
          {/* first in <body>, so it is parsed (and painted) before any of the page */}
          <Loader />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
