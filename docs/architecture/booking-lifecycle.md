# Shared Booking Lifecycle

## Lifecycle overview

```mermaid
flowchart TD
  Draft["Draft"] --> Validate["Incomplete or Validated"]
  Validate --> Matching["Matching Choice"]
  Matching --> Marketplace["Marketplace Selection"]
  Matching --> Concierge["Concierge Request"]
  Marketplace --> Request["Submitted Booking Request"]
  Concierge --> Request
  Request --> Review["Server Eligibility and Commercial Review"]
  Review --> Proposal["Proposal Sent"]
  Proposal --> Accepted["Proposal Accepted"]
  Accepted --> Deposit["Deposit Required"]
  Deposit --> Confirmed["Confirmed"]
  Confirmed --> Preparation["Preparation"]
  Preparation --> Balance["Remaining Balance Before Service"]
  Balance --> Travel["Chef En Route"]
  Travel --> Arrival["Arrival Confirmed"]
  Arrival --> Service["In Service"]
  Service --> Photos["Finished-Dish Proof"]
  Photos --> Satisfaction["Customer Satisfaction"]
  Satisfaction --> Payout["Payout Eligibility Review"]
  Payout --> Complete["Completed"]
```

## Draft state

Both platforms must distinguish incomplete drafts from validated requests.

Allowed draft behavior:

- Save partial answers
- Preserve compatible answers when switching experience
- Replace incompatible experience-specific answers
- Preserve matching choices while switching paths
- Remove or change selected chefs
- Reset a draft explicitly
- Reject stale or owner-mismatched drafts

No sensitive questionnaire data should be placed in URLs or browser storage by the website or mobile application.

## Marketplace pathway

1. Complete a validated questionnaire.
2. Filter published chefs by canonical experience eligibility.
3. Apply a verified service market when known.
4. Select a preferred chef without representing availability or assignment.
5. Submit a validated booking request for server review.

Unknown eligibility must remain unknown. Demo records must never appear in production.

## Concierge pathway

1. Complete a validated questionnaire.
2. Capture involvement, priorities, communication channel and special requests.
3. Submit a validated concierge request.
4. Assign a concierge only through server-authoritative workflow.
5. Curate chef, proposal and payment states through explicit lifecycle transitions.

## Proposal lifecycle

```mermaid
stateDiagram-v2
  Draft --> Requested
  Requested --> UnderReview
  UnderReview --> ProposalSent
  UnderReview --> Declined
  ProposalSent --> ProposalRevision
  ProposalRevision --> ProposalSent
  ProposalSent --> ProposalAccepted
  ProposalAccepted --> AwaitingDeposit
  AwaitingDeposit --> Confirmed
  Confirmed --> InPreparation
  InPreparation --> InProgress
  InProgress --> Completed
  Requested --> Cancelled
  UnderReview --> Cancelled
  ProposalSent --> Cancelled
  Confirmed --> Cancelled
```

Cancellation, rescheduling and dispute transitions require owner-approved rules and server validation.

## Fulfillment and payout

Suggested server-authoritative milestones:

- Confirmed
- Chef assigned
- Preparation started
- En route
- Arrival confirmed
- Service started
- Finished-dish photos submitted
- Customer satisfaction captured
- Remaining balance reconciled
- Payout eligibility evaluated
- Payout executed externally

Finished-dish photographs and live location events must remain restricted and time-bounded.

## Commercial checkpoints

- 50 percent deposit upon accepted proposal
- Remaining balance before service according to agreed terms
- Optional gratuity
- Fixed chef compensation baseline
- Ingredients included in agreed service price
- Chef procures ingredients
- Payout eligibility requires service documentation and satisfaction workflow

Routine remaining-balance collection is not placed after service completion.
