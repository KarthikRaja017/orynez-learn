import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Web Applications',
  description:
    'Web and software application development by Orynez - SaaS platforms, ERP systems and custom applications.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
