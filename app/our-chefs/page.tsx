import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowIcon, Button, Container } from "../site-components";
import { siteConfig } from "../site-config";
import SiteFooter from "../site-footer";
import SiteHeader from "../site-header";

export const metadata: Metadata = {
  title: "Our Chefs | Cheffin",
  description:
    "Meet the culinary talent and discover the personal approach to hospitality behind Cheffin experiences.",
};

export default function OurChefsPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <section className="chef-landing-hero" aria-labelledby="chefs-title">
          <div className="chef-landing-hero-visual">
            <Image
              className="chef-landing-hero-image"
              src="/images/editorial/our-chefs-hero.png"
              alt="Editorial photograph of a chef preparing a plated dish in a bright kitchen."
              fill
              sizes="100vw"
              preload
              fetchPriority="high"
            />
          </div>
          <Container className="chef-landing-hero-content">
            <div className="chef-landing-hero-copy">
              <nav className="breadcrumbs" aria-label="Breadcrumb">
                <ol>
                  <li>
                    <Link href="/">Home</Link>
                  </li>
                  <li aria-current="page">{siteConfig.labels.ourChefs}</li>
                </ol>
              </nav>
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                The People Behind the Experience
              </p>
              <h1 id="chefs-title">
                Remarkable chefs.
                <br />
                <em>Extraordinary moments.</em>
              </h1>
              <p>
                Discover culinary talent with a personal approach to
                hospitality, bringing thoughtful food and memorable
                experiences to your table.
              </p>
              <Button href="/our-chefs/discover">
                {siteConfig.labels.exploreOurChefs} <ArrowIcon />
              </Button>
              <p className="chef-landing-hero-note">
                Editorial photography; this image does not represent a specific
                Cheffin chef.
              </p>
            </div>
          </Container>
        </section>

        <section
          className="chef-pathways section-space"
          id="chef-pathways"
          aria-labelledby="chef-pathways-title"
        >
          <Container>
            <div className="section-heading">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                Find Your Way
              </p>
              <h2 id="chef-pathways-title">
                A thoughtful place to begin.
              </h2>
              <p>
                Discover a chef at your own pace, or begin with a more personal
                conversation.
              </p>
            </div>
            <div className="chef-pathways-grid">
              <article className="chef-pathway">
                <h2>{siteConfig.labels.exploreOurChefs}</h2>
                <p>
                  Find culinary talent that reflects your tastes, preferences,
                  and occasion.
                </p>
                <Button href="/our-chefs/discover">
                  {siteConfig.labels.exploreOurChefs}
                  <ArrowIcon />
                </Button>
              </article>
              <article className="chef-pathway">
                <h2>Let Us Find Your Chef</h2>
                <p>
                  Tell us what you have in mind, and let Cheffin help find the
                  right culinary talent for your experience.
                </p>
                <Button href="/our-chefs/concierge">
                  {siteConfig.labels.findMyChef}
                  <ArrowIcon />
                </Button>
              </article>
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
