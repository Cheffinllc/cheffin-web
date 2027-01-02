/**
 * Phase 012E-2: Booking Backend Integration
 * Direct RPC-based booking operations using Supabase client
 * Wraps submit_booking_draft RPC with error handling and type safety
 */

import { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './backend-contracts';

/**
 * Booking error codes matching backend RPC responses
 */
export enum BookingErrorCode {
  NOT_AUTHENTICATED = 'NOT_AUTHENTICATED',
  UNAUTHORIZED = 'UNAUTHORIZED',
  INVALID_BOOKING_DATA = 'INVALID_BOOKING_DATA',
  INVALID_CHEF = 'INVALID_CHEF',
  INVALID_ADDRESS = 'INVALID_ADDRESS',
  IDEMPOTENCY_CONFLICT = 'IDEMPOTENCY_CONFLICT',
  DRAFT_NOT_FOUND = 'DRAFT_NOT_FOUND',
  BOOKING_NOT_FOUND = 'BOOKING_NOT_FOUND',
  NETWORK_ERROR = 'NETWORK_ERROR',
  SERVER_ERROR = 'SERVER_ERROR',
}

export class BookingError extends Error {
  constructor(
    public code: BookingErrorCode,
    public details?: Record<string, unknown>
  ) {
    super(`BookingError: ${code}`);
    this.name = 'BookingError';
  }
}

/**
 * Booking record type (matches backend schema)
 */
export type Booking = {
  id: string;
  reference: string;
  customer_id: string;
  chef_id: string | null;
  experience: 'private-dining' | 'meal-prep' | 'events' | 'culinary';
  channel: 'marketplace' | 'concierge';
  status: string;
  payment_status: string;
  requested_date: string | null;
  requested_time: string | null;
  time_zone: string;
  guest_count: number | null;
  location_kind: string;
  location_data: Record<string, unknown> | null;
  saved_address_id: string | null;
  concierge_engaged: boolean;
  submission_idempotency_key: string | null;
  currency: string;
  deposit_percentage: number;
  ingredients_included: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
};

export type BookingStatusHistory = {
  id: string;
  booking_id: string;
  previous_status: string | null;
  new_status: string;
  changed_by: string;
  created_at: string;
};

export type BookingAnswer = {
  id: string;
  booking_id: string;
  question_id: string;
  answer: string;
  created_at: string;
};

/**
 * Submission result type with user-friendly error handling
 */
export type SubmissionResult =
  | {
      success: true;
      booking: Booking;
      bookingId: string;
      reference: string;
    }
  | {
      success: false;
      errorCode: BookingErrorCode;
      userMessage: string;
      recoverable: boolean;
    };

/**
 * User-facing error messages mapped from BookingErrorCode
 */
function getUserFacingMessage(code: BookingErrorCode): string {
  const messages: Record<BookingErrorCode, string> = {
    [BookingErrorCode.NOT_AUTHENTICATED]:
      'You need to sign in to complete your booking. Please sign in and try again.',
    [BookingErrorCode.UNAUTHORIZED]:
      'You do not have permission to access this booking. Please contact support if this persists.',
    [BookingErrorCode.INVALID_BOOKING_DATA]:
      'Your booking information is incomplete or invalid. Please review your answers and try again.',
    [BookingErrorCode.INVALID_CHEF]:
      'The selected chef is no longer available for this experience. Please choose another chef.',
    [BookingErrorCode.INVALID_ADDRESS]:
      'The selected address is no longer available or belongs to another account. Please choose a different address.',
    [BookingErrorCode.IDEMPOTENCY_CONFLICT]:
      'This booking appears to have already been submitted. Please check your bookings or contact support.',
    [BookingErrorCode.DRAFT_NOT_FOUND]:
      'Your booking draft could not be found. Please start a new booking.',
    [BookingErrorCode.BOOKING_NOT_FOUND]:
      'The requested booking could not be found.',
    [BookingErrorCode.NETWORK_ERROR]:
      'Network connection failed. Please check your internet connection and try again.',
    [BookingErrorCode.SERVER_ERROR]:
      'An unexpected error occurred on the server. Please try again or contact support.',
  };

  return messages[code] || 'An unknown error occurred. Please try again.';
}

/**
 * Determine if an error is recoverable (safe to retry)
 */
function isRecoverableError(code: BookingErrorCode): boolean {
  const nonRecoverable = [
    BookingErrorCode.UNAUTHORIZED,
    BookingErrorCode.INVALID_CHEF,
    BookingErrorCode.INVALID_ADDRESS,
    BookingErrorCode.DRAFT_NOT_FOUND,
    BookingErrorCode.BOOKING_NOT_FOUND,
    BookingErrorCode.IDEMPOTENCY_CONFLICT,
  ];

  return !nonRecoverable.includes(code);
}

/**
 * Submit a booking draft via RPC call
 * This is the low-level function called by backend
 */
export async function submitBookingRPC(
  client: SupabaseClient<Database>,
  draftId: string,
  idempotencyKey: string
): Promise<{ data: Booking | null; error: BookingError | null }> {
  try {
    // Verify authentication
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      return {
        data: null,
        error: new BookingError(BookingErrorCode.NOT_AUTHENTICATED),
      };
    }

    // Call backend RPC: submit_booking_draft
    const { data, error } = await client.rpc('submit_booking_draft', {
      p_draft_id: draftId,
      p_idempotency_key: idempotencyKey,
    });

    if (error) {
      console.error('[submitBookingRPC] RPC error:', error.message);
      let code = BookingErrorCode.SERVER_ERROR;
      const errorMsg = error.message.toLowerCase();

      if (
        errorMsg.includes('not authenticated') ||
        errorMsg.includes('authentication required')
      ) {
        code = BookingErrorCode.NOT_AUTHENTICATED;
      } else if (errorMsg.includes('access denied') || errorMsg.includes('unauthorized')) {
        code = BookingErrorCode.UNAUTHORIZED;
      } else if (errorMsg.includes('validation failed')) {
        code = BookingErrorCode.INVALID_BOOKING_DATA;
      } else if (errorMsg.includes('draft not found')) {
        code = BookingErrorCode.DRAFT_NOT_FOUND;
      } else if (errorMsg.includes('chef')) {
        code = BookingErrorCode.INVALID_CHEF;
      } else if (errorMsg.includes('address')) {
        code = BookingErrorCode.INVALID_ADDRESS;
      }

      return {
        data: null,
        error: new BookingError(code, { details: error.message }),
      };
    }

    // Extract booking from RPC result
    const bookingData = Array.isArray(data) && data.length > 0 ? data[0] : data;
    if (!bookingData) {
      return {
        data: null,
        error: new BookingError(BookingErrorCode.SERVER_ERROR, {
          details: 'No booking data returned',
        }),
      };
    }

    // Fetch full booking record
    const { data: fullBooking, error: fetchError } = await client
      .from('bookings')
      .select('*')
      .eq('id', bookingData.booking_id)
      .single();

    if (fetchError) {
      return {
        data: null,
        error: new BookingError(BookingErrorCode.SERVER_ERROR, {
          details: fetchError.message,
        }),
      };
    }

    return { data: fullBooking as Booking, error: null };
  } catch (err) {
    return {
      data: null,
      error: new BookingError(BookingErrorCode.NETWORK_ERROR, {
        details: err instanceof Error ? err.message : 'Unknown error',
      }),
    };
  }
}

