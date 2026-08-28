import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageContent, servicePages, services } from "../content";
import SiteHeader from "../SiteHeader";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function getServicePage(slug: string) {
  return servicePages.find((page) => page.slug === slug);
}

function getRelatedServiceLabel(service: (typeof services)[number]) {
  if (service.href === "/referati-eseta") {
    return "Реферати и Есета";
  }

  if (service.href === "/prezentacii-kazusi") {
    return "Презентации и Казуси";
  }

  return service.title;
}

export function generateStaticParams() {
  return servicePages.map((page) => ({
    slug: page.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getServicePage(slug);

  if (!page) {
    return {};
  }

  return {
    title: `${page.title} | ${pageContent.brand}`,
    description: page.description,
  };
}

export default async function ServicePage({ params }: PageProps) {
  const { slug } = await params;
  const page = getServicePage(slug);

  if (!page) {
    notFound();
  }

  const relatedServices = services
    .filter((service) => service.href !== `/${page.slug}`)
    .filter(
      (service, index, list) =>
        list.findIndex((item) => item.href === service.href) === index
    )
    .slice(0, 4);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: page.title,
      description: page.description,
      provider: {
        "@type": "Organization",
        name: pageContent.brand,
      },
      areaServed: "Bulgaria",
      serviceType: page.title,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ];

  return (
    <main className="page-shell service-page">
      <SiteHeader showAssistiveTech={false} />

      <section className="service-page-layout" aria-labelledby="service-title">
        <div className="service-page-copy">
          <h1 id="service-title">{page.title}</h1>
          {page.intro ? <p className="service-page-intro">{page.intro}</p> : null}

          <div className="service-page-actions">
            <Link className="request-button" href="/contacts">
              Направи запитване
            </Link>
          </div>
        </div>

        <div className="service-page-panel">
          <h2>Какво включва</h2>
          <ul className="service-page-list">
            {page.bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="service-page-faq">
          <div className="service-page-faq-header">
            <h2>Чести въпроси</h2>
          </div>
          <div className="faq-grid">
            {page.faq.map((item) => (
              <article className="faq-item" key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="service-page-service-nav" aria-label="Други услуги">
          {relatedServices.map((service) => (
            <Link
              className="related-service-link"
              href={service.href}
              key={service.href}
            >
              {getRelatedServiceLabel(service)}
            </Link>
          ))}
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </main>
  );
}
