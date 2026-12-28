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
