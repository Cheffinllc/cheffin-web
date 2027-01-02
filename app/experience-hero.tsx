import Image from "next/image";
import Link from "next/link";
import { BookingCTA } from "./site-components";
import type { ExperienceDefinition } from "./experience-config";
import { siteConfig } from "./site-config";
import { privateDiningCulinaryBudget } from "./commercial-config";

type ExperienceHeroProps = {
  experience: ExperienceDefinition;
};

export function ExperienceHero({ experience }: ExperienceHeroProps) {
  const { hero } = experience;

  return (
    <section
      className={`experience-hero experience-hero--${hero.layout}`}
      data-gradient={hero.gradient}
      data-text-position={hero.textPosition}
      data-text-theme={hero.textTheme}
      aria-labelledby="experience-title"
    >
      <div className="experience-hero-media">
        <Image
          className="experience-hero-image"
          src={hero.imageSrc}
          alt={hero.imageAlt}
          fill
          sizes="100vw"
          preload
          fetchPriority="high"
          style={{ objectPosition: hero.objectPosition }}
        />
        {hero.gradient !== "none" ? (
          <span className="experience-hero-gradient" aria-hidden="true" />
        ) : null}
      </div>
      <div className="experience-hero-copy">
        <div
          className={`experience-hero-copy-inner${hero.layout === "editorial-below" ? " container" : ""}`}
        >
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/experiences">{siteConfig.labels.experiences}</Link>
              </li>
              <li aria-current="page">{experience.title}</li>
            </ol>
          </nav>
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            A Personal Chef Experience
          </p>
          <h1 id="experience-title">{experience.title}</h1>
          <p className="experience-editorial-headline">
            {experience.editorialHeadline}
          </p>
          <p className="experience-hero-description">
            {experience.heroDescription}
          </p>
          {experience.canonicalId === "private-dining" ? (
            <p className="experience-hero-pricing">
              <strong>{privateDiningCulinaryBudget.copy.experienceStartingAt}</strong>
              <span>{privateDiningCulinaryBudget.copy.experienceDisclosure}</span>
            </p>
          ) : null}
          <BookingCTA
            experienceId={experience.id}
            variant={hero.textTheme === "light" ? "light" : "dark"}
          />
        </div>
      </div>
    </section>
  );
}
