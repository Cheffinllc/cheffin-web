# Proposed Database Schema

## Status

Proposed only. No migration or database resource is created in this audit.

## Core identity and access

```mermaid
erDiagram
  auth_users ||--o| profiles : has
  auth_users ||--o{ customer_addresses : owns
  profiles ||--o| chefs : "may become"
  profiles ||--o{ staff_roles : has
```

### Existing

- `auth.users`
- `profiles`
- `customer_addresses`

### Proposed additions

- `roles`
- `staff_roles`
- `chef_profiles`
- `chef_verifications`
- `chef_publications`

## Marketplace

```mermaid
erDiagram
  experiences ||--o{ chef_experience_eligibility : supports
  chefs ||--o{ chef_experience_eligibility : eligible
  chefs ||--o{ chef_service_markets : serves
  service_markets ||--o{ chef_service_markets : includes
  chefs ||--o{ chef_availability : declares
  chefs ||--o{ chef_portfolio_assets : publishes
  customers ||--o{ reviews : writes
```

Proposed:

- `experiences`
- `service_markets`
- `chefs`
- `chef_experience_eligibility`
- `chef_service_markets`
- `chef_availability`
- `chef_portfolios`
- `chef_portfolio_assets`
- `reviews`

`chefs` must not be inferred from static demo records. Demo IDs and data remain outside production tables unless explicitly migrated.

## Booking and matching

```mermaid
erDiagram
  customers ||--o{ booking_drafts : starts
  booking_drafts ||--o| bookings : becomes
  experiences ||--o{ bookings : categorizes
  bookings ||--o| marketplace_selections : uses
  bookings ||--o| concierge_requests : uses
  bookings }o--o| chefs : "preferred or assigned"
```

Proposed:

- `booking_drafts`
- `booking_answers`
- `booking_locations`
- `bookings`
- `marketplace_selections`
- `concierge_requests`
- `concierge_preferences`
- `booking_status_history`
- `selected_chefs`

## Proposal and commercial lifecycle

```mermaid
erDiagram
  bookings ||--o{ proposals : receives
  proposals ||--o{ proposal_revisions : contains
  proposals ||--o| proposal_acceptances : accepts
  bookings ||--o{ payments : reconciles
  payments }o--|| payment_providers : "references"
  bookings ||--o{ ledger_entries : records
```

Proposed:

- `proposals`
- `proposal_items`
- `proposal_revisions`
- `proposal_acceptances`
- `payments`
- `payment_provider_references`
- `customer_deposits`
- `balances`
- `refunds`
- `disputes`
- `gratuities`
- `chef_compensation`
- `payouts`
- `payout_evidence`
- `ledger_entries`

Payment card details must remain in the approved external payment provider. The database stores provider references and reconciliation state only.

## Fulfillment

```mermaid
erDiagram
  bookings ||--o| assignments : receives
  assignments ||--o{ tracking_sessions : tracks
  assignments ||--o{ service_events : records
  assignments ||--o{ finished_dish_photos : documents
  assignments ||--o| customer_satisfaction : collects
  assignments ||--o| payout_eligibility : determines
```

Proposed:

- `chef_assignments`
- `tracking_sessions`
- `location_tracking_events`
- `service_events`
- `arrival_confirmations`
- `finished_dish_photos`
- `customer_satisfaction`
- `service_recovery`
- `payout_eligibility`
- `payout_evidence`

Restricted location events and service photos require private storage and tightly scoped access.

## Commercial baseline

Existing and proposed shared constants:

- USD launch currency
- Hybrid marketplace/concierge model
- Ingredients included in agreed service price
- Chef procures ingredients
- Fixed event-based chef compensation baseline
- 50 percent customer deposit upon accepted proposal
- Remaining balance before service according to agreed terms
- Optional gratuity
- Payout evidence requirements

Unapproved values must remain unconfigured:

- Commission percentage
- Cancellation fee
- Refund window
- Payout schedule
- Dispute window
- Minimum lead time
- Maximum guest counts
