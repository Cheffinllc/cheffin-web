# Cheffin

The Cheffin website is a responsive Next.js App Router experience for personal
chef services and culinary gatherings. The homepage uses owner-approved local
editorial photography for the hero, experience cards and chef story.

## Development

```bash
npm run dev
npm run lint
npx tsc --noEmit
npm run build
```

## Brand configuration

Update `app/site-config.ts` to change the site details, navigation, or app
availability state. Official logo files live in `public/brand/logos/`, and the
design tokens are sourced from `public/brand/tokens/brand.css`. The shared
container and spacing tokens are defined in `app/globals.css`.

Cheffin App status defaults to `development`. Set it to `prelaunch` or `launched`
when appropriate; both `development` and `prelaunch` display `Coming Soon`,
and the site does not add app-store links.
Shared navigation, service and CTA labels are defined in `app/site-config.ts`.

The Inter and Playfair Display fonts use Next.js self-hosting without preload
links. They load on demand to avoid unused-font-preload warnings.

## Homepage photography

The owner-approved PNG images live in `public/images/editorial/`. The
full-width scallop hero (`hero.png`) and secondary chef editorial hero
(`our-chefs-hero.png`) are 1774 × 887 pixels; experience-card images are
1536 × 1024 pixels. The live copy, navigation and buttons remain HTML over CSS
gradients. Both editorial sections use responsive, full-width photography;
experience images retain their native 3:2 ratio in stable containers. Images
use `next/image` with responsive sizes; only the primary hero uses high fetch
priority, while below-the-fold images are lazy-loaded.

The chef-story photograph is illustrative editorial imagery and does not
represent a specific registered Cheffin chef.

The hero image URL includes a revision query to invalidate stale optimized
output after the approved source replaced an earlier mockup at the same path.
The Cheffin App showcase uses clearly labeled visual concepts, not screenshots
of the Cheffin App. Before presenting actual app screens, provide owner-approved
screenshots at `public/images/app/cheffin-app-experience-discovery.png` and
`public/images/app/cheffin-app-chef-discovery-booking.png` (chef discovery, a
chef profile, or the personalized booking journey). The reusable device frames
accept screenshot image sources when those assets are approved.

Favicon and Apple touch icon URLs are declared together in `app/layout.tsx`
metadata to avoid conflicting icon declarations. The supplied ICO contains
RGB PNG frames that the installed Turbopack decoder cannot process, so the
site uses the supplied SVG and PNG favicon variants instead.

## Experience discovery and detail pages

The experience directory is available at `/experiences`, with detail pages at
`/experiences/private-dining`, `/experiences/meal-prep`,
`/experiences/events-celebrations`, and
`/experiences/culinary-experiences`. Shared service IDs, approved image paths,
editorial copy, process steps, FAQs, related services and page descriptions are
defined in `app/experience-config.ts`. The pages use the approved service
photographs from `public/images/editorial/`.

Detail-page booking links carry the selected service into `/book/{service-id}`.
This is an interim navigation path only: it does not submit a booking request,
select a chef, check availability or create a reservation. The page identifies
marketplace chef discovery and concierge-assisted planning as future paths.
The `/our-chefs/discover` directory and `/our-chefs/concierge` introduction are
now implemented, but neither path connects to a production chef source or
submits a request. A future shared booking journey should support both paths
without changing the service IDs used by the site.

The global footer is shared across the homepage, experience routes and interim
booking pages. Its section links remain root-relative so they work from nested
routes, while the Experiences navigation opens the new directory.

## Phase 008A: Experience hero art direction

Experience detail pages use dedicated, owner-supplied panoramic photography
from `public/images/heroes/`. Per-service image paths, focal positions,
gradients and text layouts are centralized in `app/experience-config.ts`.
Private Dining, Personal Meal Prep, and Events & Celebrations use distinct
full-width overlays; Culinary Experiences keeps its uncropped 3:1 photograph
free of text, with the editorial copy directly below. On tablet and mobile,
all hero photography retains its panoramic ratio and the copy stacks below.

