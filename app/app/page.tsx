import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  applicationPromotionConfig,
  isValidStoreUrl,
} from "../app-config";
import {
  AppDeviceFrame,
  ArrowIcon,
  Container,
} from "../site-components";
import SiteHeader from "../site-header";
import SiteFooter from "../site-footer";

export const metadata: Metadata = {
  title: "The Cheffin App | Cheffin",
  description:
    "Discover the planned Cheffin App experience for personal chef discovery, experience personalization and booking management.",
  openGraph: {
    title: "The Cheffin App | Cheffin",
    description:
      "Exceptional dining, wherever life takes you. Explore the planned Cheffin App experience.",
    images: [
      {
        url: "/images/editorial/private-dining.png",
        alt: "A thoughtfully prepared private dining experience",
      },
    ],
  },
};

export default function ApplicationLandingPage() {
  const state = applicationPromotionConfig.launchState;
  const appleUrl =
    state === "launched"
      ? isValidStoreUrl(applicationPromotionConfig.appleAppStoreUrl)
        ? applicationPromotionConfig.appleAppStoreUrl
        : undefined
      : undefined;
  const googleUrl =
    state === "launched"
      ? isValidStoreUrl(applicationPromotionConfig.googlePlayStoreUrl)
        ? applicationPromotionConfig.googlePlayStoreUrl
        : undefined
      : undefined;

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <section className="app-landing-hero" aria-labelledby="app-landing-title">
          <Container className="app-landing-hero-grid">
            <div className="app-landing-copy">
              <p className="eyebrow eyebrow-light">
                <span className="eyebrow-line" aria-hidden="true" />
                A more personal experience
              </p>
              <h1 id="app-landing-title">
                Exceptional dining.
                <br />
                <em>Wherever life takes you.</em>
              </h1>
              <p>
                Discover remarkable chefs, curate your next gathering and make
                every experience your own.
              </p>
              <div className="app-landing-actions">
                {state === "launched" ? (
                  <>
                    {appleUrl ? (
                      <a className="button button-light" href={appleUrl} rel="noopener noreferrer">
                        Download for iPhone
                      </a>
                    ) : null}
                    {googleUrl ? (
                      <a className="button button-light" href={googleUrl} rel="noopener noreferrer">
                        Get it on Android
                      </a>
                    ) : null}
                    {!appleUrl && !googleUrl ? (
                      <Link className="button button-light" href="/experiences">
                        Explore Experiences <ArrowIcon />
                      </Link>
                    ) : null}
                  </>
                ) : state === "prelaunch" ? (
                  <Link className="button button-light" href="/experiences">
                    Coming Soon — Explore the Website <ArrowIcon />
                  </Link>
                ) : (
                  <Link className="button button-light" href="/experiences">
                    Coming Soon — Explore Website <ArrowIcon />
                  </Link>
                )}
              </div>
            </div>
            <div className="app-landing-device" aria-label="Illustrative Cheffin App concept">
              <AppDeviceFrame
                className="app-landing-device-primary"
                label="Illustrative concept preview, not an actual Cheffin App screenshot"
              >
                <div className="app-preview-screen-content">
                  <div className="app-preview-status">
                    <span>9:41</span>
                    <span aria-hidden="true">● ● ●</span>
                  </div>
                  <p className="app-preview-eyebrow">Discover</p>
                  <p className="app-preview-title">Something good starts here.</p>
                  <div className="app-preview-photo">
                    <Image
                      src="/images/editorial/private-dining.png"
                      alt=""
                      fill
                      sizes="220px"
                    />
                  </div>
                  <div className="app-preview-card-copy">
                    <span>Private Dining</span>
                    <strong>A table, made yours.</strong>
                  </div>
                  <div className="app-preview-action">Explore Experiences</div>
                  <p className="app-preview-disclaimer">
                    Illustrative concept preview
                  </p>
                </div>
              </AppDeviceFrame>
            </div>
          </Container>
        </section>

        <section className="app-landing-section" aria-labelledby="designed-title">
          <Container>
            <p className="eyebrow">Designed around you</p>
            <h2 id="designed-title">
              Your table. Your chef. Your experience.
            </h2>
            <div className="app-capability-grid">
              <article>
                <p className="app-capability-number">01</p>
                <h3>Discover</h3>
                <p>Explore chefs by culinary style, experience and location.</p>
              </article>
              <article>
                <p className="app-capability-number">02</p>
                <h3>Personalize</h3>
                <p>Shape dining around preferences, occasion and needs.</p>
              </article>
              <article>
                <p className="app-capability-number">03</p>
                <h3>Manage</h3>
                <p>Keep experience details and communications together.</p>
              </article>
            </div>
          </Container>
        </section>

        <section className="app-booking-section" aria-labelledby="booking-title">
          <Container className="app-booking-grid">
            <div>
              <p className="eyebrow">A more personal way to book</p>
              <h2 id="booking-title">Choose how your experience begins.</h2>
            </div>
            <div className="app-booking-pathways">
              <article>
                <h3>Discover and select</h3>
                <p>Explore and select your own chef when marketplace profiles are available.</p>
              </article>
              <article>
                <h3>Let Cheffin curate</h3>
                <p>Allow concierge assistance to help identify the right chef and experience.</p>
              </article>
              <Link className="button button-dark" href="/experiences">
                Explore Website Booking <ArrowIcon />
              </Link>
            </div>
          </Container>
        </section>

        <section className="app-capabilities-section" aria-labelledby="capabilities-title">
          <Container>
            <p className="eyebrow">Planned application capabilities</p>
            <h2 id="capabilities-title">A considered experience, from start to finish.</h2>
            <ul className="app-capabilities-list">
              <li>Chef discovery and profiles</li>
              <li>Personalized experience requests</li>
              <li>Menu and proposal review</li>
              <li>Booking management</li>
              <li>Communication with chefs and concierge</li>
              <li>Secure payment workflows</li>
              <li>Chef arrival updates</li>
              <li>Post-experience feedback</li>
            </ul>
          </Container>
        </section>

        <section className="app-landing-closing" aria-labelledby="closing-title">
          <Container>
            <p className="eyebrow eyebrow-light">A new way to experience Cheffin</p>
            <h2 id="closing-title">The experiences you love,<br /><em>thoughtfully brought together.</em></h2>
            <div className="app-landing-actions">
              {state === "launched" && (appleUrl || googleUrl) ? (
                <>
                  {appleUrl ? <a className="button button-light" href={appleUrl} rel="noopener noreferrer">Download for iPhone</a> : null}
                  {googleUrl ? <a className="button button-light" href={googleUrl} rel="noopener noreferrer">Get it on Android</a> : null}
                </>
              ) : (
                <Link className="button button-light" href="/experiences">
                  Explore the Experience <ArrowIcon />
                </Link>
              )}
              <Link className="text-link text-link-light" href="/experiences">
                Continue to Website Booking <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
