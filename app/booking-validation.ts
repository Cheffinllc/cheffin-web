import type {
  BookingDraft,
  CanonicalExperienceId,
  MatchingPathway,
  PrivateDiningAnswers,
  ServiceLocation,
  ServiceSpecificAnswers,
  ValidatedBookingRequest,
} from "./booking-domain.ts";
import { provisionalBookingOptions } from "./booking-domain.ts";
import {
  isCulinaryBudgetOptionId,
  parseCustomCulinaryBudgetAmount,
} from "./commercial-config.ts";

export type BookingValidationError = {
  field: string;
  message: string;
};

export type BookingValidationResult = {
  valid: boolean;
  incomplete: boolean;
  errors: readonly BookingValidationError[];
};

export type BookingValidationOptions = {
  now?: Date;
  locationTimeZone?: string;
};

export function validateRequiredField(
  value: unknown,
  field: string,
  label = field,
): BookingValidationError[] {
  if (
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.trim().length === 0)
  ) {
    return [{ field, message: `${label} is required.` }];
  }
  return [];
}

export function validatePositiveSafeInteger(
  value: unknown,
  field: string,
  label = field,
): BookingValidationError[] {
  if (value === undefined) {
    return [];
  }
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value <= 0
  ) {
    return [{ field, message: `${label} must be a positive whole number.` }];
  }
  return [];
}

export function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function isValidTimeValue(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function dateKeyInTimeZone(date: Date, timeZone?: string): string {
  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(date);
      const values = Object.fromEntries(
        parts
          .filter((part) => part.type !== "literal")
          .map((part) => [part.type, part.value]),
      );
      return `${values.year}-${values.month}-${values.day}`;
    } catch {
      // Unknown or invalid timezone data should remain an explicit validation
      // concern; the date itself is still checked independently.
    }
  }
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function validateRequestedDate(
  value: unknown,
  field: string,
  options: BookingValidationOptions = {},
): BookingValidationError[] {
  if (typeof value !== "string" || value.length === 0) {
    return [];
  }
  if (!isValidCalendarDate(value)) {
    return [{ field, message: "Requested date must be a valid calendar date." }];
  }
  const now = options.now ?? new Date();
  const today = dateKeyInTimeZone(
    now,
    options.locationTimeZone,
  );
  if (value < today) {
    return [{ field, message: "Requested date cannot be in the past." }];
  }
  return [];
}

export function validateTimeValue(
  value: unknown,
  field: string,
): BookingValidationError[] {
  if (typeof value !== "string" || value.length === 0) {
    return [];
  }
  return isValidTimeValue(value)
    ? []
    : [{ field, message: "Requested time must use a valid 24-hour time." }];
}

export function validateLocation(
  location: ServiceLocation | undefined,
): readonly BookingValidationError[] {
  if (!location) {
    return [{ field: "serviceLocation", message: "Service location is required." }];
  }
  if (location.kind === "saved-address") {
    return validateRequiredField(
      location.addressReferenceId,
      "serviceLocation.addressReferenceId",
      "Saved address",
    );
  }
  if (location.kind === "preliminary-location") {
    return [
      ...validateRequiredField(location.postalCode, "serviceLocation.postalCode", "ZIP or postal code"),
      ...validateRequiredField(location.city, "serviceLocation.city", "City"),
      ...validateRequiredField(location.stateOrRegion, "serviceLocation.stateOrRegion", "State or region"),
      ...validateRequiredField(location.country, "serviceLocation.country", "Country"),
    ];
  }
  const address = location.address;
  return [
    ...validateRequiredField(address.addressLine1, "serviceLocation.addressLine1", "Address line 1"),
    ...validateRequiredField(address.city, "serviceLocation.city", "City"),
    ...validateRequiredField(address.stateOrRegion, "serviceLocation.stateOrRegion", "State or region"),
    ...validateRequiredField(address.postalCode, "serviceLocation.postalCode", "Postal code"),
    ...validateRequiredField(address.country, "serviceLocation.country", "Country"),
  ];
}

export function validateMatchingPathway(
  matching: MatchingPathway,
  experienceId: CanonicalExperienceId,
  serviceMarketId: string | undefined,
  selectedChefEligibility?: {
    experienceIds: readonly CanonicalExperienceId[];
    serviceMarketIds: readonly string[];
  },
): readonly BookingValidationError[] {
  if (matching.kind === "marketplace") {
    if (!matching.selectedChefId) {
      return [];
    }
    if (!selectedChefEligibility) {
      return [
        {
          field: "matching.selectedChefId",
          message: "Selected chef eligibility could not be verified.",
        },
      ];
    }
    if (!selectedChefEligibility.experienceIds.includes(experienceId)) {
      return [
        {
          field: "matching.selectedChefId",
          message: "Selected chef is not eligible for this experience.",
        },
      ];
    }
    if (
      serviceMarketId &&
      !selectedChefEligibility.serviceMarketIds.includes(serviceMarketId)
    ) {
      return [
        {
          field: "matching.selectedChefId",
          message: "Selected chef is not eligible for this service market.",
        },
      ];
    }
  }
  return [];
}

