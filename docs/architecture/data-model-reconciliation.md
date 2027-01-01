# Data Model Reconciliation

## Website model

The website uses:

| Area | Authoritative proposal |
| --- | --- |
| Experience | Canonical `private-dining`, `meal-prep`, `events`, `culinary` |
| Public route | `private-dining`, `meal-prep`, `events-celebrations`, `culinary-experiences` |
| Draft | `draftId`, contract version, experience, service answers, location, matching, timestamps and stage |
| Location | Preliminary location, saved address reference or temporary address |
| Matching | Marketplace or concierge union |
| Chef | Identifier plus eligibility/market information |
| Budget | Customer preference, represented by a typed preference rather than a quote |

## Native application model

The native application uses:

| Area | Existing model |
| --- | --- |
| Experience | `private-dining`, `meal-prep`, `events`, `culinary` |
| Draft | `id`, `customerId`, `experience`, string-answer dictionary, location and timestamps |
| Location | Saved or temporary full address |
| Matching | Marketplace and concierge routes |
| Chef | Static demo `Chef` records with service areas, experience IDs and starting prices |
| Booking | Local status, channel, mode, payment status and demo pricing |
| Concierge | Local preferences and requested/assigned/status fields |

## Existing database model

Verified by migration text:

| Entity | Status |
| --- | --- |
| Supabase Auth users | Authoritative customer identity |
| `profiles` | Referenced by native auth provider; schema unavailable |
| `customer_addresses` | Migrated with RLS, ownership constraints and default-address RPC |
| Chef tables | Not found |
| Booking tables | Not found |
| Proposal tables | Not found |
| Payment tables | Not found |
| Fulfillment tables | Not found |
| Storage buckets | Not found |

## Conflict matrix

| Domain | Website | Native | Existing database | Recommendation |
| --- | --- | --- | --- | --- |
| Service identifiers | Four canonical IDs + public slugs | Four canonical IDs | Unknown | Retain four canonical IDs; public slugs remain route-only |
| Customer identity | Anonymous/in-memory draft; future Supabase auth UUID | Supabase Auth UUID; profile by UUID | Supabase Auth plus `profiles` expected | Supabase Auth UUID is authoritative |
| Booking draft | Typed discriminated answers | String answer dictionary | No booking table found | Migrate to typed structured draft with server JSON validation |
| Location | Preliminary or full/saved union | Saved or full temporary union | `customer_addresses` | Add preliminary location fields to booking draft; retain full address for fulfillment |
| Chef | External replaceable fixture/source contract | Static demo chef constants | No chef migration found | Database-backed verified chef profile and eligibility tables |
| Matching | Marketplace or concierge union | Route-based marketplace/concierge flow | No matching migration found | Share pathway enum and server-authoritative route state |
| Booking status | Draft/ready/validated | Local demo status union | No migration found | Use a database state machine owned by server |
| Pricing | Preference plus commercial config | Demo estimate with starting prices | No migration found | Never treat demo prices or client estimates as proposals |
| Address ownership | Saved-address reference prepared | Supabase address CRUD | RLS and function implemented | Preserve existing migrations and extend without replacement |
| Concierge | Typed preferences | Involvement, priority, channel and text | No migration found | Reconcile into a shared concierge preferences contract |

## Migration implications

1. Do not create replacement customer, profile or address structures.
2. Preserve existing address RLS and ownership constraints.
3. Add a canonical experience lookup or check constraint.
4. Add database-backed draft, booking and proposal entities without breaking local drafts.
5. Migrate static chef records only after verification and explicit publication decisions.
6. Introduce status transitions server-side rather than relying on client string values.
7. Add server-side availability, location, capacity and eligibility validation.

## Recommended authoritative model

- Customer identity: Supabase Auth UUID
- Profile: existing `profiles`
- Saved location: existing `customer_addresses`
- Experience: canonical enum
- Chef: database entity
- Draft: database or server-synchronized entity only in a future phase
- Booking: database entity
- Proposal: database entity
- Payment: provider reference and reconciled ledger entry
- Fulfillment: separate status, evidence and audit entities

## Outstanding owner decisions

- Exact public and mobile service option lists
- Minimum lead times and maximum guest counts
- Cancellation, reschedule and dispute windows
- Platform commission
- Chef payout timing
- External gratuity provider acceptance
- Proposal and revision rules
- Whether availability is chef-managed or venue-managed
