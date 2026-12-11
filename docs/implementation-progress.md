# Al Shaali Marine — Custom Next.js CMS Implementation & Handover Progress

**Handover Date**: 2026-12-10  
**Repository**: `c:\Users\Hashir\OneDrive\Desktop\yacht`  
**Target Environment**: VS Code + GitHub Copilot  
**Current Project Phase**: **Phase 4 – Step 6 Complete** (Ready for Final Visual Review & Production Prep)

---

## 1. Project Overview & Technology Stack

This project converts the approved static Al Shaali Marine / Asmaraty yacht website demo into a PostgreSQL-backed Next.js website with a custom WordPress/Drupal-style CMS under `/admin`, while preserving the approved frontend design, colors, typography, spacing, animations, and responsive behavior.

- **Framework**: Next.js `14.2.18` (App Router, JavaScript — no TypeScript)
- **UI Library**: React `^18.3.1`, Tailwind CSS `^3.4.15`, Framer Motion `^11.11.17`, GSAP `^3.12.5`, Lucide React `^0.460.0`
- **Database**: PostgreSQL 16 (local database name: `alshaali_cms`, host: `localhost:5432`)
- **ORM & Migrations**: Prisma `^6.19.0` (`@prisma/client` `^6.19.0`)
- **Validation & Security**: Zod `^4.6.7`, `bcryptjs` `^3.0.3`, HTTP-only signed session cookies (`HMAC-SHA256`), login rate limiting, server-side RBAC

---

## 2. Project Folder Structure

```text
yacht/
├── app/
│   ├── layout.js                       # Async RootLayout (SiteConfigProvider + metadataBase)
│   ├── page.js                         # Dynamic Homepage (8 PageSections + Comfortable Boats + SEO + JSON-LD)
│   ├── [slug]/page.js                  # Dynamic CMS-managed pages (published only, SEO, 404 guards)
│   ├── robots.js                       # Dynamic /robots.txt
│   ├── sitemap.js                      # Dynamic /sitemap.xml (tagged cache + DB fallback)
│   ├── uploads/[...path]/route.js      # Hardened local upload file server (nosniff + traversal guard)
│   ├── admin/
│   │   ├── login/page.js               # Admin sign-in page
│   │   ├── preview/homepage/page.js    # Authenticated non-cached homepage draft preview
│   │   ├── preview/pages/[id]/page.js  # Authenticated non-cached CMS page draft preview
│   │   └── (protected)/                # RBAC-protected admin CMS modules
│   │       ├── page.js                 # CMS Dashboard
│   │       ├── homepage/page.js        # 8-section Homepage Editor + Reordering + Publish
│   │       ├── pages/page.js           # Pages list & create
│   │       ├── pages/[id]/page.js      # Page edit, publish/unpublish, revisions, preview link
│   │       ├── media/page.js           # Media Library
│   │       ├── navigation/page.js      # Header/Footer Navigation Editor + Publish Changes
│   │       ├── settings/page.js        # Header & Footer Website Settings Editor
│   │       ├── seo/page.js             # Page SEO Metadata Editor
│   │       ├── journal/page.js         # Journal Articles CRUD + Publish
│   │       ├── testimonials/page.js    # Testimonials CRUD + Reorder + Publish
│   │       ├── revisions/page.js       # Revision History & Restore
│   │       └── users/page.js           # Users & Roles Management
│   ├── api/
│   │   ├── auth/{login,logout,me}/     # Session auth endpoints
│   │   └── admin/...                   # 32 RBAC-protected CMS API endpoints
│   └── {news,yachts,projects,new-build,refit,careers,contact,impressum,privacy,disclaimer}/
├── components/
│   ├── ComfortableBoatsSection.jsx     # 4-card "The Most Comfortable Boats." showcase
│   ├── HomePageClient.jsx              # Client wrapper rendering dynamic ordered sections
│   ├── SiteConfigContext.jsx           # Client context for server-loaded navigation & settings
│   ├── Header.jsx, Footer.jsx, SoundAmbience.jsx
│   ├── NewsListingClient.jsx, NewsDetailClient.jsx
│   ├── CinematicHeroExperience.jsx, BrandDivisionsSection.jsx, AboutUsHomeSection.jsx,
│   │   ShipyardRefitSection.jsx, ChairmanSection.jsx, JournalHomeSection.jsx,
│   │   TestimonialCarouselSection.jsx, CtaVideoSection.jsx
│   └── admin/                          # AdminShell, editors, MediaPickerModal, previews
├── data/                               # Static data & fallbacks (yachts.js, news.js, team.js)
├── docs/
│   ├── url-migration-inventory.md      # 88-URL live site audit & 301 mapping inventory
│   └── implementation-progress.md      # This handover document
├── lib/
│   ├── prisma.js                       # Prisma singleton
│   ├── revisions.js                    # Revision creation helper
│   ├── auth/{session,rbac,rateLimit}.js
│   ├── cms/{homepage,navigation,site,pages,journal,seo,redirects,revalidate}.js
│   ├── media/references.js             # Safe media deletion & URL replacement checks
│   ├── storage/{mediaStorage,mediaValidation}.js
│   └── validators/{sections,pages,navigation,settings,seo,journal,testimonials,users}.js
├── prisma/
│   ├── schema.prisma                   # 14 relational models + 6 enums
│   ├── seed.js                         # Idempotent initial content & Super Admin seed
│   └── migrations/20261209145803_init/ # Initial migration + single-homepage partial unique index
├── public/
│   ├── assets/                         # Preserved brand logos, favicon, founder photo, contour bg
│   ├── media/                          # Preserved demo photos/videos + 4 downloaded yacht images
│   └── uploads/                        # Runtime admin media uploads (YYYY/MM/)
├── middleware.js                       # 301 legacy redirects + /admin & /api/admin auth guard
└── next.config.mjs                     # skipTrailingSlashRedirect: true + Unsplash remotePatterns
```

