/**
 * Booking Presentation Model
 * Shared, typed normalization and formatting for booking display across all components
 *
 * This ensures consistency between:
 * - booking-confirmation.tsx
 * - my-experiences.tsx
 * - booking-details.tsx
 */

import type { Booking, BookingAnswer } from './booking-backend-integration';
import {
  summarizePrivateDiningBudget,
  type BudgetPreference,
  type PrivateDiningAnswers,
} from '@/app/booking-domain';
import { isCulinaryBudgetOptionId, privateDiningCulinaryBudget } from '@/app/commercial-config';

export type PresentedBookingAnswer = {
  key: string;
  label: string;
  value: string;
};

const culinaryBudgetKeys = new Set([
  'culinaryBudgetBasis',
  'culinaryBudgetCurrency',
  'culinaryBudgetSelection',
  'culinaryBudgetCustomAmount',
]);

const answerLabels: Record<string, string> = {
  perGuestBudget: 'Budget preference',
  weeklyBudget: 'Weekly budget preference',
  totalEventBudget: 'Total event budget preference',
  perParticipantBudget: 'Per-participant budget preference',
};

function humanizeQuestionId(questionId: string): string {
  if (answerLabels[questionId]) return answerLabels[questionId];
  const spaced = questionId.replace(/([A-Z])/g, ' $1').replace(/[_-]+/g, ' ').trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1).toLowerCase();
}

/**
 * Present persisted booking answers for display. The flat Private Dining
 * culinary budget keys are collapsed into a single readable row; legacy budget
 * categories are shown verbatim with no monetary equivalent.
 */
export function presentBookingAnswers(answers: readonly BookingAnswer[]): PresentedBookingAnswer[] {
  const byKey = new Map(answers.map((answer) => [answer.question_id, answer.answer]));
  const presented: PresentedBookingAnswer[] = [];
  let budgetEmitted = false;

  for (const answer of answers) {
    if (answer.question_id === 'experienceType') continue;

    if (culinaryBudgetKeys.has(answer.question_id)) {
      if (budgetEmitted) continue;
      budgetEmitted = true;
      const selection = byKey.get('culinaryBudgetSelection');
      const rawAmount = byKey.get('culinaryBudgetCustomAmount');
      const amount = rawAmount !== undefined && rawAmount !== null && rawAmount !== '' ? Number(rawAmount) : undefined;
      const budgetAnswers: Pick<PrivateDiningAnswers, 'culinaryBudgetSelection' | 'culinaryBudgetCustomAmount' | 'perGuestBudget'> = {
        culinaryBudgetSelection: isCulinaryBudgetOptionId(selection) ? selection : undefined,
        culinaryBudgetCustomAmount: amount !== undefined && Number.isFinite(amount) ? amount : undefined,
        perGuestBudget: byKey.get('perGuestBudget') as BudgetPreference | undefined,
      };
      presented.push({
        key: 'culinaryBudget',
        label: privateDiningCulinaryBudget.copy.fieldLabel,
        value: summarizePrivateDiningBudget(budgetAnswers).label,
      });
      continue;
    }

    if (answer.question_id === 'perGuestBudget' && byKey.has('culinaryBudgetSelection')) {
      // Superseded by the structured culinary budget on the same record.
      continue;
    }

    presented.push({
      key: answer.question_id,
      label: humanizeQuestionId(answer.question_id),
      value: answer.answer,
    });
  }

  return presented;
}

export type BookingPresentation = {
  id: string;
  reference: string;
  experience: string;
  experienceDisplayName: string;
  channel: string;
  channelDisplayName: string;
  status: string;
  statusDisplayName: string;
  requestedDate: string | null;
  requestedDateFormatted: string;
  guestCount: number | null;
  guestCountDisplay: string;
  createdAt: string;
  createdAtFormatted: string;
  chefId: string | null;
  conciergeEngaged: boolean;
};

/**
 * Normalize booking data for consistent presentation
 * Applies authoritative formatting and null-handling across all display contexts
 */
export function normalizeBookingPresentation(booking: Booking): BookingPresentation {
  return {
    id: booking.id,
    reference: booking.reference,
    experience: booking.experience,
    experienceDisplayName: formatExperienceName(booking.experience),
    channel: booking.channel,
    channelDisplayName: formatChannelName(booking.channel),
    status: booking.status,
    statusDisplayName: formatStatusDisplay(booking.status),
    requestedDate: booking.requested_date,
    requestedDateFormatted: formatDate(booking.requested_date),
    guestCount: booking.guest_count,
    guestCountDisplay: formatGuestCount(booking.guest_count),
    createdAt: booking.created_at,
    createdAtFormatted: formatDate(booking.created_at),
    chefId: booking.chef_id,
    conciergeEngaged: booking.concierge_engaged,
  };
}

/**
 * Format experience name for customer-facing display
 */
function formatExperienceName(experience: string): string {
  const names: Record<string, string> = {
    'private-dining': 'Private Dining',
    'meal-prep': 'Personal Meal Prep',
    events: 'Events & Celebrations',
    culinary: 'Culinary Experiences',
    'events-celebrations': 'Events & Celebrations',
    'culinary-experiences': 'Culinary Experiences',
  };
  return names[experience] || experience;
}

/**
 * Format booking channel name for customer-facing display
 */
function formatChannelName(channel: string): string {
  const names: Record<string, string> = {
    marketplace: 'Marketplace',
    concierge: 'Cheffin Concierge',
  };
  return names[channel] || channel;
}

/**
 * Format booking status for customer-facing display
 */
function formatStatusDisplay(status: string): string {
  const statusMap: Record<string, string> = {
    draft: 'Draft',
    requested: 'Under Review',
    'under-review': 'Under Review',
    'proposal-sent': 'Proposal Sent',
    'proposal-accepted': 'Accepted',
    'awaiting-deposit': 'Awaiting Deposit',
    confirmed: 'Confirmed',
    'in-preparation': 'In Preparation',
    'in-progress': 'In Progress',
    'awaiting-final-payment': 'Awaiting Payment',
    completed: 'Completed',
    declined: 'Declined',
    cancelled: 'Cancelled',
  };
  return statusMap[status] || status;
}

/**
 * Format a date string for customer-facing display
 * Handles null/undefined gracefully
 * Distinguishes between requested dates (TBD if missing) and confirmed dates
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'TBD';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'TBD';

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return 'TBD';
  }
}

/**
 * Format guest count for display
 * Handles null/undefined gracefully
 */
function formatGuestCount(count: number | null | undefined): string {
  if (count === null || count === undefined || count === 0) return '-';
  return String(count);
}
