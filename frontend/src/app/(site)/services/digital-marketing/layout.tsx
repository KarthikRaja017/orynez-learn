import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Digital Marketing',
  description:
    'Digital marketing by Orynez - SEO, campaigns and online growth for businesses.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
