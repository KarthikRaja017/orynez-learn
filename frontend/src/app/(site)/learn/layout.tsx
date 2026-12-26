import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Orynez Learn',
  description:
    'Orynez Learn - practical tech education by Orynez. Python Programming complete beginner course: 10 chapters, 69 video lessons. Login to access.',
  openGraph: {
    title: 'Orynez Learn | Practical Tech Education',
    description:
      'Python Programming Mastery: 10 chapters, 69 video lessons, assessments and verified certificates.',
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
    title: 'Orynez Learn | Practical Tech Education',
    description:
      'Python Programming Mastery: 10 chapters, 69 video lessons, assessments and verified certificates.',
    images: ['/brand_assets/og-learn.png'],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