---

## 3. Completed Phases & Current Implementation Status

| Phase / Step | Scope | Status |
|---|---|---|
| **Phase 1** | Existing codebase inspection, inventory & technical plan | Complete & Approved |
| **Phase 2** | PostgreSQL `alshaali_cms`, `prisma/schema.prisma`, `20261209145803_init` migration, idempotent `prisma/seed.js` | Complete & Approved |
| **Phase 3 – Step 1** | Auth, HTTP-only signed sessions, login rate limiting, RBAC, `middleware.js`, `/admin/login` | Complete & Approved |
| **Phase 3 – Step 2** | Admin Dashboard, 8-section Homepage Editor, Pages CRUD, Revisions & Restore, Draft Preview | Complete & Approved |
| **Phase 3 – Step 3** | Media Library (upload magic-byte validation, `public/uploads/YYYY/MM/`, replace, ref-check delete) | Complete & Approved |
| **Phase 3 – Step 4** | Navigation Management, Header/Footer Website Settings, SEO Metadata | Complete & Approved |
| **Phase 3 – Step 5** | Journal Management, Testimonials Management, User/Role Management (last Super Admin guard) | Complete & Approved |
| **Phase 4 – Step 1** | Dynamic Homepage (all 8 sections from `publishedData`, `sortOrder`, `isEnabled`, DB fallback) | Complete & Approved |
| **Phase 4 – Step 2** | Dynamic Header & Footer Navigation + Header/Footer Settings + Navigation Draft/Publish | Complete & Approved |
| **Phase 4 – Step 3** | Dynamic CMS Pages (`app/[slug]/page.js`, conflict guards, per-page cache, `/admin/preview/pages/[id]`) | Complete & Approved |
| **Phase 4 – Step 4** | Dynamic Journal (`/`, `/news`, `/news/[slug]`) & Testimonials (`/`), missing-image fallback | Complete & Approved |
| **Phase 4 – Step 5** | Dynamic SEO metadata across routes, `app/sitemap.js`, `app/robots.js`, JSON-LD schemas | Complete & Approved |
| **Phase 4 – Step 5A** | Live `alshaalimarine.com` URL audit (88 URLs), `docs/url-migration-inventory.md`, 301 redirects | Complete & Approved |
| **Custom Addition** | 4-card `"The Most Comfortable Boats."` homepage grid synced in DB + 4 `/yachts/*` details + 301s | Complete |
| **Phase 4 – Step 6** | Cache, Performance, Security & Final Regression Testing (`noStore` preview fix + full suite) | Complete |

---

## 4. Database Schema, Migrations & Seeded State

- **Database**: PostgreSQL 16 (`alshaali_cms`, `localhost:5432`, schema `public`) — connection configured via `.env.local`.
- **Migrations**:
  - `20261209145803_init` (`prisma/migrations/20261209145803_init/migration.sql`)
  - Enforces single homepage at DB level via partial unique index `pages_single_homepage_unique_idx`.
  - `prisma migrate status`: **Database schema is up to date**.
