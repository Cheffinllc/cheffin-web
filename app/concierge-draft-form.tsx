"use client";

import { useState, type FormEvent } from "react";
import { experienceDefinitions } from "./experience-config";
import { ArrowIcon } from "./site-components";

export function ConciergeDraftForm() {
  const [draftMessage, setDraftMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDraftMessage(
      "This local preview is ready to review. Nothing has been sent or saved.",
    );
  }

  return (
    <div className="chef-concierge-form-wrap">
      <h2 id="concierge-form-title">A Few Details To Consider</h2>
      <p className="chef-concierge-privacy">
        This is an interface preview only. Information stays in this open page
        and is not transmitted or stored. It disappears when you leave or
        refresh. Please do not enter sensitive personal or medical details.
      </p>
      <form
        aria-labelledby="concierge-form-title"
        autoComplete="off"
        onReset={() => setDraftMessage("")}
        onSubmit={handleSubmit}
      >
        <div className="concierge-form-grid">
          <div className="concierge-field">
            <label htmlFor="concierge-experience">Experience Type</label>
            <select
              id="concierge-experience"
              name="experience"
              defaultValue=""
              required
            >
              <option value="" disabled>
                Choose an experience
              </option>
              {experienceDefinitions.map((experience) => (
                <option key={experience.id} value={experience.id}>
                  {experience.title}
                </option>
              ))}
            </select>
          </div>
          <div className="concierge-field">
            <label htmlFor="concierge-location">Service Location</label>
            <input
              id="concierge-location"
              name="location"
              type="text"
              autoComplete="off"
              maxLength={120}
              placeholder="City or area"
              required
            />
          </div>
          <div className="concierge-field">
            <label htmlFor="concierge-date">Preferred Date</label>
            <input id="concierge-date" name="date" type="date" />
          </div>
          <div className="concierge-field">
            <label htmlFor="concierge-guests">Guest Count Or Household Size</label>
            <input
              id="concierge-guests"
              name="guestCount"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
            />
          </div>
          <div className="concierge-field concierge-field--wide">
            <label htmlFor="concierge-preferences">Culinary Preferences</label>
            <textarea
              id="concierge-preferences"
              name="culinaryPreferences"
              rows={3}
              maxLength={600}
            />
          </div>
          <div className="concierge-field concierge-field--wide">
            <label htmlFor="concierge-dietary">Dietary Considerations</label>
            <textarea
              id="concierge-dietary"
              name="dietaryConsiderations"
              rows={3}
              maxLength={600}
            />
          </div>
          <div className="concierge-field">
            <label htmlFor="concierge-budget">Estimated Budget (Optional)</label>
            <input
              id="concierge-budget"
              name="estimatedBudget"
              type="text"
              inputMode="decimal"
              maxLength={80}
              autoComplete="off"
            />
          </div>
          <div className="concierge-field">
            <label htmlFor="concierge-requests">Additional Requests</label>
            <input
              id="concierge-requests"
              name="additionalRequests"
              type="text"
              maxLength={300}
            />
          </div>
        </div>
        <div className="concierge-form-actions">
          <button className="button button-dark" type="submit">
            Review My Draft <ArrowIcon />
          </button>
          <button type="reset">Clear Draft</button>
        </div>
        {draftMessage ? (
          <p className="concierge-draft-status" role="status">
            {draftMessage}
          </p>
        ) : null}
      </form>
    </div>
  );
}
