"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { siteConfig } from "./site-config";
import { Button } from "./site-components";

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && menuOpen) {
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    }
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <>
      <div className="announcement">{siteConfig.announcement}</div>
      <header
        className="site-header nav-shell"
        onKeyDown={handleKeyDown}
      >
        <div className="container nav-inner">
          <Link
            className="brand-logo-link"
            href="/#top"
            aria-label={`${siteConfig.brandName} home`}
          >
            <Image
              className="brand-wordmark header-wordmark"
              src={siteConfig.logos.wordmarkOnLight}
              alt=""
              width={440}
              height={140}
            />
          </Link>

          <nav
            id="primary-navigation"
            className={`primary-nav${menuOpen ? " is-open" : ""}`}
            aria-label="Main navigation"
          >
            {siteConfig.navigation.map((item) => (
              <Link key={item.href} href={item.href} onClick={closeMenu}>
                {item.label}
              </Link>
            ))}
            <Button
              className="mobile-booking-link"
              href={siteConfig.bookingHref}
              onClick={closeMenu}
            >
              {siteConfig.labels.bookExperience}
            </Button>
          </nav>

          <Button className="nav-booking" href={siteConfig.bookingHref}>
            {siteConfig.labels.bookExperience}
          </Button>

          <button
            ref={menuButtonRef}
            className="mobile-menu-toggle"
            type="button"
            aria-controls="primary-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="menu-toggle-line" />
            <span className="menu-toggle-line" />
          </button>
        </div>
      </header>
    </>
  );
}
