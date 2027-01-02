import type { Booking, BookingAnswer } from "../lib/booking-backend-integration";
import type { BookingDraft, ServiceSpecificAnswers } from "./booking-domain.ts";
import { isCanonicalExperienceId } from "./booking-domain.ts";
import {
  buildReviewGroups,
  formatRequestedDate,
  formatRequestedTime,
  optionLabels,
  type ReviewGroup,
} from "./booking-review-content.ts";

/**
 * Customer portal presentation for persisted bookings. Pure so the status
 * mapping, lifecycle stages and adapters can be unit tested.
 *
 * Backend booking_status enum (authoritative):
 *   draft, requested, under-review, proposal-sent, proposal-accepted,
 *   awaiting-deposit, confirmed, in-preparation, awaiting-final-payment,
 *   in-progress, completed, declined, cancelled
 */

export type ExperienceFilter = "all" | "planning" | "upcoming" | "past";

export type ExperienceStatusGroup = "planning" | "upcoming" | "past" | "closed";

export const experienceFilters: readonly { id: ExperienceFilter; label: string }[] = [
  { id: "all", label: "All Experiences" },
  { id: "planning", label: "In Planning" },
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past Experiences" },
];

const statusGroups: Record<string, ExperienceStatusGroup> = {
  draft: "planning",
  requested: "planning",
  "under-review": "planning",
  "proposal-sent": "planning",
  "proposal-accepted": "planning",
  "awaiting-deposit": "planning",
  confirmed: "upcoming",
  "in-preparation": "upcoming",
  "awaiting-final-payment": "upcoming",
  "in-progress": "upcoming",
  completed: "past",
  declined: "closed",
  cancelled: "closed",
};

export function statusGroup(status: string): ExperienceStatusGroup {
  return statusGroups[status] ?? "planning";
}

/** Filter membership. Closed (declined/cancelled) records appear under All and Past. */
export function matchesFilter(status: string, filter: ExperienceFilter): boolean {
  if (filter === "all") return true;
  const group = statusGroup(status);
  if (filter === "past") return group === "past" || group === "closed";
  return group === filter;
}

const statusLabels: Record<string, string> = {
  draft: "Draft",
  requested: "Request received",
  "under-review": "Under review",
  "proposal-sent": "Proposal ready for review",
  "proposal-accepted": "Proposal accepted",
  "awaiting-deposit": "Awaiting deposit",
  confirmed: "Confirmed",
  "in-preparation": "In preparation",
  "awaiting-final-payment": "Awaiting final payment",
  "in-progress": "Underway",
  completed: "Completed",
  declined: "Declined",
  cancelled: "Cancelled",
};

export function customerStatusLabel(status: string): string {
  return statusLabels[status] ?? "In planning";
}

/** Whether the requested date has been confirmed by the lifecycle. */
export function isDateConfirmed(status: string): boolean {
  const group = statusGroup(status);
  return group === "upcoming" || group === "past";
}

export function dateLabel(status: string): string {
  return isDateConfirmed(status) ? "Experience date" : "Requested date";
}

export type LifecycleStage = {
  id: "request" | "proposal" | "confirmed" | "experience";
  label: string;
  state: "complete" | "current" | "upcoming";
};

export type LifecyclePresentation =
  | { kind: "progress"; stages: LifecycleStage[] }
  | { kind: "exception"; label: string; note: string };

const stageOrder: LifecycleStage["id"][] = ["request", "proposal", "confirmed", "experience"];
const stageLabels: Record<LifecycleStage["id"], string> = {
  request: "Request",
  proposal: "Proposal",
  confirmed: "Confirmed",
  experience: "Experience",
};

/**
 * Map a backend status onto the four conceptual stages. The proposal stage is
 * only ever current/complete when the backend status proves a proposal exists.
 */
