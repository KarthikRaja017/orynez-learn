import type { Metadata } from 'next';
import './login.css';

export const metadata: Metadata = {
  title: 'Sign in',
  description:
    'Sign in to Orynez Learn to access your courses, track progress, and view verified certificates.',
  openGraph: {
    title: 'Sign in · Orynez Learn',
    description:
      'Access your Orynez Learn courses, track progress, take assessments, and download verified certificates.',
    siteName: 'Orynez Learn',
    type: 'website',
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
    title: 'Sign in · Orynez Learn',
    description:
      'Access your Orynez Learn courses, track progress, take assessments, and download verified certificates.',
    images: ['/brand_assets/og-learn.png'],
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="orynez-login">{children}</div>;
}