## Phase 009: Our Chefs and marketplace foundation

The Our Chefs landing page links to `/our-chefs/discover` for marketplace-style
discovery and `/our-chefs/concierge` for a local-only concierge interface.
Discovery filters are URL-based and server-rendered. Profile routes use
`/our-chefs/{chef-id}` and preserve validated chef, experience, discovery-path
and selected-market context into the existing interim `/book/{service-id}`
route. No booking, request, reservation, payment or customer record is created.

`app/chef-data.ts` defines the replaceable typed data-source contract and
profile shape, including verification/publication states and future availability,
pricing, reviews, matching and booking integration statuses. Production
currently has no chef source and returns no profiles. A clearly labeled,
unverified sample profile is available only when `NODE_ENV` is `development`;
it is excluded from production profile lookups and build-time profile params.
Do not add production chef records to this repository or treat this development
fixture as a real professional.

Before connecting a shared backend, reconcile stable chef IDs, profile and
market verification, specialty and experience identifiers, image delivery,
availability/pricing/review contracts, marketplace and concierge matching,
and booking handoff semantics with the native Cheffin App. No existing mobile
schema is assumed. The concierge form is a client-side interface preview only:
it neither transmits nor persists its values.

## Phase 009A: Chef discovery CTA refinement

The Our Chefs discovery pathways use the shared charcoal primary CTA styling
with matching button dimensions and horizontal arrows. Their buttons align on
the same baseline on wider layouts while remaining content-flowing on mobile.
The pathways continue to use the shared site container for consistent gutters.

## Phase 010B: Unified booking architecture

### Implementation summary

Phase 010B establishes platform-independent TypeScript contracts for the future
booking journey. It does not add a customer-facing questionnaire, submit
requests, create records, activate payments, or connect Supabase. Existing
experience, chef discovery, concierge, navigation and interim booking behavior
remains in place.

The primary contracts live in:

- `app/booking-domain.ts`: canonical identifiers, public route slugs, locations,
  four service-specific answer unions, booking drafts, matching pathways,
  provisional option lists and experience-switch behavior.
- `app/booking-validation.ts`: framework-independent required-field, positive
  integer, date, time, past-date, location, option, matching and draft/request
  validation.
- `app/booking-draft-store.ts`: explicit in-memory draft storage for the current
  runtime only. Browser refresh, account synchronization and persistent storage
  are out of scope.
- `app/commercial-config.ts`: centralized launch commercial direction.
- `app/booking-integration.ts`: future submission, chef discovery, eligibility,
  concierge, proposal, availability and pricing boundaries.

### Canonical identifiers and public slugs

The ecosystem identifiers are canonical and are distinct from the existing
public website URLs:

| Canonical identifier | Public website slug |
| --- | --- |
| `private-dining` | `private-dining` |
| `meal-prep` | `meal-prep` |
| `events` | `events-celebrations` |
| `culinary` | `culinary-experiences` |

`app/booking-domain.ts` owns the bidirectional mapping. Existing route paths and
navigation remain public-slug based. `app/experience-config.ts` attaches each
canonical identifier to the existing public experience definition.

### Booking domain and draft lifecycle

The draft uses a stable draft ID, contract version `1`, canonical experience
ID, discriminated service-specific answers, typed location, matching pathway,
timestamps and a workflow stage. Partial answers are expected. A final booking
request is a separately validated shape and is never inferred merely because a
draft exists.

Draft stages are `draft`, `location`, `preferences`, `matching`,
`ready-for-validation`, and `validated`. Changing experience preserves
compatible location-independent details where appropriate, then replaces the
service-specific answer shape. Changing matching pathways removes marketplace
selection only when switching away from the marketplace; removing a selected
chef leaves the draft in marketplace mode without the chef. Resetting creates a
new empty draft.

In-memory state does not survive refresh or synchronization with customer
accounts.

