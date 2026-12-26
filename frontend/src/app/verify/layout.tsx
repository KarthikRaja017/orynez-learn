import type { Metadata } from 'next';
import '../login/login.css';
import './verify.css';

export const metadata: Metadata = {
  title: 'Verify a Certificate',
  description:
    'Verify the authenticity of an Orynez Learn certificate using its unique certificate ID.',
};

export default function VerifyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="orynez-login orynez-verify">{children}</div>;
}
