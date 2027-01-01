import type { Metadata } from "next";
import Link from "next/link";
import { ConciergeDraftForm } from "../../concierge-draft-form";
import { Container } from "../../site-components";
import { siteConfig } from "../../site-config";
import SiteFooter from "../../site-footer";
import SiteHeader from "../../site-header";

export const instant = false;

export const metadata: Metadata = {
  title: "Find My Chef | Cheffin",
  description:
    "Explore the future of personalized chef matching with Cheffin concierge assistance.",
};

export default async function ChefConciergePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const draftId =
    typeof query.draftId === "string" ? query.draftId.trim().slice(0, 100) : undefined;
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <section
          className="chef-concierge section-space"
          aria-labelledby="chef-concierge-title"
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
                <li aria-current="page">Find My Chef</li>
              </ol>
            </nav>
            <header className="chef-page-heading">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                A More Personal Way To Begin
              </p>
              <h1 id="chef-concierge-title">Let Us Find Your Chef</h1>
              <p>
                Share a little about the experience you have in mind. Cheffin
                concierge matching is in development, and this page does not
                send a request or assign a chef.
              </p>
            </header>

            <div className="chef-concierge-grid">
              <aside className="chef-concierge-aside">
                <p className="eyebrow">
                  <span className="eyebrow-line" aria-hidden="true" />
                  Thoughtfully Matched
                </p>
                <h2>A good conversation starts with what matters to you.</h2>
                <p>
                  The future matching journey is being shaped to consider your
                  experience type, market, timing, gathering and culinary
                  preferences. No chef data or booking service is connected
                  here.
                </p>
                <Link className="text-link" href="/our-chefs/discover">
                  Explore Our Chefs
                  <span aria-hidden="true">↗</span>
                </Link>
              </aside>
              <ConciergeDraftForm draftId={draftId} />
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