export function lifecyclePresentation(status: string): LifecyclePresentation {
  if (status === "declined") {
    return { kind: "exception", label: "Declined", note: "This request was not able to proceed. Please reach out if you would like to plan something new." };
  }
  if (status === "cancelled") {
    return { kind: "exception", label: "Cancelled", note: "This experience was cancelled." };
  }

  let currentIndex: number;
  let completedThrough: number;
  switch (status) {
    case "draft":
    case "requested":
    case "under-review":
      currentIndex = 0; completedThrough = -1; break;
    case "proposal-sent":
    case "proposal-accepted":
    case "awaiting-deposit":
      currentIndex = 1; completedThrough = 0; break;
    case "confirmed":
    case "in-preparation":
    case "awaiting-final-payment":
      currentIndex = 2; completedThrough = 1; break;
    case "in-progress":
      currentIndex = 3; completedThrough = 2; break;
    case "completed":
      currentIndex = 4; completedThrough = 3; break;
    default:
      currentIndex = 0; completedThrough = -1;
  }

  return {
    kind: "progress",
    stages: stageOrder.map((id, index) => ({
      id,
      label: stageLabels[id],
      state: index <= completedThrough ? "complete" : index === currentIndex ? "current" : "upcoming",
    })),
  };
}

const experienceNames: Record<string, string> = {
  "private-dining": "Private Dining",
  "meal-prep": "Personal Meal Prep",
  events: "Events & Celebrations",
  culinary: "Culinary Experiences",
};

export function experienceName(experience: string): string {
  return experienceNames[experience] ?? experience;
}

const occasionTitles: Record<string, string> = {
  birthday: "A Birthday Worth Celebrating",
  anniversary: "An Anniversary to Remember",
  "romantic-dinner": "A Romantic Evening In",
  "family-gathering": "A Family Gathering",
  holiday: "A Holiday to Savor",
  wedding: "A Wedding to Remember",
  corporate: "A Gathering for the Team",
};

/** Deterministic editorial title; falls back to the experience name. */
export function experienceTitle(experience: string, occasion: string | undefined): string {
  if (occasion && occasionTitles[occasion]) return occasionTitles[occasion];
  return experienceName(experience);
}

export function occasionLabel(occasion: string | undefined): string | undefined {
  if (!occasion) return undefined;
  return optionLabels[occasion] ?? undefined;
}

