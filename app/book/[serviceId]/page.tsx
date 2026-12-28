import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowIcon, Container } from "../../site-components";
import {
  experienceDefinitions,
  experiencePath,
  getExperienceById,
} from "../../experience-config";
import { BookingSelectionContext } from "../../booking-selection-context";
import { siteConfig } from "../../site-config";
import SiteFooter from "../../site-footer";
import SiteHeader from "../../site-header";

type BookingPageProps = {
  params: Promise<{ serviceId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export function generateStaticParams() {
  return experienceDefinitions.map(({ id }) => ({ serviceId: id }));
}

export async function generateMetadata({
  params,
}: BookingPageProps): Promise<Metadata> {
  const { serviceId } = await params;
  const experience = getExperienceById(serviceId);

  if (!experience) {
    notFound();
  }

  return {
    title: `Plan ${experience.title} | Cheffin`,
    description: `Continue to the interim planning page for ${experience.title}. Online booking is not active and no reservation can be made.`,
  };
}

export default async function BookingInterimPage({
  params,
  searchParams,
}: BookingPageProps) {
  const { serviceId } = await params;
  const experience = getExperienceById(serviceId);

  if (!experience) {
    notFound();
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />

      <main id="main-content">
        <section
          className="booking-interim section-space"
          aria-labelledby="booking-interim-title"
        >
          <Container>
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <ol>
                <li>
                  <Link href="/">Home</Link>
                </li>
                <li>
                  <Link href="/experiences">
                    {siteConfig.labels.experiences}
                  </Link>
                </li>
                <li>
                  <Link href={experiencePath(experience.id)}>
                    {experience.title}
                  </Link>
                </li>
                <li aria-current="page">Booking</li>
              </ol>
            </nav>

            <p className="eyebrow">
              <span className="eyebrow-line" aria-hidden="true" />
              Booking In Development
            </p>
            <h1 id="booking-interim-title">
              Planning {experience.title}
            </h1>
            <p className="booking-interim-intro">
              Your selected experience is carried forward on this page. Online
              booking is not active: no request has been sent, no chef has been
              selected and no reservation has been made.
            </p>

            <Suspense fallback={null}>
              <BookingSelectionContext
                experienceTitle={experience.title}
                searchParams={searchParams}
              />
            </Suspense>

            <section
              className="booking-pathways"
              aria-labelledby="booking-pathways-title"
            >
              <div>
                <p className="eyebrow">
                  <span className="eyebrow-line" aria-hidden="true" />
                  Planned For The Future
                </p>
                <h2 id="booking-pathways-title">
                  Two Ways to Plan With Cheffin
                </h2>
              </div>
              <div className="booking-pathway-grid">
                <article className="booking-pathway">
                  <h3>Marketplace Chef Discovery</h3>
                  <p>
                    A future path to explore chefs and find a fit for your
                    selected experience. Not available yet.
                  </p>
                </article>
                <article className="booking-pathway">
                  <h3>Concierge-Assisted Booking</h3>
                  <p>
                    A future path to plan with support from a Cheffin
                    concierge. Not available yet.
                  </p>
                </article>
              </div>
            </section>

            <div className="booking-interim-actions">
              <Link
                className="button button-dark"
                href={experiencePath(experience.id)}
              >
                Return to {experience.title}
                <ArrowIcon />
              </Link>
              <Link className="text-link" href="/experiences">
                {siteConfig.labels.browseExperiences}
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