- **Prisma Models (`prisma/schema.prisma`)**:
  - Auth & RBAC: `User`, `Role`, `Permission`, `RolePermission` (`SUPER_ADMIN`, `ADMIN`, `EDITOR`)
  - Content: `Page`, `PageSection` (`draftData` JSONB + `publishedData` JSONB), `Media`, `NavigationMenu`, `NavigationItem`, `SeoMetadata`, `WebsiteSetting` (`draftValue` + `publishedValue`), `ContentRevision`, `JournalArticle`, `Testimonial`
- **Current Database Record Counts**:
  - `pages`: 1 (`home`, `PUBLISHED`)
  - `page_sections`: 8 (all `PUBLISHED`, `isEnabled: true`)
  - `journal_articles`: 3 (all `PUBLISHED`)
  - `testimonials`: 5 (all `PUBLISHED`)
  - `users`: 1 (Super Admin)
  - `media`: 20 (16 original seeded + 4 downloaded Comfortable Boats images)
  - `website_settings`: `header`, `footer`, `navigation`, `comfortable_boats`

---

## 5. API Endpoints & Authentication Requirements

- **Auth Routes (Public)**:
  - `POST /api/auth/login` (rate-limited, bcrypt verification, generic 401 message, HTTP-only signed cookie)
  - `POST /api/auth/logout`
  - `GET /api/auth/me` (returns current user without `passwordHash`)
- **Admin Routes (`app/api/admin/*` — all 32 routes enforce `requireApiPermission(...)` and `Cache-Control: no-store`)**:
  - `/api/admin/dashboard`
  - `/api/admin/homepage`, `/api/admin/homepage/sections/reorder`
  - `/api/admin/sections/[id]`, `/api/admin/sections/[id]/publish`, `/api/admin/sections/[id]/unpublish`
  - `/api/admin/pages`, `/api/admin/pages/[id]`, `/api/admin/pages/[id]/publish`, `/api/admin/pages/[id]/unpublish`
  - `/api/admin/navigation`, `/api/admin/navigation/items`, `/api/admin/navigation/items/[id]`, `/api/admin/navigation/reorder`, `/api/admin/navigation/publish`
  - `/api/admin/settings/[key]`, `/api/admin/settings/[key]/publish` (`header`, `footer`)
  - `/api/admin/seo`, `/api/admin/seo/[pageId]`
  - `/api/admin/media`, `/api/admin/media/[id]`, `/api/admin/media/[id]/replace`
  - `/api/admin/journal`, `/api/admin/journal/[id]`
  - `/api/admin/testimonials`, `/api/admin/testimonials/[id]`, `/api/admin/testimonials/reorder`
  - `/api/admin/revisions`, `/api/admin/revisions/[id]/restore`
  - `/api/admin/users`, `/api/admin/users/[id]`, `/api/admin/roles`

---

## 6. Public Routes & Data Sources

### Database-Backed Routes (with static fallbacks on DB failure)
- `/` (`app/page.js`): 8 `PageSection` records (`publishedData`), `comfortable_boats` setting (`publishedValue`), `JournalArticle` (`PUBLISHED`), `Testimonial` (`PUBLISHED`), `SeoMetadata`, `Organization` + `WebSite` JSON-LD.
- `/[slug]` (`app/[slug]/page.js`): Non-homepage `PUBLISHED` `Page` + enabled `PUBLISHED` sections + `SeoMetadata`. Reserved slugs (`home`, `admin`, `api`, `uploads`, `news`, `yachts`, `projects`, `careers`, `contact`, `new-build`, `refit`, `impressum`, `privacy`, `disclaimer`, etc.) are blocked.
- `/news` (`app/news/page.js`) & `/news/[slug]` (`app/news/[slug]/page.js`): `PUBLISHED` `JournalArticle` records + `Article` JSON-LD.
- `/sitemap.xml` (`app/sitemap.js`) & `/robots.txt` (`app/robots.txt`).
- Header & Footer across all routes (`app/layout.js` → `SiteConfigProvider`): `NavigationMenu` / `NavigationItem` (`HEADER`, `FOOTER_NAV`, `FOOTER_BRANDS`, `FOOTER_CONTACT`) + `WebsiteSetting("navigation").publishedValue` + `header`/`footer` `publishedValue`.

