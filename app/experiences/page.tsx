import type { Metadata } from "next";
import { Container, ExperienceCard } from "../site-components";
import { experienceDefinitions } from "../experience-config";
import { siteConfig } from "../site-config";
import SiteFooter from "../site-footer";
import SiteHeader from "../site-header";

export const metadata: Metadata = {
  title: "Explore Experiences | Cheffin",
  description:
    "Explore private dining, personal meal prep, events and celebrations, and culinary experiences with Cheffin.",
};

const cardImageSizes =
  "(max-width: 600px) calc(100vw - 2.5rem), (max-width: 1020px) calc(50vw - 2rem), (max-width: 1467px) calc(50vw - 4rem), 620px";

export default function ExperiencesPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />

      <main id="main-content">
        <section
          className="experience-directory-intro"
          aria-labelledby="experience-directory-title"
        >
          <Container>
            <p className="eyebrow">
              <span className="eyebrow-line" aria-hidden="true" />
              {siteConfig.labels.exploreExperiences}
            </p>
            <h1 id="experience-directory-title">
              A table for every occasion.
            </h1>
            <p className="experience-directory-description">
              Discover thoughtful ways to bring chef-led dining into your home,
              celebrations and shared moments. The details are shaped around
              each experience and confirmed with the selected chef.
            </p>
          </Container>
        </section>

        <section
          className="experience-directory-listing"
          aria-label={siteConfig.labels.experiences}
        >
          <Container>
            <div className="experience-directory-grid">
              {experienceDefinitions.map((experience) => (
                <ExperienceCard
                  key={experience.id}
                  experienceId={experience.id}
                  title={experience.title}
                  description={experience.cardDescription}
                  imageSrc={experience.imageSrc}
                  imageAlt={experience.imageAlt}
                  imagePosition={experience.imagePosition}
                  imageSizes={cardImageSizes}
                  showLinkLabel
                />
              ))}
            </div>
            <p className="section-footnote">
              Every experience is shaped around the occasion and the people
              gathered.
            </p>
          </Container>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
