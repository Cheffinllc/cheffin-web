"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type {
  BookingDraft,
  BudgetPreference,
  MatchingPathway,
  ServiceSpecificAnswers,
  Address,
} from "./booking-domain";
import {
  createBookingDraft,
  provisionalBookingOptions,
  culinaryBudgetAnswerFields,
} from "./booking-domain";
import { bookingDraftStore } from "./booking-draft-store";
import {
  validatePositiveSafeInteger,
  validateRequestedDate,
  validateRequiredField,
  validateTimeValue,
  validateOptionSelection,
  validateBookingRequest,
  validateCulinaryBudget,
} from "./booking-validation";
import type { ExperienceDefinition } from "./experience-config";
import { developmentChefProfileId } from "./chef-data";
import {
  parseCustomCulinaryBudgetAmount,
  privateDiningCulinaryBudget,
  type CulinaryBudgetOptionId,
} from "./commercial-config";
import {
  buildReviewGroups,
  optionLabels,
  summarizeDraftBudget,
  type ReviewGroup,
} from "./booking-review-content";
import { useAuth } from "@/lib/auth-context";
import { submitBookingWithRecovery, createBookingDraftRPC } from "@/lib/booking-backend-integration";

export type BookingChefContext = {
  chefId: string;
  chefName: string;
  developmentOnly: boolean;
  experienceIds: readonly string[];
  marketIds: readonly string[];
  portrait?: { src: string; alt: string };
};

type BookingQuestionnaireProps = {
  experience: ExperienceDefinition;
  requestedMarketId?: string;
  discoveryPath?: "marketplace" | "concierge";
  chefContext?: BookingChefContext;
  draftId?: string;
  initialStage?: "questionnaire" | "matching" | "review";
  /** Count of production-eligible chefs for this experience (excludes dev fixtures). */
  eligibleChefCount?: number;
};

type FieldErrors = Record<string, string>;

const budgetLabels: Record<BudgetPreference, string> = {
  flexible: "Flexible",
  "value-oriented": "Value-oriented",
  premium: "Premium",
  luxury: "Luxury",
  undecided: "Undecided",
};

const dietaryOptions = [
  ["none", "No dietary preferences"],
  ["vegetarian", "Vegetarian"],
  ["vegan", "Vegan"],
  ["pescatarian", "Pescatarian"],
  ["gluten-free", "Gluten-free"],
  ["dairy-free", "Dairy-free"],
  ["keto", "Keto"],
  ["halal", "Halal"],
  ["kosher", "Kosher"],
  ["other", "Other"],
] as const;

function stepNames(experienceId: ExperienceDefinition["canonicalId"]) {
  switch (experienceId) {
    case "private-dining":
      return ["The details", "Your occasion", "Your preferences", "Your budget", "Review"];
    case "meal-prep":
      return ["The details", "Your household", "Your preferences", "Your budget", "Review"];
    case "events":
      return ["The details", "Your event", "Your service", "Your preferences and budget", "Review"];
    case "culinary":
      return ["The details", "Your experience", "Your preferences", "Your budget", "Review"];
  }
}

function stepEditorial(experienceId: ExperienceDefinition["canonicalId"], step: number) {
  if (experienceId === "private-dining") {
    return ["Every gathering begins somewhere.", "What brings you together?", "A menu that feels like you.", privateDiningCulinaryBudget.copy.heading, "Beautifully considered."][step];
  }
  if (experienceId === "meal-prep") {
    return ["Make room for a more considered week.", "How does your household gather?", "Plan around the way you eat.", "Set your weekly budget preference.", "Your recurring experience, at a glance."][step];
  }
  if (experienceId === "events") {
    return ["Every detail starts with the setting.", "What are we celebrating?", "Shape the way guests are served.", "Finish the details that matter.", "A thoughtful gathering, beautifully summarized."][step];
  }
  return ["Choose the setting for discovery.", "What would you like to explore?", "Shape your learning experience.", "Share your budget preference.", "Ready to review your culinary experience."][step];
}

function stepSupportingCopy(experienceId: ExperienceDefinition["canonicalId"], step: number): string | undefined {
  if (experienceId === "private-dining" && step === 3) {
    return privateDiningCulinaryBudget.copy.supporting;
  }
  return undefined;
}

function displayValue(value: string | number | undefined) {
  if (value === undefined || value === "") return "Not provided";
  if (typeof value === "string") {
    return optionLabels[value] ?? value;
  }
  return String(value);
}

function errorMessages(errors: FieldErrors) {
  return Object.values(errors);
}

