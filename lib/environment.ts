/**
 * WEBSITE ENVIRONMENT CONFIGURATION
 * Next.js application environment setup supporting local and hosted backends
 *
 * This module provides:
 * - Environment validation
 * - Local vs. hosted configuration selection
 * - Safe configuration loading with public/private separation
 */

export type EnvironmentType = 'local' | 'staging' | 'production';

export interface WebsiteEnvironmentConfig {
  type: EnvironmentType;
  // Public environment variables (safe to expose to browser)
  public: {
    supabaseUrl: string;
    supabaseAnonKey: string;
  };
  // Private environment variables (server-only)
  private: {
    supabaseServiceRoleKey?: string;
  };
}

/**
 * Load environment configuration based on current deployment context
 * Fails fast with clear error messages if configuration is incomplete
 */
export function loadWebsiteEnvironmentConfig(): WebsiteEnvironmentConfig {
  // Determine environment type
  let type: EnvironmentType;
  if (process.env.NEXT_PUBLIC_USE_LOCAL_BACKEND === 'true') {
    type = 'local';
  } else if (process.env.NEXT_PUBLIC_DEPLOYMENT_ENV === 'staging') {
    type = 'staging';
  } else if (process.env.NEXT_PUBLIC_DEPLOYMENT_ENV === 'production') {
    type = 'production';
  } else {
    type = 'local'; // default to local for development
  }

  // Load configuration based on environment type
  if (type === 'local') {
    return loadLocalConfig();
  } else if (type === 'staging') {
    return loadStagingConfig();
  } else {
    return loadProductionConfig();
  }
}

/**
 * Local development environment configuration
 * Uses local Docker Supabase on developer's machine
 */
function loadLocalConfig(): WebsiteEnvironmentConfig {
  // Determine the backend host based on context (browser vs. server)
  const supabaseUrl = process.env.NEXT_PUBLIC_LOCAL_SUPABASE_URL || 'http://localhost:54321';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_LOCAL_SUPABASE_ANON_KEY;

  if (!supabaseAnonKey) {
    throw new Error(
      'Missing local Supabase configuration. Set NEXT_PUBLIC_LOCAL_SUPABASE_ANON_KEY'
    );
  }

  return {
    type: 'local',
    public: {
      supabaseUrl,
      supabaseAnonKey,
    },
    private: {
      supabaseServiceRoleKey: process.env.LOCAL_SUPABASE_SERVICE_ROLE_KEY,
    },
  };
}

/**
 * Staging environment configuration
 * Uses hosted Supabase staging project
 */
function loadStagingConfig(): WebsiteEnvironmentConfig {
  const supabaseUrl = process.env.NEXT_PUBLIC_STAGING_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_STAGING_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Missing staging Supabase configuration. ' +
      'Set NEXT_PUBLIC_STAGING_SUPABASE_URL and NEXT_PUBLIC_STAGING_SUPABASE_ANON_KEY'
    );
  }

  return {
    type: 'staging',
    public: {
      supabaseUrl,
      supabaseAnonKey,
    },
    private: {
      supabaseServiceRoleKey: process.env.STAGING_SUPABASE_SERVICE_ROLE_KEY,
    },
  };
}

/**
 * Production environment configuration
 * Uses hosted Supabase production project
 */
function loadProductionConfig(): WebsiteEnvironmentConfig {
  const supabaseUrl = process.env.NEXT_PUBLIC_PRODUCTION_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_PRODUCTION_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Missing production Supabase configuration. ' +
      'Set NEXT_PUBLIC_PRODUCTION_SUPABASE_URL and NEXT_PUBLIC_PRODUCTION_SUPABASE_ANON_KEY'
    );
  }

  return {
    type: 'production',
    public: {
      supabaseUrl,
      supabaseAnonKey,
    },
    private: {
      supabaseServiceRoleKey: process.env.PRODUCTION_SUPABASE_SERVICE_ROLE_KEY,
    },
  };
}

// Export singleton instance
let cachedConfig: WebsiteEnvironmentConfig | null = null;

export function getWebsiteEnvironmentConfig(): WebsiteEnvironmentConfig {
  if (!cachedConfig) {
    cachedConfig = loadWebsiteEnvironmentConfig();
  }
  return cachedConfig;
}
