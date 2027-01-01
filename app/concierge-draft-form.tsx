"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { bookingDraftStore } from "./booking-draft-store";
import { provisionalBookingOptions } from "./booking-domain";
import { ArrowIcon } from "./site-components";

export function ConciergeDraftForm({ draftId }: { draftId?: string }) {
  const draft = draftId ? bookingDraftStore.get(draftId) : undefined;
  const [involvement, setInvolvement] = useState<"low" | "medium" | "high" | "">("");
  const [channel, setChannel] = useState<"email" | "phone" | "text" | "">("");
  const [priorities, setPriorities] = useState<string[]>([]);
  const [additionalRequests, setAdditionalRequests] = useState("");
  const [status, setStatus] = useState("");

  function togglePriority(priority: string) {
    setPriorities((current) =>
      current.includes(priority)
        ? current.filter((item) => item !== priority)
        : [...current, priority],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) {
      setStatus(
        "The booking draft is no longer available after refresh or direct navigation. Return to the booking questionnaire to start a new draft.",
      );
      return;
    }

    const updated = {
      ...draft,
      matching: {
        kind: "concierge" as const,
        preferences: {
          desiredInvolvement: involvement || undefined,
          priorityAreas: priorities,
          preferredCommunicationChannel: channel || undefined,
          additionalRequests: additionalRequests || undefined,
        },
      },
      conciergePreferences: {
        desiredInvolvement: involvement || undefined,
        priorityAreas: priorities,
        preferredCommunicationChannel: channel || undefined,
        additionalRequests: additionalRequests || undefined,
      },
      updatedAt: new Date().toISOString(),
    };
    bookingDraftStore.set(updated);
    setStatus(
      "Concierge preferences are saved in this browser session only. No concierge or chef has been assigned, and no request has been sent.",
    );
  }

  return (
    <div className="chef-concierge-form-wrap">
      <h2 id="concierge-form-title">Concierge preferences</h2>
      {draft ? (
        <p className="chef-concierge-privacy">
          Your experience details are carried forward. You only need to add concierge-specific preferences.
        </p>
      ) : (
        <p className="chef-concierge-privacy" role="status">
          No active booking draft was found. Concierge preferences can be noted here, but they cannot be linked until a questionnaire draft is available.
        </p>
      )}
      <form aria-labelledby="concierge-form-title" onSubmit={handleSubmit}>
        <div className="concierge-form-grid">
          <div className="concierge-field">
            <label htmlFor="concierge-involvement">Preferred level of involvement</label>
            <select
              id="concierge-involvement"
              value={involvement}
              onChange={(event) =>
                setInvolvement(event.target.value as "low" | "medium" | "high")
              }
            >
              <option value="">Not specified</option>
              {provisionalBookingOptions.conciergeInvolvementLevels.map((option) => (
                <option key={option} value={option}>
                  {option[0].toUpperCase() + option.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div className="concierge-field">
            <label htmlFor="concierge-channel">Preferred communication channel</label>
            <select
              id="concierge-channel"
              value={channel}
              onChange={(event) =>
                setChannel(event.target.value as "email" | "phone" | "text")
              }
            >
              <option value="">Not specified</option>
              {provisionalBookingOptions.conciergeCommunicationChannels.map((option) => (
                <option key={option} value={option}>
                  {option[0].toUpperCase() + option.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <fieldset className="concierge-field concierge-field--wide">
            <legend>Priorities for the experience</legend>
            <div className="concierge-priority-grid">
              {provisionalBookingOptions.conciergePriorityAreas.map((priority) => (
                <label key={priority}>
                  <input
                    type="checkbox"
                    checked={priorities.includes(priority)}
                    onChange={() => togglePriority(priority)}
                  />
                  {priority === "chef-style"
                    ? "Chef style"
                    : priority === "menu-design"
                      ? "Menu design"
                      : priority === "service-format"
                        ? "Service format"
                        : priority === "dietary-needs"
                          ? "Dietary needs"
                          : priority[0].toUpperCase() + priority.slice(1)}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="concierge-field concierge-field--wide">
            <label htmlFor="concierge-additional">Additional requests</label>
            <textarea
              id="concierge-additional"
              rows={4}
              value={additionalRequests}
              onChange={(event) => setAdditionalRequests(event.target.value)}
            />
          </div>
        </div>
        <div className="concierge-form-actions">
          <button className="button button-dark" type="submit">
            Save Concierge Preferences <ArrowIcon />
          </button>
          {draft ? (
            <Link
              className="text-link"
              href={`/book/${draft.experienceId === "events" ? "events-celebrations" : draft.experienceId === "culinary" ? "culinary-experiences" : draft.experienceId}?draftId=${encodeURIComponent(draft.draftId)}&stage=review&discoveryPath=concierge`}
            >
              Review Completed Request <span aria-hidden="true">↗</span>
            </Link>
          ) : null}
        </div>
        {status ? <p className="concierge-draft-status" role="status">{status}</p> : null}
      </form>
    </div>
  );
}
