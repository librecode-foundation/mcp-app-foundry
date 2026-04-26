# Tasks

## 1. Project scaffold
- [x] 1.1 `bun create next-app site/` (TypeScript, App Router, Tailwind 4)
- [x] 1.2 Install non-Tailwind deps: zod, lucide-react, clsx, tailwind-merge, class-variance-authority, @octokit/rest, @radix-ui/react-slot
- [x] 1.3 Create directory layout under `src/`: `lib/`, `components/`, `data/`

## 2. Types and storage
- [x] 2.1 Define `App`, `Submission`, `Review` zod schemas in `lib/types.ts`
- [x] 2.2 Implement `lib/storage.ts` with `listApps`, `getApp`, `saveApp`, etc.
- [x] 2.3 Seed `data/apps.json` with 6 example apps

## 3. Visual primitives
- [x] 3.1 `components/ui/Button.tsx` with cva variants
- [x] 3.2 `components/ui/Badge.tsx`
- [x] 3.3 `components/ui/Container.tsx`
- [x] 3.4 `components/ui/icons.tsx` (inline GitHub SVG; lucide v1 dropped brand icons)

## 4. Layout
- [x] 4.1 Header with logo, nav, sign-in CTA
- [x] 4.2 Footer with links and copyright
- [x] 4.3 Root layout with Geist fonts, metadata, dark theme tokens
- [x] 4.4 not-found.tsx

## 5. Pages
- [x] 5.1 Landing page (hero, featured grid, how-it-works, CTA)
- [x] 5.2 Directory index `/apps` with server-side filter form
- [x] 5.3 App detail `/apps/[slug]` with JSON-LD `SoftwareApplication`
- [x] 5.4 Docs page `/docs`

## 6. SEO
- [x] 6.1 `sitemap.ts` covering static pages and every app slug
- [x] 6.2 `robots.ts` with disallow for `/admin` and `/api`
- [x] 6.3 `opengraph-image.tsx` (1200×630 PNG via next/og)
- [x] 6.4 Per-page `generateMetadata` with OG tags
