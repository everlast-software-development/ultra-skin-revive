import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LineGrid from "@/components/lines/LineGrid";
import LineHero from "@/components/lines/LineHero";
import LineSwitcher from "@/components/lines/LineSwitcher";
import { getLine, lines } from "@/lib/data";

// All four pages are finished files: the build fails if anything in them would
// have to render per request. Reading the slug at the top (no loading state, a
// real 404) is fine then, so the route opts out of the shared-shell check.
export const ensureStatic = "navigation";
export const instant = false;

export function generateStaticParams() {
  return lines.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/lines/[slug]">): Promise<Metadata> {
  const line = getLine((await params).slug);
  return line ? { title: line.name, description: line.intro } : {};
}

export default async function LinePage({ params }: PageProps<"/lines/[slug]">) {
  const line = getLine((await params).slug);
  if (!line) notFound();
  return (
    <>
      <Header mode="solid" />
      <main id="top">
        <LineHero line={line} />
        <LineGrid line={line} />
        <LineSwitcher current={line.slug} />
      </main>
      <Footer />
    </>
  );
}
