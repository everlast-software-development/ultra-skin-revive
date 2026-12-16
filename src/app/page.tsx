import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import Values from "@/components/sections/Values";
import ExploreIntro from "@/components/sections/ExploreIntro";
import CollectionShowcase from "@/components/sections/CollectionShowcase";
import Ethos from "@/components/sections/Ethos";
import Offer from "@/components/sections/Offer";
import Journal from "@/components/sections/Journal";
import Connect from "@/components/sections/Connect";
import { collections } from "@/lib/data";

export default function Home() {
  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <Values />
        <ExploreIntro />
        <div id="shop">
          {collections.map((c, i) => (
            <CollectionShowcase key={c.id} collection={c} imageSide={i % 2 === 0 ? "left" : "right"} />
          ))}
        </div>
        <Ethos />
        <Offer />
        <Journal />
        <Connect />
      </main>
      <Footer />
    </>
  );
}
