import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import Navbar from '@/site/components/Navbar';
import Footer from '@/site/components/Footer';
import GlobalBackground from '@/site/components/GlobalBackground';
import ScrollObserver from '@/site/components/ScrollObserver';
import PageLoader from '@/site/components/PageLoader';
import SiteAnimations from '@/site/components/SiteAnimations';
// Original Orynez website styles, scoped under .orynez-site (see src/site/styles).
// Imported only here so they never reach the Learn app routes.
import '@/site/styles/site-globals.css';
import '@/site/styles/Home.css';
import '@/site/styles/pages.css';
import '@/site/styles/Products.css';
import '@/site/styles/Services.css';
import '@/site/styles/AstraWorkshop.css';
import '@/site/styles/Navbar.css';
import '@/site/styles/Footer.css';
import '@/site/styles/OrynezMeaning.css';
import '@/site/styles/PageLoader.css';
import '@/site/styles/Industrial.css';
import '@/site/styles/Animations.css';

// Website fonts - exactly as the old orynez.com (src/app/layout.tsx @ e34537b):
// Inter for body text, Space Grotesk 400–700 for headings. Loaded here and
// applied only to the .orynez-site wrapper so they never reach the Learn
// application, whose Sora + Figtree fonts likewise stay out of the website
// (see the font scoping rules in src/site/styles/site-globals.css).
const siteBody = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});
const siteHeading = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://orynez.com';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    absolute: 'Orynez | Built to last. Engineered to scale.',
    template: '%s | Orynez',
  },
  description:
    'Orynez delivers custom software solutions and powerful SaaS products - engineered for businesses that demand excellence. Chennai-based tech services and education company.',
  icons: {
    icon: '/site/logo-icon.png',
    apple: '/apple-icon.png',
  },
  openGraph: {
    title: 'Orynez | Built to last. Engineered to scale.',
    description:
      'Custom software, SaaS products and practical tech education by Orynez, Chennai.',
    url: SITE_URL,
    siteName: 'Orynez',
    type: 'website',
    locale: 'en_IN',
    images: [
      {
        url: '/site/og-orynez.png',
        width: 1200,
        height: 630,
        alt: 'Orynez — Built to last. Engineered to scale.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Orynez | Built to last. Engineered to scale.',
    description:
      'Custom software, SaaS products and practical tech education by Orynez, Chennai.',
    images: ['/site/og-orynez.png'],
  },
};

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`orynez-site ${siteBody.variable} ${siteHeading.variable}`}>
      <PageLoader />
      <GlobalBackground />
      <ScrollObserver />
      <SiteAnimations />
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
