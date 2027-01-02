export type CanonicalExperienceId =
  | "private-dining"
  | "meal-prep"
  | "events"
  | "culinary";

import {
  formatUsd,
  getCulinaryBudgetOption,
  privateDiningCulinaryBudget,
  type CulinaryBudgetBasis,
  type CulinaryBudgetOptionId,
} from "./commercial-config.ts";

export type PublicExperienceSlug =
  | "private-dining"
  | "meal-prep"
  | "events-celebrations"
  | "culinary-experiences";

export type ExperienceRouteMapping = readonly [
  CanonicalExperienceId,
  PublicExperienceSlug,
];

export const experienceRouteMappings: readonly ExperienceRouteMapping[] = [
  ["private-dining", "private-dining"],
  ["meal-prep", "meal-prep"],
  ["events", "events-celebrations"],
  ["culinary", "culinary-experiences"],
] as const;

export function canonicalToPublicSlug(
  canonicalId: CanonicalExperienceId,
): PublicExperienceSlug {
  const mapping = experienceRouteMappings.find(
    ([canonical]) => canonical === canonicalId,
  );
  if (!mapping) {
    throw new Error(`Unsupported canonical experience identifier: ${canonicalId}`);
  }
  return mapping[1];
}

export function publicSlugToCanonicalId(
  slug: PublicExperienceSlug,
): CanonicalExperienceId {
  const mapping = experienceRouteMappings.find(([, publicSlug]) => publicSlug === slug);
  if (!mapping) {
    throw new Error(`Unsupported public experience slug: ${slug}`);
  }
  return mapping[0];
}

export function isCanonicalExperienceId(
  value: string,
): value is CanonicalExperienceId {
  return experienceRouteMappings.some(([canonicalId]) => canonicalId === value);
}

export function isPublicExperienceSlug(
  value: string,
): value is PublicExperienceSlug {
  return experienceRouteMappings.some(([, slug]) => slug === value);
}

export function resolveCanonicalExperienceId(
  value: CanonicalExperienceId | PublicExperienceSlug,
): CanonicalExperienceId | undefined {
  if (isCanonicalExperienceId(value)) {
    return value;
  }
  if (isPublicExperienceSlug(value)) {
    return publicSlugToCanonicalId(value);
  }
  return undefined;
}

export type Address = {
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  stateOrRegion?: string;
  postalCode?: string;
  country?: string;
};

export type ServiceLocation =
  | {
      kind: "preliminary-location";
      postalCode: string;
      city: string;
      stateOrRegion: string;
      country: string;
      serviceMarketId?: string;
      arrivalInstructions?: string;
      timeZone?: string;
    }
  | {
      kind: "saved-address";
      addressReferenceId: string;
      serviceMarketId?: string;
      arrivalInstructions?: string;
      timeZone?: string;
    }
  | {
      kind: "temporary-address";
      address: Address;
      serviceMarketId?: string;
      arrivalInstructions?: string;
      timeZone?: string;
    };

export type BudgetValue = {
  amountMinor: number;
  currency: "USD";
};

/**
 * Legacy abstract budget preference. Still used by Meal Prep, Events and
 * Culinary questionnaires, and retained on historical Private Dining records.
 * No monetary equivalent is implied for these categories.
 */
export type BudgetPreference =
  | "flexible"
  | "value-oriented"
  | "premium"
  | "luxury"
  | "undecided";

export type PrivateDiningAnswers = {
  experienceType: "private-dining";
  requestedDate?: string;
  requestedTime?: string;
  guestCount?: number;
  occasion?: string;
  cuisinePreference?: string;
  dietaryPreferences?: string;
  foodAllergies?: string;
  additionalRequests?: string;
  /** Legacy abstract preference retained for historical drafts and bookings. */
  perGuestBudget?: BudgetPreference;
  // Approved culinary budget (flat keys so they persist unchanged through
  // questionnaire_data and the backend booking_answers flattening).
  culinaryBudgetBasis?: CulinaryBudgetBasis;
  culinaryBudgetCurrency?: "USD";
  culinaryBudgetSelection?: CulinaryBudgetOptionId;
  culinaryBudgetCustomAmount?: number;
};

