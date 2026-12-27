import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google';
import './globals.css';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { ToastProvider } from '@/components/toast';
import LmsAnimations from '@/components/lms-animations';

const display = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});
const body = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

// Learn application fonts only (Bricolage Grotesque + Instrument Sans).
// The website's own fonts (Inter + Space Grotesk, as on the old orynez.com)
// are loaded in src/app/(site)/layout.tsx and scoped to the .orynez-site
// subtree, so the two font systems never leak into each other.

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://orynez.com';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: '#ffffff',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Orynez Learn - Learn. Grow. Achieve.',
    template: '%s · Orynez Learn',
  },
  description:
    'Orynez Learn is a modern learning management system by Orynez - expert-led video courses, guided chapters, quizzes, progress tracking and verified certificates.',
  icons: {
    icon: '/brand_assets/favicon.png',
    apple: '/brand_assets/favicon.png',
  },
  openGraph: {
    title: 'Orynez Learn - Learn. Grow. Achieve.',
    description:
      'Expert-led video courses, guided chapters, quizzes, progress tracking and verified certificates by Orynez.',
    siteName: 'Orynez Learn',
    type: 'website',
    locale: 'en_IN',
    images: [
      {
        url: '/brand_assets/og-learn.png',
        width: 1200,
        height: 630,
        alt: 'Orynez Learn — Learn. Grow. Achieve.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Orynez Learn - Learn. Grow. Achieve.',
    description:
      'Expert-led video courses, guided chapters, quizzes, progress tracking and verified certificates by Orynez.',
    images: ['/brand_assets/og-learn.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="font-sans antialiased">
        <LmsAnimations />
        <ToastProvider>{children}</ToastProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
