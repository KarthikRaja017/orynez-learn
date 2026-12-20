import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Industries',
  description:
    'Industries Orynez builds software for - healthcare, finance, logistics, retail, education and more.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
