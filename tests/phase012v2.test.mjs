import test from "node:test";
import assert from "node:assert/strict";

import {
  buildMatchingItems,
  buildReviewGroups,
  formatDietaryPreferences,
  formatRequestedDate,
  formatRequestedTime,
  summarizeDraftBudget,
} from "../app/booking-review-content.ts";
import { createBookingDraft, culinaryBudgetAnswerFields } from "../app/booking-domain.ts";

function privateDiningDraft() {
  const draft = createBookingDraft("private-dining", new Date("2027-01-01T12:00:00Z"));
  draft.serviceLocation = { kind: "preliminary-location", postalCode: "77005", city: "Houston", stateOrRegion: "Texas", country: "United States" };
  draft.answers = {
    experienceType: "private-dining",
    requestedDate: "2027-03-15",
    requestedTime: "19:00",
    guestCount: 6,
    occasion: "birthday",
    cuisinePreference: "Italian",
    dietaryPreferences: "vegetarian,gluten-free",
    ...culinaryBudgetAnswerFields("custom", 225.5),
  };
  return draft;
}

test("dates and times are formatted without shifting the customer's local values", () => {
  // A UTC-based formatter would render the evening before in negative offsets.
  assert.equal(formatRequestedDate("2027-03-15"), "Monday, March 15, 2027");
  assert.equal(formatRequestedDate("2027-01-01"), "Friday, January 1, 2027");
  assert.equal(formatRequestedTime("19:00"), "7:00 PM");
  assert.equal(formatRequestedTime("00:15"), "12:15 AM");
  assert.equal(formatRequestedTime("12:30"), "12:30 PM");
  assert.equal(formatRequestedDate(undefined), "Flexible");
  assert.equal(formatRequestedTime(undefined), "Flexible");
  assert.equal(formatDietaryPreferences("vegetarian,gluten-free"), "Vegetarian, Gluten-free");
});

test("Private Dining review groups use human-readable labels and omit empty optional fields", () => {
  const groups = buildReviewGroups(privateDiningDraft());
  assert.deepEqual(groups.map((g) => g.title), ["Your gathering", "Your preferences", "Your chef"]);
  const gathering = Object.fromEntries(groups[0].items.map((i) => [i.label, i.value]));
  assert.equal(gathering.Occasion, "Birthday");
  assert.equal(gathering["Requested date"], "Monday, March 15, 2027");
  assert.equal(gathering["Requested time"], "7:00 PM");
  assert.equal(gathering.Guests, "6 guests");
  assert.equal(gathering["Service location"], "Houston, Texas, 77005, United States");
  const prefs = Object.fromEntries(groups[1].items.map((i) => [i.label, i.value]));
  assert.equal(prefs["Preferred culinary budget"], "$225.50 per guest");
  assert.equal("Food allergies" in prefs, false);
  assert.equal("Other culinary preferences" in prefs, false);
  // Edit targets: occasion lives on step 1, budget on step 3.
  assert.equal(groups[0].items.find((i) => i.label === "Occasion").step, 1);
  assert.equal(groups[1].items.find((i) => i.label === "Preferred culinary budget").step, 3);
  // No raw keys or enum identifiers leak into values.
  for (const item of groups.flatMap((g) => g.items)) {
    assert.doesNotMatch(item.value, /culinaryBudget|experienceType|private-dining|gluten-free/);
  }
});

test("flexible and legacy budgets render without invented dollar amounts", () => {
  const flexible = privateDiningDraft();
  Object.assign(flexible.answers, culinaryBudgetAnswerFields("flexible"));
  assert.equal(summarizeDraftBudget(flexible).value, "I'm flexible. Guide me.");

  const legacy = privateDiningDraft();
  Object.assign(legacy.answers, culinaryBudgetAnswerFields(undefined));
  legacy.answers.perGuestBudget = "luxury";
  assert.equal(summarizeDraftBudget(legacy).value, "Luxury");

  const mealPrep = createBookingDraft("meal-prep");
  mealPrep.answers.weeklyBudget = "premium";
  assert.deepEqual(summarizeDraftBudget(mealPrep), { label: "Weekly budget preference", value: "Premium" });
});

test("concierge matching shows all six priority areas, involvement, contact and requests", () => {
  const draft = privateDiningDraft();
  const preferences = {
    desiredInvolvement: "medium",
    preferredCommunicationChannel: "text",
    priorityAreas: ["chef-style", "menu-design", "service-format", "dietary-needs", "budget", "timing"],
    additionalRequests: "Sommelier pairing please.",
  };
  draft.matching = { kind: "concierge", preferences };
  draft.conciergePreferences = preferences;
  const items = Object.fromEntries(buildMatchingItems(draft).map((i) => [i.label, i.value]));
  assert.equal(items.Matching, "Cheffin Concierge");
  assert.match(items.Involvement, /Collaborative/);
  assert.equal(items["Preferred contact"], "Text message");
  assert.equal(items["Priority areas"], "Chef style, Menu design, Service format, Dietary needs, Budget, Timing");
  assert.equal(items["Additional requests"], "Sommelier pairing please.");
  assert.equal(buildReviewGroups(draft)[2].title, "Your concierge");
});

test("marketplace matching keeps chef identity distinct from concierge", () => {
  const draft = privateDiningDraft();
  draft.matching = { kind: "marketplace", selectedChefId: "chef-ana" };
  const items = buildMatchingItems(draft, { chefName: "Chef Ana Rivera" });
  assert.deepEqual(items, [{ label: "Selected chef", value: "Chef Ana Rivera" }]);
  draft.matching = { kind: "marketplace" };
  assert.equal(buildMatchingItems(draft)[0].value, "No chef selected yet");
});

test("other experiences produce service-specific review groups", () => {
  const events = createBookingDraft("events");
  events.answers = { experienceType: "events", requestedDate: "2027-06-20", requestedTime: "12:30", eventType: "wedding", estimatedGuestCount: 40, serviceStyle: "plated", cuisinePreference: "Mediterranean" };
  const eventGroups = buildReviewGroups(events);
  assert.equal(eventGroups[0].title, "Your event");
  assert.equal(eventGroups[0].items.find((i) => i.label === "Event type").value, "Wedding");
  assert.equal(eventGroups[1].items.find((i) => i.label === "Service style").value, "Plated service");

  const culinary = createBookingDraft("culinary");
  culinary.answers = { experienceType: "culinary", participantCount: 1, skillLevel: "mixed-group", experienceInterest: "team-building" };
  const culinaryGroups = buildReviewGroups(culinary);
  assert.equal(culinaryGroups[0].title, "Your experience");
  assert.equal(culinaryGroups[0].items.find((i) => i.label === "Participants").value, "1 participant");
  assert.equal(culinaryGroups[1].items.find((i) => i.label === "Skill level").value, "Mixed experience levels");

  const mealPrep = createBookingDraft("meal-prep");
  mealPrep.answers = { experienceType: "meal-prep", preferredStartDate: "2027-03-15", serviceFrequency: "biweekly", householdSize: 3, mealPortions: 10 };
  const mealGroups = buildReviewGroups(mealPrep);
  assert.equal(mealGroups[0].title, "Your household");
  assert.equal(mealGroups[0].items.find((i) => i.label === "Service frequency").value, "Every other week");
});
