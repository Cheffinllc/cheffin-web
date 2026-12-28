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
of the native app. Before presenting actual app screens, provide owner-approved
screenshots at `public/images/app/cheffin-app-experience-discovery.png` and
`public/images/app/cheffin-app-chef-discovery-booking.png` (chef discovery, a
chef profile, or the personalized booking journey). The reusable device frames
accept screenshot image sources when those assets are approved.

Favicon and Apple touch icon URLs are declared together in `app/layout.tsx`
metadata to avoid conflicting icon declarations. The supplied ICO contains
RGB PNG frames that the installed Turbopack decoder cannot process, so the
site uses the supplied SVG and PNG favicon variants instead.