### Questionnaire contracts

The audited mobile requirements established the general fields below. Exact
mobile option definitions were not included in the supplied audit, so the
website's centralized option lists in `app/booking-domain.ts` are explicitly
provisional and configurable.

- Private Dining: location, date, time, guest count, occasion, cuisine,
  dietary preferences, allergies, additional requests and per-guest budget.
- Personal Meal Prep: location, start date, frequency, household size, meal
  portions, nutrition preferences, dietary preferences, allergies, additional
  requests and weekly budget.
- Events & Celebrations: location, date, time, event type, guest count, service
  style, staffing, cuisine, dietary preferences, allergies, additional requests
  and total event budget.
- Culinary Experiences: location, date, time, participant count, skill level,
  experience interest, dietary preferences, allergies, additional requests and
  per-participant budget.

Dietary preferences, allergies and free-text additional requests are separate
fields. Future mobile integration must not silently merge or discard these
values.

### Validation architecture

Validation is framework-independent and split between incomplete-draft
checks and final booking-request validation. It supports required values,
positive safe integers, valid ISO-style calendar dates, 24-hour time values,
past-date rejection, location completeness, configured option values,
marketplace/concierge consistency and selected-chef eligibility when verifiable.
The service location's IANA time zone is used when supplied; unknown business
lead-time, maximum guest, cancellation and availability policies remain
unconfigured.

Client-side validation is only a draft-quality aid. Future server-side,
server-authoritative validation and final eligibility checks are required.

### Marketplace and concierge contracts

Marketplace drafts may carry a selected chef ID and future chef eligibility,
service-market eligibility, availability and pricing checks. Concierge drafts
may carry desired involvement, priority areas, communication channel and
additional requests. No availability, geography, assignment or pricing result
is implemented. Development chef fixtures remain excluded from production.

### Commercial configuration

`app/commercial-config.ts` documents the established launch direction:

- USD is the launch-market currency.
- The commercial model is hybrid.
- Ingredients are included in the agreed service price.
- The chef procures ingredients.
- Chef compensation is a fixed agreed amount per event, not a percentage of
  customer spend.
- The customer deposits 50% upon proposal acceptance.
- The remaining balance is due before service according to agreed terms.
- Post-event gratuities are optional.
- Chef payout eligibility and documentation requirements apply.

Where introducing monetary contracts, money is represented as integer minor
units with an explicit currency. The repository does not calculate, display,
process or confirm real pricing.

### Privacy and future backend boundary

Sensitive booking values must not be included in URLs or browser localStorage.
The existing chef and market context remains non-sensitive navigation context.
Dietary preferences and allergies are potentially sensitive. Future retention,
access-control and audit requirements must be owner-approved.

Future Supabase integration must use:

- Supabase Auth user UUID as the canonical customer identity.
- Existing customer profiles.
- Existing `customer_addresses` records.
- Existing saved-address ownership and RLS policies.

No replacement customer/address database or migration is created here. Production
Supabase schema and deployed security policies have not been independently
verified. Future interfaces in `app/booking-integration.ts` cover booking
submission, chef discovery, chef eligibility, concierge requests, proposal
retrieval, availability and pricing validation.

### Phase 010B validation status

No test framework or test dependency is added. The existing Node runtime provides
a dependency-free Phase 010B contract test script:

```bash
npm run test:phase010b
npx tsc --noEmit
npm run lint
npm run build
git diff --check
```

### Outstanding decisions

Verified mobile questionnaire option lists are not available in the audit
material supplied for this phase. Minimum lead time, maximum guest counts,
future retention periods, exact address validation rules, price configuration,
tax policy, refund/cancellation rules, payout timing and required chef
documentation remain owner decisions and unconfigured future rules.

### Deferred visual and functional acceptance items

- Booking questionnaire headline and visible Cheffin wordmark alignment remains
  visually unresolved.
- Progress indicator visibility and initial viewport positioning require final
  visual verification.
