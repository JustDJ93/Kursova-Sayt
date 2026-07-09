import ContactChoice from "./ContactChoice";
import SiteHeader from "../SiteHeader";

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
