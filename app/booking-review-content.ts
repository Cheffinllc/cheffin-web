import type { BookingDraft, BudgetPreference } from "./booking-domain.ts";
import { summarizePrivateDiningBudget } from "./booking-domain.ts";

/**
 * Human-readable review content for the unified booking review. Pure and
 * framework-free so labels, formatting and grouping can be unit tested.
 */

export type ReviewItem = {
  label: string;
  value: string;
  /** Overrides the group step when this item lives on a different step. */
  step?: number;
};

export type ReviewGroup = {
  id: "gathering" | "preferences" | "matching";
  title: string;
  /** Questionnaire step index the group's Edit action returns to. */
  step: number | null;
  items: ReviewItem[];
};

export const FLEXIBLE_TEXT = "Flexible";
export const NOT_SPECIFIED_TEXT = "Not specified";

export const optionLabels: Record<string, string> = {
  birthday: "Birthday",
  anniversary: "Anniversary",
  "romantic-dinner": "Romantic dinner",
  "family-gathering": "Family gathering",
  holiday: "Holiday",
  other: "Something else",
  wedding: "Wedding",
  corporate: "Corporate gathering",
  weekly: "Weekly",
  biweekly: "Every other week",
  monthly: "Monthly",
  custom: "Custom arrangement",
  plated: "Plated service",
  "family-style": "Family-style",
  buffet: "Buffet",
  cocktail: "Cocktail-style",
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  "mixed-group": "Mixed experience levels",
  "interactive-cooking": "Interactive cooking",
  "private-instruction": "Private instruction",
  "group-experience": "Group experience",
  "team-building": "Team building",
};

export const dietaryLabels: Record<string, string> = {
  none: "No dietary preferences",
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  pescatarian: "Pescatarian",
  "gluten-free": "Gluten-free",
  "dairy-free": "Dairy-free",
  keto: "Keto",
  halal: "Halal",
  kosher: "Kosher",
  other: "Other",
};

export const legacyBudgetLabels: Record<BudgetPreference, string> = {
  flexible: "Flexible",
  "value-oriented": "Value-oriented",
  premium: "Premium",
  luxury: "Luxury",
  undecided: "Undecided",
};

export const conciergeInvolvementLabels: Record<string, string> = {
  low: "Light touch — I have a clear vision",
  medium: "Collaborative — guide me on the details",
  high: "Fully curated — handle it for me",
};

export const conciergeChannelLabels: Record<string, string> = {
  email: "Email",
  phone: "Phone call",
  text: "Text message",
};

export const conciergePriorityLabels: Record<string, string> = {
  "chef-style": "Chef style",
  "menu-design": "Menu design",
  "service-format": "Service format",
  "dietary-needs": "Dietary needs",
  budget: "Budget",
  timing: "Timing",
};

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Format a YYYY-MM-DD string without any time-zone conversion. */
export function formatRequestedDate(value: string | undefined): string {
  if (!value) return FLEXIBLE_TEXT;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return value;
  // Date.UTC avoids local-offset shifts; we only need the weekday.
  const weekday = dayNames[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${weekday}, ${monthNames[month - 1]} ${day}, ${year}`;
}

/** Format a 24-hour HH:MM string as 12-hour time without time-zone conversion. */
export function formatRequestedTime(value: string | undefined): string {
  if (!value) return FLEXIBLE_TEXT;
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!match) return value;
  const hours24 = Number(match[1]);
  const minutes = match[2];
  const suffix = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${minutes} ${suffix}`;
}

export function formatDietaryPreferences(value: string | undefined): string {
  if (!value) return NOT_SPECIFIED_TEXT;
  const parts = value.split(",").map((part) => part.trim()).filter(Boolean);
  if (parts.length === 0) return NOT_SPECIFIED_TEXT;
  return parts.map((part) => dietaryLabels[part] ?? part).join(", ");
}

export function formatOption(value: string | undefined): string {
  if (!value) return NOT_SPECIFIED_TEXT;
  return optionLabels[value] ?? value;
}

function text(value: string | undefined): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : NOT_SPECIFIED_TEXT;
}

function count(value: number | undefined, singular: string, plural: string): string {
  if (value === undefined) return NOT_SPECIFIED_TEXT;
  return `${value} ${value === 1 ? singular : plural}`;
}

