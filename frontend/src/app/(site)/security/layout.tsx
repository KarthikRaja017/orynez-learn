import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Security',
  description:
    'Security at Orynez - how we protect products, data and responsible disclosure.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
