import Image from "next/image";
import {
  ArrowIcon,
  AppDeviceFrame,
  Button,
  Container,
  ExperienceCard,
  SectionHeading,
  StepCard,
} from "./site-components";
import { siteConfig, type AppStatus } from "./site-config";
import SiteHeader from "./site-header";

const experiences = [
  {
    title: siteConfig.labels.privateDining,
    description: "A thoughtfully prepared dinner, made just for your table.",
    imageSrc: "/images/editorial/private-dining.png",
    imageAlt:
      "Herb-crusted lamb with roasted vegetables served at an intimate dinner table.",
    imagePosition: "50% 50%",
  },
  {
    title: siteConfig.labels.personalMealPrep,
    description: "A little more ease, and a lot more good food, all week.",
    imageSrc: "/images/editorial/meal-prep.png",
    imageAlt:
      "Salmon, asparagus, tomatoes, and grains portioned into glass meal containers.",
    imagePosition: "50% 50%",
  },
  {
    title: siteConfig.labels.eventsCelebrations,
    description: "Bring everyone together around something wonderful.",
    imageSrc: "/images/editorial/events-celebrations.png",
    imageAlt:
      "A candlelit outdoor dining table arranged with flowers and place settings.",
    imagePosition: "50% 50%",
  },
  {
    title: siteConfig.labels.culinaryExperiences,
    description: "Make the occasion about more than what’s on the plate.",
    imageSrc: "/images/editorial/culinary-experiences.png",
    imageAlt:
      "A chef leads guests through a hands-on cooking experience in a kitchen.",
    imagePosition: "50% 50%",
  },
];

const steps = [
  {
    number: "01",
    title: "Discover your experience.",
    description:
      "Choose the occasion, location, guest count and culinary preferences.",
  },
  {
    number: "02",
    title: "Connect with your chef.",
    description:
      "Explore available chefs or let our concierge help curate your experience.",
  },
  {
    number: "03",
    title: "Enjoy the moment.",
    description:
      "Your chef handles the culinary details, so you can focus on your guests.",
  },
];

const appMessages: Record<AppStatus, { label: string; message: string }> = {
  development: {
    label: "Coming Soon",
    message:
      "We’re shaping a more personal way to experience Cheffin, wherever you are.",
  },
  prelaunch: {
    label: "Coming Soon",
    message:
      "A more personal way to plan and enjoy your next great meal is on its way.",
  },
  launched: {
    label: "Now Launched",
    message:
      "A little more Cheffin, wherever the day takes you. Store links will appear here when they’re ready.",
  },
} as const;

