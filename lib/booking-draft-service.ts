/**
 * Phase 012E-2: Backend Booking Draft Service
 * Manages booking draft lifecycle: creation, updates, and synchronization
 * Uses hybrid caching strategy (in-memory + backend as source of truth)
 */

import { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './backend-contracts';

/**
 * Booking draft as stored on backend
 */
export type BookingDraftRecord = {
  id: string;
  customer_id: string;
  experience: 'private-dining' | 'meal-prep' | 'events' | 'culinary';
  questionnaire_version: string;
  questionnaire_data: Record<string, unknown>;
  service_location_kind: string | null;
  service_location_data: Record<string, unknown> | null;
  saved_address_id: string | null;
  marketplace_chef_id: string | null;
  concierge_engaged: boolean;
  concierge_preferences: Record<string, unknown> | null;
  completion_stage:
    | 'started'
    | 'location-set'
    | 'preferences-collected'
    | 'matching-selected'
    | 'ready-for-submission'
    | 'submitted';
  draft_revision: number;
  created_at: string;
  updated_at: string;
};

export type CreateDraftInput = {
  experience: 'private-dining' | 'meal-prep' | 'events' | 'culinary';
};

export type UpdateDraftInput = Partial<{
  questionnaire_data: Record<string, unknown>;
  service_location_kind: string | null;
  service_location_data: Record<string, unknown> | null;
  saved_address_id: string | null;
  marketplace_chef_id: string | null;
  concierge_engaged: boolean;
  concierge_preferences: Record<string, unknown> | null;
  completion_stage: BookingDraftRecord['completion_stage'];
}>;

/**
 * Result type for draft operations
 */
export type DraftOperationResult<T> =
  | { success: true; data: T }
  | {
      success: false;
      error: string;
      userMessage: string;
      recoverable: boolean;
    };

/**
 * Create a new booking draft
 */
export async function createBookingDraft(
  client: SupabaseClient<Database>,
  input: CreateDraftInput
): Promise<DraftOperationResult<BookingDraftRecord>> {
  try {
    // Verify authentication
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: 'NOT_AUTHENTICATED',
        userMessage: 'You must be signed in to create a booking.',
        recoverable: false,
      };
    }


    // Create draft with initial empty questionnaire data
    const { data, error } = await client
      .from('booking_drafts')
      .insert({
        customer_id: user.id,
        experience: input.experience,
        questionnaire_data: {},
        questionnaire_version: '1.0',
        draft_revision: 1,
        completion_stage: 'started',
        concierge_engaged: false,
      })
      .select()
      .single();

    if (error) {
      console.error('Create draft error:', error);
      return {
        success: false,
        error: error.message,
        userMessage: 'Failed to create booking. Please try again.',
        recoverable: true,
      };
    }

    if (!data) {
      return {
        success: false,
        error: 'NO_DATA',
        userMessage: 'Failed to create booking. Please try again.',
        recoverable: true,
      };
    }

    return {
      success: true,
      data: data as BookingDraftRecord,
    };
  } catch (err) {
    console.error('Create draft exception:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
      userMessage: 'Failed to create booking. Please check your connection and try again.',
      recoverable: true,
    };
  }
}

/**
 * Retrieve a draft by ID
 */
export async function getBookingDraft(
  client: SupabaseClient<Database>,
  draftId: string
): Promise<DraftOperationResult<BookingDraftRecord>> {
  try {
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: 'NOT_AUTHENTICATED',
        userMessage: 'You must be signed in to access this booking.',
        recoverable: false,
      };
    }

    // Fetch draft and verify ownership
    const { data, error } = await client
      .from('booking_drafts')
      .select('*')
      .eq('id', draftId)
      .eq('customer_id', user.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // Not found
        return {
          success: false,
          error: 'DRAFT_NOT_FOUND',
          userMessage: 'This booking draft could not be found.',
          recoverable: false,
        };
      }

      console.error('Get draft error:', error);
      return {
        success: false,
        error: error.message,
        userMessage: 'Failed to load your booking. Please try again.',
        recoverable: true,
      };
    }

    if (!data) {
      return {
        success: false,
        error: 'DRAFT_NOT_FOUND',
        userMessage: 'This booking draft could not be found.',
        recoverable: false,
      };
    }

    return {
      success: true,
      data: data as BookingDraftRecord,
    };
  } catch (err) {
    console.error('Get draft exception:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
      userMessage: 'Failed to load your booking. Please check your connection and try again.',
      recoverable: true,
    };
  }
}

/**
 * Update a draft using optimistic concurrency control
 * Client must track draft_revision and provide expected revision
 */
