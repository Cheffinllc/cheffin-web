# Open Architectural and Commercial Decisions

## Infrastructure

- Is the deployed Supabase project shared across the native app and website?
- Is `profiles` defined and complete in the deployed project?
- Are migrations already deployed beyond the inspected files?
- Are storage buckets currently configured?
- Is a separate staging environment required?
- Are existing chef records in a Supabase project or only static in app code?

## Identity

- Are all existing Supabase Auth UUIDs the same customer identity used by both platforms?
- Is concierge staff identity stored in the same profile system or a separate staff table?
- What role model is deployed today, if any?
- How are account deletion and orphaned records handled?

## Service and booking

- Exact mobile questionnaire option lists
- Exact website provisional option lists
- Minimum lead time
- Maximum guest and participant counts
- Preferred state-machine names
- Cancellation and rescheduling rules
- Draft retention period
- Cross-platform draft synchronization requirements

## Marketplace

- Chef verification requirements
- Chef publication requirements
- Market and service-area ownership
- Availability granularity
- Instant booking rules
- Capacity rules
- Diet suitability verification
- Review verification and moderation

## Concierge

- Concierge role and assignment ownership
- Consultation confirmation
- Communication channel integration
- Proposal collaboration behavior
- Priority semantics

## Commercial

Established:

- Hybrid pricing model
- Ingredients included
- Chef purchases ingredients
- Fixed event-based chef compensation
- 50 percent deposit after proposal acceptance
- Remaining balance before service according to agreed terms
- Optional gratuity
- Live tracking and finished-dish documentation

Not established:

- Platform commission
- Cancellation policy and fee
- Refund window
- Dispute window
- Payout timing
- Payout minimum or threshold
- Tax calculation responsibility
- External gratuity provider feasibility
- Venmo, Cash App or Zelle policy
- Chef compensation revisions

## Fulfillment

- Live tracking duration
- Location precision
- Arrival-confirmation authority
- Finished-dish photo count
- Customer satisfaction threshold
- Service recovery escalation
- Payout evidence minimum
- Retention period for photos and location events

## Privacy

- Retention periods for bookings and drafts
- Retention periods for location and photos
- Account deletion behavior
- Audit-log retention
- Support access scope
- Export requirements