export type PersonalMealPrepAnswers = {
  experienceType: "meal-prep";
  preferredStartDate?: string;
  serviceFrequency?: string;
  householdSize?: number;
  mealPortions?: number;
  nutritionPreferences?: string;
  dietaryPreferences?: string;
  foodAllergies?: string;
  additionalRequests?: string;
  weeklyBudget?: BudgetPreference;
};

export type EventsAnswers = {
  experienceType: "events";
  requestedDate?: string;
  requestedTime?: string;
  eventType?: string;
  estimatedGuestCount?: number;
  serviceStyle?: string;
  staffingPreferences?: string;
  cuisinePreference?: string;
  dietaryPreferences?: string;
  foodAllergies?: string;
  additionalRequests?: string;
  totalEventBudget?: BudgetPreference;
};

export type CulinaryAnswers = {
  experienceType: "culinary";
  requestedDate?: string;
  requestedTime?: string;
  participantCount?: number;
  skillLevel?: string;
  experienceInterest?: string;
  dietaryPreferences?: string;
  foodAllergies?: string;
  additionalRequests?: string;
  perParticipantBudget?: BudgetPreference;
};

export type ServiceSpecificAnswers =
  | PrivateDiningAnswers
  | PersonalMealPrepAnswers
  | EventsAnswers
  | CulinaryAnswers;

export type MatchingPathway =
  | { kind: "marketplace"; selectedChefId?: string }
  | {
      kind: "concierge";
      preferences?: {
        desiredInvolvement?: "low" | "medium" | "high";
        priorityAreas?: readonly string[];
        preferredCommunicationChannel?: "email" | "phone" | "text";
        additionalRequests?: string;
      };
    };

export type BookingWorkflowStage =
  | "draft"
  | "location"
  | "preferences"
  | "matching"
  | "ready-for-validation"
  | "validated";

export type BookingDraft = {
  draftId: string;
  contractVersion: "1";
  experienceId: CanonicalExperienceId;
  answers: ServiceSpecificAnswers;
  serviceLocation?: ServiceLocation;
  matching: MatchingPathway;
  conciergePreferences?: NonNullable<
    Extract<MatchingPathway, { kind: "concierge" }>["preferences"]
  >;
  createdAt: string;
  updatedAt: string;
  workflowStage: BookingWorkflowStage;
};

export type ValidatedBookingRequest = {
  draftId: string;
  contractVersion: "1";
  experienceId: CanonicalExperienceId;
  answers: ServiceSpecificAnswers;
  serviceLocation: ServiceLocation;
  matching: MatchingPathway;
  conciergePreferences?: NonNullable<
    Extract<MatchingPathway, { kind: "concierge" }>["preferences"]
  >;
};

export function createEmptyAnswers(
  experienceId: CanonicalExperienceId,
): ServiceSpecificAnswers {
  switch (experienceId) {
    case "private-dining":
      return { experienceType: "private-dining" };
    case "meal-prep":
      return { experienceType: "meal-prep" };
    case "events":
      return { experienceType: "events" };
    case "culinary":
      return { experienceType: "culinary" };
  }
}

export function createBookingDraft(
  experienceId: CanonicalExperienceId,
  now = new Date(),
  matching: MatchingPathway = { kind: "marketplace" },
): BookingDraft {
  const timestamp = now.toISOString();
  return {
    draftId: createDraftIdentifier(now),
    contractVersion: "1",
    experienceId,
    answers: createEmptyAnswers(experienceId),
    matching,
    createdAt: timestamp,
    updatedAt: timestamp,
    workflowStage: "draft",
  };
}

export function createDraftIdentifier(now: Date = new Date()): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `booking-${now.getTime().toString(36)}-${random}`;
}

