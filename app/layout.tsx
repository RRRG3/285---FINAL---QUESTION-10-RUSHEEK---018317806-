import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const sora = Sora({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap"
});

export const metadata: Metadata = {
  title: "Auction XI · Bid. Pass. Build your XI.",
  description: "IPL-style auction board for scouting, bidding, and reading the crowd."
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#08111f",
  viewportFit: "cover"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${sora.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <div className="bg-aurora pointer-events-none fixed inset-0 -z-10" aria-hidden />
        <div className="bg-grain pointer-events-none fixed inset-0 -z-10 opacity-[0.06]" aria-hidden />
        {children}
      </body>
    </html>
  );
}
