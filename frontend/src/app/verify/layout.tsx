import type { Metadata } from 'next';
import '../login/login.css';
import './verify.css';

export const metadata: Metadata = {
  title: 'Verify a Certificate',
  description:
    'Verify the authenticity of an Orynez Learn certificate using its unique certificate ID.',
  openGraph: {
    title: 'Verify a Certificate · Orynez Learn',
    description:
      'Verify the authenticity of an Orynez Learn certificate online using its unique certificate ID.',
    siteName: 'Orynez Learn',
    type: 'website',
    images: [
      {
        url: '/brand_assets/og-learn.png',
        width: 1200,
        height: 630,
        alt: 'Orynez Learn — Verified Certificates',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Verify a Certificate · Orynez Learn',
    description:
      'Verify the authenticity of an Orynez Learn certificate online using its unique certificate ID.',
    images: ['/brand_assets/og-learn.png'],
  },
};

export default function VerifyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="orynez-login orynez-verify">{children}</div>;
}
