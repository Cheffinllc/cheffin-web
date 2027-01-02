import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExperienceHero } from "../../experience-hero";
import {
  BookingCTA,
  Container,
  ExperienceCard,
  SectionHeading,
  StepCard,
} from "../../site-components";
import {
  experienceDefinitions,
  getExperienceById,
} from "../../experience-config";
import { siteConfig } from "../../site-config";
import SiteFooter from "../../site-footer";
import SiteHeader from "../../site-header";

type ExperiencePageProps = {
  params: Promise<{ serviceId: string }>;
};

export const instant = false;

const relatedImageSizes =
  "(max-width: 600px) calc(100vw - 2.5rem), (max-width: 1020px) calc(50vw - 2rem), 360px";

export function generateStaticParams() {
  return experienceDefinitions.map(({ id }) => ({ serviceId: id }));
}

export async function generateMetadata({
  params,
}: ExperiencePageProps): Promise<Metadata> {
  const { serviceId } = await params;
  const experience = getExperienceById(serviceId);

  if (!experience) {
    notFound();
  }

  return {
    title: `${experience.title} | Cheffin`,
    description: experience.metaDescription,
  };
}

export default async function ExperienceDetailPage({
  params,
}: ExperiencePageProps) {
  const { serviceId } = await params;
  const experience = getExperienceById(serviceId);

  if (!experience) {
    notFound();
  }

  const relatedExperiences = experienceDefinitions.filter((candidate) =>
    experience.relatedExperienceIds.includes(candidate.id),
  );

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />

      <main id="main-content">
        <ExperienceHero experience={experience} />

        <section
          className="experience-story section-space"
          aria-labelledby="experience-story-title"
        >
          <Container className="experience-story-grid">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                Made Personal
              </p>
              <h2 id="experience-story-title">
                {experience.introductionHeadline}
              </h2>
            </div>
            <p>{experience.introduction}</p>
          </Container>
        </section>

        <section
          className="experience-details section-space"
          aria-label={`${experience.title} details`}
        >
          <Container className="experience-details-grid">
            <section aria-labelledby="experience-inclusions-title">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                Thoughtfully Considered
              </p>
              <h2 id="experience-inclusions-title">
                What May Be Included
              </h2>
              <p>{experience.inclusionsIntroduction}</p>
              <ul className="experience-detail-list">
                {experience.inclusions.map((inclusion) => (
                  <li key={inclusion}>{inclusion}</li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="experience-occasions-title">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                A Good Fit For
              </p>
              <h2 id="experience-occasions-title">Make It Your Occasion</h2>
              <p>{experience.occasionsIntroduction}</p>
              <ul className="experience-detail-list">
                {experience.occasions.map((occasion) => (
                  <li key={occasion}>{occasion}</li>
                ))}
              </ul>
            </section>
          </Container>
        </section>

        <section
          className="experience-process how-it-works section-space"
          aria-labelledby="experience-process-title"
        >
          <Container>
            <SectionHeading
              eyebrow={siteConfig.labels.howItWorks}
              title={`How It Works for ${experience.title}`}
              description={experience.processNote}
              id="experience-process-title"
              align="center"
            />
            <div className="steps-grid">
              {experience.processSteps.map((step, index) => (
                <StepCard
                  key={step.title}
                  number={`0${index + 1}`}
                  title={step.title}
                  description={step.description}
                />
              ))}
            </div>
          </Container>
        </section>

        <section
          className="experience-faq section-space"
          aria-labelledby="experience-faq-title"
        >
          <Container className="experience-faq-container">
            <SectionHeading
              eyebrow="Before You Begin"
              title="A Few Things to Know"
              description="Each arrangement is shaped with the selected chef. Confirm the specific details before booking."
              id="experience-faq-title"
            />
            <div className="experience-faq-list">
              {experience.faqs.map((faq) => (
                <details className="experience-faq-item" key={faq.question}>
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </Container>
        </section>

        <section
          className="experience-related section-space"
          aria-labelledby="related-experiences-title"
        >
          <Container>
            <SectionHeading
              eyebrow="Keep Exploring"
              title="Related Experiences"
              description="Explore another thoughtful way to gather, dine or discover something new."
              id="related-experiences-title"
            />
            <div className="related-experience-grid">
              {relatedExperiences.map((relatedExperience) => (
                <ExperienceCard
                  key={relatedExperience.id}
                  experienceId={relatedExperience.id}
                  title={relatedExperience.title}
                  description={relatedExperience.cardDescription}
                  imageSrc={relatedExperience.imageSrc}
                  imageAlt={relatedExperience.imageAlt}
                  imagePosition={relatedExperience.imagePosition}
                  imageSizes={relatedImageSizes}
                  showLinkLabel
                />
              ))}
            </div>
          </Container>
        </section>

        <section
          className="experience-final-cta"
          aria-labelledby="experience-final-title"
        >
          <Container>
            <p className="eyebrow">
              <span className="eyebrow-line" aria-hidden="true" />
              Make It Personal
            </p>
            <h2 id="experience-final-title">Start with the occasion.</h2>
            <p>
              Share the details of your experience and submit a request. Our
              team reviews every request and follows up with a personalized
              proposal before anything is confirmed.
            </p>
            <BookingCTA experienceId={experience.id} />
          </Container>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
