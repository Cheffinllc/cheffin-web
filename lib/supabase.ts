/**
 * WEBSITE SUPABASE CLIENT
 * Next.js browser and server client initialization
 *
 * This module provides:
 * - Browser-side Supabase client for auth and real-time features
 * - Server-side Supabase client for protected operations
 * - Environment-aware configuration (local vs. hosted)
 * - Session persistence
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from '@cheffin-backend/shared-contracts';
import { getWebsiteEnvironmentConfig } from './environment';

// Browser client - initialized on first use
let browserClient: ReturnType<typeof createClient<Database>> | null = null;

/**
 * Get or create browser-side Supabase client
 * Used for authentication and real-time subscriptions
 */
export function getBrowserClient() {
  if (typeof window === 'undefined') {
    throw new Error('getBrowserClient() can only be called in browser context');
  }

  if (!browserClient) {
    const config = getWebsiteEnvironmentConfig();

    browserClient = createClient<Database>(
      config.public.supabaseUrl,
      config.public.supabaseAnonKey,
      {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
        },
      }
    );
  }

  return browserClient;
}

// Server client - initialized on first use
let serverClient: ReturnType<typeof createClient<Database>> | null = null;

/**
 * Get or create server-side Supabase client
 * Used for protected server operations (requires service role key)
 * Only available in Node.js environment
 */
export function getServerClient() {
  if (typeof window !== 'undefined') {
    throw new Error('getServerClient() can only be called in Node.js environment');
  }

  if (!serverClient) {
    const config = getWebsiteEnvironmentConfig();

    if (!config.private.supabaseServiceRoleKey) {
      throw new Error(
        'Server-side operations require service role key. ' +
        'Configure SUPABASE_SERVICE_ROLE_KEY in .env.local'
      );
    }

    serverClient = createClient<Database>(
      config.public.supabaseUrl,
      config.private.supabaseServiceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );
  }

  return serverClient;
}

/**
 * Test browser client connectivity to Supabase
 * Run this to verify local/hosted configuration
 */
export async function testBrowserConnection(): Promise<{
  success: boolean;
  environment: string;
  error?: string;
}> {
  if (typeof window === 'undefined') {
    return { success: false, environment: 'server', error: 'Must run in browser' };
  }

  try {
    const config = getWebsiteEnvironmentConfig();
    const client = getBrowserClient();

    // Simple health check - fetch anonymous user
    const { error } = await client.auth.getUser();

    if (error && error.message !== 'Auth session missing!') {
      return {
        success: false,
        environment: config.type,
        error: `Connection failed: ${error.message}`,
      };
    }

    return {
      success: true,
      environment: config.type,
    };
  } catch (err) {
    return {
      success: false,
      environment: 'unknown',
      error: err instanceof Error ? err.message : 'Unknown error',
    };
  }
}