export function validateOptionSelection(
  value: unknown,
  allowedOptions: readonly string[],
  field: string,
  label = field,
): BookingValidationError[] {
  if (typeof value !== "string" || value.length === 0) {
    return [];
  }
  return allowedOptions.includes(value)
    ? []
    : [{ field, message: `${label} contains an unsupported option.` }];
}

/**
 * Validate the shape of a Private Dining culinary budget when one is present.
 * Absence is permitted here so historical drafts remain valid; the
 * questionnaire enforces an explicit choice at the budget step.
 */
export function validateCulinaryBudget(
  answers: Omit<
    Pick<
      PrivateDiningAnswers,
      "culinaryBudgetSelection" | "culinaryBudgetCurrency" | "culinaryBudgetBasis"
    >,
    never
  > & { culinaryBudgetCustomAmount?: number | string },
  fieldPrefix = "answers.",
  options: { required?: boolean } = {},
): BookingValidationError[] {
  const errors: BookingValidationError[] = [];
  const selection: unknown = answers.culinaryBudgetSelection;

  if (selection === undefined || selection === null || selection === "") {
    if (options.required) {
      errors.push({
        field: `${fieldPrefix}culinaryBudgetSelection`,
        message: "Select your preferred culinary budget.",
      });
    }
    return errors;
  }

  if (!isCulinaryBudgetOptionId(selection)) {
    errors.push({
      field: `${fieldPrefix}culinaryBudgetSelection`,
      message: "Preferred culinary budget contains an unsupported option.",
    });
    return errors;
  }

  if (answers.culinaryBudgetCurrency !== undefined && answers.culinaryBudgetCurrency !== "USD") {
    errors.push({ field: `${fieldPrefix}culinaryBudgetCurrency`, message: "Culinary budget currency must be USD." });
  }
  if (answers.culinaryBudgetBasis !== undefined && answers.culinaryBudgetBasis !== "per-guest") {
    errors.push({ field: `${fieldPrefix}culinaryBudgetBasis`, message: "Culinary budget basis must be per guest." });
  }

  if (selection === "custom") {
    const parsed = parseCustomCulinaryBudgetAmount(answers.culinaryBudgetCustomAmount);
    if (!parsed.ok) {
      errors.push({ field: `${fieldPrefix}culinaryBudgetCustomAmount`, message: parsed.message });
    }
  }

  return errors;
}

export function validateServiceAnswers(
  answers: ServiceSpecificAnswers,
  options: BookingValidationOptions = {},
): readonly BookingValidationError[] {
  const errors: BookingValidationError[] = [];
  switch (answers.experienceType) {
    case "private-dining": {
      errors.push(
        ...validateRequiredField(answers.guestCount, "answers.guestCount", "Guest count"),
        ...validatePositiveSafeInteger(answers.guestCount, "answers.guestCount", "Guest count"),
        ...validateRequiredField(answers.occasion, "answers.occasion", "Occasion"),
        ...validateRequiredField(answers.cuisinePreference, "answers.cuisinePreference", "Cuisine preference"),
        ...validateOptionSelection(
          answers.occasion,
          provisionalBookingOptions.privateDiningOccasions,
          "answers.occasion",
          "Occasion",
        ),
        ...validateRequestedDate(answers.requestedDate, "answers.requestedDate", options),
        ...validateTimeValue(answers.requestedTime, "answers.requestedTime"),
        ...validateCulinaryBudget(answers),
      );
      break;
    }
    case "meal-prep": {
      errors.push(
        ...validateRequiredField(answers.serviceFrequency, "answers.serviceFrequency", "Service frequency"),
        ...validateRequiredField(answers.householdSize, "answers.householdSize", "Household size"),
        ...validatePositiveSafeInteger(answers.householdSize, "answers.householdSize", "Household size"),
        ...validateRequiredField(answers.mealPortions, "answers.mealPortions", "Meal portions"),
        ...validatePositiveSafeInteger(answers.mealPortions, "answers.mealPortions", "Meal portions"),
        ...validateOptionSelection(
          answers.serviceFrequency,
          provisionalBookingOptions.mealPrepFrequencies,
          "answers.serviceFrequency",
          "Service frequency",
        ),
        ...validateRequestedDate(answers.preferredStartDate, "answers.preferredStartDate", options),
      );
      break;
    }
    case "events": {
      errors.push(
        ...validateRequiredField(answers.eventType, "answers.eventType", "Event type"),
        ...validateRequiredField(answers.estimatedGuestCount, "answers.estimatedGuestCount", "Estimated guest count"),
        ...validatePositiveSafeInteger(answers.estimatedGuestCount, "answers.estimatedGuestCount", "Estimated guest count"),
        ...validateRequiredField(answers.serviceStyle, "answers.serviceStyle", "Service style"),
        ...validateRequiredField(answers.cuisinePreference, "answers.cuisinePreference", "Cuisine preference"),
        ...validateOptionSelection(
          answers.eventType,
          provisionalBookingOptions.eventTypes,
          "answers.eventType",
          "Event type",
        ),
        ...validateOptionSelection(
          answers.serviceStyle,
          provisionalBookingOptions.serviceStyles,
          "answers.serviceStyle",
          "Service style",
        ),
        ...validateRequestedDate(answers.requestedDate, "answers.requestedDate", options),
        ...validateTimeValue(answers.requestedTime, "answers.requestedTime"),
      );
      break;
    }
    case "culinary": {
      errors.push(
        ...validateRequiredField(answers.participantCount, "answers.participantCount", "Participant count"),
        ...validatePositiveSafeInteger(answers.participantCount, "answers.participantCount", "Participant count"),
        ...validateRequiredField(answers.skillLevel, "answers.skillLevel", "Skill level"),
        ...validateRequiredField(answers.experienceInterest, "answers.experienceInterest", "Experience interest"),
        ...validateOptionSelection(
          answers.skillLevel,
          provisionalBookingOptions.culinarySkillLevels,
          "answers.skillLevel",
          "Skill level",
        ),
        ...validateOptionSelection(
          answers.experienceInterest,
          provisionalBookingOptions.culinaryInterests,
          "answers.experienceInterest",
          "Experience interest",
        ),
        ...validateRequestedDate(answers.requestedDate, "answers.requestedDate", options),
        ...validateTimeValue(answers.requestedTime, "answers.requestedTime"),
      );
      break;
    }
  }
  return errors;
}

