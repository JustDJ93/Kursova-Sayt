"use client";

import Link from "next/link";
import { useState } from "react";
import { pageContent } from "./content";

type SiteHeaderProps = {
  activePanel?: "how-work" | "about" | "trust" | null;
  onAbout?: () => void;
  onHowWork?: () => void;
  onTrust?: () => void;
  showAssistiveTech?: boolean;
};

export default function SiteHeader({
  activePanel = null,
  onAbout,
  onHowWork,
  onTrust,
  showAssistiveTech = true,
}: SiteHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  const runAction = (action: (() => void) | undefined) => {
    action?.();
    closeMenu();
  };

  return (
    <header className="site-header">
      <Link
        className="brand"
        href="/"
        aria-label={`${pageContent.brand} home`}
        onClick={closeMenu}
        suppressHydrationWarning
      >
        {pageContent.brand}
      </Link>

      <button
        className={`mobile-menu-toggle${isMenuOpen ? " is-open" : ""}`}
        type="button"
        aria-label={isMenuOpen ? "Затвори менюто" : "Отвори менюто"}
        aria-expanded={isMenuOpen}
        aria-controls="site-navigation"
        onClick={() => setIsMenuOpen((current) => !current)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav
        className={`nav-links${isMenuOpen ? " is-open" : ""}`}
        id="site-navigation"
        aria-label={pageContent.navigationLabel}
      >
        {pageContent.navItems.map((item) => {
          if (item.href === "#how-work" && onHowWork) {
            return (
              <button
                className="nav-button"
                type="button"
                aria-controls="how-work"
                aria-expanded={activePanel === "how-work"}
                key={item.label}
                onClick={() => runAction(onHowWork)}
              >
                {item.label}
              </button>
            );
          }

          if (item.href === "#about" && onAbout) {
            return (
              <button
                className="nav-button"
                type="button"
                aria-controls="about"
                aria-expanded={activePanel === "about"}
                key={item.label}
                onClick={() => runAction(onAbout)}
              >
                {item.label}
              </button>
            );
          }

          if (item.href === "#trust" && onTrust) {
            return (
              <button
                className="nav-button"
                type="button"
                aria-controls="trust"
                aria-expanded={activePanel === "trust"}
                key={item.label}
                onClick={() => runAction(onTrust)}
              >
                {item.label}
              </button>
            );
          }

          return (
            <Link
              href={item.href.startsWith("#") ? `/${item.href}` : item.href}
              key={item.label}
              onClick={closeMenu}
              suppressHydrationWarning
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {showAssistiveTech ? (
        <div className="assistive-tech-link" aria-disabled="true">
          <span className="assistive-tech-link__ribbon">
            {pageContent.comingSoonLabel}
          </span>
          <span>{pageContent.assistiveTechLabel}</span>
        </div>
      ) : null}
    </header>
  );
}
