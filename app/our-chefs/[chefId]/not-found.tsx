import Link from "next/link";
import { ArrowIcon, Button, Container } from "../../site-components";
import { siteConfig } from "../../site-config";
import SiteFooter from "../../site-footer";
import SiteHeader from "../../site-header";

export default function ChefProfileNotFound() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <section className="chef-not-found section-space">
          <Container>
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <ol>
                <li>
                  <Link href="/">Home</Link>
                </li>
                <li>
                  <Link href="/our-chefs">{siteConfig.labels.ourChefs}</Link>
                </li>
                <li aria-current="page">Profile Not Found</li>
              </ol>
            </nav>
            <p className="eyebrow">
              <span className="eyebrow-line" aria-hidden="true" />
              A Different Way To Begin
            </p>
            <h1>This chef profile isn’t available.</h1>
            <p>
              The profile may not exist or may not be published. Browse
              available discovery information or let Cheffin help you explore
              the next step.
            </p>
            <div className="booking-interim-actions">
              <Button href="/our-chefs/discover">
                {siteConfig.labels.exploreOurChefs} <ArrowIcon />
              </Button>
              <Link className="text-link" href="/our-chefs/concierge">
                {siteConfig.labels.findMyChef}
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