export type PrivateDiningCulinaryBudgetFields = Pick<
  PrivateDiningAnswers,
  | "culinaryBudgetBasis"
  | "culinaryBudgetCurrency"
  | "culinaryBudgetSelection"
  | "culinaryBudgetCustomAmount"
>;

/**
 * Build the flat answer fields for a Private Dining culinary budget selection.
 * Custom amounts are only retained when the custom option is selected; the
 * legacy `perGuestBudget` key is never written by this helper.
 */
export function culinaryBudgetAnswerFields(
  selection: CulinaryBudgetOptionId | undefined,
  customAmountUsd?: number,
): PrivateDiningCulinaryBudgetFields {
  if (!selection) {
    return {
      culinaryBudgetBasis: undefined,
      culinaryBudgetCurrency: undefined,
      culinaryBudgetSelection: undefined,
      culinaryBudgetCustomAmount: undefined,
    };
  }
  return {
    culinaryBudgetBasis: privateDiningCulinaryBudget.basis,
    culinaryBudgetCurrency: privateDiningCulinaryBudget.currency,
    culinaryBudgetSelection: selection,
    culinaryBudgetCustomAmount: selection === "custom" ? customAmountUsd : undefined,
  };
}

export type CulinaryBudgetSummary =
  | { kind: "range"; label: string }
  | { kind: "custom"; label: string; amountUsd: number }
  | { kind: "flexible"; label: string }
  | { kind: "legacy"; label: string; preference: BudgetPreference }
  | { kind: "none"; label: string };

const legacyBudgetLabels: Record<BudgetPreference, string> = {
  flexible: "Flexible",
  "value-oriented": "Value-oriented",
  premium: "Premium",
  luxury: "Luxury",
  undecided: "Undecided",
};

/**
 * Human-readable budget summary that handles the approved culinary budget,
 * historical abstract preferences, and records with no budget at all.
 */
export function summarizePrivateDiningBudget(
  answers: Pick<
    PrivateDiningAnswers,
    "culinaryBudgetSelection" | "culinaryBudgetCustomAmount" | "perGuestBudget"
  >,
): CulinaryBudgetSummary {
  const selection = answers.culinaryBudgetSelection;
  if (selection) {
    const option = getCulinaryBudgetOption(selection);
    if (option.kind === "custom") {
      const amount = answers.culinaryBudgetCustomAmount;
      if (typeof amount === "number" && Number.isFinite(amount)) {
        return { kind: "custom", label: `${formatUsd(amount)} per guest`, amountUsd: amount };
      }
      return { kind: "none", label: "Custom amount not provided" };
    }
    if (option.kind === "flexible") {
      return { kind: "flexible", label: option.label };
    }
    return { kind: "range", label: option.label };
  }
  if (answers.perGuestBudget) {
    return {
      kind: "legacy",
      label: legacyBudgetLabels[answers.perGuestBudget],
      preference: answers.perGuestBudget,
    };
  }
  return { kind: "none", label: "Not provided" };
}

// These lists are provisional website presentation contracts, not claims of
// exact mobile questionnaire parity. They are centralized and configurable.
export const provisionalBookingOptions = {
  privateDiningOccasions: [
    "birthday",
    "anniversary",
    "romantic-dinner",
    "family-gathering",
    "holiday",
    "other",
  ],
  mealPrepFrequencies: ["weekly", "biweekly", "monthly", "custom"],
  eventTypes: [
    "birthday",
    "anniversary",
    "wedding",
    "corporate",
    "holiday",
    "other",
  ],
  serviceStyles: ["plated", "family-style", "buffet", "cocktail", "custom"],
  culinarySkillLevels: ["beginner", "intermediate", "advanced", "mixed-group"],
  culinaryInterests: [
    "interactive-cooking",
    "private-instruction",
    "group-experience",
    "team-building",
  ],
  conciergeInvolvement: ["low", "medium", "high"],
  conciergeCommunicationChannels: ["email", "phone", "text"],
  budgetPreferences: [
    "flexible",
    "value-oriented",
    "premium",
    "luxury",
    "undecided",
  ],
  dietaryPreferences: [
    "none",
    "vegetarian",
    "vegan",
    "pescatarian",
    "gluten-free",
    "dairy-free",
    "keto",
    "halal",
    "kosher",
    "other",
  ],
  conciergeInvolvementLevels: ["low", "medium", "high"],
  conciergePriorityAreas: [
    "chef-style",
    "menu-design",
    "service-format",
    "dietary-needs",
    "budget",
    "timing",
  ],
} as const;

