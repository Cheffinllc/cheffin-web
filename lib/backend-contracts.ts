/**
 * Cheffin Backend Contracts - Shared Interface Layer
 *
 * This provides authoritative type definitions and operation signatures
 * from the backend Supabase schema and shared booking operations.
 *
 * Database structure is maintained in: cheffin-backend/supabase/types/database.types.ts
 * Shared operations are in: cheffin-backend/src/lib/shared-booking-operations.ts
 */

// Minimal type stub for Database when full types aren't available
// Full types should be imported from backend when TypeScript module resolution is properly configured
/* eslint-disable @typescript-eslint/no-explicit-any */
export type Database = {
  public: {
    Tables: Record<string, { Row: Record<string, any>; Insert: Record<string, any>; Update: Record<string, any> }>;
    Views: Record<string, { Row: Record<string, any> }>;
    Functions: Record<string, { Args: Record<string, any>; Returns: any }>;
    Enums: Record<string, any>;
    CompositeTypes: Record<string, any>;
  };
  [key: string]: any;
};
/* eslint-enable @typescript-eslint/no-explicit-any */

// Canonical experience identifiers - preserve across all phases
export const EXPERIENCE_TYPES = {
  PRIVATE_DINING: 'private-dining',
  MEAL_PREP: 'meal-prep',
  EVENTS: 'events',
  CULINARY: 'culinary',
} as const;