### Still Static (Pending Future Migration if Required)
- `/yachts` and `/yachts/[slug]` (`data/yachts.js` — includes the 4 Comfortable Boats detail pages `/yachts/asmaraty-77`, `/yachts/as-40-w`, `/yachts/as-47-pessenger`, `/yachts/glory-series-40`)
- `/projects`, `/projects/[slug]`
- `/new-build`, `/refit`, `/careers`, `/contact`, `/impressum`, `/privacy`, `/disclaimer` (`data/team.js` & static JSX)
- Note: `/admin/settings` UI currently edits `header` and `footer`; `comfortable_boats` is stored in `website_settings` without a dedicated admin tab yet.

---

## 7. SEO, 301 Redirects & Caching Summary

- **SEO**: `metadataBase` in `app/layout.js` resolves via `getSiteUrl()` (`NEXT_PUBLIC_SITE_URL` || `SITE_URL` || `https://alshaalimarine.com`). Route-specific `metadata`/`generateMetadata` covers `/`, `/[slug]`, `/news`, `/news/[slug]`, and all 9 existing static routes via route `layout.js` files.
- **301 Redirects (`lib/cms/redirects.js` + `middleware.js` + `next.config.mjs` `skipTrailingSlashRedirect: true`)**:
  - `/career` & `/career/` → `/careers` (`301`)
  - `/blog` & `/blog/` → `/news` (`301`)
  - `/news-and-articles` & `/news-and-articles/` → `/news` (`301`)
  - `/yacht/asmaraty-130` & `/yacht/asmaraty-130/` → `/yachts/as-130` (`301`)
  - `/yacht/asmaraty-100` & `/yacht/asmaraty-100/` → `/yachts/as-100` (`301`)
  - `/yacht/asmaraty-77` & `/yacht/asmaraty-77/` → `/yachts/asmaraty-77` (`301`)
  - `/yacht/as-40-w` & `/yacht/as-40-w/` → `/yachts/as-40-w` (`301`)
  - `/yacht/as-47-pessenger` & `/yacht/as-47-pessenger/` → `/yachts/as-47-pessenger` (`301`)
  - `/yacht/glory-series-40-luxury-yacht-in-uae` & `/yacht/glory-series-40-luxury-yacht-in-uae/` → `/yachts/glory-series-40` (`301`)
  - Full 88-URL inventory (including `17 INVESTIGATE` and `60 MISSING` legacy URLs) is in `docs/url-migration-inventory.md`.
- **Caching**: `unstable_cache` (`revalidate: 60`) with targeted invalidation in `lib/cms/revalidate.js` (`homepage`, `homepage-sections`, `journal`, `journal-article:<slug>`, `testimonials`, `comfortable-boats`, `homepage-seo`, `site-chrome`, `site-navigation`, `site-settings`, `cms-page:<slug>`, `sitemap`). Draft previews use `dynamic = "force-dynamic"` + `noStore()`.

---

## 8. Environment Variables (Names Only)

Configure in `.env.local` (local dev) and deployment environment (production):
- `DATABASE_URL` — PostgreSQL connection string
- `AUTH_SECRET` — Session HMAC signing secret
- `SEED_ADMIN_NAME` — Initial Super Admin display name
- `SEED_ADMIN_EMAIL` — Initial Super Admin email
- `SEED_ADMIN_PASSWORD` — Initial Super Admin password
- `NEXT_PUBLIC_SITE_URL` (or `SITE_URL`) — Canonical production base URL (e.g., `https://alshaalimarine.com`)

*(Never commit `.env.local` or secrets to Git.)*

---

## 9. Build, Commands & Verified Test Results

- **Dev server**: `npm run dev` (or `npm.cmd run dev` in PowerShell)
- **Production build**: `npm run build` (on Windows OneDrive, if `EPERM`/`EINVAL` occurs on `.next`, remove `.next` first and rebuild)
- **Production start**: `npm run start`
- **Prisma check**: `npx prisma migrate status` / `npx prisma generate` / `node prisma/seed.js`
- **Latest Verified Run (post-Phase 4 Step 6 build)**:
  - `npm.cmd run build`: **PASSED** (`49/49` routes compiled, exit code `0`)
  - `test_step6_final.js`: **7/7 PASSED** (auth 401, login 200, no `passwordHash`, `EDITOR` RBAC 403, forged PNG magic-byte rejection 400, valid PNG upload/serve/delete, Comfortable Boats on `/`)
  - `audit_step6.js`: **PASSED** (32/32 admin API RBAC + `no-store`, 10/10 admin UI `307`, 9/9 admin API `401`, 15/15 public routes `200`, 3/3 trailing-slash checks `200`, traversal/bad-ext `404`)
  - `test_comfortable_boats.js`: **PASSED** (4 cards on `/`, 4 `/yachts/*` detail routes `200`, 4 `/yacht/*` `301` redirects)
  - `test_phase4_step1.js` through `test_phase4_step5a.js`: **ALL PASSED** (homepage 8 sections, draft isolation, publish/unpublish/reorder, dynamic nav & settings, dynamic `[slug]` pages, `/news` & `/news/[slug]`, testimonials, SEO/JSON-LD/`sitemap.xml`/`robots.txt`, all 301 redirects, DB failure fallbacks)
