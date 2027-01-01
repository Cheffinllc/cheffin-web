# Security and Access Architecture

## Identity

Supabase Auth user UUID is the canonical customer identity. Existing `profiles` and `customer_addresses` ownership must be retained. The website must not create replacement customer or address stores.

## Roles

The proposed role model:

- Customer
- Chef
- Concierge
- Administrator
- Finance/reconciliation role
- Support/recovery role

Roles must be server-authoritative and stored separately from mutable profile fields. Client routes must not establish authorization.

## RLS baseline

### Customers

- Read and update only their own profile.
- Read, create, update and delete only their own addresses.
- Read only their own drafts and booking records.
- Read accepted proposals and payment status applicable to their booking.
- Read no other customer's sensitive location or service evidence.

### Chefs

- Read only assigned or legitimately discoverable public profiles.
- Read assigned booking facts required for fulfillment.
- Never receive private customer data outside assignment scope.
- Upload restricted finished-dish evidence only for assigned work.
- Read eligibility and payout state only for their own account.

### Concierge personnel

- Read only assigned customer/booking records.
- Write only authorized concierge preference and status fields.
- Not bypass server-side assignment or proposal approvals.

### Administrators

- Access is audited and least-privileged.
- Sensitive location and service evidence require explicit role and purpose.
- Database-level service-role access is server-only and never exposed to clients.

## Address security

The existing `customer_addresses` migration provides:

- Ownership constraint to `auth.uid()`
- RLS for customer CRUD
- One default address per customer
- Default-address RPC
- Trigger locking and timestamp maintenance
- Revocation of broad table privileges

This audit recommends retaining these patterns and verifying deployed behavior before sharing it with the website.

## Private location and tracking

Live location must be:

- Enabled only during an authorized service window
- Visible only to the assigned customer, chef and authorized concierge personnel
- Automatically expired
- Access-controlled through RLS and signed or scoped access
- Never stored in browser URL parameters or localStorage

## Service documentation

Finished-dish photographs and service evidence must:

- Use private Supabase Storage buckets
- Use scoped object paths tied to booking and assignment IDs
- Restrict reads and writes
- Retain audit metadata
- Enter payout eligibility workflow only after server validation

## Payment security

Payment card details must not enter Cheffin Postgres or application logs. The database stores provider references, status, amounts and reconciliation evidence only.

## Audit and retention

Add server-side audit records for:

- Authentication-sensitive profile changes
- Address changes
- Matching and chef-selection changes
- Status transitions
- Proposal revisions
- Payment reconciliation
- Refunds and disputes
- Location tracking sessions
- Service evidence uploads
- Payout eligibility decisions

Retention periods and account-deletion behavior remain owner decisions and should be documented before implementation.