- Genuine marketplace chef-selection-to-unified-review browser verification
  remains outstanding.
- Authentic native application screenshots must replace illustrative concepts.
- Open Graph metadata-base configuration requires production refinement.

## Phase 010C: Premium interactive booking questionnaire

The interim `/book/{public-slug}` planning page has been replaced with a
five-step local questionnaire for Private Dining, Personal Meal Prep, Events &
Celebrations, and Culinary Experiences. The existing public routes and canonical
experience mapping are unchanged.

The questionnaire is implemented by `app/booking-questionnaire.tsx` and uses
Phase 010B draft, validation, route, commercial and chef context contracts. It
uses the existing header, footer, typography, photography, charcoal/champagne/
ivory/stone palette, and square-corner controls.

The five-step journeys are:

- Private Dining: details; occasion; tastes; investment; review.
- Personal Meal Prep: details; household; preferences; investment; review.
- Events & Celebrations: details; event; service; preferences and investment;
  review.
- Culinary Experiences: details; experience; preferences; investment; review.

The exact provisional customer options currently presented are:

| Area | Options |
| --- | --- |
| Private dining occasions | Birthday, Anniversary, Romantic dinner, Family gathering, Holiday, Something else |
| Meal prep frequency | Weekly, Every other week, Monthly, Custom arrangement |
| Event types | Birthday, Anniversary, Wedding, Corporate gathering, Holiday, Something else |
| Event service styles | Plated service, Family-style, Buffet, Cocktail-style, Custom |
| Culinary skill levels | Beginner, Intermediate, Advanced, Mixed experience levels |
| Culinary interests | Interactive cooking, Private instruction, Group experience, Team building |
| Dietary preferences | No dietary preferences, Vegetarian, Vegan, Pescatarian, Gluten-free, Dairy-free, Keto, Halal, Kosher, Other |
| Budget preferences | Flexible, Value-oriented, Premium, Luxury, Undecided |

These lists remain provisional and configurable. They are not claims of exact
mobile questionnaire parity. Budget selections are preferences and are never
displayed or calculated as Cheffin quotes or guaranteed prices.

Manual temporary-address entry is used for the service location. Saved-address
IDs remain reserved for future integration. The questionnaire stores its draft
in runtime memory only and warns customers that refreshing or leaving may remove
unsaved information.

Incoming verified chef context and concierge pathway context are preserved
without confirming availability or assignment. The final local review does not
submit a request, send an email, create a booking, collect payment, or generate
a confirmation reference.

## Booking photography refinement

The booking sidebar is now an immersive, edge-to-edge editorial photographic
panel. The experience name and supporting description are overlaid directly on
the approved experience image with a restrained bottom dark gradient. The panel
is sticky on tall desktop viewports and becomes static for short viewports or
small screens.

Mobile uses a compact photographic banner before the questionnaire, with normal
document scrolling and no rounded frames or shadows. Service-specific
`object-position` values come from the existing `ExperienceDefinition` image
configuration.

## Phase 010C-B: Authoritative booking visual refinement

The booking page now follows the approved seamless composition: the
questionnaire remains on a clean ivory left canvas anchored to the site gutter,
while approved service photography extends from the right side of the page
beneath the header and blends gradually into the ivory background.

Desktop forms use a compact 620px primary column and retain the Continue
control on the left. Mobile uses a compact photographic banner followed
immediately by the questionnaire.

The initial location contract is now preliminary: ZIP or postal code, city,
state or region, and country are collected. The interface explicitly says that
the exact address can be provided later. Full fulfillment addresses remain
available in the typed `temporary-address` contract and future saved-address
validation remains supported for `saved-address`.

## Phase 010D: Marketplace and concierge integration

After a questionnaire is reviewed, customers choose either marketplace
discovery or concierge assistance. The choice is represented in the same
runtime `BookingDraft` matching pathway.

