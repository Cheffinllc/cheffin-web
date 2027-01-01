# Shared Platform Architecture Audit

## Phase

Phase 012A is a read-only reconciliation audit. It does not verify a live Supabase project, execute migrations, modify infrastructure or change application behavior.

## Repository locations

- Website: `cheffin-web` repository
- Native application: `cheffin-mobile` repository
- Website remote: `https://github.com/Cheffinllc/cheffin-web.git`
- Native remote: `https://github.com/Cheffinllc/cheffin-mobile.git`

## Existing website architecture

The website is Next.js 16.5.3 with React 19.3.1 and TypeScript. It currently uses:

- App Router routes for experiences, chef discovery, concierge and booking
- A typed, public-slug-to-canonical-experience mapping
- Discriminated union booking answers
- A runtime-only `BookingDraft` and in-memory draft store
- A local development-only chef fixture
- A local application launch/promotion configuration
- Framework-independent validation functions
- No live Supabase client, migrations or booking API implementation

The website currently has no production chef source and excludes the development fixture outside development mode.

## Existing native architecture

The native application is Expo 58.1.0, Expo Router 58.0.33 and React Native 0.88.1. It uses:

- `@supabase/supabase-js` for authentication and data access
- Expo AsyncStorage for persisted Supabase authentication
- React context providers for authentication, addresses and booking drafts
- Expo Router file-based routes
- Static TypeScript chef records used as demo data
- Static, local booking and concierge request construction
- No database-backed booking, proposal, payment or fulfillment implementation found

The native environment variable names are `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Values were not inspected or reproduced.

## Existing Supabase infrastructure

The native repository contains four migration files:

1. `001_initial_schema.sql` is zero bytes and provides no inspected table definitions.
2. `002_profile_permissions.sql` revokes authenticated avatar updates.
3. `003_customer_addresses.sql` creates `customer_addresses`, constraints, indexes, RLS and grants.
4. `004_default_address_management.sql` adds address-locking, default-address triggers and a secure default-address RPC.

The native source also expects an existing `profiles` table and `auth.users` identities, but no complete deployed schema or generated database types are present in the inspected repository. Production schema, deployed RLS and migration history remain unverified.

## Intended shared platform

```mermaid
flowchart LR
  Website["Next.js Website"] --> API["Shared Server/API Boundary"]
  Mobile["Expo Mobile App"] --> API
  API --> Supabase["Supabase Auth + Postgres"]
  Supabase --> Profiles["Customer/Chef Profiles"]
  Supabase --> Addresses["Customer Addresses"]
  Supabase --> Booking["Booking and Proposals"]
  Supabase --> Fulfillment["Fulfillment and Payout Evidence"]
  Supabase --> Storage["Restricted Storage"]
```

## Audit conclusions

The mobile repository is farther along on authentication and saved addresses. The website has a more complete proposed booking domain and stronger distinction between draft and validated request states.

No evidence currently supports a single existing authoritative booking database. The current implementations should not be treated as connected or synchronized: drafts are local, and chef records are static in both applications.

## Major reconciliation needs

- Adopt the Supabase Auth UUID as the shared customer identity.
- Preserve `customer_addresses` ownership and RLS.
- Canonicalize experience IDs as `private-dining`, `meal-prep`, `events` and `culinary`.
- Preserve public website slugs as presentation routes, not database identifiers.
- Consolidate mobile and website draft models.
- Retain only verified backend chef records for production.
- Create server-authoritative lifecycle and commercial validation.
- Add proposal, payment, fulfillment, tracking and storage models only after owner decisions.

## Deferred website acceptance items

The README must continue documenting:

- Booking wordmark/headline alignment remains visually unresolved.
- Progress visibility and initial viewport positioning need final verification.
- Genuine marketplace chef-selection-to-unified-review verification remains outstanding.
- Authentic native screenshots must replace illustrative concepts.
- Open Graph metadata-base configuration requires production refinement.
