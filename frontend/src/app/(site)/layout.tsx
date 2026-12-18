import type { Metadata } from "next";
import Navbar from "@/site/components/Navbar";
import Footer from "@/site/components/Footer";
import GlobalBackground from "@/site/components/GlobalBackground";
import ScrollObserver from "@/site/components/ScrollObserver";
import PageLoader from "@/site/components/PageLoader";
// Original Orynez website styles, scoped under .orynez-site (see src/site/styles).
// Imported only here so they never reach the Learn app routes.
import "@/site/styles/site-globals.css";
import "@/site/styles/Home.css";
import "@/site/styles/pages.css";
import "@/site/styles/Products.css";
import "@/site/styles/Services.css";
import "@/site/styles/AstraWorkshop.css";
import "@/site/styles/Navbar.css";
import "@/site/styles/Footer.css";
import "@/site/styles/OrynezMeaning.css";
import "@/site/styles/PageLoader.css";

export const metadata: Metadata = {
  title: {
    absolute: "Orynez | Built to last. Engineered to scale.",
    template: "%s | Orynez",
  },
  description:
    "Orynez delivers custom software solutions and powerful SaaS products — engineered for businesses that demand excellence. Chennai-based tech services and education company.",
  icons: { icon: "/site/logo-icon.png" },
  openGraph: {
    title: "Orynez | Built to last. Engineered to scale.",
    description:
      "Custom software, SaaS products and practical tech education by Orynez, Chennai.",
    type: "website",
  },
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="orynez-site">
      <PageLoader />
      <GlobalBackground />
      <ScrollObserver />
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
