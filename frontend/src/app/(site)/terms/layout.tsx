import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Orynez terms and conditions for services and products.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