- **Known Limitations**:
  - Automated live-browser visual/interactive inspection (`chrome_devtools` MCP) could not run in the prior environment (`DevToolsActivePort` not active); manual visual review in a browser across desktop/tablet/mobile is recommended before launch.
  - `17 INVESTIGATE` and `60 MISSING` legacy URLs in `docs/url-migration-inventory.md` require business sign-off before adding redirects or creating CMS pages.

---

## 10. Phase 1 — Dynamic Page Registry Foundation

- Added `lib/cms/sectionRegistry.js` for all eight existing `SectionType` values.
- Registry entries reuse existing Zod schemas and declare public, admin, preview and template compatibility metadata.
- Added `components/cms/CmsSectionRenderer.jsx` and `components/cms/CmsPageRenderer.jsx`.
- Generic `app/[slug]` CMS routes now use the registry renderer; the homepage `HomePageClient` switch and homepage draft preview remain unchanged.
- Vitest unit coverage was added for registry completeness, Zod defaults and template compatibility.
- No Prisma schema, migration, seed, database, navigation, SEO, public URL or homepage behavior changes were made.

---

## 11. Phase 2 — Dynamic Page Section CRUD

- Added generic page-section create, edit and delete API routes.
- Added generic page-section reorder API.
- Added section compatibility checks using the existing registry.
- Added Zod validation and page/section permission enforcement.
- Draft edits update `draftData`; `publishedData` remains unchanged.
- Add/edit/reorder/delete operations record revision snapshots.
- Deleted generic sections can be recreated from revision snapshots.
- Added generic section controls to `/admin/pages/[id]`.
- Existing homepage section APIs and homepage draft preview remain unchanged.
- No Prisma schema, migrations, seed data, page publishing or public URL changes were made.

---

## 12. Live Source Public-Content Migration — Phase 1

- Added source-backed `/about`, `/asmaraty`, `/glory`, and `/faqs` pages.
- Added live yacht category routes under `/yacht-categories/[slug]`.
- Added live sitemap entries for public pages and yacht category routes.
- Replaced static career and contact copy with source-backed live content.
- Legal pages now display "Content required from client" until source text is approved.
- Replaced static news fallback articles with live-sourced article titles, URLs and excerpts.
- Corrected the live Asmaraty G77 yacht record and recorded the original source URL.
- No Prisma schema, migration, seed data or database records were changed.

---

## 13. Yacht and Enquiry CMS Foundation

- Added Prisma models for yacht categories, yachts and contact enquiries.
- Applied migrations `20261210163412_yacht_cms` and `20261210163758_contact_enquiries`.
- Seeded 8 live yacht categories and 23 live yacht URLs/names from the reference sitemap.
- Added yacht/category/admin APIs and an `/admin/yachts` CMS module.
- Added `/admin/enquiries` and `POST /api/contact`.
- Added public read APIs for yachts and yacht detail data.
- Fields not available on the live source remain empty rather than fabricated.

---

## 14. Outstanding CMS Completion

- Added full yacht and yacht-category create/edit/delete interfaces.
- Added gallery and specification array editors.
- Added featured image selection through the existing Media Library.
- Added brochure URL fields; PDF upload support remains a separate media-library capability.
- Added yacht/category revision snapshots and delete revision preservation.
- Added yacht/category restore support to revision history.
- Added enquiry status and internal notes management.
- Added optional webhook and Resend-compatible email notification support through environment variables.
- Notification delivery is non-blocking and does not change enquiry submission success.
- No database content was removed and no production deployment was performed.

---

## 15. Premium Public-Page Creative Transformation

