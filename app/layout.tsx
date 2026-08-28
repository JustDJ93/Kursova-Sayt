import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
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
  metadataBase: new URL("https://uchebnapomosht.bg"),
  title: "Учебна помощ | Курсови, дипломни работи, реферати и изпити",
  description:
    "Помощ за студенти при курсови работи, дипломни работи, изпити, реферати, есета, презентации, казуси и задачи по различни дисциплини.",
  openGraph: {
    title: "Учебна помощ | Курсови, дипломни работи, реферати и изпити",
    description:
      "Помощ за студенти при курсови работи, дипломни работи, изпити, реферати, есета, презентации, казуси и задачи по различни дисциплини.",
    locale: "bg_BG",
    type: "website",
  },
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
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
