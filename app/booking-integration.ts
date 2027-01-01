import type {
  CanonicalExperienceId,
  ValidatedBookingRequest,
} from "./booking-domain";

export type ChefEligibility = {
  chefId: string;
  experienceIds: readonly CanonicalExperienceId[];
  serviceMarketIds: readonly string[];
  availabilityVerified: boolean;
  pricingVerified: boolean;
};

export interface BookingRequestSubmission {
  submit(request: ValidatedBookingRequest): Promise<
    | { submitted: false; reason: "not-connected" }
    | { submitted: true; requestId: string }
  >;
}

export interface ChefDiscoveryBoundary {
  findChefs(filters: {
    experienceId?: CanonicalExperienceId;
    marketId?: string;
  }): Promise<readonly unknown[]>;
  findChefById(chefId: string): Promise<unknown | undefined>;
}

export interface ChefEligibilityBoundary {
  validate(chefId: string, experienceId: CanonicalExperienceId, marketId?: string):
    Promise<ChefEligibility | undefined>;
}

export interface ConciergeRequestBoundary {
  submit(request: ValidatedBookingRequest): Promise<
    | { submitted: false; reason: "not-connected" }
    | { submitted: true; requestId: string }
  >;
}

export interface ProposalRetrievalBoundary {
  listByDraftId(draftId: string): Promise<readonly unknown[]>;
  findById(proposalId: string): Promise<unknown | undefined>;
}

export interface AvailabilityValidationBoundary {
  validate(input: {
    chefId?: string;
    experienceId: CanonicalExperienceId;
    serviceDate: string;
    serviceTime?: string;
    serviceMarketId?: string;
  }): Promise<{ available: false } | { available: true }>;
}

export interface PricingValidationBoundary {
  validate(request: ValidatedBookingRequest): Promise<
    | { valid: false; reason: "not-connected" }
    | { valid: true }
  >;
}
