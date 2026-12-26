import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Orynez was born when two college friends—Karthik Raja (Founder) and Joe Lawrance (Co-Founder)—combined engineering and business strategy. Meet our founders, story, meaning, principles, and leadership team.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
