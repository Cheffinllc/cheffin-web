import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { Container } from "../../site-components";
import {
  experienceDefinitions,
  getExperienceById,
} from "../../experience-config";
import { BookingQuestionnaire } from "../../booking-questionnaire";
import { findChefById, listChefs } from "../../chef-data";
import SiteFooter from "../../site-footer";
import SiteHeader from "../../site-header";

type BookingPageProps = {
  params: Promise<{ serviceId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const instant = false;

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
    description: `Plan the details of ${experience.title} with Cheffin's booking questionnaire.`,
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
  const query = await searchParams;
  const requestedChefId =
    typeof query.chefId === "string" ? query.chefId.trim().slice(0, 100) : "";
  const requestedMarketId =
    typeof query.market === "string" ? query.market.trim().slice(0, 100) : "";
  const discoveryPathValue =
    typeof query.discoveryPath === "string" ? query.discoveryPath : "";
  const discoveryPath =
    discoveryPathValue === "concierge" || discoveryPathValue === "marketplace"
      ? discoveryPathValue
      : undefined;
  const draftId =
    typeof query.draftId === "string" ? query.draftId.trim().slice(0, 100) : undefined;
  const stageValue =
    typeof query.stage === "string" ? query.stage : "";
  const chef =
    /^[a-z0-9-]{1,80}$/.test(requestedChefId)
      ? await findChefById(requestedChefId)
      : undefined;
  // Production-eligible chefs only; development fixtures never count as bookable.
  const eligibleChefCount = (await listChefs({ experienceId: experience.id })).filter(
    (candidate) => !candidate.developmentOnly,
  ).length;
  const chefContext =
    chef &&
    chef.experienceIds.includes(experience.canonicalId)
      ? {
          chefId: chef.id,
          chefName: chef.name,
          developmentOnly: chef.developmentOnly === true,
          experienceIds: chef.experienceIds,
          marketIds: chef.serviceMarkets
            .filter(
              (market) =>
                market.verificationStatus === "verified" ||
                chef.developmentOnly,
            )
            .map((market) => market.id),
          portrait: chef.portrait ? { src: chef.portrait.src, alt: chef.portrait.alt } : undefined,
        }
      : undefined;

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />

      <main id="main-content">
        <section
          className={`booking-questionnaire-page booking-questionnaire-page--${experience.canonicalId}`}
          aria-labelledby="booking-page-title"
          style={{
            "--booking-photo": `url("${experience.imageSrc}")`,
            "--booking-photo-position": experience.imagePosition,
          } as CSSProperties}
        >
          <Container>
            <h1 className="sr-only" id="booking-page-title">
              Plan {experience.title}
            </h1>
            <BookingQuestionnaire
              key={`${experience.canonicalId}-${draftId ?? "new"}-${stageValue || "questionnaire"}-${discoveryPath ?? "none"}-${requestedChefId || "none"}`}
              experience={experience}
              requestedMarketId={requestedMarketId || undefined}
              discoveryPath={discoveryPath}
              chefContext={chefContext}
              draftId={draftId}
              eligibleChefCount={eligibleChefCount}
              initialStage={
                stageValue === "review"
                  ? "review"
                  : stageValue === "matching"
                    ? "matching"
                    : "questionnaire"
              }
            />
          </Container>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
