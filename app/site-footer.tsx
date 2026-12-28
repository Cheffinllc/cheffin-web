import Image from "next/image";
import Link from "next/link";
import { Container } from "./site-components";
import { appStatusMessages, siteConfig } from "./site-config";

export default function SiteFooter() {
  const appMessage = appStatusMessages[siteConfig.appStatus];

  return (
    <footer className="site-footer">
      <Container>
        <div className="footer-main">
          <Link
            className="brand-logo-link footer-brand-logo"
            href="/#top"
            aria-label={`${siteConfig.brandName} home`}
          >
            <Image
              className="brand-wordmark footer-wordmark"
              src={siteConfig.logos.wordmarkOnLight}
              alt=""
              width={440}
              height={140}
            />
          </Link>
          <p className="footer-heading footer-tagline">{siteConfig.tagline}</p>
          <p className="footer-brand-copy">
            Remarkable chefs.
            <br />
            Personal experiences.
            <br />
            Wherever life happens.
          </p>
          <h2 className="footer-heading footer-heading--explore">Explore</h2>
          <nav
            className="footer-links footer-links--explore"
            aria-label="Explore"
          >
            <Link href="/experiences">{siteConfig.labels.experiences}</Link>
            <Link href="/our-chefs">{siteConfig.labels.ourChefs}</Link>
            <Link href="/#how-it-works">{siteConfig.labels.howItWorks}</Link>
          </nav>
          <h2 className="footer-heading footer-heading--cheffin">Cheffin</h2>
          <nav
            className="footer-links footer-links--cheffin"
            aria-label="Cheffin"
          >
            <Link href="/our-chefs">{siteConfig.labels.aboutUs}</Link>
            <Link href="/#the-app">{siteConfig.labels.cheffinApp}</Link>
            <Link href="/#experiences">{siteConfig.labels.bookExperience}</Link>
          </nav>
          <h2 className="footer-heading footer-heading--app">
            {appMessage.label}
          </h2>
          <div className="footer-links footer-links--app">
            <Link href="/#the-app">
              {siteConfig.labels.discoverCheffinApp}{" "}
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {siteConfig.copyrightYear} {siteConfig.brandName}. All rights
            reserved.
          </span>
          <span>Made for gathering.</span>
        </div>
      </Container>
    </footer>
  );
}
