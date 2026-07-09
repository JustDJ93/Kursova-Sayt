import type { Metadata } from "next";
import { Cormorant_Garamond, Nunito_Sans, Zen_Antique_Soft } from "next/font/google";
import "./globals.css";

const zenAntiqueSoft = Zen_Antique_Soft({
  subsets: ["cyrillic", "latin"],
  weight: "400",
  variable: "--font-body",
});

const cormorant = Cormorant_Garamond({
  subsets: ["cyrillic", "latin"],
  weight: ["600", "700"],
  variable: "--font-display",
});

const nunitoSans = Nunito_Sans({
  subsets: ["cyrillic", "latin"],
  weight: ["800", "900"],
  variable: "--font-cta",
});

export const metadata: Metadata = {
  title: "Dash Services",
  description: "Single page services showcase built with Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bg">
      <body
        className={`${zenAntiqueSoft.variable} ${cormorant.variable} ${nunitoSans.variable}`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
