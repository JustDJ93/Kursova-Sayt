import type { Metadata } from "next";
import ContactChoice from "./ContactChoice";
import SiteHeader from "../SiteHeader";

export const metadata: Metadata = {
  title: "Контакти | Направи запитване за учебна помощ",
  description:
    "Направете запитване за учебна помощ при курсови работи, дипломни работи, изпити, реферати, есета, презентации, казуси и задачи.",
  openGraph: {
    title: "Контакти | Направи запитване за учебна помощ",
    description:
      "Изберете удобен начин за контакт и изпратете задание за преглед, срок и оценка.",
    locale: "bg_BG",
    type: "website",
  },
};

export default function ContactsPage() {
  return (
    <main className="page-shell contact-page">
      <SiteHeader />

      <section className="contact-layout">
        <div className="contact-copy">
          <h1>Направи запитване</h1>
          <p>Избери най-удобния начин за контакт.</p>
        </div>

        <ContactChoice />
      </section>
    </main>
  );
}
