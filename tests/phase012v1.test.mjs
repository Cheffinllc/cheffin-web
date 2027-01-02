import test from "node:test";
import assert from "node:assert/strict";

import {
  culinaryBudgetOptionIds,
  getCulinaryBudgetOption,
  isCulinaryBudgetOptionId,
  parseCustomCulinaryBudgetAmount,
  privateDiningCulinaryBudget,
} from "../app/commercial-config.ts";
import {
  createBookingDraft,
  culinaryBudgetAnswerFields,
  summarizePrivateDiningBudget,
} from "../app/booking-domain.ts";
import {
  validateCulinaryBudget,
  validateDraft,
} from "../app/booking-validation.ts";

const approvedLabels = [
  "$100–$149 per guest",
  "$150–$199 per guest",
  "$200–$249 per guest",
  "$250–$299 per guest",
  "$300+ per guest",
  "Custom amount",
  "I'm flexible. Guide me.",
];

function completedPrivateDiningDraft() {
  const draft = createBookingDraft("private-dining");
  draft.serviceLocation = {
    kind: "preliminary-location",
    postalCode: "77005",
    city: "Houston",
    stateOrRegion: "Texas",
    country: "United States",
  };
  draft.answers = {
    experienceType: "private-dining",
    requestedDate: "2027-03-15",
    requestedTime: "19:00",
    guestCount: 6,
    occasion: "birthday",
    cuisinePreference: "Italian",
  };
  return draft;
}

const validationNow = { now: new Date("2027-01-01T12:00:00Z") };

test("Private Dining exposes exactly the seven approved culinary budget options in order", () => {
  assert.deepEqual(
    privateDiningCulinaryBudget.options.map((option) => option.label),
    approvedLabels,
  );
  assert.equal(privateDiningCulinaryBudget.minimumPerGuestUsd, 100);
  assert.equal(privateDiningCulinaryBudget.currency, "USD");
  assert.equal(privateDiningCulinaryBudget.basis, "per-guest");
  assert.equal(culinaryBudgetOptionIds.length, 7);
  assert.equal(getCulinaryBudgetOption("300-plus").maxUsd, null);
  assert.equal(getCulinaryBudgetOption("100-149").minUsd, privateDiningCulinaryBudget.minimumPerGuestUsd);
  assert.equal(isCulinaryBudgetOptionId("premium"), false);
});

test("a new Private Dining questionnaire has no default budget selection", () => {
  const draft = createBookingDraft("private-dining");
  assert.equal(draft.answers.culinaryBudgetSelection, undefined);
  assert.equal(draft.answers.culinaryBudgetCustomAmount, undefined);
  assert.equal(draft.answers.perGuestBudget, undefined);
  assert.equal(summarizePrivateDiningBudget(draft.answers).kind, "none");
  // The questionnaire step requires an explicit choice.
  const required = validateCulinaryBudget(draft.answers, "", { required: true });
  assert.equal(required.length, 1);
  assert.equal(required[0].field, "culinaryBudgetSelection");
});

test("custom culinary budget amounts enforce the $100 minimum and numeric validity", () => {
  assert.deepEqual(parseCustomCulinaryBudgetAmount("100"), { ok: true, amountUsd: 100 });
  assert.deepEqual(parseCustomCulinaryBudgetAmount("$1,250.50"), { ok: true, amountUsd: 1250.5 });
  assert.deepEqual(parseCustomCulinaryBudgetAmount(175), { ok: true, amountUsd: 175 });

  for (const invalid of ["99.99", "99", "0", "-150", "abc", "", "   ", "1e3", "100.123", null, undefined, -1, NaN, Infinity]) {
    const result = parseCustomCulinaryBudgetAmount(invalid);
    assert.equal(result.ok, false, `expected ${String(invalid)} to be rejected`);
  }

  assert.match(parseCustomCulinaryBudgetAmount("50").message, /at least \$100/);
});

test("flexible selection records a preference without implying a fixed budget", () => {
  const fields = culinaryBudgetAnswerFields("flexible");
  assert.equal(fields.culinaryBudgetSelection, "flexible");
  assert.equal(fields.culinaryBudgetCustomAmount, undefined);
  assert.equal(fields.culinaryBudgetCurrency, "USD");
  assert.equal(fields.culinaryBudgetBasis, "per-guest");
  const summary = summarizePrivateDiningBudget(fields);
  assert.equal(summary.kind, "flexible");
  assert.equal(summary.label, "I'm flexible. Guide me.");
  assert.equal(/\$\d/.test(summary.label), false);
});

