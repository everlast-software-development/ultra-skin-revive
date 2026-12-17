import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Opening from "@/components/contact/Opening";
import WriteToUs from "@/components/contact/WriteToUs";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Ultra Skin Revive in Abu Dhabi and Dubai.",
};

export default function ContactPage() {
  return (
    <>
      <Header mode="solid" />
      <main id="top">
        <Opening />
        <WriteToUs />
      </main>
      {/* the form is on this page: no second invitation to write in the footer */}
      <Footer card={false} />
    </>
  );
}
