# Backend Implementation Roadmap

## Phase 012B — Verify and reconcile infrastructure

1. Obtain production/deployed Supabase project details.
2. Inventory deployed tables, functions, policies and storage.
3. Compare deployed schema with the native migrations.
4. Verify the actual `profiles` table.
5. Reconcile existing environment project IDs without exposing secrets.
6. Decide whether the website and native app already share a Supabase project.

## Phase 012C — Shared contracts

1. Publish one authoritative service-ID contract.
2. Reconcile website and native questionnaire option lists.
3. Define typed draft and validated-request schemas.
4. Reconcile status enums and transition rules.
5. Define database RPC or API boundaries.
6. Add server-side validation functions.

## Phase 012D — Identity and saved addresses

1. Verify auth UUID and profile behavior.
2. Preserve existing address migrations.
3. Share profile/address operations safely through the server boundary.
4. Add website address selection only after server-side auth verification.

## Phase 012E — Chef and marketplace

1. Introduce verified chef and market tables.
2. Add experience eligibility.
3. Define publication and verification rules.
4. Remove static production chef records.
5. Keep development fixture IDs isolated.
6. Implement availability and location checks only after owner rules exist.

## Phase 012F — Draft and booking persistence

1. Reconcile local draft formats.
2. Add owner-controlled persistent drafts.
3. Implement cross-platform continuation only after privacy decisions.
4. Create server-authoritative booking requests.
5. Preserve incomplete-draft and validated-request separation.

## Phase 012G — Proposals and payments

1. Choose the payment provider or providers.
2. Implement proposal, revision and acceptance tables.
3. Store only provider references.
4. Implement deposit and balance reconciliation.
5. Add refunds and disputes after policy decisions.

## Phase 012H — Fulfillment

1. Add assignment and status entities.
2. Implement restricted tracking sessions.
3. Implement private finished-dish storage.
4. Capture customer satisfaction.
5. Define payout eligibility and dispute evidence.
6. Evaluate external gratuity integrations under provider rules.

## Validation gates

Before any implementation phase:

- Supabase project identity confirmed
- Migration history reconciled
- RLS behavior tested
- Environment names confirmed
- No secrets committed
- Website and native contracts reconciled
- Commercial decisions documented
- Owner acceptance recorded
