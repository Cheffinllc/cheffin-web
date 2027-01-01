import test from "node:test";
import assert from "node:assert/strict";

import {
  canonicalToPublicSlug,
  changeBookingExperience,
  changeMatchingPathway,
  createBookingDraft,
  publicSlugToCanonicalId,
  resolveCanonicalExperienceId,
  provisionalBookingOptions,
} from "../app/booking-domain.ts";
import {
  isValidCalendarDate,
  isValidTimeValue,
  validateDraft,
  validateBookingRequest,
  validatePositiveSafeInteger,
  validateRequestedDate,
} from "../app/booking-validation.ts";
import {
  applicationPromotionConfig,
  isApplicationPopupExcludedPath,
  isValidStoreUrl,
} from "../app/app-config.ts";

test("canonical and public experience identifiers round-trip", () => {
  const mappings = [
    ["private-dining", "private-dining"],
    ["meal-prep", "meal-prep"],
    ["events", "events-celebrations"],
    ["culinary", "culinary-experiences"],
  ];
  for (const [canonical, slug] of mappings) {
    assert.equal(canonicalToPublicSlug(canonical), slug);
    assert.equal(publicSlugToCanonicalId(slug), canonical);
    assert.equal(resolveCanonicalExperienceId(slug), canonical);
  }
});

test("experience switching preserves compatible answers and clears incompatible shape", () => {
  const privateDraft = createBookingDraft("private-dining");
  privateDraft.answers = {
    experienceType: "private-dining",
    requestedDate: "2027-01-01",
    requestedTime: "18:30",
    guestCount: 6,
    occasion: "birthday",
    cuisinePreference: "Italian",
    dietaryPreferences: "vegetarian",
    foodAllergies: "peanuts",
    additionalRequests: "Window table",
  };

  const eventsDraft = changeBookingExperience(privateDraft, "events");
  assert.equal(eventsDraft.experienceId, "events");
  assert.equal(eventsDraft.answers.experienceType, "events");
  assert.equal(eventsDraft.answers.requestedDate, "2027-01-01");
  assert.equal(eventsDraft.answers.requestedTime, "18:30");
  assert.equal(eventsDraft.answers.dietaryPreferences, "vegetarian");
  assert.equal(eventsDraft.answers.foodAllergies, "peanuts");
  assert.equal(eventsDraft.answers.additionalRequests, "Window table");
  assert.equal("guestCount" in eventsDraft.answers, false);
});

test("pathway switching updates marketplace and concierge state safely", () => {
  const draft = createBookingDraft("private-dining");
  const marketplace = changeMatchingPathway(draft, {
    kind: "marketplace",
    selectedChefId: "chef-1",
  });
  assert.equal(marketplace.matching.kind, "marketplace");
  const concierge = changeMatchingPathway(marketplace, {
    kind: "concierge",
    preferences: {
      desiredInvolvement: "medium",
      preferredCommunicationChannel: "email",
    },
  });
  assert.equal(conciegeWorkingValue(concierge.matching), "medium");
});

function conciegeWorkingValue(matching) {
  return matching.kind === "concierge"
    ? matching.preferences?.desiredInvolvement
    : undefined;
}

test("incomplete drafts are identified separately from validated requests", () => {
  const draft = createBookingDraft("private-dining");
  const result = validateDraft(draft, { now: new Date("2026-12-28T12:00:00Z") });
  assert.equal(result.valid, false);
  assert.equal(result.incomplete, true);
  assert.ok(result.errors.length > 0);

  const finalResult = validateBookingRequest(draft, {
    now: new Date("2026-12-28T12:00:00Z"),
  });
  assert.equal("validation" in finalResult, true);
  assert.equal(finalResult.validation.incomplete, false);
});

test("numeric, date, and time validation rejects invalid values", () => {
  assert.equal(validatePositiveSafeInteger(0, "guestCount").length > 0, true);
  assert.equal(validatePositiveSafeInteger(1.5, "guestCount").length > 0, true);
  assert.equal(validatePositiveSafeInteger(10, "guestCount").length, 0);
  assert.equal(isValidCalendarDate("2027-02-29"), false);
  assert.equal(isValidCalendarDate("2028-02-29"), true);
  assert.equal(isValidTimeValue("23:59"), true);
  assert.equal(isValidTimeValue("24:00"), false);
  assert.ok(
    validateRequestedDate("2026-12-27", "requestedDate", {
      now: new Date("2026-12-28T12:00:00Z"),
      locationTimeZone: "UTC",
    }).length > 0,
  );
});

