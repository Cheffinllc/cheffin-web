import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  chefBookingHref,
  findChefById,
  listChefs,
  type ChefProfile,
} from "../../chef-data";
import {
  experienceDefinitions,
  getExperienceById,
} from "../../experience-config";
import { ArrowIcon, Container } from "../../site-components";
import { siteConfig } from "../../site-config";
import SiteFooter from "../../site-footer";
import SiteHeader from "../../site-header";

type ChefProfilePageProps = {
  params: Promise<{ chefId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const instant = false;

function singleValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value.trim().slice(0, 100) : "";
}

export async function generateStaticParams() {
  const profiles = await listChefs();
  return profiles.length
    ? profiles.map(({ id }) => ({ chefId: id }))
    : [{ chefId: "__chef-profile-placeholder__" }];
}

export async function generateMetadata({
  params,
}: ChefProfilePageProps): Promise<Metadata> {
  const { chefId } = await params;
  const chef = await findChefById(chefId);

  if (!chef) {
    notFound();
  }

  return {
    title: `${chef.name} | Our Chefs | Cheffin`,
    description:
      chef.introduction ??
      `Learn about ${chef.name} and explore experience pathways with Cheffin.`,
  };
}

export default async function ChefProfilePage({
  params,
  searchParams,
}: ChefProfilePageProps) {
  const { chefId } = await params;
  const chef = await findChefById(chefId);

  if (!chef) {
    notFound();
  }

  const verifiedReviews = chef.reviews.filter((review) => review.verified);
  const hasVerifiedProfile = chef.verificationStatus === "verified";
  const visibleMarkets = chef.serviceMarkets.filter(
    (market) =>
      market.verificationStatus === "verified" || chef.developmentOnly,
  );

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <section
          className="chef-profile section-space"
          aria-labelledby="chef-profile-title"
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
                <li>
                  <Link href="/our-chefs/discover">
                    {siteConfig.labels.exploreOurChefs}
                  </Link>
                </li>
                <li aria-current="page">{chef.name}</li>
              </ol>
            </nav>

            <header className="chef-profile-heading">
              <div>
                {chef.developmentOnly ? (
                  <p className="chef-development-label">
                    Development Only — Not A Cheffin Professional
                  </p>
                ) : null}
                <p className="eyebrow">
                  <span className="eyebrow-line" aria-hidden="true" />
                  A Personal Introduction
                </p>
                <h1 id="chef-profile-title">{chef.name}</h1>
              </div>
            </header>

            <div
              className={`chef-profile-grid${
                chef.portrait || chef.developmentOnly
                  ? ""
                  : " chef-profile-grid--no-portrait"
              }`}
            >
              {chef.portrait ? (
                <div className="chef-profile-portrait">
                  <Image
                    src={chef.portrait.src}
                    alt={chef.portrait.alt}
                    width={chef.portrait.width}
                    height={chef.portrait.height}
                    sizes="(max-width: 900px) 100vw, 36vw"
                  />
                </div>
              ) : chef.developmentOnly ? (
                <div className="chef-profile-portrait">
                  Development Preview — No Chef Portrait Supplied
                </div>
              ) : null}

              <div className="chef-profile-sections">
                {chef.introduction ? (
                  <section
                    className="chef-profile-section"
                    aria-labelledby="chef-introduction-title"
                  >
                    <p className="eyebrow">Personal Introduction</p>
                    <h2 id="chef-introduction-title">A Note About This Profile</h2>
                    <p>{chef.introduction}</p>
                  </section>
                ) : null}

                {chef.biography ? (
                  <section
                    className="chef-profile-section"
                    aria-labelledby="chef-biography-title"
                  >
                    <p className="eyebrow">Professional Background</p>
                    <h2 id="chef-biography-title">Biography</h2>
                    <p>{chef.biography}</p>
                  </section>
                ) : null}

                {chef.culinaryPhilosophy ? (
                  <section
                    className="chef-profile-section"
                    aria-labelledby="chef-philosophy-title"
                  >
                    <p className="eyebrow">At The Table</p>
                    <h2 id="chef-philosophy-title">Culinary Philosophy</h2>
                    <p>{chef.culinaryPhilosophy}</p>
                  </section>
                ) : null}

                {hasVerifiedProfile &&
                typeof chef.yearsOfExperience === "number" ? (
                  <section
                    className="chef-profile-section"
                    aria-labelledby="chef-experience-title"
                  >
                    <p className="eyebrow">Professional Experience</p>
                    <h2 id="chef-experience-title">Years Of Experience</h2>
                    <p>{chef.yearsOfExperience}</p>
                  </section>
                ) : null}

                {chef.specialties.length ? (
                  <section
                    className="chef-profile-section"
                    aria-labelledby="chef-specialties-title"
                  >
                    <p className="eyebrow">Culinary Perspective</p>
                    <h2 id="chef-specialties-title">Culinary Specialties</h2>
                    <ul className="chef-specialty-list">
                      {chef.specialties.map((specialty) => (
                        <li key={specialty}>{specialty}</li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                {hasVerifiedProfile && chef.credentials.length ? (
                  <section
                    className="chef-profile-section"
                    aria-labelledby="chef-credentials-title"
                  >
                    <p className="eyebrow">Verified Details</p>
                    <h2 id="chef-credentials-title">Professional Credentials</h2>
                    <ul>
                      {chef.credentials.map((credential) => (
                        <li key={credential}>{credential}</li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                {visibleMarkets.length ? (
                  <section
                    className="chef-profile-section"
                    aria-labelledby="chef-markets-title"
                  >
                    <p className="eyebrow">Location</p>
                    <h2 id="chef-markets-title">Service Markets</h2>
                    {chef.developmentOnly ? (
                      <p>
                        Development example only; this is not verified service
                        coverage.
                      </p>
                    ) : null}
                    <ul>
                      {visibleMarkets.map((market) => (
                        <li key={market.id}>{market.name}</li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                {chef.portfolio.length && hasVerifiedProfile ? (
                  <section
                    className="chef-profile-section"
                    aria-labelledby="chef-portfolio-title"
                  >
                    <p className="eyebrow">Selected Work</p>
                    <h2 id="chef-portfolio-title">Culinary Portfolio</h2>
                    <div className="chef-directory-grid">
                      {chef.portfolio.map((asset) => (
                        <figure key={asset.src}>
                          <div className="chef-directory-portrait">
                            <Image
                              src={asset.src}
                              alt={asset.alt}
                              fill
                              sizes="(max-width: 600px) 100vw, 33vw"
                            />
                          </div>
                          {asset.caption ? <figcaption>{asset.caption}</figcaption> : null}
                        </figure>
                      ))}
                    </div>
                  </section>
                ) : null}

                {verifiedReviews.length && hasVerifiedProfile ? (
                  <section
                    className="chef-profile-section"
                    aria-labelledby="chef-reviews-title"
                  >
                    <p className="eyebrow">Shared Experiences</p>
                    <h2 id="chef-reviews-title">Verified Customer Reviews</h2>
                    {verifiedReviews.map((review) => (
                      <blockquote key={review.id}>
                        <p>{review.text}</p>
                        <footer>{review.reviewerName}</footer>
                      </blockquote>
                    ))}
                  </section>
                ) : null}

                <Suspense
                  fallback={
                    <p className="chef-directory-loading" role="status">
                      Preparing experience pathways…
                    </p>
                  }
                >
                  <ChefExperienceChoices
                    chef={chef}
                    searchParams={searchParams}
                  />
                </Suspense>
              </div>
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

type ChefExperienceChoicesProps = {
  chef: ChefProfile;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function ChefExperienceChoices({
  chef,
  searchParams,
}: ChefExperienceChoicesProps) {
  const query = await searchParams;
  const requestedMarket = singleValue(query.market);
  const draftId = singleValue(query.draftId);
  const selectedMarket = chef.serviceMarkets.find(
    (market) =>
      market.id === requestedMarket &&
      (market.verificationStatus === "verified" || chef.developmentOnly),
  );
  const profileExperiences = chef.experienceIds.flatMap((id) => {
    const experience = getExperienceById(id);
    return experience ? [experience] : [];
  });
  const experienceChoices = profileExperiences.length
    ? profileExperiences
    : experienceDefinitions;

  return (
    <section
      className="chef-profile-section"
      aria-labelledby="chef-experience-choices-title"
    >
      <p className="eyebrow">A Personal Next Step</p>
      <h2 id="chef-experience-choices-title">
        {profileExperiences.length ? "Experience Types" : "Choose An Experience"}
      </h2>
      {profileExperiences.length ? (
        <p>
          Explore a service type to carry into the interim planning page. Dates,
          availability, pricing and chef eligibility are not confirmed here.
        </p>
      ) : (
        <p>
          No experience types are verified for this profile yet. Choose a
          service to carry forward; this does not confirm that the chef can
          provide it.
        </p>
      )}
      <div className="chef-experience-choices">
        {experienceChoices.map((experience) => (
          <Link
            className="chef-experience-choice"
            href={chefBookingHref(
              chef,
              experience.id,
              selectedMarket?.id,
              draftId || undefined,
            )}
            key={experience.id}
          >
            <span>{experience.title}</span>
            <span>
              Select This Chef <ArrowIcon />
            </span>
          </Link>
        ))}
      </div>
      <p>
        The interim page does not submit a booking, contact a chef or create a
        reservation.
      </p>
    </section>
  );
}
