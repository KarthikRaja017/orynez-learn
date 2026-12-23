import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Orynez for custom software, product enquiries and Orynez Learn questions. Email orynez.team@gmail.com.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
