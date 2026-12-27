import Image from "next/image";
import {
  ArrowIcon,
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
    title: "Private dining",
    description: "A thoughtfully prepared dinner, made just for your table.",
    artwork: "dining" as const,
  },
  {
    title: "Personal meal prep",
    description: "A little more ease, and a lot more good food, all week.",
    artwork: "meal-prep" as const,
  },
  {
    title: "Events & celebrations",
    description: "Bring everyone together around something wonderful.",
    artwork: "celebrations" as const,
  },
  {
    title: "Culinary experiences",
    description: "Make the occasion about more than what’s on the plate.",
    artwork: "culinary" as const,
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
    label: "Coming soon",
    message:
      "We’re shaping a more personal way to experience Cheffin, wherever you are.",
  },
  prelaunch: {
    label: "Coming soon",
    message:
      "A more personal way to plan and enjoy your next great meal is on its way.",
  },
  launched: {
    label: "Now launched",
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
                  Explore experiences <ArrowIcon />
                </Button>
                <a className="text-link" href="#how-it-works">
                  Discover the Cheffin difference
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
              <div className="hero-note">
                Good food, made personal.
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-image-wrap">
                <Image
                  src="/chef-editorial.svg"
                  alt="Illustrated placeholder of a chef preparing a meal in a warm, sunlit kitchen"
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes="(max-width: 900px) 100vw, 52vw"
                  className="hero-image"
                />
                <div className="image-caption">
                  <span>Editorial illustration · Photography to come</span>
                  <span aria-hidden="true">01 / 04</span>
                </div>
              </div>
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
          <Container className="chef-story-grid">
            <div className="chef-story-art" aria-hidden="true">
              <div className="chef-story-art-inner">
                <span className="chef-story-sun" />
                <span className="chef-story-stem chef-story-stem-one" />
                <span className="chef-story-stem chef-story-stem-two" />
                <span className="chef-story-vase" />
                <span className="chef-story-table" />
                <span className="chef-story-bowl" />
              </div>
              <span className="chef-story-art-caption">A place at your table</span>
            </div>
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
                Get to know the experience <span aria-hidden="true">↗</span>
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
                A little Cheffin, wherever you go
              </p>
              <h2 id="app-title">
                Cheffin, in
                <br />
                <em>your pocket.</em>
              </h2>
              <p className="app-description">
                Your next great meal is a tap away.
              </p>
              <p className="app-status">
                <span className="status-dot" aria-hidden="true" />
                {appMessage.label}
              </p>
              <p className="app-status-copy">{appMessage.message}</p>
            </div>
            <div className="app-art" aria-hidden="true">
              <div className="app-orbit app-orbit-one" />
              <div className="app-orbit app-orbit-two" />
              <div className="phone">
                <div className="phone-speaker" />
                <div className="phone-screen">
                  <Image
                    className="phone-emblem"
                    src={siteConfig.logos.signatureCOnLight}
                    alt=""
                    width={48}
                    height={48}
                  />
                </div>
              </div>
              <span className="app-art-caption">The good things, closer.</span>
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
            <div className="footer-brand">
              <a className="brand-logo-link" href="#top" aria-label={`${siteConfig.brandName} home`}>
                <Image
                  className="brand-wordmark footer-wordmark"
                  src={siteConfig.logos.wordmarkOnLight}
                  alt=""
                  width={440}
                  height={140}
                />
              </a>
              <p className="footer-tagline">{siteConfig.tagline}</p>
              <p>
                Remarkable chefs.
                <br />
                Personal experiences.
                <br />
                Wherever life happens.
              </p>
            </div>
            <div className="footer-column">
              <h2>Explore</h2>
              <a href="#experiences">Experiences</a>
              <a href="#chefs">Our chefs</a>
              <a href="#how-it-works">How it works</a>
            </div>
            <div className="footer-column">
              <h2>Cheffin</h2>
              <a href="#chefs">About us</a>
              <a href="#the-app">The app</a>
              <a href="#experiences">Book an experience</a>
            </div>
            <div className="footer-app-note">
              <p>{appMessage.label}</p>
              <a href="#the-app">
                Discover the app <span aria-hidden="true">↗</span>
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