/**
 * Create a booking draft via RPC
 * Ensures profile exists and uses backend customer identity resolution
 */
export async function createBookingDraftRPC(
  client: SupabaseClient<Database>,
  experience: 'private-dining' | 'meal-prep' | 'events' | 'culinary'
): Promise<{ data: { id: string; customer_id: string } | null; error: BookingError | null }> {
  try {
    // Verify authentication
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      return {
        data: null,
        error: new BookingError(BookingErrorCode.NOT_AUTHENTICATED),
      };
    }

    // Call backend RPC: create_booking_draft
    // The RPC includes proper authorization and customer identity resolution
    // Profile provisioning is handled by the backend trigger and repair migrations
    const { data, error } = await client.rpc('create_booking_draft', {
      p_experience: experience,
    });

    if (error) {
      let code = BookingErrorCode.SERVER_ERROR;
      const errorMsg = error.message.toLowerCase();

      if (errorMsg.includes('authentication required')) {
        code = BookingErrorCode.NOT_AUTHENTICATED;
      } else if (errorMsg.includes('customer profile not found')) {
        code = BookingErrorCode.UNAUTHORIZED;
      }

      console.error('create_booking_draft RPC error:', error);

      return {
        data: null,
        error: new BookingError(code, { details: error.message }),
      };
    }

    // Extract draft from RPC result
    const draftData = Array.isArray(data) && data.length > 0 ? data[0] : data;
    if (!draftData || !draftData.draft_id) {
      return {
        data: null,
        error: new BookingError(BookingErrorCode.SERVER_ERROR, {
          details: 'No draft data returned',
        }),
      };
    }

    return {
      data: {
        id: draftData.draft_id,
        customer_id: draftData.customer_id,
      },
      error: null,
    };
  } catch (err) {
    console.error('create_booking_draft exception:', err);
    return {
      data: null,
      error: new BookingError(BookingErrorCode.NETWORK_ERROR, {
        details: err instanceof Error ? err.message : 'Unknown error',
      }),
    };
  }
}

