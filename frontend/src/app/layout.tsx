import type { Metadata } from 'next';
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google';
import './globals.css';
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

export const metadata: Metadata = {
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
      </body>
    </html>
  );
}
