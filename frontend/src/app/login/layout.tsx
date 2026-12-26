import type { Metadata } from 'next';
import './login.css';

export const metadata: Metadata = {
  title: 'Sign in',
  description:
    'Sign in to Orynez Learn to access your courses, track progress, and view verified certificates.',
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="orynez-login">{children}</div>;
}
