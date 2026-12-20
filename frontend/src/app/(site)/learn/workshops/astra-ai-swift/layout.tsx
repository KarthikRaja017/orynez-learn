import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Astra AI Swift Workshop',
  description:
    'Astra AI Swift workshop by Orynez Learn, held 11 October 2026. Past workshop - see Orynez Learn for current courses.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
