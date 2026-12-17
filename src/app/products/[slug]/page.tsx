import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MoreProducts from "@/components/product/MoreProducts";
import ProductDetails from "@/components/product/ProductDetails";
import ProductHero from "@/components/product/ProductHero";
import ProductStory from "@/components/product/ProductStory";
import { brand, getLine, getProduct, productHref, products, productsOf, type Product } from "@/lib/data";

// Every product page is a finished file, like the line pages: the build fails if
// anything in it would have to render per request. Reading the slug at the top
// (no loading state, a real 404) is fine then, so the route opts out of the
// shared-shell check.
export const ensureStatic = "navigation";
export const instant = false;

export function generateStaticParams() {
  return products.map(({ id }) => ({ slug: id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = getProduct((await params).slug);
  return product
    ? { title: product.name, description: product.short, openGraph: { images: [product.wide.src] } }
    : {};
}

const absolute = (path: string) =>
  new URL(path, process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").href;

/** schema.org data, only with facts the shop publishes */
const jsonLd = (product: Product) =>
  JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: absolute(product.wide.src),
    brand: { "@type": "Brand", name: brand.name },
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "USD",
      url: absolute(productHref(product.id)),
    },
  }).replace(/</g, "\\u003c");

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const product = getProduct((await params).slug);
  const line = product && getLine(product.line);
  if (!product || !line) notFound();

  // the rest of the line, in order, starting after this product
  const siblings = productsOf(product.line);
  const at = siblings.indexOf(product);
  const others = [...siblings.slice(at + 1), ...siblings.slice(0, at)];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(product) }} />
      <Header mode="solid" />
      <main id="top">
        <ProductHero product={product} line={line} next={others[0]} prev={others[others.length - 1]} />
        <ProductStory product={product} />
        <ProductDetails product={product} line={line} />
        <MoreProducts line={line} products={others.slice(0, 4)} />
      </main>
      <Footer />
    </>
  );
}
