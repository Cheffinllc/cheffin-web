import {
  bookingPath,
  experienceDefinitions,
  getExperienceById,
  type ExperienceId,
} from "./experience-config";
import {
  resolveCanonicalExperienceId,
  type CanonicalExperienceId,
} from "./booking-domain";

export type ChefVerificationStatus = "unverified" | "verified";
export type ChefPublicationStatus = "draft" | "published";
export type ExternalIntegrationStatus = "not-connected" | "connected";

export type ChefMarket = {
  id: string;
  name: string;
  verificationStatus: ChefVerificationStatus;
};

export type ChefPortrait = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type ChefPortfolioAsset = {
  src: string;
  alt: string;
  caption?: string;
};

export type VerifiedChefReview = {
  id: string;
  reviewerName: string;
  text: string;
  verified: true;
};

export type ChefProfile = {
  id: string;
  name: string;
  publicationStatus: ChefPublicationStatus;
  verificationStatus: ChefVerificationStatus;
  developmentOnly?: true;
  portrait?: ChefPortrait;
  serviceMarkets: readonly ChefMarket[];
  introduction?: string;
  biography?: string;
  culinaryPhilosophy?: string;
  yearsOfExperience?: number;
  specialties: readonly string[];
  credentials: readonly string[];
  experienceIds: readonly CanonicalExperienceId[];
  portfolio: readonly ChefPortfolioAsset[];
  reviews: readonly VerifiedChefReview[];
  integrations: {
    availability: ExternalIntegrationStatus;
    pricing: ExternalIntegrationStatus;
    reviews: ExternalIntegrationStatus;
    marketplaceMatching: ExternalIntegrationStatus;
    conciergeMatching: ExternalIntegrationStatus;
    booking: ExternalIntegrationStatus;
  };
};

export type ChefFilters = {
  name?: string;
  marketId?: string;
  specialty?: string;
  experienceId?: ExperienceId | CanonicalExperienceId;
};

export type ChefDiscoveryOptions = {
  markets: readonly Pick<ChefMarket, "id" | "name">[];
  specialties: readonly string[];
};

export const developmentChefProfileId = "development-chef-profile";

export interface ChefDataSource {
  list(filters?: ChefFilters): Promise<readonly ChefProfile[]>;
  findById(id: string): Promise<ChefProfile | undefined>;
}

const developmentFixture: ChefProfile = {
  id: developmentChefProfileId,
  name: "Development Profile Preview",
  publicationStatus: "draft",
  verificationStatus: "unverified",
  developmentOnly: true,
  serviceMarkets: [
    {
      id: "development-market",
      name: "Development Example Market",
      verificationStatus: "unverified",
    },
  ],
  introduction:
    "This sample record exists only to exercise the profile template. It does not represent a Cheffin chef.",
  specialties: ["Development Example Specialty"],
  credentials: [],
  experienceIds: experienceDefinitions.map(({ canonicalId }) => canonicalId),
  portfolio: [],
  reviews: [],
  integrations: {
    availability: "not-connected",
    pricing: "not-connected",
    reviews: "not-connected",
    marketplaceMatching: "not-connected",
    conciergeMatching: "not-connected",
    booking: "not-connected",
  },
};

function currentProfiles(): readonly ChefProfile[] {
  if (process.env.NODE_ENV === "development") {
    return [developmentFixture];
  }

  return [];
}

function visibleMarkets(profile: ChefProfile): readonly ChefMarket[] {
  if (profile.developmentOnly && process.env.NODE_ENV === "development") {
    return profile.serviceMarkets;
  }

  return profile.serviceMarkets.filter(
    (market) => market.verificationStatus === "verified",
  );
}

function isPublicProfile(profile: ChefProfile): boolean {
  if (profile.developmentOnly) {
    return process.env.NODE_ENV === "development";
  }

  return (
    profile.publicationStatus === "published" &&
    profile.verificationStatus === "verified"
  );
}

const localChefDataSource: ChefDataSource = {
  async list(filters = {}) {
    return currentProfiles().filter((profile) => {
      if (!isPublicProfile(profile)) {
        return false;
      }

      if (
        filters.name &&
        !profile.name.toLocaleLowerCase().includes(filters.name.toLocaleLowerCase())
      ) {
        return false;
      }

      if (
        filters.marketId &&
        !visibleMarkets(profile).some((market) => market.id === filters.marketId)
      ) {
        return false;
      }

      if (
        filters.specialty &&
        !profile.specialties.some(
          (specialty) =>
            specialty.toLocaleLowerCase() ===
            filters.specialty?.toLocaleLowerCase(),
        )
      ) {
        return false;
      }

      if (
        filters.experienceId &&
        (() => {
          const canonicalId = resolveCanonicalExperienceId(filters.experienceId);
          return (
            canonicalId !== undefined &&
            !profile.experienceIds.includes(canonicalId)
          );
        })()
      ) {
        return false;
      }

      return true;
    });
  },
  async findById(id) {
    if (!/^[a-z0-9-]{1,80}$/.test(id)) {
      return undefined;
    }

    return currentProfiles().find(
      (profile) => profile.id === id && isPublicProfile(profile),
    );
  },
};

const chefDataSource: ChefDataSource = localChefDataSource;

export function listChefs(filters?: ChefFilters) {
  return chefDataSource.list(filters);
}

export function findChefById(id: string) {
  return chefDataSource.findById(id);
}

export async function getChefDiscoveryOptions(): Promise<ChefDiscoveryOptions> {
  const profiles = await listChefs();
  const markets = new Map<string, Pick<ChefMarket, "id" | "name">>();
  const specialties = new Set<string>();

  for (const profile of profiles) {
    for (const market of visibleMarkets(profile)) {
      markets.set(market.id, { id: market.id, name: market.name });
    }
    for (const specialty of profile.specialties) {
      specialties.add(specialty);
    }
  }

  return {
    markets: [...markets.values()],
    specialties: [...specialties.values()],
  };
}

export function chefProfilePath(
  chefId: string,
  marketId?: string,
  draftId?: string,
) {
  const query = new URLSearchParams();
  if (marketId) {
    query.set("market", marketId);
  }
  if (draftId) {
    query.set("draftId", draftId);
  }
  const suffix = query.size ? `?${query.toString()}` : "";
  return `/our-chefs/${encodeURIComponent(chefId)}${suffix}`;
}

export function chefBookingHref(
  profile: ChefProfile,
  experienceId: ExperienceId,
  marketId?: string,
  draftId?: string,
) {
  const experience = getExperienceById(experienceId);
  if (!experience) {
    throw new Error(`Unsupported experience identifier: ${experienceId}`);
  }

  const query = new URLSearchParams({
    chefId: profile.id,
    discoveryPath: "marketplace",
  });
  const market = profile.serviceMarkets.find(
    (candidate) => candidate.id === marketId,
  );

  if (
    market &&
    (market.verificationStatus === "verified" ||
      (profile.developmentOnly && process.env.NODE_ENV === "development"))
  ) {
    query.set("market", market.id);
  }
  if (draftId) {
    query.set("draftId", draftId);
  }
  query.set("stage", "review");

  return `${bookingPath(experience.id)}?${query.toString()}`;
}
