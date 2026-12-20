import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Website Development',
  description:
    'Website development by Orynez - corporate sites and landing pages engineered to scale.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
