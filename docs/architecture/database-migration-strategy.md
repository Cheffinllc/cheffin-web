# Database Migration Strategy

## Missing initial migration

The native commit that established Supabase connectivity also introduced an empty `001_initial_schema.sql`. Repository history shows no visible SQL schema origin in that migration.

Therefore:

- The origin cannot be established conclusively.
- It should not be overwritten.
- It should not be treated as an applied baseline unless deployed history confirms it.
- It should not be modified in place during implementation.

The likely origins are manual dashboard setup or another migration mechanism, but that is not established by repository evidence.

## Baseline strategy

Use a non-destructive, add-only migration sequence:

1. Obtain a deployed schema snapshot.
2. Reconcile it against the migration files.
3. Mark baseline relationships in the migration plan.
4. Add foundation migrations only after existing objects are confirmed.
5. Use `IF NOT EXISTS` only where safely reconcilable.
6. Add constraints in validated steps rather than breaking existing records.
7. Backfill canonical values only from verified mappings.
8. Preserve legacy values where no canonical mapping is available.

Do not repair migration history by deleting or rewriting existing applied migrations.

## Separate environments

Recommended:

- One production project
- One isolated development project
- One isolated testing project

No additional production projects should be created.

## Migration sequence

```mermaid
flowchart TD
  Snapshot["Schema snapshot"] --> Baseline["Baseline reconciliation"]
  Baseline --> Auth["Auth/profile compatibility"]
  Auth --> Catalog["Service and market catalog"]
  Catalog --> Chef["Chef foundation"]
  Chef --> Draft["Persistent draft foundation"]
  Draft --> Booking["Booking request foundation"]
  Booking --> Test["Synthetic migration tests"]
  Test --> Deploy["Owner-approved deployment"]
```

Foundation migrations should be limited to:

- Identity compatibility
- Profile compatibility
- Services
- Markets
- Chef profiles
- Chef capabilities
- Chef market eligibility
- Verification/publication state
- Booking drafts
- Versioned answers
- Booking locations
- Matching preferences
- Booking requests
- Booking status history

Proposal, payment, fulfillment and payout tables are future dependencies unless explicitly required for a migration dependency.

## Migration compatibility rules

- Preserve existing UUID customer identities.
- Preserve existing profile rows.
- Preserve existing address rows.
- Do not alter existing address RLS until deployed behavior is verified.
- Preserve public route slugs.
- Use canonical experience IDs in new columns and constraints.
- Add legacy mapping metadata where needed.
- Keep demo chef records out of production migrations.
- Use synthetic data only in tests.

## Concurrency

Booking drafts require optimistic concurrency:

- `revision` integer
- `updated_at`
- conditional update by draft ID and revision
- server-authoritative conflict response

Concurrent writes must not silently overwrite answers.