test("custom amount is only retained while the custom option is selected", () => {
  const custom = culinaryBudgetAnswerFields("custom", 180);
  assert.equal(custom.culinaryBudgetCustomAmount, 180);
  assert.equal(summarizePrivateDiningBudget(custom).label, "$180 per guest");

  const switched = culinaryBudgetAnswerFields("200-249", 180);
  assert.equal(switched.culinaryBudgetCustomAmount, undefined);
  assert.equal(summarizePrivateDiningBudget(switched).label, "$200–$249 per guest");

  const cleared = culinaryBudgetAnswerFields(undefined, 180);
  assert.equal(cleared.culinaryBudgetSelection, undefined);
  assert.equal(cleared.culinaryBudgetCustomAmount, undefined);
});

test("domain validation rejects malformed budgets but accepts every approved option", () => {
  for (const id of culinaryBudgetOptionIds) {
    const draft = completedPrivateDiningDraft();
    Object.assign(draft.answers, culinaryBudgetAnswerFields(id, 150));
    const result = validateDraft(draft, validationNow);
    assert.equal(result.valid, true, `${id} should validate`);
  }

  const badCustom = completedPrivateDiningDraft();
  Object.assign(badCustom.answers, culinaryBudgetAnswerFields("custom", 80));
  const badCustomResult = validateDraft(badCustom, validationNow);
  assert.equal(badCustomResult.valid, false);
  assert.ok(badCustomResult.errors.some((e) => e.field === "answers.culinaryBudgetCustomAmount"));

  const missingCustom = completedPrivateDiningDraft();
  Object.assign(missingCustom.answers, culinaryBudgetAnswerFields("custom"));
  assert.equal(validateDraft(missingCustom, validationNow).valid, false);

  const unsupported = completedPrivateDiningDraft();
  unsupported.answers.culinaryBudgetSelection = "premium";
  const unsupportedResult = validateDraft(unsupported, validationNow);
  assert.equal(unsupportedResult.valid, false);
  assert.ok(unsupportedResult.errors.some((e) => e.field === "answers.culinaryBudgetSelection"));

  // The raw questionnaire entry can be validated directly as a string.
  assert.equal(validateCulinaryBudget({ culinaryBudgetSelection: "custom", culinaryBudgetCustomAmount: "250" }, "").length, 0);
  assert.equal(validateCulinaryBudget({ culinaryBudgetSelection: "custom", culinaryBudgetCustomAmount: "-5" }, "").length, 1);
});

test("budget survives serialization as flat JSON and restores to the same summary", () => {
  const draft = completedPrivateDiningDraft();
  Object.assign(draft.answers, culinaryBudgetAnswerFields("custom", 225.5));

  // Mirrors the questionnaire's sanitized questionnaire_data payload.
  const questionnaireData = Object.fromEntries(
    Object.entries(draft.answers).filter(([, value]) => value !== undefined && value !== null),
  );
  const roundTripped = JSON.parse(JSON.stringify(questionnaireData));
  assert.equal(roundTripped.culinaryBudgetSelection, "custom");
  assert.equal(roundTripped.culinaryBudgetCustomAmount, 225.5);
  assert.equal(roundTripped.culinaryBudgetCurrency, "USD");
  assert.equal(roundTripped.culinaryBudgetBasis, "per-guest");
  assert.equal(summarizePrivateDiningBudget(roundTripped).label, "$225.50 per guest");

  // Every persisted key is a scalar, so the backend jsonb_each_text flattening
  // into booking_answers loses nothing.
  for (const value of Object.values(roundTripped)) {
    assert.notEqual(typeof value, "object");
  }
});

test("legacy Private Dining budget preferences remain readable without monetary equivalents", () => {
  const legacy = summarizePrivateDiningBudget({ perGuestBudget: "premium" });
  assert.equal(legacy.kind, "legacy");
  assert.equal(legacy.label, "Premium");
  assert.equal(/\$/.test(legacy.label), false);

  const legacyDraft = completedPrivateDiningDraft();
  legacyDraft.answers.perGuestBudget = "luxury";
  assert.equal(validateDraft(legacyDraft, validationNow).valid, true);

  // A structured selection supersedes a legacy key on the same record.
  const both = summarizePrivateDiningBudget({ perGuestBudget: "luxury", culinaryBudgetSelection: "150-199" });
  assert.equal(both.label, "$150–$199 per guest");
});

test("other experiences retain their existing budget preference fields", () => {
  const mealPrep = createBookingDraft("meal-prep");
  mealPrep.answers.weeklyBudget = "premium";
  const events = createBookingDraft("events");
  events.answers.totalEventBudget = "flexible";
  const culinary = createBookingDraft("culinary");
  culinary.answers.perParticipantBudget = "undecided";
  assert.equal(mealPrep.answers.weeklyBudget, "premium");
  assert.equal(events.answers.totalEventBudget, "flexible");
  assert.equal(culinary.answers.perParticipantBudget, "undecided");
  assert.equal("culinaryBudgetSelection" in mealPrep.answers, false);
});
