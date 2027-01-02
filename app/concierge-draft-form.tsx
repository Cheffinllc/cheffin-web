"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { bookingDraftStore } from "./booking-draft-store";
import { canonicalToPublicSlug, provisionalBookingOptions } from "./booking-domain";
import { ArrowIcon } from "./site-components";

type Involvement = "low" | "medium" | "high";
type Channel = "email" | "phone" | "text";

const involvementLabels: Record<Involvement, string> = {
  low: "Light touch — I have a clear vision",
  medium: "Collaborative — guide me on the details",
  high: "Fully curated — handle it for me",
};

const channelLabels: Record<Channel, string> = {
  email: "Email",
  phone: "Phone call",
  text: "Text message",
};

export function ConciergeDraftForm({ draftId }: { draftId?: string }) {
  const router = useRouter();
  const draft = draftId ? bookingDraftStore.get(draftId) : undefined;
  const existing = draft?.conciergePreferences;
  const [involvement, setInvolvement] = useState<Involvement | "">(existing?.desiredInvolvement ?? "");
  const [channel, setChannel] = useState<Channel | "">(existing?.preferredCommunicationChannel ?? "");
  const [priorities, setPriorities] = useState<string[]>(existing?.priorityAreas ? [...existing.priorityAreas] : []);
  const [additionalRequests, setAdditionalRequests] = useState(existing?.additionalRequests ?? "");
  const [status, setStatus] = useState("");
  const [navigating, setNavigating] = useState(false);

  const bookingSlug = draft ? canonicalToPublicSlug(draft.experienceId) : undefined;
  const reviewHref = draft
    ? `/book/${bookingSlug}?draftId=${encodeURIComponent(draft.draftId)}&stage=review&discoveryPath=concierge`
    : undefined;
  const backHref = draft
    ? `/book/${bookingSlug}?draftId=${encodeURIComponent(draft.draftId)}&stage=matching`
    : "/experiences";

  function togglePriority(priority: string) {
    setPriorities((current) =>
      current.includes(priority)
        ? current.filter((item) => item !== priority)
        : [...current, priority],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (navigating) return;
    if (!draft || !reviewHref) {
      setStatus(
        "Your request is no longer available in this browser tab. Return to an experience to start a new request.",
      );
      return;
    }
    if (additionalRequests.length > 2000) {
      setStatus("Additional requests must be 2,000 characters or fewer.");
      return;
    }

    const preferences = {
      desiredInvolvement: involvement || undefined,
      priorityAreas: priorities,
      preferredCommunicationChannel: channel || undefined,
      additionalRequests: additionalRequests.trim() || undefined,
    };
    // Held in the in-memory draft only; nothing is persisted until the
    // customer submits the request from the review.
    bookingDraftStore.set({
      ...draft,
      matching: { kind: "concierge" as const, preferences },
      conciergePreferences: preferences,
      updatedAt: new Date().toISOString(),
    });
    setNavigating(true);
    router.push(reviewHref);
  }

  return (
    <div className="chef-concierge-form-wrap">
      <h2 id="concierge-form-title">Concierge preferences</h2>
      {draft ? (
        <p className="chef-concierge-privacy">
          Your experience details are carried forward. Add only your concierge preferences, then continue to review your complete request.
        </p>
      ) : (
        <p className="chef-concierge-privacy" role="status">
          No active request was found in this browser tab. Start from an experience to build your request, then return here to add concierge preferences.
        </p>
      )}
      <form aria-labelledby="concierge-form-title" onSubmit={handleSubmit}>
        <div className="concierge-form-grid">
          <div className="concierge-field">
            <label htmlFor="concierge-involvement">Level of involvement</label>
            <select
              id="concierge-involvement"
              value={involvement}
              onChange={(event) => setInvolvement(event.target.value as Involvement | "")}
            >
              <option value="">Not specified</option>
              {provisionalBookingOptions.conciergeInvolvementLevels.map((option) => (
                <option key={option} value={option}>
                  {involvementLabels[option]}
                </option>
              ))}
            </select>
          </div>
          <div className="concierge-field">
            <label htmlFor="concierge-channel">Communication channel</label>
            <select
              id="concierge-channel"
              value={channel}
              onChange={(event) => setChannel(event.target.value as Channel | "")}
            >
              <option value="">Not specified</option>
              {provisionalBookingOptions.conciergeCommunicationChannels.map((option) => (
                <option key={option} value={option}>
                  {channelLabels[option]}
                </option>
              ))}
            </select>
          </div>
          <fieldset className="concierge-field concierge-field--wide">
            <legend>Priorities for the experience <em>Select all that apply</em></legend>
            <div className="concierge-priority-grid">
              {provisionalBookingOptions.conciergePriorityAreas.map((priority) => (
                <label key={priority} className={`concierge-priority${priorities.includes(priority) ? " is-selected" : ""}`}>
                  <input
                    type="checkbox"
                    checked={priorities.includes(priority)}
                    onChange={() => togglePriority(priority)}
                  />
                  <span>
                    {priority === "chef-style"
                      ? "Chef style"
                      : priority === "menu-design"
                        ? "Menu design"
                        : priority === "service-format"
                          ? "Service format"
                          : priority === "dietary-needs"
                            ? "Dietary needs"
                            : priority[0].toUpperCase() + priority.slice(1)}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="concierge-field concierge-field--wide">
            <label htmlFor="concierge-additional">Additional requests <em>Optional</em></label>
            <textarea
              id="concierge-additional"
              rows={3}
              value={additionalRequests}
              onChange={(event) => setAdditionalRequests(event.target.value)}
            />
          </div>
        </div>
        <div className="concierge-form-actions">
          <button className="button button-dark" type="submit" disabled={navigating || !draft} aria-busy={navigating}>
            {navigating ? "Opening your review…" : "Continue to Review"} <ArrowIcon />
          </button>
          <Link className="text-link concierge-back-link" href={backHref}>
            <span aria-hidden="true">←</span> {draft ? "Back to chef options" : "Back to experiences"}
          </Link>
        </div>
        {status ? <p className="concierge-draft-status" role="status">{status}</p> : null}
      </form>
    </div>
  );
}
