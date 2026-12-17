import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AboutHero from "@/components/about/AboutHero";
import Belief from "@/components/about/Belief";
import LineIcons from "@/components/about/LineIcons";
import Manifest from "@/components/about/Manifest";
import Reasons from "@/components/about/Reasons";
import Story from "@/components/about/Story";
import WidePhoto from "@/components/about/WidePhoto";
import { DownArrow } from "@/components/about/shared";
import { aboutHero, aboutMeta, aboutPromise, aboutWhy } from "@/lib/about";

export const metadata: Metadata = {
  title: aboutMeta.title,
  description: aboutMeta.description,
  openGraph: {
    title: "About · Ultra Skin Revive",
    description: aboutMeta.description,
    type: "website",
    images: [aboutHero.photo.src],
  },
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main id="top">
        <AboutHero />
        <Belief />
        <Story />
        <Manifest
          id="about-promise"
          heading={aboutPromise.heading}
          body={aboutPromise.body}
          button={{ href: "/contact", label: "Get in touch", direction: "up-right" }}
        />
        <WidePhoto />
        <Manifest
          id="about-why"
          align="right"
          heading={aboutWhy.heading}
          body={aboutWhy.body}
          button={{ href: "#about-reasons", label: "Continue to the reasons", icon: <DownArrow /> }}
        />
        <Reasons />
        <LineIcons />
      </main>
      <Footer />
    </>
  );
}
