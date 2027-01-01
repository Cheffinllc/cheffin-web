/**
 * SAVED ADDRESSES MODULE
 * Supabase-backed customer address management
 *
 * Provides:
 * - Retrieve customer addresses
 * - Add address
 * - Update address
 * - Remove address
 * - Set default address
 */

import { getBrowserClient } from './supabase';

export type SavedAddress = {
  id: string;
  customer_id: string;
  label?: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country?: string;
  is_default?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type AddressInput = {
  label?: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country?: string;
};

/**
 * Get all addresses for authenticated customer
 */
export async function getCustomerAddresses(): Promise<{ data: SavedAddress[] | null; error?: string }> {
  try {
    const client = getBrowserClient();
    const { data: { user }, error: authError } = await client.auth.getUser();

    if (authError || !user) {
      return { data: null, error: 'Not authenticated' };
    }

    const { data, error } = await client
      .from('customer_addresses')
      .select('*')
      .eq('customer_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: data || [] };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Address retrieval failed' };
  }
}

/**
 * Add new address for authenticated customer
 */
export async function addCustomerAddress(address: AddressInput): Promise<{ data: SavedAddress | null; error?: string }> {
  try {
    const client = getBrowserClient();
    const { data: { user }, error: authError } = await client.auth.getUser();

    if (authError || !user) {
      return { data: null, error: 'Not authenticated' };
    }

    const { data, error } = await client
      .from('customer_addresses')
      .insert([{ customer_id: user.id, ...address }])
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message };
    }

    return { data };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Address addition failed' };
  }
}

/**
 * Update customer address
 */
export async function updateCustomerAddress(
  addressId: string,
  updates: Partial<Omit<AddressInput, 'id'>>
): Promise<{ data: SavedAddress | null; error?: string }> {
  try {
    const client = getBrowserClient();
    const { data: { user }, error: authError } = await client.auth.getUser();

    if (authError || !user) {
      return { data: null, error: 'Not authenticated' };
    }

    const { data, error } = await client
      .from('customer_addresses')
      .update(updates)
      .eq('id', addressId)
      .eq('customer_id', user.id)
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message };
    }

    return { data };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Address update failed' };
  }
}

/**
 * Delete customer address
 */
export async function deleteCustomerAddress(addressId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const client = getBrowserClient();
    const { data: { user }, error: authError } = await client.auth.getUser();

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' };
    }

    const { error } = await client
      .from('customer_addresses')
      .delete()
      .eq('id', addressId)
      .eq('customer_id', user.id);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Address deletion failed' };
  }
}

/**
 * Set an address as the default
 */
export async function setDefaultAddress(addressId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const client = getBrowserClient();
    const { data: { user }, error: authError } = await client.auth.getUser();

    if (authError || !user) {
      return { success: false, error: 'Not authenticated' };
    }

    // Clear all defaults for this customer
    const { error: clearError } = await client
      .from('customer_addresses')
      .update({ is_default: false })
      .eq('customer_id', user.id);

    if (clearError) {
      return { success: false, error: clearError.message };
    }

    // Set new default
    const { error: setError } = await client
      .from('customer_addresses')
      .update({ is_default: true })
      .eq('id', addressId)
      .eq('customer_id', user.id);

    if (setError) {
      return { success: false, error: setError.message };
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Default address setting failed' };
  }
}

/**
 * Get default address for customer
 */
export async function getDefaultAddress(): Promise<{ data: SavedAddress | null; error?: string }> {
  try {
    const client = getBrowserClient();
    const { data: { user }, error: authError } = await client.auth.getUser();

    if (authError || !user) {
      return { data: null, error: 'Not authenticated' };
    }

    const { data, error } = await client
      .from('customer_addresses')
      .select('*')
      .eq('customer_id', user.id)
      .eq('is_default', true)
      .single();

    if (error && error.code !== 'PGRST116') {
      // PGRST116 = no rows returned
      return { data: null, error: error.message };
    }

    return { data: data || null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Default address retrieval failed' };
  }
}
