import type { Metadata } from "next";
import { Inter, Manrope, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

export const metadata: Metadata = {
  title: "Qorloop — All your marketplaces. One portal.",
  description:
    "Qorloop brings live orders from all your marketplaces into one portal, connects to your ERP, and lets you update stock and prices everywhere from the same place.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Font variables live on <html> so Tailwind's :root theme tokens (--font-heading etc.) can resolve them.
    <html lang="en" className={`${manrope.variable} ${inter.variable} ${jakarta.variable}`}>
      <body>{children}</body>
    </html>
  );
}