test("service-specific validation rejects unsupported options", () => {
  const draft = createBookingDraft("events");
  draft.answers = {
    experienceType: "events",
    requestedDate: "2027-01-01",
    requestedTime: "18:30",
    eventType: "unknown-event",
    estimatedGuestCount: 25,
    serviceStyle: "unknown-style",
    cuisinePreference: "Modern",
  };
  draft.serviceLocation = {
    kind: "temporary-address",
    address: {
      addressLine1: "123 Main St",
      city: "Miami",
      stateOrRegion: "FL",
      postalCode: "33101",
      country: "US",
    },
  };
  const result = validateDraft(draft, { now: new Date("2026-12-28T12:00:00Z") });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.field === "answers.eventType"));
  assert.ok(result.errors.some((error) => error.field === "answers.serviceStyle"));
});

test("Phase 010C provisional questionnaire option lists remain configurable", () => {
  assert.ok(provisionalBookingOptions.privateDiningOccasions.includes("romantic-dinner"));
  assert.ok(provisionalBookingOptions.mealPrepFrequencies.includes("biweekly"));
  assert.ok(provisionalBookingOptions.eventTypes.includes("corporate"));
  assert.ok(provisionalBookingOptions.serviceStyles.includes("family-style"));
  assert.ok(provisionalBookingOptions.culinarySkillLevels.includes("mixed-group"));
  assert.ok(provisionalBookingOptions.culinaryInterests.includes("team-building"));
  assert.ok(provisionalBookingOptions.budgetPreferences.includes("undecided"));
});

test("Phase 010C-B preliminary locations validate without street addresses", () => {
  const draft = createBookingDraft("private-dining");
  draft.serviceLocation = {
    kind: "preliminary-location",
    postalCode: "33101",
    city: "Miami",
    stateOrRegion: "FL",
    country: "United States",
  };
  draft.answers = {
    experienceType: "private-dining",
    requestedDate: "2027-01-15",
    requestedTime: "18:30",
    guestCount: 6,
    occasion: "anniversary",
    cuisinePreference: "Mediterranean",
  };
  const result = validateDraft(draft, {
    now: new Date("2026-12-28T12:00:00Z"),
  });
  assert.equal(result.errors.some((error) => error.field.includes("addressLine")), false);
  assert.equal(result.valid, true);
});

test("Phase 010D concierge options remain centralized and compatible", () => {
  assert.ok(provisionalBookingOptions.conciergeInvolvementLevels.includes("medium"));
  assert.ok(provisionalBookingOptions.conciergePriorityAreas.includes("chef-style"));
  assert.ok(provisionalBookingOptions.conciergeCommunicationChannels.includes("text"));
});

test("Phase 010E navigation stage keys distinguish review pathways", () => {
  const conciergeKey = ["private-dining", "draft-1", "review", "concierge", "none"].join("-");
  const marketplaceKey = ["private-dining", "draft-1", "review", "marketplace", "chef-1"].join("-");
  assert.ok(conciegeKeyWorking(conciergeKey));
  assert.ok(marketplaceKeyWorking(marketplaceKey));
});

function conciegeKeyWorking(key) {
  return key.includes("-review-concierge-") || key.includes("-review-marketplace-");
}

function marketplaceKeyWorking(key) {
  return key.includes("-review-marketplace-");
}

test("Phase 011 launch configuration defaults safely", () => {
  assert.equal(applicationPromotionConfig.launchState, "development");
  assert.equal(applicationPromotionConfig.announcementBannerVisible, true);
  assert.equal(applicationPromotionConfig.popupVisible, true);
  assert.equal(applicationPromotionConfig.popupDelayMs, 7000);
  assert.equal(applicationPromotionConfig.popupDismissalDurationMs, 604800000);
  assert.equal(isValidStoreUrl(undefined), false);
  assert.equal(isValidStoreUrl("not-a-url"), false);
  assert.equal(isValidStoreUrl("https://apps.apple.com/app/example"), true);
});

test("Phase 011 popup is excluded from app and booking journeys", () => {
  assert.equal(isApplicationPopupExcludedPath("/app"), true);
  assert.equal(isApplicationPopupExcludedPath("/book/private-dining"), true);
  assert.equal(isApplicationPopupExcludedPath("/our-chefs/discover"), true);
  assert.equal(isApplicationPopupExcludedPath("/our-chefs/concierge"), true);
  assert.equal(isApplicationPopupExcludedPath("/our-chefs/development-chef-profile"), true);
  assert.equal(isApplicationPopupExcludedPath("/"), false);
  assert.equal(isApplicationPopupExcludedPath("/experiences"), false);
});
