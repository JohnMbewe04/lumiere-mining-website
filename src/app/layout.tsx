import type { Metadata } from "next";
import { Manrope, Oswald } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { EnquiryBar } from "@/components/EnquiryBar";
import { ScrollProgress } from "@/components/ScrollProgress";
import { site, formatAddress } from "@/lib/content";

// Body typeface - a premium geometric grotesque with more character than the
// LLM-default Inter, while staying highly legible for long procurement copy.
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

// Display typeface - condensed, industrial; matches the bold uppercase
// headings used throughout the printed Company Profile.
const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://lumiere-mining-website.vercel.app"),
  title: {
    default: `${site.name} - ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.heroStatement,
  keywords: [
    "mining supplies Zambia",
    "Kitwe mining",
    "PPE",
    "fabrication",
    "abrasive pumping",
    "lifting gear",
    "female-owned mining company",
  ],
  openGraph: {
    title: `${site.name} - ${site.tagline}`,
    description: site.heroStatement,
    siteName: site.name,
    locale: "en_ZM",
    type: "website",
  },
  icons: { icon: "/favicon.svg" },
  other: { address: formatAddress() },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${manrope.variable} ${oswald.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <ScrollProgress />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <EnquiryBar />
        <Analytics />
      </body>
    </html>
  );
}
