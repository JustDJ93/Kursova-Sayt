import type { Metadata } from "next";
import HomePageClient from "./HomePageClient";

export const metadata: Metadata = {
  title: "Учебна помощ за студенти | Курсови, дипломни, реферати и изпити",
  description:
    "Помощ за студенти при курсови работи, дипломни работи, изпити, реферати, есета, презентации, казуси и задачи по различни дисциплини.",
  openGraph: {
    title: "Учебна помощ за студенти | Курсови, дипломни, реферати и изпити",
    description:
      "Помощ за студенти при курсови работи, дипломни работи, изпити, реферати, есета, презентации, казуси и задачи по различни дисциплини.",
    locale: "bg_BG",
    type: "website",
  },
};

export default function Home() {
  return <HomePageClient />;
}
