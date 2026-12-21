import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Products',
  description:
    'Orynez products - NahiQ, Orynez Learn, Trivon, Rivaa, Orynez Daily and Unifloq.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
