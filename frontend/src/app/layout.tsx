import type { Metadata } from "next";
import { Sora, Figtree, Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/toast";

const display = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});
const body = Figtree({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

// Website fonts (original orynez.com design; used only inside .orynez-site)
const siteBody = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const siteHeading = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Orynez Learn — Learn. Grow. Achieve.",
    template: "%s · Orynez Learn",
  },
  description:
    "Orynez Learn is a modern learning management system by Orynez — expert-led video courses, guided chapters, quizzes, progress tracking and verified certificates.",
  icons: { icon: "/brand_assets/favicon.png", apple: "/brand_assets/favicon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${siteBody.variable} ${siteHeading.variable}`}>
      <body className="font-sans antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