/**
 * Submit a booking with comprehensive error handling and recovery
 */
export async function submitBookingWithRecovery(
  client: SupabaseClient<Database>,
  draftId: string,
  idempotencyKey: string
): Promise<SubmissionResult> {
  try {
    // Verify authentication first
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      return {
        success: false,
        errorCode: BookingErrorCode.NOT_AUTHENTICATED,
        userMessage: getUserFacingMessage(BookingErrorCode.NOT_AUTHENTICATED),
        recoverable: false,
      };
    }

    // Call RPC
    const { data, error } = await submitBookingRPC(client, draftId, idempotencyKey);

    // Handle errors
    if (error) {
      return {
        success: false,
        errorCode: error.code,
        userMessage: getUserFacingMessage(error.code),
        recoverable: isRecoverableError(error.code),
      };
    }

    // Success
    if (!data) {
      return {
        success: false,
        errorCode: BookingErrorCode.SERVER_ERROR,
        userMessage: getUserFacingMessage(BookingErrorCode.SERVER_ERROR),
        recoverable: true,
      };
    }

    return {
      success: true,
      booking: data,
      bookingId: data.id,
      reference: data.reference || data.id,
    };
  } catch (err) {
    console.error('Booking submission error:', err);
    return {
      success: false,
      errorCode: BookingErrorCode.NETWORK_ERROR,
      userMessage: getUserFacingMessage(BookingErrorCode.NETWORK_ERROR),
      recoverable: true,
    };
  }
}

/**
 * Retrieve customer's bookings with error handling
 */
export async function fetchCustomerBookings(
  client: SupabaseClient<Database>,
  options?: {
    limit?: number;
    offset?: number;
  }
): Promise<{
  bookings: Booking[] | null;
  error: BookingError | null;
  userMessage?: string;
}> {
  try {
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      return {
        bookings: null,
        error: new BookingError(BookingErrorCode.NOT_AUTHENTICATED),
        userMessage: 'Please sign in to view your bookings.',
      };
    }

    let query = client
      .from('bookings')
      .select('*')
      .eq('customer_id', user.id)
      .order('created_at', { ascending: false });

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    if (options?.offset) {
      query = query.range(options.offset, options.offset + (options.limit || 20) - 1);
    }

    const { data, error } = await query;

    if (error) {
      return {
        bookings: null,
        error: new BookingError(BookingErrorCode.SERVER_ERROR, { details: error.message }),
        userMessage: getUserFacingMessage(BookingErrorCode.SERVER_ERROR),
      };
    }

    return {
      bookings: (data || []) as Booking[],
      error: null,
    };
  } catch (err) {
    console.error('Fetch bookings error:', err);
    return {
      bookings: null,
      error: new BookingError(BookingErrorCode.NETWORK_ERROR),
      userMessage: getUserFacingMessage(BookingErrorCode.NETWORK_ERROR),
    };
  }
}

/**
 * Retrieve a single booking by ID
 */
export async function fetchBookingDetail(
  client: SupabaseClient<Database>,
  bookingId: string
): Promise<{
  booking: Booking | null;
  error: BookingError | null;
  userMessage?: string;
}> {
  try {
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      return {
        booking: null,
        error: new BookingError(BookingErrorCode.NOT_AUTHENTICATED),
        userMessage: 'Please sign in to view this booking.',
      };
    }

    const { data, error } = await client
      .from('bookings')
      .select('*')
      .eq('id', bookingId)
      .eq('customer_id', user.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return {
          booking: null,
          error: new BookingError(BookingErrorCode.BOOKING_NOT_FOUND),
          userMessage: getUserFacingMessage(BookingErrorCode.BOOKING_NOT_FOUND),
        };
      }

      return {
        booking: null,
        error: new BookingError(BookingErrorCode.SERVER_ERROR, { details: error.message }),
        userMessage: getUserFacingMessage(BookingErrorCode.SERVER_ERROR),
      };
    }

    return {
      booking: data as Booking,
      error: null,
    };
  } catch (err) {
    console.error('Fetch booking detail error:', err);
    return {
      booking: null,
      error: new BookingError(BookingErrorCode.NETWORK_ERROR),
      userMessage: getUserFacingMessage(BookingErrorCode.NETWORK_ERROR),
    };
  }
}

/**
 * Retrieve questionnaire answers for several of the customer's own bookings in
 * one query (used by the My Experiences list for occasion titles). Results are
 * constrained to the supplied IDs and further protected by RLS.
 */
