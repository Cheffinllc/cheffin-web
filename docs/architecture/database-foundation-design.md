# Database Foundation Design

## Scope

Initial foundation entities:

1. Existing identity and profile compatibility
2. Service catalog
3. Geographic service markets
4. Chef profiles
5. Chef service capabilities
6. Chef market eligibility
7. Chef verification/publication state
8. Persistent booking drafts
9. Versioned booking answers
10. Marketplace and concierge preferences
11. Booking requests
12. Booking status history

## `service_catalog`

Purpose: canonical service definitions.

Columns:

- `id uuid`
- `canonical_code text`
- `public_slug text`
- `display_name text`
- `questionnaire_contract_version integer`
- `is_active boolean`
- `created_at`
- `updated_at`

Keys:

- Primary: `id`
- Unique: `canonical_code`
- Unique: `public_slug`

## `service_markets`

Purpose: geographic markets.

Columns:

- `id uuid`
- `canonical_code text`
- `display_name text`
- `region_code text nullable`
- `country_code text`
- `is_active boolean`
- timestamps

## `chef_profiles`

Purpose: verified, publishable chef records.

Columns:

- `id uuid`
- `auth_user_id uuid nullable`
- `profile_id uuid nullable`
- `display_name`
- `publication_status`
- `verification_status`
- `relationship_type`
- `service_radius_km`
- `location_label`
- timestamps

Ownership:

- Public read only for verified published profiles
- Chef read/write only for own editable fields
- Admin/concierge access controlled separately

## `chef_service_capabilities`

Purpose: experience eligibility.

Columns:

- `chef_id`
- `service_id`
- `is_enabled`
- timestamps

Constraints:

- Unique `(chef_id, service_id)`
- Foreign keys to chef and service entities

## `chef_service_markets`

Purpose: market eligibility.

Columns:

- `chef_id`
- `market_id`
- `eligibility_status`
- timestamps

## `booking_drafts`

Purpose: persisted incomplete or validated drafts.

Columns:

- `id uuid`
- `customer_id uuid nullable`
- `anonymous_session_id uuid nullable`
- `service_id`
- `questionnaire_schema_version integer`
- `matching_pathway`
- `selected_chef_id uuid nullable`
- `location_type`
- `preliminary_location jsonb nullable`
- `saved_address_id uuid nullable`
- `status`
- `revision integer`
- `expires_at`
- timestamps

An anonymous draft must never expose sensitive answers through a public URL. Its continuation token must be separate from the answer data and bound to a secure browser session or server-issued continuation mechanism.

RLS:

- Customers read/update own drafts
- Anonymous continuation requires a server-controlled unguessable token and no public answer exposure
- Chefs and concierge staff do not read drafts before assignment

## `booking_answer_versions`

Purpose: structured versioned answers.

Columns:

- `draft_id`
- `answer_schema_version`
- `answer_key`
- `answer_value jsonb`
- `is_sensitive boolean`
- timestamps

This avoids an unstructured answer dictionary and supports future migrations.

## `booking_requests`

Purpose: server-validated request state.

Columns:

- `id uuid`
- `draft_id`
- `customer_id`
- `service_id`
- `matching_pathway`
- `selected_chef_id nullable`
- `location_snapshot jsonb`
- `answer_snapshot jsonb`
- `source_platform`
- `status`
- timestamps

Draft snapshots prevent later draft edits from silently changing a submitted request.

## `booking_status_history`

Purpose: server-authoritative transition audit.

Columns:

- `id`
- `booking_id`
- `from_status`
- `to_status`
- `actor_type`
- `actor_id nullable`
- `reason nullable`
- `created_at`

## `concierge_preferences`

Purpose: concierge matching preferences.

Columns:

- `booking_id`
- `involvement`
- `priority_areas jsonb`
- `communication_channel`
- `special_requests`
- timestamps