- Redesigned non-homepage public routes with route-specific premium layouts.
- Added `components/PremiumReveal.jsx` for reduced-motion-aware scroll reveals.
- Added `components/PublicPageChrome.jsx` to isolate Header/Footer, enquiry modal and route overflow without modifying homepage components.
- Redesigned About, Asmaraty, Glory, yacht categories, yacht fleet/detail, Journal/detail, Projects, New Build, Refit, Careers, FAQs, Contact and legal pages.
- Preserved homepage components and existing homepage route unchanged.
- Verified non-homepage routes at desktop, tablet and mobile smoke widths.
- Remaining limitation: final visual QA and image-level art direction should be performed in a browser after implementation is complete.

---

## 16. CMS-Driven About Page

- Added the non-homepage `ABOUT_EDITORIAL` section type with ten layout variants, Zod validation, registry/template compatibility, public rendering, draft preview, admin editing and Media Library selection.
- Replaced the hardcoded `/about` route with published CMS page loading and page SEO metadata.
- Seeded nine editable About sections using only the verified live-source facts. The original source URL is recorded in the hero and recognition sections' internal CMS data.
- Added client-content placeholders for unavailable founder/team biographies, further milestones, manufacturing details, award/certificate names and supporting imagery. No unverified details were added.
- The editable page sequence is: cinematic introduction; founder and chairman; a 1979 heritage timeline; tradition and modern technology; UAE flybridge yacht manufacturing; international dealer network and after-sales service; stated design values and standards; unnamed awards/certificates; closing statement with yacht-collection and contact CTAs.
- Added Framer Motion parallax and section reveals plus a GSAP ScrollTrigger timeline progress animation; reduced-motion preference disables the moving effects.
- Added section revision snapshots and draft validation to the generic page-publish transaction; existing homepage publish handling remains separate. Published generic pages can now publish updates from the page editor.
- Applied migration `20261213000000_about_editorial_section` and seeded the About page only in the local `alshaali_cms` database on `localhost:5432`. `npm run seed:about` is idempotent and does not overwrite an existing About page. No production database was accessed.
- The homepage route, homepage section components, public styles and SEO implementation were not modified.
- Validation: 41 tests passed; the production build generated all 60 pages/routes; Prisma validation passed and migration status is up to date.
- Browser verification: About rendered all nine sections at desktop, tablet and mobile sizes with no horizontal overflow or broken About images. Mobile navigation opened and exposed the About link. Both closing CTAs were present. Homepage remained on its existing hero and nine-section layout with no horizontal overflow.
- No production deployment. Final browser polish remains available for approval; awards/certifications and founder/factory details remain client-content placeholders.

## 17. Instructions for VS Code & GitHub Copilot

1. **Opening & Running in VS Code**:
   - Open `c:\Users\Hashir\OneDrive\Desktop\yacht` in VS Code.
   - Ensure PostgreSQL 16 service is running (`alshaali_cms` on `localhost:5432`) and `.env.local` is present.
   - Run `npm run dev` (or `npm run build && npm run start`) and verify `http://localhost:3000` and `http://localhost:3000/admin`.
2. **Verify Current State**:
   - Run `npx prisma migrate status` (must show `Database schema is up to date!`).
   - Run `npm run build` to confirm all 49 routes compile cleanly.
3. **What Should Be Implemented Next**:
   - Complete the **manual visual & interactive browser review** across desktop, tablet, and mobile viewports (including Header dropdowns, Mobile drawer, Comfortable Boats grid, Testimonials carousel, and VIP Enquiry modal).
   - Review the **17 `INVESTIGATE` and 60 `MISSING` URLs** in `docs/url-migration-inventory.md` and either create CMS pages via `/admin/pages` or add approved 301 rules to `lib/cms/redirects.js` + `middleware.js`.
   - Optionally migrate `/yachts`, `/yachts/[slug]`, `/projects`, `/new-build`, `/refit`, `/careers`, `/contact`, and add an admin editor UI for `comfortable_boats` when requirements are confirmed.
   - Optionally migrate Google Fonts from `@import` in `app/globals.css` to `next/font/google` during production optimization.
4. **Files Not to Change Unnecessarily**:
   - Do **not** redesign `app/globals.css`, `components/Header.jsx`, `components/Footer.jsx`, or the 8 homepage section components unless explicitly requested.
   - Do **not** modify `prisma/schema.prisma` without planning a proper Prisma migration (`npx prisma migrate dev`).
   - Do **not** modify `public/assets/` or `public/media/` asset filenames.
   - Do **not** commit `.env.local` or expose secrets.
