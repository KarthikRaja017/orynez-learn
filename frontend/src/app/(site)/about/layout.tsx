import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Meet Orynez - a Chennai-based tech services and education company building software products and practical learning programs.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
