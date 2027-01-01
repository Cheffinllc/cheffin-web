/**
 * Phase 012E-2: Backend-Integrated Booking Draft Hook
 * Manages draft lifecycle with automatic persistence, session recovery, and idempotency
 */

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import type { User } from '@supabase/supabase-js';
import {
  createBookingDraft,
  getBookingDraft,
  updateBookingDraft,
  updateDraftQuestionnaire,
  abandonBookingDraft,
  type BookingDraftRecord,
} from '@/lib/booking-draft-service';
import {
  getCachedDraft,
  setCachedDraft,
  invalidateCachedDraft,
  clearAllCachedDrafts,
} from '@/lib/booking-draft-cache';
import { getOrCreateIdempotencyKey, clearIdempotencyKey } from '@/lib/idempotency-key-store';
import type { CanonicalExperienceId } from '@/app/booking-domain';

export type UseBackendBookingDraftOptions = {
  experience: CanonicalExperienceId;
  draftId?: string;
  onDraftCreated?: (draft: BookingDraftRecord) => void;
  onDraftUpdated?: (draft: BookingDraftRecord) => void;
  onDraftError?: (error: string, recoverable: boolean) => void;
};

export type UseBackendBookingDraftResult = {
  // State
  draft: BookingDraftRecord | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;

  // Operations
  updateQuestionnaire: (answers: Record<string, unknown>, debounceMs?: number) => Promise<boolean>;
  updateDraft: (updates: Partial<BookingDraftRecord>) => Promise<boolean>;
  abandonDraft: () => Promise<boolean>;
  getIdempotencyKey: () => string;
  clearError: () => void;

  // State flags
  hasUnsavedChanges: boolean;
  isSubmittable: () => boolean;
};

/**
 * Hook for managing backend-integrated booking drafts
 * Handles creation, persistence, caching, and session recovery
 */
