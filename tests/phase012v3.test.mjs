import test from "node:test";
import assert from "node:assert/strict";

import {
  answersFromBookingRecord,
  buildBookingDetailGroups,
  customerStatusLabel,
  dateLabel,
  experienceTitle,
  formatBookingDate,
  formatBookingLocation,
  formatBookingTime,
  lifecyclePresentation,
  matchesFilter,
  statusGroup,
} from "../app/experience-portal-content.ts";

const allStatuses = [
  "draft", "requested", "under-review", "proposal-sent", "proposal-accepted", "awaiting-deposit",
  "confirmed", "in-preparation", "awaiting-final-payment", "in-progress", "completed", "declined", "cancelled",
];

function booking(overrides = {}) {
  return {
    id: "b1", reference: "CHF-2027-0001", customer_id: "c1", chef_id: null, experience: "private-dining",
    channel: "marketplace", status: "requested", payment_status: "unpaid", requested_date: "2027-03-15",
    requested_time: "19:00:00", time_zone: "", guest_count: 6, location_kind: "temporary-address",
    location_data: { city: "Houston", state: "Texas", postal_code: "77005", country: "United States" },
    saved_address_id: null, concierge_engaged: false, submission_idempotency_key: null, currency: "USD",
    deposit_percentage: 0.5, ingredients_included: true, is_demo: false,
    created_at: "2027-01-01T18:00:00Z", updated_at: "2027-01-01T18:00:00Z", ...overrides,
  };
}

test("every backend status maps to a filter group and remains visible under All", () => {
  for (const status of allStatuses) {
    assert.ok(["planning", "upcoming", "past", "closed"].includes(statusGroup(status)), status);
    assert.equal(matchesFilter(status, "all"), true);
    assert.notEqual(customerStatusLabel(status), status, `label for ${status} must be customer-facing`);
  }
  for (const s of ["requested", "under-review", "proposal-sent", "proposal-accepted", "awaiting-deposit"]) {
    assert.equal(matchesFilter(s, "planning"), true);
    assert.equal(matchesFilter(s, "upcoming"), false, `${s} must not be upcoming`);
  }
  for (const s of ["confirmed", "in-preparation", "awaiting-final-payment", "in-progress"]) {
    assert.equal(matchesFilter(s, "upcoming"), true);
    assert.equal(matchesFilter(s, "past"), false);
  }
  assert.equal(matchesFilter("completed", "past"), true);
  assert.equal(matchesFilter("completed", "upcoming"), false);
  assert.equal(matchesFilter("cancelled", "past"), true);
  assert.equal(matchesFilter("cancelled", "planning"), false);
  assert.equal(matchesFilter("declined", "upcoming"), false);
});

test("requested dates are only called confirmed once the lifecycle confirms them", () => {
  assert.equal(dateLabel("requested"), "Requested date");
  assert.equal(dateLabel("proposal-sent"), "Requested date");
  assert.equal(dateLabel("confirmed"), "Experience date");
  assert.equal(dateLabel("completed"), "Experience date");
});

test("lifecycle never shows a proposal or confirmation before the backend status supports it", () => {
  const requested = lifecyclePresentation("requested");
  assert.equal(requested.kind, "progress");
  assert.deepEqual(requested.stages.map((s) => s.state), ["current", "upcoming", "upcoming", "upcoming"]);

  const proposal = lifecyclePresentation("proposal-sent");
  assert.deepEqual(proposal.stages.map((s) => s.state), ["complete", "current", "upcoming", "upcoming"]);

  const confirmed = lifecyclePresentation("confirmed");
  assert.deepEqual(confirmed.stages.map((s) => s.state), ["complete", "complete", "current", "upcoming"]);

  const completed = lifecyclePresentation("completed");
  assert.deepEqual(completed.stages.map((s) => s.state), ["complete", "complete", "complete", "complete"]);

  assert.equal(lifecyclePresentation("declined").kind, "exception");
  assert.equal(lifecyclePresentation("cancelled").kind, "exception");
});

test("titles are deterministic and never invent an occasion", () => {
  assert.equal(experienceTitle("private-dining", "anniversary"), "An Anniversary to Remember");
  assert.equal(experienceTitle("private-dining", "birthday"), "A Birthday Worth Celebrating");
  assert.equal(experienceTitle("private-dining", undefined), "Private Dining");
  assert.equal(experienceTitle("meal-prep", "birthday"), "A Birthday Worth Celebrating");
  assert.equal(experienceTitle("culinary", "unknown-occasion"), "Culinary Experiences");
});

test("booking dates, times and locations format without timezone shifts", () => {
  assert.equal(formatBookingDate("2027-03-15"), "Monday, March 15, 2027");
  assert.equal(formatBookingDate("2027-01-01T18:00:00Z"), "Friday, January 1, 2027");
  assert.equal(formatBookingTime("19:00:00"), "7:00 PM");
  assert.equal(formatBookingTime("19:00"), "7:00 PM");
  assert.equal(formatBookingTime(null), undefined);
  assert.equal(formatBookingLocation(booking()), "Houston, Texas 77005");
  assert.equal(formatBookingLocation(booking({ location_data: null })), undefined);
});

test("structured booking columns take precedence over answer text when rebuilding answers", () => {
  const answers = answersFromBookingRecord(
    booking({ guest_count: 8, requested_date: "2027-04-01", requested_time: "18:30:00" }),
    { guestCount: "6", requestedDate: "2027-03-15", occasion: "birthday", culinaryBudgetSelection: "custom", culinaryBudgetCustomAmount: "225.5" },
  );
  assert.equal(answers.guestCount, 8);
  assert.equal(answers.requestedDate, "2027-04-01");
  assert.equal(answers.requestedTime, "18:30");
  assert.equal(answers.culinaryBudgetCustomAmount, 225.5);
  assert.equal(answers.occasion, "birthday");
});

test("detail groups reuse review labels, show legacy budgets verbatim and omit empty matching", () => {
  const groups = buildBookingDetailGroups(booking(), { occasion: "anniversary", cuisinePreference: "French", perGuestBudget: "premium" });
  const titles = groups.map((g) => g.title);
  assert.deepEqual(titles, ["Your gathering", "Your preferences"]); // no chef, marketplace -> matching omitted
  const prefs = Object.fromEntries(groups[1].items.map((i) => [i.label, i.value]));
  assert.equal(prefs["Preferred culinary budget"], "Premium");
  assert.equal(/\$/.test(prefs["Preferred culinary budget"]), false);
  const gathering = Object.fromEntries(groups[0].items.map((i) => [i.label, i.value]));
  assert.equal(gathering["Requested time"], "7:00 PM");
  assert.equal(gathering["Service location"], "Houston, Texas, 77005, United States");

  const concierge = buildBookingDetailGroups(booking({ channel: "concierge", concierge_engaged: true }), { culinaryBudgetSelection: "flexible" });
  assert.equal(concierge[2].title, "Your concierge");
  assert.deepEqual(concierge[2].items, [{ label: "Matching", value: "Cheffin Concierge" }]);
  assert.equal(Object.fromEntries(concierge[1].items.map((i) => [i.label, i.value]))["Preferred culinary budget"], "I'm flexible. Guide me.");

  const withChef = buildBookingDetailGroups(booking({ chef_id: "chef-uuid" }), {}, { chefName: "Chef Ana Rivera" });
  assert.equal(withChef.at(-1).items[0].value, "Chef Ana Rivera");
});
