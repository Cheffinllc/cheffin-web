/**
 * AUTHENTICATION MODULE
 * Supabase Auth integration for website
 *
 * Provides:
 * - Sign up / registration
 * - Sign in / login
 * - Sign out / logout
 * - Password reset
 * - Session persistence
 */

import { getBrowserClient } from './supabase';

export type SignUpInput = {
  email: string;
  password: string;
};

export type SignInInput = {
  email: string;
  password: string;
};

export type SignUpResult = {
  success: boolean;
  error?: string;
  userId?: string;
};

export type SignInResult = {
  success: boolean;
  error?: string;
  user?: {
    id: string;
    email?: string;
  };
};

/**
 * Register a new customer
 * Creates auth user and profile automatically via Supabase trigger
 */
export async function signUp(input: SignUpInput): Promise<SignUpResult> {
  try {
    const client = getBrowserClient();
    const { data, error } = await client.auth.signUp({
      email: input.email,
      password: input.password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return {
      success: true,
      userId: data.user?.id,
    };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Sign up failed' };
  }
}

/**
 * Sign in customer
 * Establishes session and returns user info
 */
export async function signIn(input: SignInInput): Promise<SignInResult> {
  try {
    const client = getBrowserClient();
    const { data, error } = await client.auth.signInWithPassword({
      email: input.email,
      password: input.password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return {
      success: true,
      user: {
        id: data.user?.id || '',
        email: data.user?.email,
      },
    };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Sign in failed' };
  }
}

/**
 * Sign out customer
 * Clears session
 */
export async function signOut(): Promise<{ success: boolean; error?: string }> {
  try {
    const client = getBrowserClient();
    const { error } = await client.auth.signOut();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Sign out failed' };
  }
}

/**
 * Get current authenticated user
 */
export async function getCurrentUser() {
  try {
    const client = getBrowserClient();
    const { data: { user }, error } = await client.auth.getUser();

    if (error) {
      return { user: null, error: error.message };
    }

    return { user, error: null };
  } catch (err) {
    return { user: null, error: err instanceof Error ? err.message : 'Error fetching user' };
  }
}

/**
 * Request password reset email
 */
export async function requestPasswordReset(email: string): Promise<{ success: boolean; error?: string }> {
  try {
    const client = getBrowserClient();
    const { error } = await client.auth.resetPasswordForEmail(email);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Password reset request failed' };
  }
}

/**
 * Update password after reset
 */
export async function updatePassword(newPassword: string): Promise<{ success: boolean; error?: string }> {
  try {
    const client = getBrowserClient();
    const { error } = await client.auth.updateUser({ password: newPassword });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Password update failed' };
  }
}

/**
 * Listen for auth state changes
 */
export function onAuthStateChange(
  callback: (event: string, session: unknown) => void
) {
  try {
    const client = getBrowserClient();
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      callback(event, session);
    });

    return subscription;
  } catch (err) {
    console.error('Error setting up auth state listener:', err);
    return null;
  }
}
