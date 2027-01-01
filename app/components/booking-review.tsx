/**
 * Phase 012E-2: Booking Review and Submission Page
 * Displays questionnaire summary, confirms chef/concierge selection, handles submission
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { submitBookingWithRecovery } from '@/lib/booking-backend-integration';
import type { BookingDraftRecord } from '@/lib/booking-draft-service';

type BookingReviewProps = {
  draft: BookingDraftRecord;
  onSubmitComplete: (bookingId: string, bookingReference: string) => void;
};

const EXPERIENCE_NAMES: Record<string, string> = {
  'private-dining': 'Private Dining',
  'meal-prep': 'Meal Prep',
  events: 'Events',
  culinary: 'Culinary Experience',
};

export function BookingReview({ draft, onSubmitComplete }: BookingReviewProps) {
  const router = useRouter();
  const { user, client } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user || !client) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-ivory p-6">
        <div className="text-center">
          <h2 className="text-xl font-serif text-charcoal mb-4">Authentication Required</h2>
          <p className="text-stone mb-6">Please sign in to continue with your booking.</p>
          <Link
            href={`/signin?returnTo=/book/${draft.experience}/review?draft=${draft.id}`}
            className="inline-block px-6 py-3 bg-charcoal text-ivory hover:bg-opacity-90"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const experienceName = EXPERIENCE_NAMES[draft.experience] || draft.experience;
  const questionnaire = draft.questionnaire_data || {};

  const handleSubmit = async () => {
    if (!client) return;

    try {
      setSubmitting(true);
      setError(null);

      // Generate cryptographically secure idempotency key
      const idempotencyKey = `booking-${crypto.randomUUID()}`;

      const result = await submitBookingWithRecovery(client, draft.id, idempotencyKey);

      if (!result.success) {
        setError(result.userMessage);
        return;
      }

      onSubmitComplete(result.bookingId, result.reference);
      router.push(
        `/book/confirmation?booking=${result.bookingId}&reference=${result.reference}`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Submission failed';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory">
      {/* Header */}
      <div className="border-b border-stone bg-white">
        <div className="max-w-2xl mx-auto px-6 py-6">
          <h1 className="text-3xl font-serif text-charcoal mb-2">Review Your Request</h1>
          <p className="text-stone">Please review all details before submitting.</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-6 py-12">
        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Experience Summary */}
        <section className="mb-10">
          <h2 className="text-lg font-serif text-charcoal mb-4">Experience</h2>
          <div className="bg-white p-6 rounded border border-stone">
            <p className="text-charcoal font-medium">{experienceName}</p>
          </div>
        </section>

        {/* Questionnaire Answers */}
        <section className="mb-10">
          <h2 className="text-lg font-serif text-charcoal mb-4">Your Details</h2>
          <div className="bg-white p-6 rounded border border-stone space-y-4">
            {Object.entries(questionnaire).map(([key, value]) => (
              <div key={key} className="border-b border-stone pb-3 last:border-b-0 last:pb-0">
                <p className="text-sm text-stone font-medium">{formatQuestionKey(key)}</p>
                <p className="text-charcoal mt-1">{formatAnswerValue(value as unknown)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Service Location */}
        <section className="mb-10">
          <h2 className="text-lg font-serif text-charcoal mb-4">Service Location</h2>
          <div className="bg-white p-6 rounded border border-stone">
            {draft.service_location_kind === 'saved-address' && draft.service_location_data ? (
              <div>
                <p className="text-charcoal font-medium">{(draft.service_location_data as { address: string }).address}</p>
                <p className="text-stone text-sm mt-1">
                  {(draft.service_location_data as { city: string; state: string; postal_code: string }).city}, {(draft.service_location_data as { city: string; state: string; postal_code: string }).state}{' '}
                  {(draft.service_location_data as { city: string; state: string; postal_code: string }).postal_code}
                </p>
              </div>
            ) : (
              <p className="text-stone">Address pending details</p>
            )}
          </div>
        </section>

        {/* Chef/Concierge Selection */}
        {draft.marketplace_chef_id && (
          <section className="mb-10">
            <h2 className="text-lg font-serif text-charcoal mb-4">Your Chef</h2>
            <div className="bg-white p-6 rounded border border-stone">
              <p className="text-charcoal">Chef ID: {draft.marketplace_chef_id}</p>
            </div>
          </section>
        )}

        {draft.concierge_engaged && (
          <section className="mb-10">
            <h2 className="text-lg font-serif text-charcoal mb-4">Concierge Matching</h2>
            <div className="bg-white p-6 rounded border border-stone">
              <p className="text-charcoal">Our concierge team will match you with a chef.</p>
            </div>
          </section>
        )}

        {/* Actions */}
        <div className="flex gap-4 mt-12">
          <button
            onClick={() => router.back()}
            className="flex-1 px-6 py-3 border border-charcoal text-charcoal hover:bg-stone/10 rounded"
          >
            Back
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 px-6 py-3 bg-charcoal text-ivory hover:bg-opacity-90 disabled:opacity-50 rounded"
          >
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </div>
      </div>
    </div>
  );
}

function formatQuestionKey(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (char) => char.toUpperCase())
    .trim();
}

function formatAnswerValue(value: unknown): string {
  if (Array.isArray(value)) {
    return value.join(', ');
  }
  if (typeof value === 'object' && value !== null) {
    return JSON.stringify(value);
  }
  return String(value);
}
