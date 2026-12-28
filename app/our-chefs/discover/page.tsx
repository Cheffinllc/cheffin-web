import type { Metadata } from "next";
import Link from "next/link";
import { ChefDirectory } from "./chef-directory";
import { Container } from "../../site-components";
import { siteConfig } from "../../site-config";
import SiteFooter from "../../site-footer";
import SiteHeader from "../../site-header";

type DiscoverPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = {
  title: "Discover Our Chefs | Cheffin",
  description:
    "Explore culinary talent with filters for market, specialty, experience type and chef name.",
};

export default function ChefDiscoveryPage({
  searchParams,
}: DiscoverPageProps) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <section
          className="chef-discovery section-space"
          aria-labelledby="chef-discovery-title"
        >
          <Container>
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <ol>
                <li>
                  <Link href="/">Home</Link>
                </li>
                <li>
                  <Link href="/our-chefs">{siteConfig.labels.ourChefs}</Link>
                </li>
                <li aria-current="page">{siteConfig.labels.exploreOurChefs}</li>
              </ol>
            </nav>
            <header className="chef-page-heading">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                A Personal Introduction
              </p>
              <h1 id="chef-discovery-title">Discover Our Chefs</h1>
              <p>
                Explore culinary talent by the details that matter to your
                table. Profiles, markets and service arrangements are shown
                only when supported by the current chef data source.
              </p>
            </header>
            <ChefDirectory searchParams={searchParams} />
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
