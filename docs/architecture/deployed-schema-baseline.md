# Deployed Schema Baseline

## Verification status

**Unverified against a live database.** The native repository provides source, environment variable names and migration files, but no Supabase CLI, Docker, project-link configuration or read-only database connection was available locally.

No actual customer records or authentication records were accessed.

## Native repository evidence

- Supabase URL variable: `EXPO_PUBLIC_SUPABASE_URL`
- Publishable key variable: `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- Supabase client: `@supabase/supabase-js`
- Native app queries `profiles` and `customer_addresses`
- Native app tests the `chefs` table in a read-only connection test
- Migration history includes profile permissions and saved-address migrations

## Tables established by inspected migration text

### `public.customer_addresses`

Key fields:

- `id`
- `customer_id`
- `address_type`
- `custom_label`
- `nickname`
- `address_line_1`
- `address_line_2`
- `city`
- `state`
- `postal_code`
- `country`
- `arrival_instructions`
- `is_default`
- `created_at`
- `updated_at`

Constraints include address type, custom label, nickname, address-line, city, postal and arrival-instruction limits.

Primary key: `id`

Foreign key: `customer_id -> auth.users(id)`

One-default index: unique partial index on `(customer_id)` where `is_default = true`

RLS: enabled

Customer policies provide select, insert, update and delete only for matching `auth.uid()`.

Triggers and RPC:

- Address update timestamp trigger
- Address change advisory lock function
- First-address default trigger
- Deleted-default reassignment trigger
- `set_default_customer_address(uuid)` SECURER DEFINER RPC

### `public.profiles`

Referenced by source but the complete schema was not available. The profile provider expects:

- `id`
- `first_name`
- `last_name`
- `phone`
- `avatar_url`
- `city`
- `state`
- `country`
- `created_at`
- `updated_at`

Migration 002 revokes authenticated `UPDATE` permission on `avatar_url`. The complete profile migration and profile creation trigger are not present in the inspected files.

### Missing from inspected source

No migrations or source evidence were found for:

- Chef profile tables
- Experience catalog tables
- Service market tables
- Booking tables
- Proposal tables
- Payment tables
- Fulfillment tables
- Tracking tables
- Payout tables
- Storage buckets or storage policies
- Generated database types

## Schema snapshot blocker

Local tools are unavailable:

- Supabase CLI: not installed or not on PATH
- Docker: not installed or not on PATH
- Supabase CLI config: no `supabase/config.toml` found
- Linked project config: not found
- Local database: not configured
- Migration history: migration files exist locally, but deployed history is unknown

## Owner authorization steps

The owner should do one of the following:

1. Approve a one-time read-only inspection connection using a dedicated database role or existing authorized CLI login.
2. Or export a schema-only snapshot from the Supabase Dashboard or SQL editor and place it in a secure location for the audit.

The owner must not paste passwords, access tokens, service-role keys or connection strings into this conversation.

No actual customer rows should be exported.

## Safe owner-provided authorization options

The owner may approve one of these safe routes:

1. Install the Supabase CLI and Docker locally, then install and run a project-specific read-only schema inspection.
2. Use an existing Supabase Dashboard login to export schema metadata without row data.
3. Provide a read-only Postgres role and a separately stored environment for CLI connection.

No credential values need to be shared in chat.