export function useBackendBookingDraft(
  options: UseBackendBookingDraftOptions
): UseBackendBookingDraftResult {
  const { user, loading: authLoading, client } = useAuth();

  // State
  const [draft, setDraft] = useState<BookingDraftRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Refs for debouncing and tracking
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRevisionRef = useRef<number>(-1);
  const draftIdRef = useRef<string | null>(null);

  // Clear cache on auth change
  const previousUserRef = useRef<User | null>(null);
  useEffect(() => {
    if (previousUserRef.current && !user && !authLoading) {
      // User signed out - clear cached draft
      clearAllCachedDrafts();
      setDraft(null);
    }
    previousUserRef.current = user;
  }, [user, authLoading]);

  // Initialize or load draft
  useEffect(() => {
    if (!user || !client || authLoading) return;

    async function initializeDraft() {
      try {
        setLoading(true);
        setError(null);

        let workingDraft: BookingDraftRecord | null = null;

        // Case 1: Draft ID provided - load existing draft
        if (options.draftId) {
          // Try cache first
          const cached = getCachedDraft(options.draftId);
          if (cached) {
            workingDraft = cached;
          } else {
            // Load from backend
            const result = await getBookingDraft(client!, options.draftId);
            if (result.success) {
              workingDraft = result.data;
              setCachedDraft(workingDraft);
            } else {
              setError(result.userMessage);
              return;
            }
          }
        } else {
          // Case 2: No draft ID - create new draft on first meaningful input (lazy)
          // Don't create here - wait for first input
          workingDraft = null;
        }

        setDraft(workingDraft);
        if (workingDraft) {
          draftIdRef.current = workingDraft.id;
          lastSavedRevisionRef.current = workingDraft.draft_revision;
        }
        setHasUnsavedChanges(false);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to initialize booking';
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    initializeDraft();
  }, [user, client, authLoading, options.draftId]);

  // Create draft on first meaningful input (lazy initialization)
  const createDraftLazy = useCallback(async (): Promise<boolean> => {
    if (!user || !client || draftIdRef.current) {
      return !!draftIdRef.current;
    }

    try {
      const result = await createBookingDraft(client, {
        experience: options.experience,
      });

      if (!result.success) {
        setError(result.userMessage);
        options.onDraftError?.(result.userMessage, result.recoverable);
        return false;
      }

      const newDraft = result.data;
      draftIdRef.current = newDraft.id;
      lastSavedRevisionRef.current = newDraft.draft_revision;
      setCachedDraft(newDraft);
      setDraft(newDraft);
      setHasUnsavedChanges(false);

      options.onDraftCreated?.(newDraft);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create draft';
      setError(message);
      options.onDraftError?.(message, true);
      return false;
    }
  }, [user, client, options]);

  // Update questionnaire with debouncing
  const updateQuestionnaire = useCallback(
    async (answers: Record<string, unknown>, debounceMs: number = 1000): Promise<boolean> => {
      if (!client) return false;

      // Create draft if needed
      if (!draftIdRef.current) {
        const created = await createDraftLazy();
        if (!created) return false;
      }

      setHasUnsavedChanges(true);

      // Clear existing debounce timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      return new Promise<boolean>((resolve) => {
        debounceTimerRef.current = setTimeout(async () => {
          try {
            const draftId = draftIdRef.current;
            if (!draftId || !draft) {
              resolve(false);
              return;
            }

            const result = await updateDraftQuestionnaire(
              client,
              draftId,
              answers,
              draft.draft_revision
            );

            if (!result.success) {
              setError(result.userMessage);
              options.onDraftError?.(result.userMessage, result.recoverable);
              resolve(false);
              return;
            }

            const updated = result.data;
            lastSavedRevisionRef.current = updated.draft_revision;
            setCachedDraft(updated);
            setDraft(updated);
            setHasUnsavedChanges(false);

            options.onDraftUpdated?.(updated);
            resolve(true);
          } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to save answers';
            setError(message);
            options.onDraftError?.(message, true);
            resolve(false);
          }
        }, debounceMs);
      });
    },
    [client, draft, createDraftLazy, options]
  );

  // Update draft fields
  const updateDraft_ = useCallback(
    async (updates: Partial<BookingDraftRecord>): Promise<boolean> => {
      if (!client) return false;

      // Create draft if needed
      if (!draftIdRef.current) {
        const created = await createDraftLazy();
        if (!created) return false;
      }

      try {
        const draftId = draftIdRef.current;
        if (!draftId || !draft) return false;

        const result = await updateBookingDraft(
          client,
          draftId,
          updates,
          draft.draft_revision
        );

        if (!result.success) {
          setError(result.userMessage);
          options.onDraftError?.(result.userMessage, result.recoverable);
          return false;
        }

        const updated = result.data;
        lastSavedRevisionRef.current = updated.draft_revision;
        setCachedDraft(updated);
        setDraft(updated);
        setHasUnsavedChanges(false);

        options.onDraftUpdated?.(updated);
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update booking';
        setError(message);
        options.onDraftError?.(message, true);
        return false;
      }
    },
    [client, draft, createDraftLazy, options]
  );

  // Abandon draft
  const abandonDraft_ = useCallback(async (): Promise<boolean> => {
    if (!client || !draftIdRef.current) return false;

    try {
      const result = await abandonBookingDraft(client, draftIdRef.current);

      if (!result.success) {
        setError(result.userMessage);
        return false;
      }

      invalidateCachedDraft(draftIdRef.current);
      clearIdempotencyKey(draftIdRef.current);
      draftIdRef.current = null;
      setDraft(null);
      setHasUnsavedChanges(false);

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to abandon booking';
      setError(message);
      return false;
    }
  }, [client]);

  // Get or create idempotency key
  const getIdempotencyKey = useCallback((): string => {
    if (!draftIdRef.current) {
      throw new Error('No draft ID available for idempotency key');
    }
    return getOrCreateIdempotencyKey(draftIdRef.current);
  }, []);

  // Check if booking is ready for submission
  const isSubmittable = useCallback((): boolean => {
    if (!draft) return false;
    return (
      draft.questionnaire_data &&
      Object.keys(draft.questionnaire_data).length > 0 &&
      (draft.service_location_kind === 'saved-address' ||
        draft.service_location_kind === 'temporary-address') &&
      (draft.marketplace_chef_id !== null || draft.concierge_engaged)
    );
  }, [draft]);

  return {
    draft,
    loading,
    error,
    isAuthenticated: !!user && !authLoading,
    updateQuestionnaire,
    updateDraft: updateDraft_,
    abandonDraft: abandonDraft_,
    getIdempotencyKey,
    clearError: () => setError(null),
    hasUnsavedChanges,
    isSubmittable,
  };
}
