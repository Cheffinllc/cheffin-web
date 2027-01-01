/**
 * SERVICE MARKETS MODULE
 * Backend-integrated service market discovery
 *
 * Provides:
 * - Retrieve supported service markets
 * - Market details and descriptions
 * - Canonical experience type identifiers
 */

import { getBrowserClient } from './supabase';

export type ServiceMarket = {
  id: string;
  name: string;
  description?: string;
  slug: string;
  is_active?: boolean;
};

export const CANONICAL_EXPERIENCE_TYPES = {
  PRIVATE_DINING: 'private-dining',
  MEAL_PREP: 'meal-prep',
  EVENTS: 'events',
  CULINARY: 'culinary',
} as const;

/**
 * Get all active service markets
 */
export async function getServiceMarkets(): Promise<{ data: ServiceMarket[] | null; error?: string }> {
  try {
    const client = getBrowserClient();

    const { data, error } = await client
      .from('service_markets')
      .select('id, name, description, slug, is_active')
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: data || [] };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Market retrieval failed' };
  }
}

/**
 * Get specific market by slug
 */
export async function getMarketBySlug(slug: string): Promise<{ data: ServiceMarket | null; error?: string }> {
  try {
    const client = getBrowserClient();

    const { data, error } = await client
      .from('service_markets')
      .select('id, name, description, slug, is_active')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (error) {
      return { data: null, error: error.message };
    }

    return { data };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Market lookup failed' };
  }
}

/**
 * Get market by ID
 */
export async function getMarketById(marketId: string): Promise<{ data: ServiceMarket | null; error?: string }> {
  try {
    const client = getBrowserClient();

    const { data, error } = await client
      .from('service_markets')
      .select('id, name, description, slug, is_active')
      .eq('id', marketId)
      .eq('is_active', true)
      .single();

    if (error) {
      return { data: null, error: error.message };
    }

    return { data };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Market lookup failed' };
  }
}

/**
 * Map canonical experience type to market
 */
export function mapExperienceTypeToMarketSlug(experienceType: string): string {
  const mapping: Record<string, string> = {
    [CANONICAL_EXPERIENCE_TYPES.PRIVATE_DINING]: 'private-dining',
    [CANONICAL_EXPERIENCE_TYPES.MEAL_PREP]: 'meal-prep',
    [CANONICAL_EXPERIENCE_TYPES.EVENTS]: 'events',
    [CANONICAL_EXPERIENCE_TYPES.CULINARY]: 'culinary',
  };

  return mapping[experienceType] || experienceType;
}