export default function Home() {
  const appMessage = appMessages[siteConfig.appStatus];

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />

      <main id="main-content">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero-visual">
            <div className="hero-image-wrap">
              <Image
                src="/images/editorial/hero.png?v=2"
                alt="A chef's hand garnishing seared scallops with fresh herbs."
                fill
                loading="lazy"
                fetchPriority="high"
                sizes="100vw"
                className="hero-image"
                style={{ objectPosition: "50% 50%" }}
              />
            </div>
          </div>
          <Container className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                A more personal kind of dining
              </p>
              <h1 id="hero-title">
                Exceptional dining.
                <br />
                <em>Entirely yours.</em>
              </h1>
              <p className="hero-description">
                Remarkable chefs. Personal experiences. Wherever life happens.
              </p>
              <div className="hero-actions">
                <Button href="#experiences">
                  {siteConfig.labels.exploreExperiences} <ArrowIcon />
                </Button>
                <a className="text-link" href="#how-it-works">
                  {siteConfig.labels.discoverDifference}
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
              <div className="hero-note">Good food, made personal.</div>
            </div>
          </Container>
          <a className="scroll-cue" href="#experiences">
            <span>Scroll to explore</span>
            <span className="scroll-cue-line" aria-hidden="true" />
          </a>
        </section>

        <section
          className="experiences section-space"
          id="experiences"
          aria-labelledby="experiences-title"
        >
          <Container>
            <SectionHeading
              eyebrow="A table for every occasion"
              title="The way you want to dine."
              description="From an everyday reset to a once-in-a-lifetime gathering, there’s a Cheffin experience for it."
              id="experiences-title"
            />
            <div className="experience-grid">
              {experiences.map((experience) => (
                <ExperienceCard key={experience.title} {...experience} />
              ))}
            </div>
            <p className="section-footnote">
              Thoughtfully considered. Always centered around you.
            </p>
          </Container>
        </section>

        <section className="chef-story" id="chefs" aria-labelledby="chefs-title">
          <div className="chef-story-visual">
            <Image
              className="chef-story-image"
              src="/images/editorial/our-chefs-hero.png"
              alt="Editorial photograph of a chef preparing a plated dish in a bright kitchen."
              fill
              loading="lazy"
              sizes="100vw"
            />
          </div>
          <Container className="chef-story-grid">
            <div className="chef-story-copy">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                Good food starts with good company
              </p>
              <h2 id="chefs-title">
                A chef who makes
                <br />
                <em>it feel like yours.</em>
              </h2>
              <p>
                The best meals begin with a conversation. Cheffin brings people
                and culinary talent together to create experiences that feel
                considered, comfortable and distinctly personal.
              </p>
              <a className="text-link" href="#how-it-works">
                {siteConfig.labels.getToKnowExperience}{" "}
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </Container>
        </section>

        <section
          className="how-it-works section-space"
          id="how-it-works"
          aria-labelledby="how-title"
        >
          <Container>
            <SectionHeading
              eyebrow="A few thoughtful steps"
              title="From first thought to first bite."
              description="Good hospitality should feel effortless. We keep the journey simple, so you can focus on being there."
              id="how-title"
              align="center"
            />
            <div className="steps-grid">
              {steps.map((step) => (
                <StepCard key={step.title} {...step} />
              ))}
            </div>
          </Container>
        </section>

        <section
          className="app-promotion"
          id="the-app"
          aria-labelledby="app-title"
        >
          <Container className="app-promotion-inner">
            <div className="app-copy">
              <p className="eyebrow eyebrow-light">
                <span className="eyebrow-line" aria-hidden="true" />
                The Cheffin App, wherever you go
              </p>
              <h2 id="app-title">
                Cheffin, in
                <br />
                <em>your pocket.</em>
              </h2>
              <p className="app-description">
                Your next great meal is a tap away.
              </p>
              <p className="app-supporting-copy">
                Discover remarkable chefs, personalize your experience, and
                manage every detail, all in one place.
              </p>
              <p className="app-status">
                <span className="status-dot" aria-hidden="true" />
                {appMessage.label}
              </p>
              <p className="app-status-copy">{appMessage.message}</p>
            </div>
            <div className="app-showcase">
              <div className="app-art">
                <AppDeviceFrame
                  className="app-device--primary"
                  label="Illustrative concept preview, not an actual Cheffin App screenshot: experience discovery."
                >
                  <div className="app-preview-screen-content">
                    <div className="app-preview-status">
                      <span>9:41</span>
                      <span aria-hidden="true">● ● ●</span>
                    </div>
                    <div className="app-preview-brand">
                      <Image
                        src={siteConfig.logos.wordmarkOnLight}
                        alt=""
                        width={440}
                        height={140}
                      />
                      <span>Concept</span>
                    </div>
                    <p className="app-preview-eyebrow">
                      Experience Discovery
                    </p>
                    <p className="app-preview-title">
                      Something good starts here.
                    </p>
                    <div className="app-preview-photo">
                      <Image
                        src="/images/editorial/private-dining.png"
                        alt=""
                        fill
                        loading="lazy"
                        sizes="(max-width: 900px) 42vw, 190px"
                      />
                    </div>
                    <div className="app-preview-card-copy">
                      <span>{siteConfig.labels.privateDining}</span>
                      <strong>A table, made yours.</strong>
                    </div>
                    <div className="app-preview-action">
                      {siteConfig.labels.exploreExperiences}
                    </div>
                    <p className="app-preview-disclaimer">
                      Illustrative concept preview
                    </p>
                  </div>
                </AppDeviceFrame>
                <AppDeviceFrame
                  className="app-device--secondary"
                  label="Illustrative concept preview, not an actual Cheffin App screenshot: personalized experience journey."
                >
                  <div className="app-preview-screen-content">
                    <div className="app-preview-status">
                      <span>9:41</span>
                      <span aria-hidden="true">● ● ●</span>
                    </div>
                    <div className="app-preview-brand">
                      <Image
                        src={siteConfig.logos.wordmarkOnLight}
                        alt=""
                        width={440}
                        height={140}
                      />
                      <span>Concept</span>
                    </div>
                    <p className="app-preview-eyebrow">A Personal Journey</p>
                    <p className="app-preview-title">Make it yours.</p>
                    <div className="app-preview-photo app-preview-photo--chef">
                      <Image
                        src="/images/editorial/our-chefs-hero.png"
                        alt=""
                        fill
                        loading="lazy"
                        sizes="(max-width: 900px) 40vw, 180px"
                      />
                    </div>
                    <div className="app-preview-options">
                      <span>Occasion</span>
                      <span>Guest Count</span>
                      <span>Culinary Preferences</span>
                    </div>
                    <div className="app-preview-action app-preview-action--light">
                      Personalize Experience
                    </div>
                    <p className="app-preview-disclaimer">
                      Illustrative concept preview
                    </p>
                  </div>
                </AppDeviceFrame>
              </div>
              <p className="app-art-caption">
                Illustrative previews, not screenshots from the Cheffin App.
              </p>
            </div>
          </Container>
        </section>

        <section className="closing-note" aria-label="Cheffin">
          <Container>
            <p>
              Come as you are. <em>We’ll take care of the table.</em>
            </p>
          </Container>
        </section>
      </main>

      <footer className="site-footer">
        <Container>
          <div className="footer-main">
            <a
              className="brand-logo-link footer-brand-logo"
              href="#top"
              aria-label={`${siteConfig.brandName} home`}
            >
              <Image
                className="brand-wordmark footer-wordmark"
                src={siteConfig.logos.wordmarkOnLight}
                alt=""
                width={440}
                height={140}
              />
            </a>
            <p className="footer-heading footer-tagline">
              {siteConfig.tagline}
            </p>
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
              <a href="#experiences">{siteConfig.labels.experiences}</a>
              <a href="#chefs">{siteConfig.labels.ourChefs}</a>
              <a href="#how-it-works">{siteConfig.labels.howItWorks}</a>
            </nav>
            <h2 className="footer-heading footer-heading--cheffin">Cheffin</h2>
            <nav
              className="footer-links footer-links--cheffin"
              aria-label="Cheffin"
            >
              <a href="#chefs">{siteConfig.labels.aboutUs}</a>
              <a href="#the-app">{siteConfig.labels.cheffinApp}</a>
              <a href="#experiences">{siteConfig.labels.bookExperience}</a>
            </nav>
            <h2 className="footer-heading footer-heading--app">
              {appMessage.label}
            </h2>
            <div className="footer-links footer-links--app">
              <a href="#the-app">
                {siteConfig.labels.discoverCheffinApp}{" "}
                <span aria-hidden="true">↗</span>
              </a>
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
    </>
  );
}