/** Postgres `time` values arrive as HH:MM[:SS]; strip seconds before formatting. */
export function formatBookingTime(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const match = /^(\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(value);
  return formatRequestedTime(match ? match[1] : value);
}

export function formatBookingDate(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const dateOnly = value.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(dateOnly) ? formatRequestedDate(dateOnly) : undefined;
}

export function formatBookingLocation(booking: Pick<Booking, "location_data" | "location_kind">): string | undefined {
  const data = booking.location_data;
  if (!data || typeof data !== "object") return undefined;
  const get = (key: string) => {
    const v = (data as Record<string, unknown>)[key];
    return typeof v === "string" && v.trim() ? v.trim() : undefined;
  };
  const city = get("city");
  const state = get("state") ?? get("stateOrRegion");
  const postal = get("postal_code") ?? get("postalCode");
  const line = [city, state].filter(Boolean).join(", ");
  if (!line) return postal;
  return postal ? `${line} ${postal}` : line;
}

export function partySizeLabel(experience: string): string {
  return experience === "culinary" ? "Participants" : "Guests";
}

export function formatPartySize(experience: string, count: number | null | undefined): string | undefined {
  if (count === null || count === undefined) return undefined;
  const noun = experience === "culinary" ? "participant" : "guest";
  return `${count} ${count === 1 ? noun : `${noun}s`}`;
}

export type AnswerMap = Record<string, string>;

export function answersToMap(answers: readonly Pick<BookingAnswer, "question_id" | "answer">[]): AnswerMap {
  const map: AnswerMap = {};
  for (const answer of answers) map[answer.question_id] = answer.answer;
  return map;
}

export function occasionFromAnswers(experience: string, answers: AnswerMap): string | undefined {
  if (experience === "events") return answers.eventType;
  if (experience === "private-dining") return answers.occasion;
  return undefined;
}

const numericKeys = new Set([
  "guestCount", "householdSize", "mealPortions", "estimatedGuestCount", "participantCount", "culinaryBudgetCustomAmount",
]);

/**
 * Rebuild questionnaire answers from persisted booking_answers rows, giving
 * the structured booking columns precedence over answer text.
 */
export function answersFromBookingRecord(booking: Booking, answerMap: AnswerMap): ServiceSpecificAnswers | undefined {
  const experience = booking.experience;
  if (!isCanonicalExperienceId(experience)) return undefined;
  const answers: Record<string, unknown> = { experienceType: experience };
  for (const [key, value] of Object.entries(answerMap)) {
    if (key === "experienceType" || value === undefined || value === null || value === "") continue;
    if (numericKeys.has(key)) {
      const n = Number(value);
      if (Number.isFinite(n)) answers[key] = n;
    } else {
      answers[key] = value;
    }
  }
  if (booking.requested_date) {
    const date = booking.requested_date.slice(0, 10);
    if (experience === "meal-prep") answers.preferredStartDate = date;
    else answers.requestedDate = date;
  }
  if (booking.requested_time) {
    const match = /^(\d{2}:\d{2})/.exec(booking.requested_time);
    if (match && experience !== "meal-prep") answers.requestedTime = match[1];
  }
  if (booking.guest_count !== null && booking.guest_count !== undefined) {
    if (experience === "private-dining") answers.guestCount = booking.guest_count;
    else if (experience === "events") answers.estimatedGuestCount = booking.guest_count;
    else if (experience === "culinary") answers.participantCount = booking.guest_count;
    else if (experience === "meal-prep") answers.householdSize = booking.guest_count;
  }
  return answers as unknown as ServiceSpecificAnswers;
}

function locationFromBooking(booking: Booking): BookingDraft["serviceLocation"] {
  const data = booking.location_data as Record<string, unknown> | null;
  if (!data) return undefined;
  const str = (key: string) => (typeof data[key] === "string" ? (data[key] as string) : undefined);
  return {
    kind: "temporary-address",
    address: {
      addressLine1: str("address_line_1") ?? str("addressLine1"),
      addressLine2: str("address_line_2") ?? str("addressLine2"),
      city: str("city"),
      stateOrRegion: str("state") ?? str("stateOrRegion"),
      postalCode: str("postal_code") ?? str("postalCode"),
      country: str("country"),
    },
  };
}

/**
 * Review groups for a persisted booking, reusing the questionnaire review
 * content so labels and formatting stay identical. The matching group reflects
 * only what the backend persists (channel and chef identity); concierge
 * preference details are not stored on booking records.
 */
export function buildBookingDetailGroups(
  booking: Booking,
  answerMap: AnswerMap,
  context: { chefName?: string } = {},
): ReviewGroup[] {
  const answers = answersFromBookingRecord(booking, answerMap);
  if (!answers) return [];
  const draftLike: BookingDraft = {
    draftId: booking.id,
    contractVersion: "1",
    experienceId: answers.experienceType,
    answers,
    serviceLocation: locationFromBooking(booking),
    matching:
      booking.channel === "concierge" || booking.concierge_engaged
        ? { kind: "concierge" }
        : { kind: "marketplace", selectedChefId: booking.chef_id ?? undefined },
    createdAt: booking.created_at,
    updatedAt: booking.updated_at,
    workflowStage: "validated",
  };
  const groups = buildReviewGroups(draftLike, context).map((group) => ({ ...group, step: null }));
  // Drop "Not specified"-only groups so the detail page never renders empty sections.
  return groups.filter((group) => group.items.some((item) => item.value !== "Not specified" && item.value !== "No chef selected yet"));
}