export function formatServiceLocation(location: BookingDraft["serviceLocation"]): string {
  if (!location) return NOT_SPECIFIED_TEXT;
  if (location.kind === "preliminary-location") {
    const line = [location.city, location.stateOrRegion, location.postalCode].filter(Boolean).join(", ");
    return line ? `${line}${location.country ? `, ${location.country}` : ""}` : NOT_SPECIFIED_TEXT;
  }
  if (location.kind === "temporary-address") {
    const a = location.address;
    return [a.addressLine1, a.addressLine2, a.city, a.stateOrRegion, a.postalCode, a.country].filter(Boolean).join(", ") || NOT_SPECIFIED_TEXT;
  }
  return "Saved address";
}

function legacyBudget(value: BudgetPreference | undefined): string {
  return value ? legacyBudgetLabels[value] : NOT_SPECIFIED_TEXT;
}

/** Budget line for the right-hand summary panel. */
export function summarizeDraftBudget(draft: BookingDraft): { label: string; value: string } {
  const answers = draft.answers;
  switch (answers.experienceType) {
    case "private-dining":
      return {
        label: "Preferred culinary budget per guest",
        value: summarizePrivateDiningBudget(answers).label,
      };
    case "meal-prep":
      return { label: "Weekly budget preference", value: legacyBudget(answers.weeklyBudget) };
    case "events":
      return { label: "Total event budget preference", value: legacyBudget(answers.totalEventBudget) };
    case "culinary":
      return { label: "Per-participant budget preference", value: legacyBudget(answers.perParticipantBudget) };
  }
}

export type ReviewMatchingContext = {
  chefName?: string;
};

export function buildMatchingItems(draft: BookingDraft, context: ReviewMatchingContext = {}): ReviewItem[] {
  if (draft.matching.kind === "marketplace") {
    if (!draft.matching.selectedChefId) {
      return [{ label: "Chef selection", value: "No chef selected yet" }];
    }
    return [{ label: "Selected chef", value: context.chefName ?? draft.matching.selectedChefId }];
  }
  const prefs = draft.conciergePreferences ?? draft.matching.preferences ?? {};
  const items: ReviewItem[] = [{ label: "Matching", value: "Cheffin Concierge" }];
  if (prefs.desiredInvolvement) {
    items.push({ label: "Involvement", value: conciergeInvolvementLabels[prefs.desiredInvolvement] ?? prefs.desiredInvolvement });
  }
  if (prefs.preferredCommunicationChannel) {
    items.push({ label: "Preferred contact", value: conciergeChannelLabels[prefs.preferredCommunicationChannel] ?? prefs.preferredCommunicationChannel });
  }
  if (prefs.priorityAreas && prefs.priorityAreas.length > 0) {
    items.push({ label: "Priority areas", value: prefs.priorityAreas.map((p) => conciergePriorityLabels[p] ?? p).join(", ") });
  }
  if (prefs.additionalRequests?.trim()) {
    items.push({ label: "Additional requests", value: prefs.additionalRequests.trim() });
  }
  return items;
}

/**
 * Build the grouped review for any experience. Optional empty fields are
 * omitted; required fields show "Not specified" so gaps remain visible.
 */
