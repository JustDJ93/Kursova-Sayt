"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import SiteHeader from "./SiteHeader";
import { pageContent, services } from "./content";

export default function Home() {
  const [isHowWorkOpen, setIsHowWorkOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isTrustOpen, setIsTrustOpen] = useState(false);

  useEffect(() => {
    const syncHash = () => {
      setIsHowWorkOpen(window.location.hash === "#how-work");
      setIsAboutOpen(window.location.hash === "#about");
      setIsTrustOpen(window.location.hash === "#trust");
    };

    syncHash();
    window.addEventListener("hashchange", syncHash);

    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const openHowWork = () => {
    setIsHowWorkOpen(true);
    setIsAboutOpen(false);
    setIsTrustOpen(false);
    window.history.replaceState(null, "", "#how-work");
  };

  const openAbout = () => {
    setIsAboutOpen(true);
    setIsHowWorkOpen(false);
    setIsTrustOpen(false);
    window.history.replaceState(null, "", "#about");
  };

  const openTrust = () => {
    setIsTrustOpen(true);
    setIsHowWorkOpen(false);
    setIsAboutOpen(false);
    window.history.replaceState(null, "", "#trust");
  };

  const closePanels = () => {
    setIsHowWorkOpen(false);
    setIsAboutOpen(false);
    setIsTrustOpen(false);
    window.history.replaceState(null, "", window.location.pathname);
  };

  return (
    <main className="page-shell">
      <SiteHeader
        activePanel={
          isHowWorkOpen ? "how-work" : isAboutOpen ? "about" : isTrustOpen ? "trust" : null
        }
        onAbout={openAbout}
        onHowWork={openHowWork}
        onTrust={openTrust}
        showAssistiveTech
      />

      <section className="hero" aria-label={pageContent.servicesLabel}>
        <div className="hero-copy">
          <h1>
            <span
              className="headline-line headline-line--primary"
              suppressHydrationWarning
            >
              {pageContent.headlineLineOne}
            </span>
            <span
              className="headline-line headline-line--secondary"
              suppressHydrationWarning
            >
              {pageContent.headlineLineTwo}
            </span>
          </h1>

          <p className="hero-subtitle">{pageContent.heroSubtitle}</p>

          <Link
            className="request-button request-button--hero"
            href="/contacts"
            suppressHydrationWarning
          >
            Направи запитване
          </Link>
        </div>

        <aside
          className={`how-work-panel${isHowWorkOpen ? " is-open" : ""}`}
          id="how-work"
          aria-labelledby="how-work-title"
        >
          <button
            className="how-work-panel__close"
            type="button"
            aria-label="Затвори"
            onClick={closePanels}
          >
            x
          </button>
          <h2 id="how-work-title">{pageContent.howWorkTitle}</h2>
          <ol>
            {pageContent.howWorkSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <div className="payment-block">
            <h3>{pageContent.paymentTitle}</h3>
            <ul>
              {pageContent.paymentOptions.map((option) => (
                <li key={option.label}>
                  <span
                    className={`payment-logo payment-logo--${option.icon}`}
                    aria-hidden="true"
                  >
                    {option.icon === "bank" ? (
                      <svg viewBox="0 0 28 28" role="img">
                        <path d="M6 7.4h16a2 2 0 0 1 2 2v9.2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9.4a2 2 0 0 1 2-2Z" />
                        <path d="M7.4 11.2h13.2M8 17.1h4.4" />
                        <circle cx="19.2" cy="17.1" r="1.55" />
                      </svg>
                    ) : null}
                    {option.icon === "revolut" ? "Revolut" : null}
                    {option.icon === "easypay" ? "EasyPay" : null}
                  </span>
                  <span>{option.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <aside
          className={`about-panel${isAboutOpen ? " is-open" : ""}`}
          id="about"
          aria-labelledby="about-title"
        >
          <button
            className="how-work-panel__close"
            type="button"
            aria-label="Затвори"
            onClick={closePanels}
          >
            x
          </button>
          <h2 id="about-title">{pageContent.aboutTitle}</h2>
          {pageContent.aboutParagraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </aside>

        <aside
          className={`trust-panel${isTrustOpen ? " is-open" : ""}`}
          id="trust"
          aria-labelledby="trust-title"
        >
          <button
            className="how-work-panel__close"
            type="button"
            aria-label="Затвори"
            onClick={closePanels}
          >
            x
          </button>
          <h2 id="trust-title">{pageContent.trustTitle}</h2>
          {pageContent.trustParagraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </aside>

        <div className="magnet-visual" aria-hidden="true">
          <div className="magnet-core" />
          <div className="magnet-shadow" />
        </div>

        <div className="service-stack" aria-label={pageContent.serviceListLabel}>
          {services.map((service) => (
            <Link
              className="service-card"
              href={service.href}
              key={service.title}
              aria-label={`${service.title} - виж повече`}
            >
              <Image
                src={service.image}
                alt=""
                width={108}
                height={84}
                sizes="108px"
                className="service-image"
              />
              <div className="service-content">
                <h2>{service.title}</h2>
              </div>
              <span className="arrow" aria-hidden="true">
                {"\u2197"}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="discipline-carousel" aria-label={pageContent.paragraph}>
        <p className="discipline-carousel__label">{pageContent.paragraph}</p>
        <div className="discipline-carousel__viewport" aria-hidden="true">
          <ul className="discipline-carousel__track">
            {[...pageContent.disciplines, ...pageContent.disciplines].map(
              (discipline, index) => (
                <li className="discipline-pill" key={`${discipline}-${index}`}>
                  {discipline}
                </li>
              )
            )}
          </ul>
        </div>
        <ul className="sr-only">
          {pageContent.disciplines.map((discipline) => (
            <li key={discipline}>{discipline}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}
