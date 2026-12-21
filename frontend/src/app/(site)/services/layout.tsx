import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Orynez services - website development, web and software applications, digital marketing and tech education.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
