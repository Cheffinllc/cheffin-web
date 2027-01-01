/**
 * Booking Presentation Model
 * Shared, typed normalization and formatting for booking display across all components
 *
 * This ensures consistency between:
 * - booking-confirmation.tsx
 * - my-experiences.tsx
 * - booking-details.tsx
 */

import type { Booking } from './booking-backend-integration';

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
