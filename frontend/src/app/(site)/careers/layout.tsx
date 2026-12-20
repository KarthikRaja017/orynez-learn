import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Careers',
  description:
    'Careers at Orynez - build software products and learning platforms with a Chennai-based team.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