Marketplace navigation carries only the experience, draft ID, discovery
path, market and chef/selection IDs. Sensitive location, dietary, allergy,
budget and free-text preferences remain in the in-memory draft store.

Chef directory links preserve the draft ID and experience filter. Verified
production profiles are distinguished from development-only fixtures.
Development fixtures remain excluded from production.

Chef profile selection returns to the unified booking review without requiring
the questionnaire to restart. The booking review preserves the preferred chef,
but it does not imply availability or assignment.

Concierge preferences are centralized in `provisionalBookingOptions` and
include involvement level, priority areas and communication channel. Concierge
navigation preserves the same booking draft. No concierge assignment, email,
consultation, chef assignment or live request is created.

## Phase 010D-A: Booking photographic overlay correction

The booking experience label, title and description use one shared absolute
overlay anchored to the full-height photographic side of the booking page. The
desktop overlay uses a 4vw right inset and 4% bottom inset. The text is
right-aligned and no longer competes with separate sidebar positioning rules.

The heading is programmatically focused for step transitions, but the
programmatic focus style is excluded from the decorative heading outline while
interactive controls retain existing keyboard focus indicators.

Captured verification images are stored under the Git-ignored
`design-references/phase-010d-a/` directory.

## Phase 010D-B: Final photographic and navigation correction

The desktop experience overlay uses one transparent component directly over the
photograph. The old charcoal panel background has been removed, and only a
feathered bottom-right photographic gradient remains behind the text.

Continue now aligns with the outer left edge of the questionnaire form. Desktop
spacing is compact enough to preserve first-step visibility at 1366×768 with
more than 24px of clearance beneath Continue.

Booking route remount keys include draft ID, stage and matching pathway so
concierge and marketplace review URLs initialize the unified review instead of
reusing matching-choice state.

## Phase 010E: Booking workflow completion and visual standardization

Phase 010E standardizes booking alignment with the existing header container,
removes the rectangular charcoal overlay background, and applies one transparent
bottom-right experience label/title/description treatment across all services.

The initial desktop booking route resets scroll position and programmatically
focuses step headings with `preventScroll`; interactive controls retain visible
keyboard focus indicators.

Verified at 1366x768, 1440x900, 1920x1080 and 390px mobile: text/panel containers
have transparent backgrounds, progress and Continue remain visible on desktop,
and there is no horizontal overflow.

The development-only marketplace fixture journey and live concierge review path
remain runtime-draft workflows. The production directory has no publishable chef
profiles and therefore retains the existing production empty state.

## Phase 010E: Booking workflow completion and visual standardization

Booking uses the shared header container gutter, with programmatic step focus
resetting to the initial page position. The photographic text container is
transparent and uses only a canvas-wide feathered lower gradient. Desktop
experience titles use a shared responsive overlay width and remain on one line
where space permits.

## Phase 011: Cheffin App landing page and promotional integration

The dedicated `/app` route is connected to the existing header, footer and
homepage application promotion. It presents the planned Cheffin App experience
as development work and does not claim live availability.

`app/app-config.ts` is the centralized application-launch source. It supports
development, prelaunch and launched states, optional Apple and Google store URLs,
optional QR assets, announcement visibility, popup delay/dismissal duration,
launch date and native screenshot slots. The default state is development.

The announcement banner is a link to `/app`. The popup appears after a
configurable delay and stores only its dismissal timestamp in browser storage.
It is excluded from `/app`, booking routes, chef discovery/profiles and the
concierge journey.

The app page preserves the existing illustrative native-app concepts because
authentic screenshots have not been supplied. Missing screenshot paths are not
invented: the `app/app-config.ts` slots are prepared for future approved assets.

Recommended native screenshot replacements are 9:19.5 portrait images around
1179 × 2556 pixels, with 12–18% corner radius content captured without device
chrome. Replace approved files only after owner approval under:

- `public/images/app/cheffin-app-experience-discovery.png`
- `public/images/app/cheffin-app-chef-discovery-booking.png`