export async function fetchAnswersForBookings(
  client: SupabaseClient<Database>,
  bookingIds: readonly string[]
): Promise<{ answers: BookingAnswer[]; error: BookingError | null }> {
  if (bookingIds.length === 0) return { answers: [], error: null };
  try {
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      return { answers: [], error: new BookingError(BookingErrorCode.NOT_AUTHENTICATED) };
    }
    const { data, error } = await client
      .from('booking_answers')
      .select('*')
      .in('booking_id', [...bookingIds]);
    if (error) {
      return { answers: [], error: new BookingError(BookingErrorCode.SERVER_ERROR, { details: error.message }) };
    }
    return { answers: (data || []) as BookingAnswer[], error: null };
  } catch (err) {
    return {
      answers: [],
      error: new BookingError(BookingErrorCode.NETWORK_ERROR, { details: err instanceof Error ? err.message : 'Unknown error' }),
    };
  }
}

export type ChefSummary = { id: string; name: string; title: string | null };

/**
 * Public chef identity for a booking's assigned/selected chef. The chefs table
 * is readable by authenticated customers; only display fields are selected.
 */
export async function fetchChefSummary(
  client: SupabaseClient<Database>,
  chefId: string
): Promise<ChefSummary | null> {
  try {
    const { data, error } = await client
      .from('chefs')
      .select('id, name, title')
      .eq('id', chefId)
      .maybeSingle();
    if (error || !data) return null;
    return data as ChefSummary;
  } catch {
    return null;
  }
}

/**
 * Retrieve booking status history
 */
export async function fetchBookingStatusHistory(
  client: SupabaseClient<Database>,
  bookingId: string
): Promise<{
  history: BookingStatusHistory[] | null;
  error: BookingError | null;
  userMessage?: string;
}> {
  try {
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      return {
        history: null,
        error: new BookingError(BookingErrorCode.NOT_AUTHENTICATED),
        userMessage: 'Please sign in to view booking status.',
      };
    }

    // Verify booking ownership first
    const { data: booking, error: bookingError } = await client
      .from('bookings')
      .select('id, customer_id')
      .eq('id', bookingId)
      .single();

    if (bookingError || !booking || booking.customer_id !== user.id) {
      return {
        history: null,
        error: new BookingError(BookingErrorCode.UNAUTHORIZED),
        userMessage: getUserFacingMessage(BookingErrorCode.UNAUTHORIZED),
      };
    }

    const { data, error } = await client
      .from('booking_status_history')
      .select('*')
      .eq('booking_id', bookingId)
      .order('created_at', { ascending: true });

    if (error) {
      return {
        history: null,
        error: new BookingError(BookingErrorCode.SERVER_ERROR, { details: error.message }),
        userMessage: getUserFacingMessage(BookingErrorCode.SERVER_ERROR),
      };
    }

    return {
      history: (data || []) as BookingStatusHistory[],
      error: null,
    };
  } catch (err) {
    console.error('Fetch status history error:', err);
    return {
      history: null,
      error: new BookingError(BookingErrorCode.NETWORK_ERROR),
      userMessage: getUserFacingMessage(BookingErrorCode.NETWORK_ERROR),
    };
  }
}

/**
 * Retrieve booking questionnaire answers
 */
export async function fetchBookingAnswers(
  client: SupabaseClient<Database>,
  bookingId: string
): Promise<{
  answers: BookingAnswer[] | null;
  error: BookingError | null;
  userMessage?: string;
}> {
  try {
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      return {
        answers: null,
        error: new BookingError(BookingErrorCode.NOT_AUTHENTICATED),
        userMessage: 'Please sign in to view booking details.',
      };
    }

    // Verify booking ownership first
    const { data: booking, error: bookingError } = await client
      .from('bookings')
      .select('id, customer_id')
      .eq('id', bookingId)
      .single();

    if (bookingError || !booking || booking.customer_id !== user.id) {
      return {
        answers: null,
        error: new BookingError(BookingErrorCode.UNAUTHORIZED),
        userMessage: getUserFacingMessage(BookingErrorCode.UNAUTHORIZED),
      };
    }

    const { data, error } = await client
      .from('booking_answers')
      .select('*')
      .eq('booking_id', bookingId);

    if (error) {
      return {
        answers: null,
        error: new BookingError(BookingErrorCode.SERVER_ERROR, { details: error.message }),
        userMessage: getUserFacingMessage(BookingErrorCode.SERVER_ERROR),
      };
    }

    return {
      answers: (data || []) as BookingAnswer[],
      error: null,
    };
  } catch (err) {
    console.error('Fetch answers error:', err);
    return {
      answers: null,
      error: new BookingError(BookingErrorCode.NETWORK_ERROR),
      userMessage: getUserFacingMessage(BookingErrorCode.NETWORK_ERROR),
    };
  }
}