export function buildReviewGroups(draft: BookingDraft, context: ReviewMatchingContext = {}): ReviewGroup[] {
  const answers = draft.answers;
  const location = formatServiceLocation(draft.serviceLocation);
  const optional = (label: string, value: string | undefined): ReviewItem[] =>
    value && value.trim() ? [{ label, value: value.trim() }] : [];

  let gathering: ReviewGroup;
  let preferences: ReviewGroup;

  switch (answers.experienceType) {
    case "private-dining":
      gathering = {
        id: "gathering",
        title: "Your gathering",
        step: 0,
        items: [
          { label: "Occasion", value: formatOption(answers.occasion), step: 1 },
          { label: "Requested date", value: formatRequestedDate(answers.requestedDate) },
          { label: "Requested time", value: formatRequestedTime(answers.requestedTime) },
          { label: "Guests", value: count(answers.guestCount, "guest", "guests") },
          { label: "Service location", value: location },
        ],
      };
      preferences = {
        id: "preferences",
        title: "Your preferences",
        step: 2,
        items: [
          { label: "Cuisine", value: text(answers.cuisinePreference) },
          { label: "Dietary preferences", value: formatDietaryPreferences(answers.dietaryPreferences) },
          ...optional("Food allergies", answers.foodAllergies),
          ...optional("Other culinary preferences", answers.additionalRequests),
          { label: "Preferred culinary budget", value: summarizePrivateDiningBudget(answers).label, step: 3 },
        ],
      };
      break;
    case "meal-prep":
      gathering = {
        id: "gathering",
        title: "Your household",
        step: 0,
        items: [
          { label: "Preferred start date", value: formatRequestedDate(answers.preferredStartDate) },
          { label: "Service frequency", value: formatOption(answers.serviceFrequency), step: 1 },
          { label: "Household size", value: count(answers.householdSize, "person", "people"), step: 1 },
          { label: "Meal portions", value: count(answers.mealPortions, "portion", "portions"), step: 1 },
          { label: "Service location", value: location },
        ],
      };
      preferences = {
        id: "preferences",
        title: "Your preferences",
        step: 2,
        items: [
          ...optional("Nutrition preferences", answers.nutritionPreferences),
          { label: "Dietary preferences", value: formatDietaryPreferences(answers.dietaryPreferences) },
          ...optional("Food allergies", answers.foodAllergies),
          ...optional("Other culinary preferences", answers.additionalRequests),
          { label: "Weekly budget preference", value: legacyBudget(answers.weeklyBudget), step: 3 },
        ],
      };
      break;
    case "events":
      gathering = {
        id: "gathering",
        title: "Your event",
        step: 0,
        items: [
          { label: "Event type", value: formatOption(answers.eventType), step: 1 },
          { label: "Requested date", value: formatRequestedDate(answers.requestedDate) },
          { label: "Requested time", value: formatRequestedTime(answers.requestedTime) },
          { label: "Estimated guests", value: count(answers.estimatedGuestCount, "guest", "guests") },
          { label: "Service location", value: location },
        ],
      };
      preferences = {
        id: "preferences",
        title: "Your service and preferences",
        step: 2,
        items: [
          { label: "Service style", value: formatOption(answers.serviceStyle) },
          ...optional("Staffing preferences", answers.staffingPreferences),
          { label: "Cuisine", value: text(answers.cuisinePreference), step: 3 },
          { label: "Dietary preferences", value: formatDietaryPreferences(answers.dietaryPreferences), step: 3 },
          ...optional("Food allergies", answers.foodAllergies).map((item) => ({ ...item, step: 3 })),
          ...optional("Other culinary preferences", answers.additionalRequests).map((item) => ({ ...item, step: 3 })),
          { label: "Total event budget preference", value: legacyBudget(answers.totalEventBudget), step: 3 },
        ],
      };
      break;
    case "culinary":
      gathering = {
        id: "gathering",
        title: "Your experience",
        step: 0,
        items: [
          { label: "Experience interest", value: formatOption(answers.experienceInterest), step: 1 },
          { label: "Requested date", value: formatRequestedDate(answers.requestedDate) },
          { label: "Requested time", value: formatRequestedTime(answers.requestedTime) },
          { label: "Participants", value: count(answers.participantCount, "participant", "participants") },
          { label: "Service location", value: location },
        ],
      };
      preferences = {
        id: "preferences",
        title: "Your preferences",
        step: 2,
        items: [
          { label: "Skill level", value: formatOption(answers.skillLevel) },
          { label: "Dietary preferences", value: formatDietaryPreferences(answers.dietaryPreferences) },
          ...optional("Food allergies", answers.foodAllergies),
          ...optional("Other culinary preferences", answers.additionalRequests),
          { label: "Per-participant budget preference", value: legacyBudget(answers.perParticipantBudget), step: 3 },
        ],
      };
      break;
  }

  const matching: ReviewGroup = {
    id: "matching",
    title: draft.matching.kind === "concierge" ? "Your concierge" : "Your chef",
    step: null,
    items: buildMatchingItems(draft, context),
  };

  return [gathering, preferences, matching];
}
