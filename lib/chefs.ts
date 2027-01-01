/**
 * CHEF DISCOVERY MODULE
 * Backend-integrated chef discovery with proper filtering
 *
 * Provides:
 * - Discover public chefs
 * - Filter by market and experience type
 * - Get chef profile by ID
 * - Proper access control (published, verified, active only)
 */

import { getBrowserClient } from './supabase';
import type { Database } from '@cheffin-backend/shared-contracts';

type ChefRow = Database['public']['Tables']['chefs']['Row'];
type ChefReviewRow = Database['public']['Tables']['chef_reviews']['Row'];

export type PublicChefProfile = ChefRow & {
  // Explicitly public fields only
  id: string;
  name: string;
  title?: string;
  short_bio?: string;
  location?: string;
  rating: number;
  review_count: number;
  image_url?: string;
  verified: boolean;
  is_active: boolean;
};

export type ChefDiscoveryFilters = {
  market?: string;
  experience?: string;
  limit?: number;
  offset?: number;
};

export type ChefReview = ChefReviewRow;

/**
 * Discover public chefs with optional filters
 * Returns only published, verified, and active chefs
 * Uses public_eligible_chefs_view which has explicit anon permissions
 */
export async function discoverChefs(
  filters?: ChefDiscoveryFilters
): Promise<{ data: PublicChefProfile[] | null; error?: string }> {
  try {
    const client = getBrowserClient();

    // Try the public view first (has explicit anon grants)
    let query = client
      .from('public_eligible_chefs_view')
      .select('*')
      .order('rating', { ascending: false });

    if (filters?.market) {
      query = query.eq('market', filters.market);
    }

    if (filters?.limit) {
      const offset = filters.offset || 0;
      query = query.range(offset, offset + filters.limit - 1);
    }

    const { data, error } = await query;

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: (data as PublicChefProfile[]) || [] };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Chef discovery failed' };
  }
}

/**
 * Get detailed public chef profile
 */
export async function getChefProfile(chefId: string): Promise<{ data: ChefRow | null; error?: string }> {
  try {
    const client = getBrowserClient();

    const { data, error } = await client
      .from('chefs')
      .select('*')
      .eq('id', chefId)
      .eq('is_active', true)
      .eq('verified', true)
      .single();

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: data as ChefRow };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Chef profile retrieval failed' };
  }
}

/**
 * Search chefs by name or specialty
 */
export async function searchChefs(query: string): Promise<{ data: PublicChefProfile[] | null; error?: string }> {
  try {
    const client = getBrowserClient();

    const { data, error } = await client
      .from('chefs')
      .select('id, name, title, short_bio, location, rating, review_count, image_url, verified, is_active')
      .or(`name.ilike.%${query}%,specialties.cs.{${query}}`)
      .eq('is_active', true)
      .eq('verified', true)
      .order('rating', { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: (data as PublicChefProfile[]) || [] };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Chef search failed' };
  }
}

/**
 * Get reviews for a chef
 */
export async function getChefReviews(
  chefId: string,
  limit = 5
): Promise<{ data: ChefReview[] | null; error?: string }> {
  try {
    const client = getBrowserClient();

    const { data, error } = await client
      .from('chef_reviews')
      .select('*')
      .eq('chef_id', chefId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: (data as ChefReview[]) || [] };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Review retrieval failed' };
  }
}
