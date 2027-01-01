# Canonical Domain Contracts

## Canonical service identifiers

| Canonical database ID | Public website slug | Native ID |
| --- | --- | --- |
| `private-dining` | `private-dining` | `private-dining` |
| `meal-prep` | `meal-prep` | `meal-prep` |
| `events` | `events-celebrations` | `events` |
| `culinary` | `culinary-experiences` | `culinary` |

The canonical database ID is authoritative. Public slugs are presentation identifiers and must not replace canonical IDs in API or database records.

## Identity

Use the Supabase Auth UUID:

```text
auth.users.id
```

Customer profiles:

- Existing `profiles.id`
- Existing `customer_addresses.customer_id`

Chef, staff and administrator identities should reference the same profile identity model where appropriate, with separate role and publication entities.

## Service catalog

Proposed contract:

```text
experience_id
canonical_code
public_slug
display_name
questionnaire_contract_version
is_active
```

## Booking draft contract

```text
draft_id UUID
customer_id UUID nullable for anonymous draft
service_id enum
questionnaire_schema_version integer
service_answers jsonb
location_type enum
saved_address_id UUID nullable
preliminary_location jsonb nullable
matching_pathway enum
selected_chef_id UUID nullable
concierge_preferences jsonb nullable
source_platform enum
status enum
created_at timestamptz
updated_at timestamptz
revision integer
expires_at timestamptz nullable
```

Website draft IDs are not necessarily UUID today. Native draft IDs are strings. Database migration should create a new UUID and retain legacy identifiers as optional migration metadata.

## Structured answer contract

`service_answers` must be a versioned object keyed by stable fields, not arbitrary free-text-only answers.

Preserve native free-text answers separately:

- Dietary and allergy text
- Additional requests
- Cuisine or nutrition free text
- Concierge special requests
- Arrival instructions

Do not silently map free text into dropdown values.

## Status domains

Separate:

1. Booking status
2. Proposal status
3. Payment status
4. Fulfillment status
5. Service recovery status
6. Chef payout status

No oversized combined enum should represent all financial, operational and service states.

## Matching pathway

```text
marketplace
concierge
```

Chef eligibility must be server-verifiable. Unknown eligibility is unknown, not verified.