export function changeBookingExperience(
  draft: BookingDraft,
  experienceId: CanonicalExperienceId,
  now = new Date(),
): BookingDraft {
  if (draft.experienceId === experienceId) {
    return { ...draft, updatedAt: now.toISOString() };
  }

  const previous = draft.answers;
  const shared = {
    dietaryPreferences: previous.dietaryPreferences,
    foodAllergies: previous.foodAllergies,
    additionalRequests: previous.additionalRequests,
  };
  const cuisinePreference =
    "cuisinePreference" in previous
      ? previous.cuisinePreference
      : undefined;
  const requestedDate =
    "requestedDate" in previous ? previous.requestedDate : undefined;
  const preferredStartDate =
    "preferredStartDate" in previous
      ? previous.preferredStartDate
      : requestedDate;
  const requestedTime =
    "requestedTime" in previous ? previous.requestedTime : undefined;
  if (experienceId === "meal-prep") {
    return {
      ...draft,
      experienceId,
      answers: {
        experienceType: "meal-prep",
        preferredStartDate,
        dietaryPreferences: shared.dietaryPreferences,
        foodAllergies: shared.foodAllergies,
        additionalRequests: shared.additionalRequests,
      } satisfies PersonalMealPrepAnswers,
      workflowStage: "draft",
      updatedAt: now.toISOString(),
    };
  }

  if (experienceId === "private-dining") {
    return {
      ...draft,
      experienceId,
      answers: {
        experienceType: "private-dining",
        requestedDate,
        requestedTime,
        cuisinePreference,
        dietaryPreferences: shared.dietaryPreferences,
        foodAllergies: shared.foodAllergies,
        additionalRequests: shared.additionalRequests,
      } satisfies PrivateDiningAnswers,
      workflowStage: "draft",
      updatedAt: now.toISOString(),
    };
  }

  if (experienceId === "events") {
    return {
      ...draft,
      experienceId,
      answers: {
        experienceType: "events",
        requestedDate,
        requestedTime,
        cuisinePreference,
        dietaryPreferences: shared.dietaryPreferences,
        foodAllergies: shared.foodAllergies,
        additionalRequests: shared.additionalRequests,
      } satisfies EventsAnswers,
      workflowStage: "draft",
      updatedAt: now.toISOString(),
    };
  }

  return {
    ...draft,
    experienceId,
    answers: {
      experienceType: "culinary",
      requestedDate,
      requestedTime,
      dietaryPreferences: shared.dietaryPreferences,
      foodAllergies: shared.foodAllergies,
      additionalRequests: shared.additionalRequests,
    } satisfies CulinaryAnswers,
    workflowStage: "draft",
    updatedAt: now.toISOString(),
  };
}

export function changeMatchingPathway(
  draft: BookingDraft,
  matching: MatchingPathway,
  now = new Date(),
): BookingDraft {
  return {
    ...draft,
    matching,
    conciergePreferences:
      matching.kind === "concierge"
        ? matching.preferences ?? draft.conciergePreferences
        : undefined,
    updatedAt: now.toISOString(),
  };
}

export function removeSelectedChef(
  draft: BookingDraft,
  now = new Date(),
): BookingDraft {
  if (draft.matching.kind !== "marketplace") {
    return draft;
  }
  return {
    ...draft,
    matching: { kind: "marketplace" },
    updatedAt: now.toISOString(),
  };
}

export function resetBookingDraft(
  experienceId: CanonicalExperienceId,
  now = new Date(),
): BookingDraft {
  return createBookingDraft(experienceId, now);
}