export async function updateBookingDraft(
  client: SupabaseClient<Database>,
  draftId: string,
  updates: UpdateDraftInput,
  expectedRevision: number
): Promise<DraftOperationResult<BookingDraftRecord>> {
  try {
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: 'NOT_AUTHENTICATED',
        userMessage: 'Your session has expired. Please sign in again.',
        recoverable: false,
      };
    }

    // Update with revision control: only succeeds if revision matches
    const { data, error } = await client
      .from('booking_drafts')
      .update({
        ...updates,
        draft_revision: expectedRevision + 1,
      })
      .eq('id', draftId)
      .eq('customer_id', user.id)
      .eq('draft_revision', expectedRevision)
      .select()
      .single();

    if (error) {
      console.error('Update draft error:', error);
      return {
        success: false,
        error: error.message,
        userMessage: 'Failed to save your booking. Please try again.',
        recoverable: true,
      };
    }

    if (!data) {
      // No rows updated - revision conflict
      return {
        success: false,
        error: 'REVISION_CONFLICT',
        userMessage:
          'Your booking was updated elsewhere. Please refresh and try again.',
        recoverable: false,
      };
    }

    return {
      success: true,
      data: data as BookingDraftRecord,
    };
  } catch (err) {
    console.error('Update draft exception:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
      userMessage: 'Failed to save your booking. Please check your connection and try again.',
      recoverable: true,
    };
  }
}

/**
 * Update draft questionnaire data
 * Incremental update (merges with existing data)
 */
export async function updateDraftQuestionnaire(
  client: SupabaseClient<Database>,
  draftId: string,
  answers: Record<string, unknown>,
  expectedRevision: number
): Promise<DraftOperationResult<BookingDraftRecord>> {
  try {
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: 'NOT_AUTHENTICATED',
        userMessage: 'Your session has expired. Please sign in again.',
        recoverable: false,
      };
    }

    // Fetch current draft to merge questionnaire data
    const { data: currentDraft, error: fetchError } = await client
      .from('booking_drafts')
      .select('questionnaire_data, draft_revision')
      .eq('id', draftId)
      .eq('customer_id', user.id)
      .single();

    if (fetchError || !currentDraft) {
      return {
        success: false,
        error: 'DRAFT_NOT_FOUND',
        userMessage: 'This booking draft could not be found.',
        recoverable: false,
      };
    }

    // Merge new answers with existing questionnaire data
    const mergedData = {
      ...currentDraft.questionnaire_data,
      ...answers,
    };

    // Update draft
    const { data, error } = await client
      .from('booking_drafts')
      .update({
        questionnaire_data: mergedData,
        draft_revision: expectedRevision + 1,
      })
      .eq('id', draftId)
      .eq('customer_id', user.id)
      .eq('draft_revision', expectedRevision)
      .select()
      .single();

    if (error) {
      console.error('Update questionnaire error:', error);
      return {
        success: false,
        error: error.message,
        userMessage: 'Failed to save your answers. Please try again.',
        recoverable: true,
      };
    }

    if (!data) {
      return {
        success: false,
        error: 'REVISION_CONFLICT',
        userMessage:
          'Your booking was updated elsewhere. Please refresh and try again.',
        recoverable: false,
      };
    }

    return {
      success: true,
      data: data as BookingDraftRecord,
    };
  } catch (err) {
    console.error('Update questionnaire exception:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
      userMessage: 'Failed to save your answers. Please check your connection and try again.',
      recoverable: true,
    };
  }
}

/**
 * Delete/abandon a draft
 */
export async function abandonBookingDraft(
  client: SupabaseClient<Database>,
  draftId: string
): Promise<DraftOperationResult<null>> {
  try {
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: 'NOT_AUTHENTICATED',
        userMessage: 'Your session has expired.',
        recoverable: false,
      };
    }

    // Delete draft (soft delete - no data loss, just abandon)
    const { error } = await client
      .from('booking_drafts')
      .delete()
      .eq('id', draftId)
      .eq('customer_id', user.id);

    if (error) {
      console.error('Abandon draft error:', error);
      return {
        success: false,
        error: error.message,
        userMessage: 'Failed to abandon booking. Please try again.',
        recoverable: true,
      };
    }

    return {
      success: true,
      data: null,
    };
  } catch (err) {
    console.error('Abandon draft exception:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
      userMessage: 'Failed to abandon booking. Please try again.',
      recoverable: true,
    };
  }
}

/**
 * List all customer's drafts
 */
export async function listBookingDrafts(
  client: SupabaseClient<Database>
): Promise<DraftOperationResult<BookingDraftRecord[]>> {
  try {
    const { data: { user } } = await client.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: 'NOT_AUTHENTICATED',
        userMessage: 'You must be signed in to view your bookings.',
        recoverable: false,
      };
    }

    const { data, error } = await client
      .from('booking_drafts')
      .select('*')
      .eq('customer_id', user.id)
      .neq('completion_stage', 'submitted') // Exclude submitted drafts
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('List drafts error:', error);
      return {
        success: false,
        error: error.message,
        userMessage: 'Failed to load your bookings. Please try again.',
        recoverable: true,
      };
    }

    return {
      success: true,
      data: (data || []) as BookingDraftRecord[],
    };
  } catch (err) {
    console.error('List drafts exception:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
      userMessage: 'Failed to load your bookings. Please try again.',
      recoverable: true,
    };
  }
}
