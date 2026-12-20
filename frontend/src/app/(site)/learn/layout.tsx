import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Orynez Learn',
  description:
    'Orynez Learn - practical tech education by Orynez. Python Programming complete beginner course: 10 chapters, 69 video lessons. Login to access.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
