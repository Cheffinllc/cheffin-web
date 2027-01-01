/**
 * CUSTOMER PROFILE MODULE
 * Supabase-backed customer profile operations
 *
 * Provides:
 * - Retrieve customer profile
 * - Update customer profile
 * - Profile automatic creation on signup via database trigger
 */

import { getBrowserClient } from './supabase';

export type CustomerProfile = {
  id: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  created_at: string;
  updated_at: string;
};

export type ProfileUpdateInput = {
  firstName?: string;
  lastName?: string;
  phone?: string;
  city?: string;
  state?: string;
  country?: string;
};

/**
 * Get current authenticated customer's profile
 */
export async function getCustomerProfile(): Promise<CustomerProfile | null> {
  try {
    const client = getBrowserClient();
    const { data: { user }, error: authError } = await client.auth.getUser();

    if (authError || !user) {
      return null;
    }

    const { data, error } = await client
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      console.error('Profile retrieval error:', error.message);
      return null;
    }

    return data as CustomerProfile;
  } catch (err) {
    console.error('Profile retrieval failed:', err);
    return null;
  }
}

/**
 * Update authenticated customer's profile
 */
export async function updateCustomerProfile(updates: ProfileUpdateInput): Promise<void> {
  try {
    const client = getBrowserClient();
    const { data: { user }, error: authError } = await client.auth.getUser();

    if (authError || !user) {
      throw new Error('Not authenticated');
    }

    // Map camelCase to snake_case for database
    const dbUpdates = {
      first_name: updates.firstName,
      last_name: updates.lastName,
      phone: updates.phone,
      city: updates.city,
      state: updates.state,
      country: updates.country,
    };

    const { error } = await client
      .from('profiles')
      .update(dbUpdates)
      .eq('id', user.id);

    if (error) {
      throw new Error(error.message);
    }
  } catch (err) {
    throw err instanceof Error ? err : new Error('Profile update failed');
  }
}

/**
 * Check if profile exists for user
 */
export async function checkProfileExists(userId: string): Promise<boolean> {
  try {
    const client = getBrowserClient();
    const { data, error } = await client
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .single();

    return !error && !!data;
  } catch {
    return false;
  }
}