export function BookingQuestionnaire({
  experience,
  requestedMarketId,
  discoveryPath,
  chefContext,
  draftId,
  initialStage = "questionnaire",
  eligibleChefCount,
}: BookingQuestionnaireProps) {
  const [draft, setDraft] = useState<BookingDraft>(() => {
    if (draftId) {
      const existing = bookingDraftStore.get(draftId);
      if (existing && existing.experienceId === experience.canonicalId) {
        if (chefContext) {
          return {
            ...existing,
            matching: { kind: "marketplace", selectedChefId: chefContext.chefId },
            updatedAt: new Date().toISOString(),
          };
        }
        if (discoveryPath === "concierge") {
          return {
            ...existing,
            matching: existing.matching.kind === "concierge"
              ? existing.matching
              : {
                  kind: "concierge",
                  preferences: existing.conciergePreferences,
                },
            conciergePreferences: existing.conciergePreferences,
            updatedAt: new Date().toISOString(),
          };
        }
        return existing;
      }
    }
    const matching: MatchingPathway = discoveryPath === "concierge"
      ? { kind: "concierge" }
      : chefContext
        ? { kind: "marketplace", selectedChefId: chefContext.chefId }
        : { kind: "marketplace" };
    const initial = createBookingDraft(experience.canonicalId, new Date(), matching);
    return {
      ...initial,
      serviceLocation: {
        kind: "preliminary-location",
        postalCode: "",
        city: "",
        stateOrRegion: "",
        country: "United States",
        serviceMarketId: requestedMarketId,
      },
      conciergePreferences:
        matching.kind === "concierge" ? {} : undefined,
    };
  });
  const router = useRouter();
  const { user, client } = useAuth();
  const names = useMemo(() => stepNames(experience.canonicalId), [experience.canonicalId]);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [finalStatus, setFinalStatus] = useState("");
  const [stage, setStage] = useState<"questionnaire" | "matching" | "review">(
    initialStage,
  );
  const [draftUnavailable, setDraftUnavailable] = useState(
    draftId ? !bookingDraftStore.get(draftId) : false,
  );
  const [submitting, setSubmitting] = useState(false);
  // When an Edit action from the unified review opens a step, Continue
  // returns straight to the review instead of walking the remaining steps.
  const [returnToReview, setReturnToReview] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Raw text for the custom culinary budget so partial/invalid entries can be
  // shown and validated without being coerced into the draft prematurely.
  const [customBudgetInput, setCustomBudgetInput] = useState<string>(() =>
    draft.answers.experienceType === "private-dining" &&
    typeof draft.answers.culinaryBudgetCustomAmount === "number"
      ? String(draft.answers.culinaryBudgetCustomAmount)
      : "",
  );

  useEffect(() => {
    bookingDraftStore.set(draft);
  }, [draft]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, []);


  useEffect(() => {
    // Reset to the top after the new step or stage has laid out so the
    // progress indicator and heading sit clear of the sticky header.
    const frame = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      headingRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [step, stage]);

  function updateAnswers(patch: Partial<Record<string, unknown>>) {
    setDraft((current) => ({
      ...current,
      updatedAt: new Date().toISOString(),
      answers: { ...current.answers, ...patch } as ServiceSpecificAnswers,
    }));
  }

  function updateLocation(patch: Partial<Address>) {
    setDraft((current) => {
      if (!current.serviceLocation || current.serviceLocation.kind !== "preliminary-location") {
        return current;
      }
      return {
        ...current,
        updatedAt: new Date().toISOString(),
        serviceLocation: {
          ...current.serviceLocation,
          postalCode: patch.postalCode ?? current.serviceLocation.postalCode,
          city: patch.city ?? current.serviceLocation.city,
          stateOrRegion: patch.stateOrRegion ?? current.serviceLocation.stateOrRegion,
          country: patch.country ?? current.serviceLocation.country,
        },
      };
    });
  }

  function setLocationKind() {
    setDraft((current) => ({
      ...current,
      updatedAt: new Date().toISOString(),
      serviceLocation: {
        kind: "preliminary-location",
        postalCode: "",
        city: "",
        stateOrRegion: "",
        country: "United States",
        serviceMarketId: requestedMarketId,
      },
    }));
  }

  function validateCurrentStep() {
    const nextErrors: FieldErrors = {};
    const location = draft.serviceLocation;
    const preliminaryLocation =
      location?.kind === "preliminary-location" ? location : undefined;

    function add(errorsToAdd: readonly { field: string; message: string }[]) {
      for (const error of errorsToAdd) nextErrors[error.field] = error.message;
    }

    if (step === 0) {
      add(preliminaryLocation
        ? [
            ...validateRequiredField(preliminaryLocation.postalCode, "postalCode", "ZIP or postal code"),
            ...validateRequiredField(preliminaryLocation.city, "city", "City"),
            ...validateRequiredField(preliminaryLocation.stateOrRegion, "stateOrRegion", "State or region"),
            ...validateRequiredField(preliminaryLocation.country, "country", "Country"),
          ]
        : [{ field: "postalCode", message: "Enter a service location." }]);

      if (draft.answers.experienceType === "meal-prep") {
        add(validateRequestedDate(
          draft.answers.preferredStartDate,
          "preferredStartDate",
        ));
        if (!draft.answers.preferredStartDate) {
          nextErrors.preferredStartDate = "Preferred start date is required.";
        }
      } else {
        if ("requestedDate" in draft.answers) {
          add(validateRequestedDate(draft.answers.requestedDate, "requestedDate"));
          if (!draft.answers.requestedDate) nextErrors.requestedDate = "Requested date is required.";
        }
        if ("requestedTime" in draft.answers) {
          add(validateTimeValue(draft.answers.requestedTime, "requestedTime"));
          if (!draft.answers.requestedTime) nextErrors.requestedTime = "Requested time is required.";
        }
        if (draft.answers.experienceType === "private-dining") {
          add(validatePositiveSafeInteger(draft.answers.guestCount, "guestCount", "Guest count"));
          if (!draft.answers.guestCount) nextErrors.guestCount = "Guest count is required.";
        } else if (draft.answers.experienceType === "events") {
          add(validatePositiveSafeInteger(draft.answers.estimatedGuestCount, "estimatedGuestCount", "Estimated guest count"));
          if (!draft.answers.estimatedGuestCount) nextErrors.estimatedGuestCount = "Estimated guest count is required.";
        } else if (draft.answers.experienceType === "culinary") {
          add(validatePositiveSafeInteger(draft.answers.participantCount, "participantCount", "Participant count"));
          if (!draft.answers.participantCount) nextErrors.participantCount = "Participant count is required.";
        }
      }
    }

    if (step === 1) {
      if (draft.answers.experienceType === "private-dining") {
        add(validateRequiredField(draft.answers.occasion, "occasion", "Occasion"));
        add(validateOptionSelection(draft.answers.occasion, provisionalBookingOptions.privateDiningOccasions, "occasion", "Occasion"));
      } else if (draft.answers.experienceType === "meal-prep") {
        add(validatePositiveSafeInteger(draft.answers.householdSize, "householdSize", "Household size"));
        if (!draft.answers.householdSize) nextErrors.householdSize = "Household size is required.";
        add(validateRequiredField(draft.answers.serviceFrequency, "serviceFrequency", "Service frequency"));
        add(validateOptionSelection(draft.answers.serviceFrequency, provisionalBookingOptions.mealPrepFrequencies, "serviceFrequency", "Service frequency"));
        add(validatePositiveSafeInteger(draft.answers.mealPortions, "mealPortions", "Meal portions"));
        if (!draft.answers.mealPortions) nextErrors.mealPortions = "Meal portions are required.";
      } else if (draft.answers.experienceType === "events") {
        add(validateRequiredField(draft.answers.eventType, "eventType", "Event type"));
        add(validateOptionSelection(draft.answers.eventType, provisionalBookingOptions.eventTypes, "eventType", "Event type"));
      } else {
        add(validateRequiredField(draft.answers.experienceInterest, "experienceInterest", "Experience interest"));
        add(validateOptionSelection(draft.answers.experienceInterest, provisionalBookingOptions.culinaryInterests, "experienceInterest", "Experience interest"));
      }
    }

    if (step === 2) {
      if (draft.answers.experienceType === "private-dining") {
        add(validateRequiredField(draft.answers.cuisinePreference, "cuisinePreference", "Cuisine preference"));
      } else if (draft.answers.experienceType === "events") {
        add(validateRequiredField(draft.answers.serviceStyle, "serviceStyle", "Service style"));
        add(validateOptionSelection(draft.answers.serviceStyle, provisionalBookingOptions.serviceStyles, "serviceStyle", "Service style"));
      } else if (draft.answers.experienceType === "culinary") {
        add(validateRequiredField(draft.answers.skillLevel, "skillLevel", "Skill level"));
        add(validateOptionSelection(draft.answers.skillLevel, provisionalBookingOptions.culinarySkillLevels, "skillLevel", "Skill level"));
      }
    }

    if (step === 3 && draft.answers.experienceType === "private-dining") {
      add(validateCulinaryBudget(
        {
          ...draft.answers,
          // Validate the raw entry so a half-typed or invalid amount is reported.
          culinaryBudgetCustomAmount:
            draft.answers.culinaryBudgetSelection === "custom"
              ? customBudgetInput
              : draft.answers.culinaryBudgetCustomAmount,
        },
        "",
        { required: true },
      ));
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function continueStep() {
    setFinalStatus("");
    if (!validateCurrentStep()) return;
    if (returnToReview) {
      setReturnToReview(false);
      setStage("review");
      return;
    }
    setStep((current) => Math.min(current + 1, names.length - 1));
  }

  function editStep(index: number) {
    setErrors({});
    setFinalStatus("");
    if (stage === "review") {
      setReturnToReview(true);
      setStage("questionnaire");
    }
    setStep(index);
  }

  async function handleBookingSubmission() {
    if (!user || !client) {
      setFinalStatus("Please sign in to complete your booking.");
      return;
    }

    try {
      setSubmitting(true);
      setFinalStatus("");

      // Determine actual matching intent
      let actualMarketplaceChefId: string | null = null;
      let actualConciergeEngaged = false;

      if (draft.matching.kind === 'marketplace' && draft.matching.selectedChefId) {
        // Development-only fixtures cannot be submitted as marketplace selections
        if (
          draft.matching.selectedChefId === developmentChefProfileId ||
          (chefContext?.developmentOnly && chefContext.chefId === draft.matching.selectedChefId)
        ) {
          setFinalStatus("Development profiles cannot be submitted. Please select a verified chef or choose concierge assistance.");
          return;
        }
        actualMarketplaceChefId = draft.matching.selectedChefId;
      } else if (draft.matching.kind === 'concierge') {
        actualConciergeEngaged = true;
      }

      // Create booking draft via RPC (ensures proper customer identity and profile provisioning)
      const draftRpcResult = await createBookingDraftRPC(client, draft.answers.experienceType);

      if (draftRpcResult.error) {
        setFinalStatus("Failed to create booking: Unable to initialize your account. Please try signing out and back in.");
        return;
      }

      if (!draftRpcResult.data || !draftRpcResult.data.id) {
        setFinalStatus("Failed to create booking draft. Please try again.");
        return;
      }

      const draftId = draftRpcResult.data.id;

      // Now update the draft with questionnaire data and matching info via direct update
      // (the draft was just created, so customer_id is guaranteed to exist)
      const locationKind = draft.serviceLocation?.kind === 'preliminary-location' ? 'temporary-address' : draft.serviceLocation?.kind || null;

      // Build sanitized questionnaire data (remove undefined values for clean JSON)
      const sanitizedAnswers = Object.fromEntries(
        Object.entries(draft.answers).filter(([, value]) => value !== undefined && value !== null)
      );

      // Build concierge preferences object with only defined values (exclude undefined/null but keep empty arrays)
      const conciergePrefsData = draft.conciergePreferences ? Object.fromEntries(
        Object.entries({
          desiredInvolvement: draft.conciergePreferences.desiredInvolvement,
          priorityAreas: draft.conciergePreferences.priorityAreas || [],
          preferredCommunicationChannel: draft.conciergePreferences.preferredCommunicationChannel,
          additionalRequests: draft.conciergePreferences.additionalRequests,
        }).filter(([, value]) => value !== undefined && value !== null)
      ) : null;

      const updateResult = await client
        .from('booking_drafts')
        .update({
          questionnaire_data: sanitizedAnswers,
          service_location_kind: locationKind,
          service_location_data: draft.serviceLocation?.kind === 'preliminary-location'
            ? {
                city: draft.serviceLocation.city,
                state: draft.serviceLocation.stateOrRegion,
                postal_code: draft.serviceLocation.postalCode,
                country: draft.serviceLocation.country,
              }
            : null,
          marketplace_chef_id: actualMarketplaceChefId,
          concierge_engaged: actualConciergeEngaged,
          concierge_preferences: conciergePrefsData,
          completion_stage: 'ready-for-submission',
        })
        .eq('id', draftId)
        .select('id')
        .single();

      if (updateResult.error) {
        console.error('[handleBookingSubmission] Draft update error', updateResult.error);
        setFinalStatus("Failed to save booking details. Please try again.");
        return;
      }

      // Generate idempotency key
      const idempotencyKey = `booking-${draftId}-${Date.now()}`;

      // Call backend submission with the backend draft ID
      const result = await submitBookingWithRecovery(client, draftId, idempotencyKey);

      if (!result.success) {
        setFinalStatus(result.userMessage);
        return;
      }

      // Success - navigate to canonical confirmation page
      router.push(
        `/book/confirmation?booking=${result.bookingId}&reference=${result.reference}`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Submission failed";
      setFinalStatus(message);
    } finally {
      setSubmitting(false);
    }
  }

  function finalizeDraft() {
    const result = validateBookingRequest(draft, {
      selectedChefEligibility: chefContext
        ? {
            experienceIds: chefContext.experienceIds as readonly ("private-dining" | "meal-prep" | "events" | "culinary")[],
            serviceMarketIds: chefContext.marketIds,
          }
        : undefined,
    });
    if (!("draftId" in result) || !result.validation.valid) {
      setFinalStatus("A few details still need attention. Use Edit to return to the affected section.");
      const firstError = result.validation.errors[0]?.field;
      if (firstError) {
        if (firstError.startsWith("serviceLocation")) setStep(0);
        else if (firstError.startsWith("answers.")) setStep(0);
      }
      return;
    }
    const completed: BookingDraft = {
      ...draft,
      workflowStage: "ready-for-validation",
      updatedAt: new Date().toISOString(),
    };
    setDraft(completed);
    bookingDraftStore.set(completed);
    setStep(names.length - 1);
    setStage("matching");
  }

  function dietarySelections(): string[] {
    if (!("dietaryPreferences" in draft.answers) || typeof draft.answers.dietaryPreferences !== "string") return [];
    return draft.answers.dietaryPreferences
      ? draft.answers.dietaryPreferences.split(",").filter(Boolean)
      : [];
  }

  function toggleDietary(value: string) {
    const current = dietarySelections();
    const next = value === "none"
      ? ["none"]
      : current.includes(value)
        ? current.filter((item) => item !== "none" && item !== value)
        : [...current.filter((item) => item !== "none"), value];
    updateAnswers({ dietaryPreferences: next.join(",") });
  }

  function renderLocationFields() {
    if (!draft.serviceLocation || draft.serviceLocation.kind !== "preliminary-location") {
      setLocationKind();
      return null;
    }
    const location = draft.serviceLocation;
    return (
      <fieldset className="booking-fieldset">
        <legend>Service location</legend>
        <div className="booking-address-grid">
          <label className="booking-field" htmlFor="postalCode">
            <span>ZIP / postal code</span>
            <input id="postalCode" value={location.postalCode} autoComplete="postal-code" onChange={(event) => updateLocation({ postalCode: event.target.value })} aria-invalid={Boolean(errors.postalCode)} aria-describedby={errors.postalCode ? "postalCode-error" : undefined} />
            {errors.postalCode ? <span className="booking-field-error" id="postalCode-error">{errors.postalCode}</span> : null}
          </label>
          <label className="booking-field" htmlFor="city">
            <span>City</span>
            <input id="city" value={location.city} autoComplete="address-level2" onChange={(event) => updateLocation({ city: event.target.value })} aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? "city-error" : undefined} />
            {errors.city ? <span className="booking-field-error" id="city-error">{errors.city}</span> : null}
          </label>
          <label className="booking-field" htmlFor="stateOrRegion">
            <span>State or region</span>
            <input id="stateOrRegion" value={location.stateOrRegion} autoComplete="address-level1" onChange={(event) => updateLocation({ stateOrRegion: event.target.value })} aria-invalid={Boolean(errors.stateOrRegion)} aria-describedby={errors.stateOrRegion ? "stateOrRegion-error" : undefined} />
            {errors.stateOrRegion ? <span className="booking-field-error" id="stateOrRegion-error">{errors.stateOrRegion}</span> : null}
          </label>
          <label className="booking-field" htmlFor="country">
            <span>Country</span>
            <input id="country" value={location.country} autoComplete="country-name" onChange={(event) => updateLocation({ country: event.target.value })} aria-invalid={Boolean(errors.country)} aria-describedby={errors.country ? "country-error" : undefined} />
            {errors.country ? <span className="booking-field-error" id="country-error">{errors.country}</span> : null}
          </label>
        </div>
        <p className="booking-location-note">Your exact address can be provided later.</p>
      </fieldset>
    );
  }

  function integerField(id: string, label: string, value: number | undefined, setter: (value: number | undefined) => void) {
    return (
      <div className="booking-integer-wrap">
        <label htmlFor={id}>{label}</label>
        <div className="booking-integer">
          <button type="button" aria-label={`Decrease ${label.toLowerCase()}`} onClick={() => setter(value && value > 1 ? value - 1 : 1)}>−</button>
          <input
            id={id}
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            value={value ?? ""}
            onChange={(event) => {
              const parsed = Number(event.target.value);
              setter(
                event.target.value === ""
                  ? undefined
                  : Number.isSafeInteger(parsed) && parsed > 0
                    ? parsed
                    : undefined,
              );
            }}
            aria-invalid={Boolean(errors[id])}
            aria-describedby={errors[id] ? `${id}-error` : undefined}
          />
          <button type="button" aria-label={`Increase ${label.toLowerCase()}`} onClick={() => setter((value ?? 0) + 1)}>+</button>
        </div>
        {errors[id] ? <span className="booking-field-error" id={`${id}-error`}>{errors[id]}</span> : null}
      </div>
    );
  }

  function radioOptions(name: string, value: string | undefined, options: readonly string[], onChange: (value: string) => void) {
    return (
      <fieldset className="booking-choice-fieldset">
        <legend className="sr-only">{name}</legend>
        <div className="booking-choice-grid">
          {options.map((option) => (
            <label className={`booking-choice${value === option ? " is-selected" : ""}`} key={option}>
              <input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} />
              <span>{displayValue(option)}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  function renderStepFields() {
    if (step === 0) {
      const answers = draft.answers;
      return (
        <div className="booking-step-fields">
          {renderLocationFields()}
          <div className="booking-address-grid">
            {answers.experienceType === "meal-prep" ? (
              <label className="booking-field" htmlFor="preferredStartDate">
                <span>Preferred start date</span>
                <input id="preferredStartDate" type="date" value={answers.preferredStartDate ?? ""} onChange={(event) => updateAnswers({ preferredStartDate: event.target.value })} aria-invalid={Boolean(errors.preferredStartDate)} aria-describedby={errors.preferredStartDate ? "preferredStartDate-error" : undefined} />
                {errors.preferredStartDate ? <span className="booking-field-error" id="preferredStartDate-error">{errors.preferredStartDate}</span> : null}
              </label>
            ) : (
              <>
                <label className="booking-field" htmlFor="requestedDate">
                  <span>Requested date</span>
                  <input id="requestedDate" type="date" value={"requestedDate" in answers ? answers.requestedDate ?? "" : ""} onChange={(event) => updateAnswers({ requestedDate: event.target.value })} aria-invalid={Boolean(errors.requestedDate)} aria-describedby={errors.requestedDate ? "requestedDate-error" : undefined} />
                  {errors.requestedDate ? <span className="booking-field-error" id="requestedDate-error">{errors.requestedDate}</span> : null}
                </label>
                <label className="booking-field" htmlFor="requestedTime">
                  <span>Requested time</span>
                  <input id="requestedTime" type="time" value={"requestedTime" in answers ? answers.requestedTime ?? "" : ""} onChange={(event) => updateAnswers({ requestedTime: event.target.value })} aria-invalid={Boolean(errors.requestedTime)} aria-describedby={errors.requestedTime ? "requestedTime-error" : undefined} />
                  {errors.requestedTime ? <span className="booking-field-error" id="requestedTime-error">{errors.requestedTime}</span> : null}
                </label>
              </>
            )}
            {answers.experienceType === "private-dining"
              ? integerField("guestCount", "Guest count", answers.guestCount, (guestCount) => updateAnswers({ guestCount }))
              : answers.experienceType === "events"
                ? integerField("estimatedGuestCount", "Estimated guest count", answers.estimatedGuestCount, (estimatedGuestCount) => updateAnswers({ estimatedGuestCount }))
                : answers.experienceType === "culinary"
                  ? integerField("participantCount", "Participant count", answers.participantCount, (participantCount) => updateAnswers({ participantCount }))
                  : null}
          </div>
        </div>
      );
    }

    if (step === 1) {
      if (draft.answers.experienceType === "private-dining") {
        return radioOptions("occasion", draft.answers.occasion, provisionalBookingOptions.privateDiningOccasions, (occasion) => updateAnswers({ occasion }));
      }
      if (draft.answers.experienceType === "meal-prep") {
        return (
          <div className="booking-address-grid">
            {integerField("householdSize", "Household size", draft.answers.householdSize, (householdSize) => updateAnswers({ householdSize }))}
            {integerField("mealPortions", "Meal portions", draft.answers.mealPortions, (mealPortions) => updateAnswers({ mealPortions }))}
            <fieldset className="booking-choice-fieldset booking-field-wide">
              <legend>Service frequency</legend>
              {radioOptions("serviceFrequency", draft.answers.serviceFrequency, provisionalBookingOptions.mealPrepFrequencies, (serviceFrequency) => updateAnswers({ serviceFrequency }))}
            </fieldset>
          </div>
        );
      }
      if (draft.answers.experienceType === "events") {
        return radioOptions("eventType", draft.answers.eventType, provisionalBookingOptions.eventTypes, (eventType) => updateAnswers({ eventType }));
      }
      return radioOptions("experienceInterest", draft.answers.experienceInterest, provisionalBookingOptions.culinaryInterests, (experienceInterest) => updateAnswers({ experienceInterest }));
    }

    if (step === 2) {
      if (draft.answers.experienceType === "private-dining") {
        return (
          <div className="booking-address-grid">
            <label className="booking-field booking-field-wide" htmlFor="cuisinePreference">
              <span>Cuisine preference</span>
              <input id="cuisinePreference" value={draft.answers.cuisinePreference ?? ""} placeholder="For example, Italian, Japanese, or open to suggestions" onChange={(event) => updateAnswers({ cuisinePreference: event.target.value })} aria-invalid={Boolean(errors.cuisinePreference)} aria-describedby={errors.cuisinePreference ? "cuisinePreference-error" : undefined} />
              {errors.cuisinePreference ? <span className="booking-field-error" id="cuisinePreference-error">{errors.cuisinePreference}</span> : null}
            </label>
            {renderTasteFields()}
          </div>
        );
      }
      if (draft.answers.experienceType === "meal-prep") {
        return renderPreferencesFields(true);
      }
      if (draft.answers.experienceType === "events") {
        return (
          <div className="booking-address-grid">
            <fieldset className="booking-choice-fieldset booking-field-wide">
              <legend>Service style</legend>
              {radioOptions("serviceStyle", draft.answers.serviceStyle, provisionalBookingOptions.serviceStyles, (serviceStyle) => updateAnswers({ serviceStyle }))}
            </fieldset>
            <label className="booking-field booking-field-wide" htmlFor="staffingPreferences">
              <span>Staffing preferences <em>Optional</em></span>
              <textarea id="staffingPreferences" rows={3} value={draft.answers.staffingPreferences ?? ""} onChange={(event) => updateAnswers({ staffingPreferences: event.target.value })} />
            </label>
          </div>
        );
      }
      return (
        <div className="booking-address-grid">
          <fieldset className="booking-choice-fieldset booking-field-wide">
            <legend>Skill level</legend>
            {radioOptions("skillLevel", draft.answers.skillLevel, provisionalBookingOptions.culinarySkillLevels, (skillLevel) => updateAnswers({ skillLevel }))}
          </fieldset>
          {renderTasteFields()}
        </div>
      );
    }

    if (step === 3) {
      if (draft.answers.experienceType === "events") {
        return (
          <div className="booking-address-grid">
            <label className="booking-field booking-field-wide" htmlFor="eventCuisinePreference">
              <span>Cuisine preference</span>
              <input id="eventCuisinePreference" value={draft.answers.cuisinePreference ?? ""} placeholder="For example, Mediterranean or open to suggestions" onChange={(event) => updateAnswers({ cuisinePreference: event.target.value })} />
            </label>
            {renderTasteFields()}
            {renderBudgetField("totalEventBudget", "Total event budget preference", draft.answers.totalEventBudget)}
          </div>
        );
      }
      if (draft.answers.experienceType === "private-dining") {
        return (
          <div className="booking-address-grid">
            {renderCulinaryBudgetField()}
          </div>
        );
      }
      const budgetField =
        draft.answers.experienceType === "meal-prep"
          ? ["weeklyBudget", "Weekly budget preference"] as const
          : ["perParticipantBudget", "Per-participant budget preference"] as const;
      return (
        <div className="booking-address-grid">
          {draft.answers.experienceType === "meal-prep"
            ? renderBudgetField(budgetField[0], budgetField[1], draft.answers.weeklyBudget)
            : renderBudgetField(budgetField[0], budgetField[1], draft.answers.perParticipantBudget)}
        </div>
      );
    }

    return null;
  }

  function selectCulinaryBudget(selection: CulinaryBudgetOptionId) {
    if (draft.answers.experienceType !== "private-dining") return;
    const parsed = parseCustomCulinaryBudgetAmount(customBudgetInput);
    updateAnswers(culinaryBudgetAnswerFields(selection, parsed.ok ? parsed.amountUsd : undefined));
  }

  function updateCustomBudgetInput(raw: string) {
    setCustomBudgetInput(raw);
    if (draft.answers.experienceType !== "private-dining") return;
    const parsed = parseCustomCulinaryBudgetAmount(raw);
    updateAnswers(culinaryBudgetAnswerFields("custom", parsed.ok ? parsed.amountUsd : undefined));
  }

  function renderCulinaryBudgetField() {
    if (draft.answers.experienceType !== "private-dining") return null;
    const selection = draft.answers.culinaryBudgetSelection;
    const copy = privateDiningCulinaryBudget.copy;
    return (
      <fieldset
        className="booking-choice-fieldset booking-field-wide booking-budget-fieldset"
        aria-describedby={errors.culinaryBudgetSelection ? "culinaryBudgetSelection-error culinaryBudget-disclosure" : "culinaryBudget-disclosure"}
      >
        <legend>{copy.fieldLabel}</legend>
        <div className="booking-choice-grid booking-budget-grid" role="radiogroup" aria-label={copy.fieldLabel} aria-invalid={Boolean(errors.culinaryBudgetSelection)}>
          {privateDiningCulinaryBudget.options.map((option) => (
            <label className={`booking-choice${selection === option.id ? " is-selected" : ""}${option.kind === "flexible" ? " booking-choice--wide" : ""}`} key={option.id}>
              <input
                type="radio"
                name="culinaryBudgetSelection"
                value={option.id}
                checked={selection === option.id}
                onChange={() => selectCulinaryBudget(option.id)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
        {errors.culinaryBudgetSelection ? <span className="booking-field-error" id="culinaryBudgetSelection-error">{errors.culinaryBudgetSelection}</span> : null}
        {selection === "custom" ? (
          <label className="booking-field booking-field-wide booking-budget-custom" htmlFor="culinaryBudgetCustomAmount">
            <span>{copy.customAmountLabel}</span>
            <div className="booking-currency-input">
              <span aria-hidden="true">$</span>
              <input
                id="culinaryBudgetCustomAmount"
                inputMode="decimal"
                autoComplete="off"
                placeholder={String(privateDiningCulinaryBudget.minimumPerGuestUsd)}
                value={customBudgetInput}
                onChange={(event) => updateCustomBudgetInput(event.target.value)}
                aria-invalid={Boolean(errors.culinaryBudgetCustomAmount)}
                aria-describedby={errors.culinaryBudgetCustomAmount ? "culinaryBudgetCustomAmount-error" : "culinaryBudgetCustomAmount-hint"}
              />
            </div>
            {errors.culinaryBudgetCustomAmount
              ? <span className="booking-field-error" id="culinaryBudgetCustomAmount-error">{errors.culinaryBudgetCustomAmount}</span>
              : <span className="booking-field-hint" id="culinaryBudgetCustomAmount-hint">Minimum ${privateDiningCulinaryBudget.minimumPerGuestUsd} per guest.</span>}
          </label>
        ) : null}
        <p className="booking-preference-note booking-budget-disclosure" id="culinaryBudget-disclosure">{copy.disclosure}</p>
      </fieldset>
    );
  }

  function renderTasteFields() {
    return (
      <>
        <fieldset className="booking-choice-fieldset booking-field-wide">
          <legend>Dietary preferences <em>Optional, select all that apply</em></legend>
          <div className="booking-multi-grid">
            {dietaryOptions.map(([value, label]) => (
              <label className={`booking-choice${dietarySelections().includes(value) ? " is-selected" : ""}`} key={value}>
                <input type="checkbox" checked={dietarySelections().includes(value)} onChange={() => toggleDietary(value)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="booking-field booking-field-wide" htmlFor="foodAllergies">
          <span>Food allergies <em>Optional</em></span>
          <textarea id="foodAllergies" rows={3} value={"foodAllergies" in draft.answers ? draft.answers.foodAllergies ?? "" : ""} onChange={(event) => updateAnswers({ foodAllergies: event.target.value })} placeholder="Share any allergies or severe sensitivities" />
        </label>
        <label className="booking-field booking-field-wide" htmlFor="additionalRequests">
          <span>Additional requests <em>Optional</em></span>
          <textarea id="additionalRequests" rows={3} value={"additionalRequests" in draft.answers ? draft.answers.additionalRequests ?? "" : ""} onChange={(event) => updateAnswers({ additionalRequests: event.target.value })} />
        </label>
      </>
    );
  }

  function renderPreferencesFields(includeNutrition: boolean) {
    if (draft.answers.experienceType !== "meal-prep") return null;
    return (
      <div className="booking-address-grid">
        {includeNutrition ? (
          <label className="booking-field booking-field-wide" htmlFor="nutritionPreferences">
            <span>Nutrition preferences <em>Optional</em></span>
            <textarea id="nutritionPreferences" rows={3} value={draft.answers.nutritionPreferences ?? ""} onChange={(event) => updateAnswers({ nutritionPreferences: event.target.value })} />
          </label>
        ) : null}
        {renderTasteFields()}
      </div>
    );
  }

  function renderBudgetField(field: "weeklyBudget" | "totalEventBudget" | "perParticipantBudget", label: string, value: BudgetPreference | undefined) {
    return (
      <fieldset className="booking-choice-fieldset booking-field-wide">
        <legend>{label}</legend>
        <p className="booking-preference-note">This is a preference only, not a Cheffin quote or confirmed price.</p>
        <div className="booking-choice-grid">
          {provisionalBookingOptions.budgetPreferences.map((option) => (
            <label className={`booking-choice${value === option ? " is-selected" : ""}`} key={option}>
              <input type="radio" name={field} checked={value === option} onChange={() => updateAnswers({ [field]: option })} />
              <span>{budgetLabels[option]}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  const reviewGroups = useMemo(
    () => buildReviewGroups(draft, { chefName: chefContext?.chefName }),
    [draft, chefContext?.chefName],
  );
  const budgetSummary = useMemo(() => summarizeDraftBudget(draft), [draft]);
  const experienceSlug = experience.id;
  const conciergeHref = `/our-chefs/concierge?draftId=${encodeURIComponent(draft.draftId)}&experience=${encodeURIComponent(experienceSlug)}&discoveryPath=concierge`;
  const discoverHref = `/our-chefs/discover?experience=${encodeURIComponent(experienceSlug)}&draftId=${encodeURIComponent(draft.draftId)}&discoveryPath=marketplace`;
  const selectedChefId = draft.matching.kind === "marketplace" ? draft.matching.selectedChefId : undefined;
  const selectedChefIsDevelopment =
    selectedChefId === developmentChefProfileId || (chefContext?.developmentOnly === true && chefContext.chefId === selectedChefId);

  function renderReviewGroup(group: ReviewGroup, options: { compact?: boolean } = {}) {
    const headingId = `review-${group.id}`;
    return (
      <section className={`booking-review-group${options.compact ? " booking-review-group--compact" : ""}`} aria-labelledby={headingId} key={group.id}>
        <div className="booking-review-group-heading">
          <h3 id={headingId}>{group.title}</h3>
          {group.step !== null ? (
            <button className="booking-edit-button" type="button" onClick={() => editStep(group.step as number)} aria-label={`Edit ${group.title.toLowerCase()}`}>Edit</button>
          ) : null}
        </div>
        <dl>
          {group.items.map((item) => (
            <div key={`${group.id}-${item.label}`}>
              <dt>{item.label}</dt>
              <dd>
                <span>{item.value}</span>
                {item.step !== undefined && item.step !== group.step ? (
                  <button className="booking-inline-edit" type="button" onClick={() => editStep(item.step as number)} aria-label={`Edit ${item.label.toLowerCase()}`}>Edit</button>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    );
  }

  function renderMatchingCard() {
    if (draft.matching.kind === "concierge") {
      return (
        <section className="booking-review-group booking-review-matching" aria-labelledby="review-matching">
          <div className="booking-review-group-heading">
            <h3 id="review-matching">Your concierge</h3>
            <Link className="booking-edit-button" href={conciergeHref}>Edit preferences</Link>
          </div>
          <div className="booking-matching-identity">
            <span className="booking-matching-mark" aria-hidden="true">C</span>
            <div>
              <p className="booking-matching-name">Cheffin Concierge</p>
              <p className="booking-matching-note">Our team will use your preferences to help shape your experience and present chef options for your review.</p>
            </div>
          </div>
          <dl>
            {reviewGroups[2].items.filter((item) => item.label !== "Matching").map((item) => (
              <div key={item.label}><dt>{item.label}</dt><dd><span>{item.value}</span></dd></div>
            ))}
          </dl>
          <button type="button" className="booking-text-action" onClick={() => setStage("matching")}>Choose a chef instead</button>
        </section>
      );
    }
    if (selectedChefId) {
      return (
        <section className="booking-review-group booking-review-matching" aria-labelledby="review-matching">
          <div className="booking-review-group-heading">
            <h3 id="review-matching">Your chef</h3>
            <button type="button" className="booking-edit-button" onClick={() => setStage("matching")}>Change chef selection</button>
          </div>
          <div className="booking-matching-identity">
            {chefContext?.portrait ? (
              <Image className="booking-matching-portrait" src={chefContext.portrait.src} alt={chefContext.portrait.alt} width={56} height={56} />
            ) : (
              <span className="booking-matching-mark" aria-hidden="true">{(chefContext?.chefName ?? selectedChefId).charAt(0).toUpperCase()}</span>
            )}
            <div>
              <p className="booking-matching-name">{chefContext?.chefName ?? selectedChefId}</p>
              <p className="booking-matching-note">
                {selectedChefIsDevelopment
                  ? "This is a development preview profile and cannot be submitted. Choose a verified chef or let Cheffin find your chef."
                  : "Availability is confirmed with your chef after your request is reviewed."}
              </p>
              <Link className="booking-text-action" href={`/our-chefs/${encodeURIComponent(selectedChefId)}?draftId=${encodeURIComponent(draft.draftId)}`}>View chef profile</Link>
            </div>
          </div>
        </section>
      );
    }
    return (
      <section className="booking-review-group booking-review-matching" aria-labelledby="review-matching">
        <div className="booking-review-group-heading">
          <h3 id="review-matching">Your chef</h3>
        </div>
        <p className="booking-matching-note">You haven&rsquo;t chosen a chef or concierge yet.</p>
        <button type="button" className="button button-dark" onClick={() => setStage("matching")}>Choose how to find your chef</button>
      </section>
    );
  }

  const completedProgress = ((step + 1) / names.length) * 100;

  if (draftUnavailable) {
    return (
      <div className="booking-draft-recovery" role="alert">
        <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" />Draft unavailable</p>
        <h2>Let&rsquo;s start again</h2>
        <p>
          Your answers are held in this browser tab, so they are cleared by a refresh or direct navigation. Start a new request to continue.
        </p>
        <button
          type="button"
          className="button button-dark"
          onClick={() => {
            setDraft(createBookingDraft(experience.canonicalId));
            setDraftUnavailable(false);
            setStage("questionnaire");
            setStep(0);
          }}
        >
          Start a new request
        </button>
      </div>
    );
  }

  if (stage === "matching") {
    const chefsAvailable = eligibleChefCount === undefined || eligibleChefCount > 0;
    return (
      <div className="booking-matching-stage">
        <header className="booking-step-heading">
          <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" />Your chef</p>
          <h2 ref={headingRef} tabIndex={-1}>How would you like to find your chef?</h2>
          <p>Choose the approach that feels right for you. Either way, you&rsquo;ll review your complete request before it is submitted.</p>
        </header>
        <div className="booking-matching-grid">
          <section className="booking-matching-option" aria-labelledby="marketplace-heading">
            <p className="eyebrow">Choose Your Chef</p>
            <h3 id="marketplace-heading">Explore chefs and select a personal fit</h3>
            <p>
              {chefsAvailable
                ? "Browse chef profiles, specialties and culinary styles, then select the chef you would like to request for this experience."
                : "Chef profiles for this experience are not yet available to browse online. You can still explore our directory, or let Cheffin find your chef."}
            </p>
            <Link className={`button ${chefsAvailable ? "button-dark" : "button-light"}`} href={discoverHref}>
              Explore Our Chefs <span aria-hidden="true">→</span>
            </Link>
          </section>
          <section className="booking-matching-option booking-matching-option--concierge" aria-labelledby="concierge-heading">
            <p className="eyebrow">Let Cheffin Find Your Chef</p>
            <h3 id="concierge-heading">Leave the planning to Cheffin</h3>
            <p>Share what matters most to you and our concierge team will help shape the experience and present chef options for your review.</p>
            <Link className="button button-dark" href={conciergeHref}>
              Continue with Concierge <span aria-hidden="true">→</span>
            </Link>
          </section>
        </div>
        <div className="booking-questionnaire-actions">
          <button type="button" className="booking-back-button" onClick={() => setStage("questionnaire")}>Back to your answers</button>
          {(selectedChefId || draft.matching.kind === "concierge") ? (
            <button type="button" className="booking-text-action" onClick={() => setStage("review")}>Keep current selection and review</button>
          ) : null}
        </div>
      </div>
    );
  }

  if (stage === "review") {
    const canSubmit = Boolean(user) && !submitting && !selectedChefIsDevelopment && (selectedChefId !== undefined || draft.matching.kind === "concierge");
    return (
      <div className="booking-review-layout">
        <div className="booking-review-main">
          <header className="booking-step-heading booking-review-intro">
            <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" />Review</p>
            <h2 ref={headingRef} tabIndex={-1}>Review your request.</h2>
            <p>Every detail, thoughtfully considered.</p>
          </header>
          {renderReviewGroup(reviewGroups[0])}
          {renderReviewGroup(reviewGroups[1])}
          {renderMatchingCard()}
        </div>

        <aside className="booking-review-aside" aria-label="Request summary">
          <div className="booking-review-panel">
            <div className="booking-review-photo">
              <Image
                src={experience.imageSrc}
                alt={experience.imageAlt}
                fill
                sizes="(max-width: 900px) 100vw, 380px"
                style={{ objectPosition: experience.imagePosition }}
              />
              <div className="booking-review-photo-copy">
                <p className="booking-sidebar-kicker">Your experience</p>
                <h3>{experience.title}</h3>
              </div>
            </div>
            <div className="booking-review-panel-body">
              <p className="booking-review-panel-description">{experience.cardDescription}</p>
              <dl className="booking-review-panel-facts">
                <div><dt>{budgetSummary.label}</dt><dd>{budgetSummary.value}</dd></div>
                {experience.canonicalId === "private-dining" ? (
                  <div><dt>Culinary menus</dt><dd>{privateDiningCulinaryBudget.copy.experienceStartingAt}</dd></div>
                ) : null}
              </dl>
              <p className="booking-review-disclosure">
                Your personalized proposal will include labor, booking charges, chef travel, applicable taxes and any selected enhancements.
              </p>
              {finalStatus ? <p className="booking-final-status" role="alert">{finalStatus}</p> : null}
              {user ? (
                <button
                  type="button"
                  className="button button-dark booking-review-submit"
                  onClick={handleBookingSubmission}
                  disabled={!canSubmit}
                  aria-busy={submitting}
                >
                  {submitting ? "Submitting your request…" : "Submit Request"}
                </button>
              ) : (
                <Link className="button button-dark booking-review-submit" href="/signin">
                  Sign in to submit
                </Link>
              )}
              <p className="booking-review-submit-note">
                Submitting your request does not confirm a reservation or require payment at this stage.
              </p>
            </div>
          </div>
        </aside>
      </div>
    );
  }

  return (
    <div className="booking-questionnaire-layout">
      <div className="booking-questionnaire-main">
        <div className="booking-progress" aria-label={`Step ${step + 1} of ${names.length}: ${names[step]}`}>
          <div className="booking-progress-meta">
            <span>Step {step + 1} of {names.length}</span>
            <strong>{names[step]}</strong>
          </div>
          <div className="booking-progress-track" role="progressbar" aria-valuemin={1} aria-valuemax={names.length} aria-valuenow={step + 1} aria-valuetext={`${names[step]}, step ${step + 1} of ${names.length}`}>
            <span style={{ width: `${completedProgress}%` }} />
          </div>
        </div>

        <form className="booking-questionnaire-form" noValidate onSubmit={(event) => { event.preventDefault(); if (step === names.length - 1) finalizeDraft(); else continueStep(); }}>
          <header className="booking-step-heading">
            <h2 ref={headingRef} tabIndex={-1}>{stepEditorial(experience.canonicalId, step)}</h2>
            {stepSupportingCopy(experience.canonicalId, step) ? (
              <p className="booking-step-supporting">{stepSupportingCopy(experience.canonicalId, step)}</p>
            ) : null}
          </header>

          {errorMessages(errors).length ? (
            <div className="booking-error-summary" role="alert">
              <strong>Please review the following:</strong>
              <ul>{errorMessages(errors).map((message) => <li key={message}>{message}</li>)}</ul>
            </div>
          ) : null}

          {step === names.length - 1 ? (
            <div className="booking-review">
              {renderReviewGroup(reviewGroups[0], { compact: true })}
              {renderReviewGroup(reviewGroups[1], { compact: true })}
              {chefContext ? (
                <p className="booking-context-note">Requesting <strong>{chefContext.chefName}</strong>. Availability is confirmed after your request is reviewed.</p>
              ) : null}
              {finalStatus ? <p className="booking-final-status" role="status">{finalStatus}</p> : null}
            </div>
          ) : renderStepFields()}

          <div className="booking-questionnaire-actions">
            {step > 0 ? <button type="button" className="booking-back-button" onClick={() => setStep((current) => Math.max(current - 1, 0))}>Back</button> : null}
            {step === names.length - 1 ? (
              <button type="submit" className="button button-dark">Choose your chef <span aria-hidden="true">→</span></button>
            ) : (
              <button type="submit" className="button button-dark">{returnToReview ? "Save and return to review" : "Continue"} <span aria-hidden="true">→</span></button>
            )}
          </div>
        </form>
        <p className="booking-refresh-note">Your answers are held in this browser tab until you submit your request. Refreshing or closing the page will clear them.</p>
      </div>

      <aside className="booking-questionnaire-sidebar" aria-label="Experience summary">
        <div className={`booking-sidebar-panel booking-sidebar-panel--${experience.canonicalId}`}>
          <Image
            className="booking-sidebar-image"
            src={experience.imageSrc}
            alt={experience.imageAlt}
            fill
            loading="eager"
            sizes="(max-width: 900px) 100vw, 55vw"
            style={{ objectPosition: experience.imagePosition }}
          />
          <div className="booking-sidebar-overlay" aria-hidden="true" />
          <div className="booking-sidebar-copy">
            <p className="booking-sidebar-kicker">Your experience</p>
            <h2>{experience.title}</h2>
            <p>{experience.cardDescription}</p>
          </div>
          <dl className="booking-sidebar-summary">
            {draft.serviceLocation?.kind === "preliminary-location" && draft.serviceLocation.city ? (
              <div><dt>Location</dt><dd>{draft.serviceLocation.city}{draft.serviceLocation.stateOrRegion ? `, ${draft.serviceLocation.stateOrRegion}` : ""}</dd></div>
            ) : null}
            {"requestedDate" in draft.answers && draft.answers.requestedDate ? <div><dt>Date</dt><dd>{draft.answers.requestedDate}</dd></div> : null}
            {"preferredStartDate" in draft.answers && draft.answers.preferredStartDate ? <div><dt>Start</dt><dd>{draft.answers.preferredStartDate}</dd></div> : null}
            {chefContext ? <div><dt>Chef context</dt><dd>{chefContext.chefName}</dd></div> : null}
            {discoveryPath === "concierge" ? <div><dt>Matching</dt><dd>Concierge pathway</dd></div> : null}
          </dl>
        </div>
      </aside>
    </div>
  );
}
