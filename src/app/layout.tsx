import type { Metadata, Viewport } from "next";
import { DM_Mono, Inter, Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-inter", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-instrument", display: "swap" });

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const dmMono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-dm-mono", display: "swap" });

export const metadata: Metadata = {
  title: "AML Consumer Care Ltd",
  description: "AML Consumer Care Ltd. is a Bangladesh-based consumer care company offering quality oral and personal care products, supported by AmLion Malaysia, our strategic manufacturing partner.",
  openGraph: {
    type: "website",
    siteName: "AML Consumer Care Ltd",
    title: "AML Consumer Care Ltd",
    description: "Malaysian Expertise. Trusted Care for Bangladesh. AML Consumer Care is supported by AmLion Malaysia, our strategic manufacturing partner.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${dmMono.variable} ${inter.variable} ${instrument.variable}`}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
