/**
 * Phase 012E-2: Client-Side Draft Cache
 * Hybrid caching strategy: in-memory cache + backend as source of truth
 * Provides offline availability and performance without compromising consistency
 */

import type { BookingDraftRecord } from './booking-draft-service';

/**
 * In-memory cache entry with timestamp
 */
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  revision: number;
}

/**
 * Cache configuration
 */
const CACHE_CONFIG = {
  // TTL in milliseconds (5 minutes)
  TTL_MS: 5 * 60 * 1000,
  // Maximum entries before cleanup
  MAX_ENTRIES: 100,
};

/**
 * Global in-memory draft cache
 * Key: draftId, Value: cached draft with timestamp
 */
const draftCache = new Map<string, CacheEntry<BookingDraftRecord>>();

/**
 * Check if cache entry is still valid
 */
function isCacheValid(entry: CacheEntry<BookingDraftRecord>): boolean {
  const ageMs = Date.now() - entry.timestamp;
  return ageMs < CACHE_CONFIG.TTL_MS;
}

/**
 * Cleanup old entries if cache grows too large
 */
function cleanupCache(): void {
  if (draftCache.size > CACHE_CONFIG.MAX_ENTRIES) {
    // Remove oldest entries
    const entriesToRemove = draftCache.size - CACHE_CONFIG.MAX_ENTRIES;
    const sortedEntries = Array.from(draftCache.entries())
      .sort((a, b) => a[1].timestamp - b[1].timestamp)
      .slice(0, entriesToRemove);

    sortedEntries.forEach(([key]) => {
      draftCache.delete(key);
    });
  }
}

/**
 * Store draft in memory cache
 */
export function setCachedDraft(draft: BookingDraftRecord): void {
  draftCache.set(draft.id, {
    data: draft,
    timestamp: Date.now(),
    revision: draft.draft_revision,
  });

  cleanupCache();
}

/**
 * Retrieve draft from memory cache if valid
 * Returns null if cache miss or expired
 */
export function getCachedDraft(draftId: string): BookingDraftRecord | null {
  const entry = draftCache.get(draftId);

  if (!entry) {
    return null;
  }

  if (!isCacheValid(entry)) {
    // Cache expired, remove it
    draftCache.delete(draftId);
    return null;
  }

  return entry.data;
}

/**
 * Update cached draft after successful backend operation
 * Only updates if revision matches (prevents stale updates)
 */
export function updateCachedDraft(draft: BookingDraftRecord): void {
  const cached = draftCache.get(draft.id);

  if (cached && cached.revision !== draft.draft_revision - 1) {
    // Revision mismatch - don't cache (let next fetch get latest)
    draftCache.delete(draft.id);
    return;
  }

  setCachedDraft(draft);
}

/**
 * Invalidate cache for a draft
 * Forces next access to fetch from backend
 */
export function invalidateCachedDraft(draftId: string): void {
  draftCache.delete(draftId);
}

/**
 * Clear all cached drafts
 * Used on sign out or session change
 */
export function clearAllCachedDrafts(): void {
  draftCache.clear();
}

/**
 * Get cache statistics (for debugging)
 */
export function getCacheStats(): {
  size: number;
  maxSize: number;
  ttlMs: number;
  entries: Array<{ id: string; age: number; revision: number }>;
} {
  const entries = Array.from(draftCache.entries()).map(([id, entry]) => ({
    id,
    age: Date.now() - entry.timestamp,
    revision: entry.revision,
  }));

  return {
    size: draftCache.size,
    maxSize: CACHE_CONFIG.MAX_ENTRIES,
    ttlMs: CACHE_CONFIG.TTL_MS,
    entries,
  };
}
