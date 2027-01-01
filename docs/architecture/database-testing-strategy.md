# Database Testing Strategy

## Test environments

Use synthetic data in:

- An isolated local database
- A disposable Supabase test project if owner-approved
- CI ephemeral database instances

Do not run destructive or read verification against production.

## Clean initialization

Test:

- Repeated clean database creation
- Migration ordering
- Baseline compatibility
- Profile creation behavior
- Address trigger behavior
- Default-address RPC behavior
- Service and chef seed data
- Required extensions and functions

## Existing schema compatibility

Test:

- Supabase Auth UUID sign-in
- Profile lookup
- Profile update restrictions
- Address CRUD
- One default address
- Address deletion and reassignment
- RLS as anon and authenticated users

## Customer isolation

Test:

- Customer A cannot read Customer B drafts
- Customer A cannot update Customer B drafts
- Customer A cannot read Customer B bookings
- Customer A cannot read Customer B addresses
- Anonymous users cannot read private drafts or bookings

## Chef isolation

Test:

- Chefs cannot read unrelated customers
- Chefs read only assigned booking data
- Chefs cannot elevate their own role
- Publication and verification restrict public data
- Demo chefs are excluded from production tests

## Staff privilege enforcement

Test:

- Concierge staff cannot assign themselves administrator privileges
- Administrators cannot bypass server audit requirements
- Customers cannot set staff or role fields
- RPC calls validate caller identity

## Booking draft tests

Test:

- Partial draft creation
- Revision updates
- Concurrent draft writes
- Expired drafts
- Owner mismatch
- Experience switching
- Location switching
- Chef removal
- Matching-pathway switching
- Submission snapshots

## Status transitions

Test invalid transitions for:

- Draft to proposal
- Proposal accepted without deposit
- Confirmed before accepted proposal
- Fulfillment without chef assignment
- Payout without eligible evidence
- Cancelled booking revival

## Cross-platform contracts

Test shared:

- Canonical service IDs
- Public slug mapping
- Location shape
- Answer schema version
- Native free-text preservation
- Selected chef ID
- Matching pathway
- Customer UUID
- Source platform

## Synthetic data

Use synthetic names, addresses, booking IDs and auth users. Never copy production personal records into test environments.