export function validateDraft(
  draft: BookingDraft,
  options: BookingValidationOptions = {},
): BookingValidationResult {
  const timezone =
    options.locationTimeZone ??
    (draft.serviceLocation?.timeZone);
  const errors = [
    ...validateLocation(draft.serviceLocation),
    ...validateServiceAnswers(draft.answers, {
      ...options,
      locationTimeZone: timezone,
    }),
    ...validateMatchingPathway(
      draft.matching,
      draft.experienceId,
      draft.serviceLocation?.serviceMarketId,
    ),
  ];
  const requiredDateField =
    draft.answers.experienceType === "meal-prep"
      ? "preferredStartDate"
      : "requestedDate";
  const dateValue =
    "preferredStartDate" in draft.answers
      ? draft.answers.preferredStartDate
      : "requestedDate" in draft.answers
        ? draft.answers.requestedDate
        : undefined;
  if (!dateValue) {
    errors.push({
      field: `answers.${requiredDateField}`,
      message: "Requested service date is required.",
    });
  }
  if (
    draft.answers.experienceType !== "meal-prep" &&
    "requestedTime" in draft.answers &&
    !draft.answers.requestedTime
  ) {
    errors.push({
      field: "answers.requestedTime",
      message: "Requested time is required.",
    });
  }
  if (draft.matching.kind === "concierge") {
    // Concierge preferences are optional in a draft and do not create a
    // submitted-request requirement unless future policy explicitly requires one.
  }
  return {
    valid: errors.length === 0,
    incomplete: true,
    errors,
  };
}

export function validateDraftCompleteness(
  draft: BookingDraft,
  options: BookingValidationOptions = {},
): BookingValidationResult {
  return validateDraft(draft, options);
}

export function validateBookingRequest(
  draft: BookingDraft,
  options: BookingValidationOptions & {
    selectedChefEligibility?: {
      experienceIds: readonly CanonicalExperienceId[];
      serviceMarketIds: readonly string[];
    };
  } = {},
): (ValidatedBookingRequest & { validation: BookingValidationResult }) | {
  validation: BookingValidationResult;
} {
  const timezone =
    options.locationTimeZone ?? draft.serviceLocation?.timeZone;
  const errors = [
    ...validateLocation(draft.serviceLocation),
    ...validateServiceAnswers(draft.answers, {
      ...options,
      locationTimeZone: timezone,
    }),
    ...validateMatchingPathway(
      draft.matching,
      draft.experienceId,
      draft.serviceLocation?.serviceMarketId,
      options.selectedChefEligibility,
    ),
  ];
  const dateField =
    draft.answers.experienceType === "meal-prep"
      ? "preferredStartDate"
      : "requestedDate";
  const dateValue =
    "preferredStartDate" in draft.answers
      ? draft.answers.preferredStartDate
      : "requestedDate" in draft.answers
        ? draft.answers.requestedDate
        : undefined;
  if (!dateValue) {
    errors.push({
      field: `answers.${dateField}`,
      message: "Requested service date is required.",
    });
  }
  if (
    draft.answers.experienceType !== "meal-prep" &&
    "requestedTime" in draft.answers &&
    !draft.answers.requestedTime
  ) {
    errors.push({
      field: "answers.requestedTime",
      message: "Requested time is required.",
    });
  }
  const validation: BookingValidationResult = {
    valid: errors.length === 0,
    incomplete: false,
    errors,
  };
  if (!draft.serviceLocation || !validation.valid) {
    return { validation };
  }

  return {
    draftId: draft.draftId,
    contractVersion: draft.contractVersion,
    experienceId: draft.experienceId,
    answers: draft.answers,
    serviceLocation: draft.serviceLocation,
    matching: draft.matching,
    conciergePreferences:
      draft.conciergePreferences ??
      (draft.matching.kind === "concierge"
        ? draft.matching.preferences
        : undefined),
    validation,
  };
}
