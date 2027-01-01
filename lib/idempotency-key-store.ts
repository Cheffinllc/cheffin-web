/**
 * Phase 012E-2: Idempotency Key Management
 * Generates unique idempotency keys and prevents duplicate submissions
 * Keys are generated client-side, enforced at database level
 */

/**
 * Generate a unique idempotency key for a booking submission
 * Uses cryptographically secure UUID v4 to ensure uniqueness across all submissions
 * Format: "booking-{uuid4}"
 *
 * This key is globally unique per RFC 4122 and enforced by database constraint
 */
export function generateIdempotencyKey(): string {
  // Use crypto.randomUUID() if available (modern browsers, Node.js 15.7+)
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `booking-${crypto.randomUUID()}`;
  }

  // Fallback for older environments: timestamp + random suffix
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 15);
  return `booking-${timestamp}-${randomSuffix}`;
}

/**
 * Store idempotency key in browser sessionStorage for submission tracking
 * This allows recovery of the original booking if network fails after submission
 */
export function storeIdempotencyKey(draftId: string, idempotencyKey: string): void {
  if (typeof window === 'undefined') return;

  try {
    const key = `idempotency_${draftId}`;
    sessionStorage.setItem(key, idempotencyKey);
  } catch (err) {
    // SessionStorage may be unavailable in private browsing
    console.warn('Could not store idempotency key:', err);
  }
}

/**
 * Retrieve stored idempotency key for a draft
 * Used to retry with same key after network failure
 */
export function getStoredIdempotencyKey(draftId: string): string | null {
  if (typeof window === 'undefined') return null;

  try {
    const key = `idempotency_${draftId}`;
    return sessionStorage.getItem(key);
  } catch (err) {
    console.warn('Could not retrieve idempotency key:', err);
    return null;
  }
}

/**
 * Clear stored idempotency key after successful submission
 */
export function clearIdempotencyKey(draftId: string): void {
  if (typeof window === 'undefined') return;

  try {
    const key = `idempotency_${draftId}`;
    sessionStorage.removeItem(key);
  } catch (err) {
    console.warn('Could not clear idempotency key:', err);
  }
}

/**
 * Get or create idempotency key for a draft
 * On first call, generates new key and stores it
 * On retry, returns stored key to maintain idempotency
 */
export function getOrCreateIdempotencyKey(draftId: string): string {
  const stored = getStoredIdempotencyKey(draftId);
  if (stored) {
    return stored;
  }

  const newKey = generateIdempotencyKey();
  storeIdempotencyKey(draftId, newKey);
  return newKey;
}
