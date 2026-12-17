import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import Values from "@/components/sections/Values";
import ExploreIntro from "@/components/sections/ExploreIntro";
import Lines from "@/components/lines/Lines";
import About from "@/components/sections/About";
import OurPromise from "@/components/sections/OurPromise";
import Reviews from "@/components/sections/Reviews";
import Connect from "@/components/sections/Connect";

export default function Home() {
  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <Values />
        <ExploreIntro />
        <Lines />
        <About />
        <OurPromise />
        <Reviews />
        <Connect />
      </main>
      <Footer />
    </>
  );
}
