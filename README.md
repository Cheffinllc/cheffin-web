# Cheffin

The Cheffin website is a responsive Next.js App Router experience for personal
chef services and culinary gatherings. The homepage uses a locally hosted
editorial illustration until approved photography is available.

## Development

```bash
npm run dev
npm run lint
npx tsc --noEmit
npm run build
```

## Brand configuration

Update `app/site-config.ts` to change the site details, navigation, or app
availability state. Official logo files live in `public/Brand/logos/`, and the
design tokens are sourced from `public/Brand/tokens/brand.css`. The shared
container and spacing tokens are defined in `app/globals.css`.

The app status defaults to `development`. Set it to `prelaunch` or `launched`
when appropriate; both `development` and `prelaunch` display `Coming soon`,
and the site does not add app-store links.

The Inter and Playfair Display fonts use Next.js self-hosting without preload
links. They load on demand to avoid unused-font-preload warnings.

Favicon and Apple touch icon URLs are declared together in `app/layout.tsx`
metadata to avoid conflicting icon declarations. The supplied ICO contains
RGB PNG frames that the installed Turbopack decoder cannot process, so the
site uses the supplied SVG and PNG favicon variants instead.
