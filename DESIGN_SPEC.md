# DESIGN_SPEC.md — ICS Creative Media Studio & Custom CMS Architecture

## 1. Purpose & Non-Negotiable Preservation Rules

This document defines both:
1. The **preserved visual foundation** (Global Design System, Header, and Cinematic Hero Section already verified across 320px–1920px).
2. The **Dynamic CMS & Visual Theme Editor Architecture** powered by Supabase (PostgreSQL, Auth, Storage, RLS) and React.

### Preserved Visual Baseline (Must Not Regress)

The existing **Header**, **Hero Section**, and **Global Design System** are approved reference implementations:
- **Brand Palette** (`src/styles/theme.css`):
  - `--color-deep: #0801A6` (primary dark indigo ground)
  - `--color-electric: #0232F8`
  - `--color-violet: #8F78FA`
  - `--color-lavender: #F0E3F5`
  - `--color-coral: #F67040`
  - `--color-royal: #0028BD`
  - `--color-lime: #DAFF55` (primary accent / CTA highlight / rotated headline badge)
  - `--color-ink: #08080C`
  - `--color-panel: #101018`
  - `--color-white: #FFFFFF`
  - `--color-muted: #B5B5C2`
  - `--background-image-brand: linear-gradient(180deg, var(--color-deep) 0%, var(--color-electric) 55%, var(--color-violet) 100%)`
- **Typography**:
  - Display: `"Space Grotesk"` (`@fontsource-variable/space-grotesk`), weight `700`, tight tracking (`-.04em`, hero `-.068em`)
  - Body / UI: `Manrope` (`@fontsource-variable/manrope`), fluid clamp scales across base, `48rem` (`768px`), and `64rem` (`1024px`)
- **Layout Grid & Container** (`src/styles/components.css`, `src/components/layout/Layout.tsx`):
  - `.studio-container`: `min(100rem, 100% - 2 * var(--spacing-gutter))` (1600px max)
  - `.studio-grid`: 4 columns (`<48rem`), 8 columns (`48rem–63.999rem`), 12 columns (`>=64rem`)
- **Header** (`src/components/layout/Header.tsx`, `Header.css`):
  - Fixed header (`--ics-height`), transparent over hero, deep indigo glass surface when `scrollY > 12` (`data-scrolled`)
  - Left: white-inverted ICS logo with hover sweep animation
  - Center: frosted glass pill navigation (`backdrop-filter: blur(20px)`) with directional vertical flip (`data-from="top"|"bottom"`) and lime active indicator
  - Right: magnetic `Let’s Create` pill CTA
  - Mobile (`<56rem` / `896px`): full-viewport `<dialog id="ics-menu">` wipe transition with coral orb and lime rotated square accents, numbered links (`01`..`05`), Escape/focus restoration
- **Hero Section** (`src/components/sections/HeroSection.tsx`, `HeroSection.css`, `heroMotion.ts`):
  - Two-column desktop/tablet split (`54% 46%`) transitioning to single column below `760px`
  - Brand gradient + subtle masked architectural grid overlay (`.hero-light::after`)
  - Eyebrow badge with glowing lime indicator dot
  - 3-line display `<h1>` with masked line reveal and rotated `-3deg` lime highlight badge on the emphasized phrase
  - Primary CTA opening `#project-brief` `<dialog>` + secondary showreel trigger opening `<VideoModal>`
  - Composite visual scene (`.hero-scene`): filmmaker portrait (`camera-1254.webp` / `camera-720.webp`), 4 CSS geometric shapes with pointer-depth parallax (`data-depth`), 2 floating service pills, rotating circular `StudioBadge` SVG ring
  - Bottom ticker bar (`.hero-base`) with services strip and scroll-down trigger (hidden when hero is the only/last section)
- **Motion System** (`src/animation/studio.ts`, `src/hooks/useStudioMotion.ts`, `src/hooks/useSmoothScroll.ts`):
  - GSAP + ScrollTrigger via `gsap.matchMedia` distinguishing reduced motion and desktop (`>=64rem` + fine pointer + hover) vs compact/touch
  - Lenis smooth scrolling active only on non-reduced-motion fine-pointer desktop devices (`data-lenis-prevent` on modals/dialogs)

---

## 2. Phase A Audit — Hardcoded Content & Structural Coupling Inventory

| File | Hardcoded Values / Content | Coupling Risk to Address Safely |
| --- | --- | --- |
| `src/config/site.ts` | Studio name, meta title/description, favicon, `canonicalUrl`, `contactEmail`, 5 service names | Build-time Vite HTML plugin reads `site.ts` directly. Keep static defaults as fallback, update runtime `<head>` from Supabase `seo_settings` + `global_theme_settings`. |
| `src/config/navigation.ts` | `destinations` (`Home`, `Services`, `Work`, `About`, `Contact`), empty `socialProfiles` | `Header.tsx` assumes `#` + lowercase label matches `id` in DOM and prefixes mobile indices with `'0' + (i + 1)`. Refactor to structured `NavigationItem[]` while preserving fallback defaults. |
| `src/config/hero.ts` | Eyebrow, 3-line headline array, description, button labels, 4 bottom services, bundled camera WebPs, `studio-preview.mp4`, video title | Bundled Vite imports must remain available as safe offline/initial fallback if CMS snapshot fails or media URL is unchanged. |
| `src/components/layout/Header.tsx` | Logo `width="420" height="219"`, CTA text `'Let’s Create'`, `'Coming soon'` toast text, aria labels, `#project-brief` fallback hook | Must accept dynamic `NavigationMenu` + `GlobalThemeSettings` props (from CMS provider) without changing DOM classes, CSS breakpoints, or GSAP magnet behavior. |
| `src/components/sections/HeroSection.tsx` | Hardcoded `id="home"`, line index `2` for `<em>`, hardcoded SVG ring string `'BRANDING • CONTENT • DESIGN • MEDIA • '`, hardcoded 2 chips (`Video Editing`, `Graphic Design`), hardcoded image alt/dimensions, hardcoded Brief form fields & download fallback | Refactor into a controlled presentation component receiving `SectionConfig<'hero'>` + global services/contact email while defaulting identically to `src/config/hero.ts` + `src/config/site.ts`. |
| `src/components/sections/heroMotion.ts` | Fixed timeline durations, stagger offsets, parallax `data-depth` multipliers | Parameterize via `SectionAnimationSettings` with exact current values as defaults; clamp all ranges via `CMS_CONSTRAINTS`. |
| `src/App.tsx` | Single root rendering `<Header />` + `<HeroSection />` | Needs `BrowserRouter` separating `/` (public dynamic page renderer) and `/admin/*` (protected CMS shell without public Lenis smooth-scroll hijacking or public fixed header). |
| `src/assets/index.ts` | Static `ics.png` and `studio.webp` (unused 4-quadrant 3D service artwork) | Retain bundled fallback references; future sections/admin should pull uploaded media from Supabase Storage `media_assets` with `studio.webp` available as starter/fallback artwork. |

---

## 3. Reusable Dynamic Section Architecture

All typed schemas live in [src/types/cms.ts](file:///c:/Users/shake/Desktop/Ajay%20graphics/src/types/cms.ts).

### 3.1 Component Registry (`sectionRegistry`)

Each page renders an ordered list of enabled `PageSectionRecord` entries mapped through a typed registry (`Record<SectionType, SectionRegistryEntry>`):

| `SectionType` | Component | Primary Data Source | Repeatable / Collection Support |
| --- | --- | --- | --- |
| `hero` | `HeroSection` (Preserved) | `SectionConfig<'hero'>` | Floating chips (`HeroFloatingChip[]`), headline lines, bottom service strip |
| `marquee_band` | `TypographyMarqueeSection` | `SectionConfig<'marquee_band'>` | Two opposite-direction GSAP marquee rows (`Branding · Content Production · Video Editing` / `Graphic Designing · Social Media Management`) alternating solid white & lavender-outlined typography with 4 animated geometric separators, ScrollTrigger velocity scaling, viewport auto-pause, accessible pause/play, and static reduced-motion fallback |
| `trusted_brands` | `TrustedBrands` | `SectionConfig<'trusted_brands'>` + `client_brands` | Heading-free minimal full-width monochrome logo marquee (`#08080C`, edge-fade mask, hover original color, pause/play control, static reduced-motion fallback) |
| `services` | `ServicesSection` | `SectionConfig<'services'>` + `services` | 5 agency discipline cards (`Branding`, `Content Production`, `Video Editing`, `Graphic Designing`, `Social Media Management`) with alternating `#101018` / `#F0E3F5` surfaces, `#DAFF55` hover/mobile-active states, transparent 3D metallic artwork, pointer tracking, horizontal drag/swipe carousel, and `ServiceDetailsModal` |
| `portfolio` | `SelectedWork` | `SectionConfig<'portfolio'>` + `portfolio_projects` | Agency-exclusive Selected Work carousel across 5 services (`Branding`, `Content Production`, `Video Editing`, `Graphic Designing`, `Social Media Management`), category filters, desktop drag / mobile swipe, landscape + 9:16 vertical video modal & muted hover preview, gallery detail modal |
| `about_approach` | `OurApproachSection` | `SectionConfig<'about_approach'>` | Oversized `APPROACH` background monument (`140–280px` desktop), 5 floating brand-colored process cards (`#F0E3F5`, `#0232F8`, `#DAFF55`, `#F67040`, `#8F78FA`), height-gated GSAP ScrollTrigger pinning + sequential card choreography (automatic staggered flow on short viewports/tablet/mobile), nested hover/pointer wrappers |
| `showreel` | `CinematicShowreelSection` | `SectionConfig<'showreel'>` | Label-free heading (`Ideas into impact. Creativity into motion.`), scroll-driven GPU scale expansion (`80% -> 100%`), multidisciplinary 5-discipline preview & poster (`showreel-poster.webp`, `showreel-preview.mp4`), optional montage mode, magnetic `#DAFF55` play button, and focus-trapped fullscreen `ShowreelVideoModal` (MP4/WebM/YouTube/Vimeo + captions) |
| `results_impact` | `ResultsImpactSection` | `SectionConfig<'results_impact'>` | Asymmetric 4-card bento composition (`#0232F8`, `#F0E3F5`, `#DAFF55`, `#8F78FA`) with verified `05 Creative disciplines` rolling digit counter (`RollingNumber`), `AnimatedCounter` for verified client metrics, qualitative fallback cards preventing fabricated counts, and offscreen-paused geometric artwork |
| `about_us` | `AboutUsSection` | `SectionConfig<'about_us'>` | Asymmetric editorial layout (`Creative minds. Bold ideas. Meaningful impact.`), masked line heading, scroll-linked word highlight (`AboutContent`), layered primary + secondary studio image mask reveals & parallax (`AboutImageComposition`), oversized dynamic `05` disciplines block, fine-pointer magnetic CTAs (`AboutCTA`), and independently configurable desktop/mobile ordering & typography |
| `testimonials` | `TestimonialsSection` | `SectionConfig<'testimonials'>` | Three-part desktop editorial testimonial carousel (active 3:4 portrait, violet `#8F78FA` quote mark + flexible quote + client attribution, clickable grayscale-to-colour next-client preview) with GSAP synchronized mask/glide transitions, Prev/Next + `#DAFF55` progress bar & pagination dots, keyboard/swipe/drag controls, dev-only placeholders & production approval gating, neutral fallback or auto-hide when unapproved, and optional accessible video modal (`VideoTestimonialModal`) |
| `faq` | `FaqSection` | `SectionConfig<'faq'>` | Two-column asymmetric editorial FAQ (`38%` sticky left heading `Got questions? We've got answers.`, subtle geometric cluster, and `"Still have questions? Let's talk"` CTA; `62%` right collapsible accordion rows with sequential violet `#8F78FA` -> `#DAFF55` numbering, `+`/`−` icon morph inside `#202028` -> `#DAFF55` circular controls, `#393940` bottom dividers, single or multi-open modes, WAI-ARIA keyboard arrow navigation, and full repeatable CRUD mutators) |
| `contact_cta` | `ContactEnquirySection` | `SectionConfig<'contact_cta'>` | Two-column conversion-focused project enquiry section (`#contact`, `42%` sticky editorial intro + animated signature blue-to-violet gradient canvas + 4 interactive geometric shapes; `58%` configuration-driven form with multi-select service pills, dynamic Group 02 inputs, proposed budget qualification ranges, optional timeline & attachment upload modules, anti-spam honeypot, magnetic submit CTA, honest missing-backend brief fallback, and full repeatable field/option mutators) |
| `footer` | `CreativeFooter` | `FooterConfig` (`footer.config.ts`) | Four-area editorial footer (`Good things start with a conversation.` + magnetic `#DAFF55` circular arrow CTA, 4-column adaptive navigation + mobile accordion groups covering `Explore` and `Our Services`, oversized `ics-white.webp` wordmark over animated signature blue-to-violet gradient canvas + 4 geometric brand shapes with curtain reveal, and dynamic copyright + `Back to top` bar) paired with isolated `?footer-editor` workspace & localStorage draft persistence |
| `testimonials` | `TestimonialsSection` | `SectionConfig<'testimonials'>` + `testimonials` | Text + optional video testimonials |
| `faq` | `FaqSection` | `SectionConfig<'faq'>` + `faqs` | Unlimited repeatable FAQ items |
| `contact_cta` | `ContactCtaSection` | `SectionConfig<'contact_cta'>` -> `contact_enquiries` | Repeatable `ContactDetailItem[]` + validated enquiry submission |
| `footer` | `FooterSection` | `SectionConfig<'footer'>` + `navigation_menus` | Dynamic links, social profiles, back-to-top |

### 3.2 Five-Tab Configuration Contract per Section

Every `PageSectionRecord.config` contains:
1. **`content`**: Section-specific fields (`eyebrow`, `heading`, `description`, CTAs, validated `MediaRef` objects with `mediaId`, repeatable item arrays with `{ id, enabled, order }`).
2. **`design`**: Color tokens (`BrandColorToken`) or validated hex values, gradient presets, typography weights, text alignment, max-width preset, card spacing, border radius, border color, image aspect ratio, column count, and section visibility.
3. **`desktop`** & **`mobile`** (`ResponsiveSectionSettings`): Independent visibility, heading scale (`0.75`–`1.35`), body size (`px`), horizontal/top/bottom padding (`px`), column count, image position, image aspect ratio, content alignment, card width preset, carousel spacing, and animation intensity. Tablet layouts (`768px`–`1023px`) derive fluid intermediate CSS defaults automatically unless overridden via responsive clamp math.
4. **`animation`**: `enabled`, `mobileEnabled`, curated `EntrancePreset`, `durationSec`, `delaySec`, `staggerSec`, `parallaxIntensity`, `scrollIntensity`, `marqueeSpeedSec`, `marqueeDirection`, `carouselAutoplay`, `carouselIntervalMs`, and `HoverPreset`. No arbitrary JS strings or executable GSAP code are ever stored or evaluated.

### 3.3 Safe Styling Delivery (Preserving Tailwind v4 + CSS Specificity)

To prevent invalid user inputs or Tailwind purge gaps from breaking the site:
- Visual settings resolve through a strict **CSS Custom Property adapter** (`--sec-bg`, `--sec-fg`, `--sec-accent`, `--sec-pad-top-desktop`, `--sec-pad-top-mobile`, `--sec-cols-desktop`, `--sec-cols-mobile`, etc.) clamped against `CMS_CONSTRAINTS`.
- Preserved sections (`Header`, `HeroSection`) render their exact existing CSS classes and fall back to `theme.css` variables unless explicitly overridden in CMS.
- All URLs are validated (`https://`, `/`, `#`, `mailto:`, `tel:` only — blocking `javascript:` and `data:` XSS vectors). No `dangerouslySetInnerHTML` for unvalidated rich text.

---

## 4. Database, Storage & Security Architecture (Supabase)

### 4.1 Planned PostgreSQL Schema (16 Core Tables)

1. **`admin_profiles`**: `id` (FK `auth.users`), `email`, `full_name`, `role` (`'super_admin' | 'editor'`), `is_active`, timestamps.
2. **`website_pages`**: `id`, `slug` (unique, `'home'`), `title`, `is_home`, `is_published`, timestamps.
3. **`page_sections`**: Working **draft** sections (`id`, `page_id`, `section_key`, `type`, `label`, `display_order`, `is_enabled`, `config` JSONB, `version`, timestamps).
4. **`section_revisions`**: Per-section history (`id`, `section_id`, `version`, `config_snapshot` JSONB, `published_by`, `note`, `created_at`).
5. **`publish_revisions`**: Atomic full-page snapshots (`id`, `page_id`, `version`, `snapshot` JSONB containing page + theme + seo + header menu + ordered enabled sections, `is_current`, `published_by`, `note`, `created_at`).
6. **`global_theme_settings`**: Studio name, logo refs, favicon ref, palette JSONB, fonts, container width, contact email, social profiles JSONB.
7. **`navigation_menus`**: `id`, `key` (`'header_main' | 'footer_links'`), `title`, `cta_label`, `cta_target` JSONB.
8. **`navigation_items`**: `id`, `menu_id`, `label`, `target_type`, `href`, `display_order`, `is_visible`, `open_in_new_tab`.
9. **`seo_settings`**: `id`, `page_id`, `meta_title`, `meta_description`, `canonical_url`, `og_title`, `og_description`, `og_image` JSONB, `robots_index`.
10. **`media_assets`**: `id`, `bucket`, `storage_path`, `public_url`, `file_name`, `kind` (`'image' | 'logo' | 'video'`), `mime_type`, `size_bytes`, `width`, `height`, `duration_sec`, `alt_text`, `uploaded_by`, timestamps.
11. **`portfolio_projects`**: `id`, `title`, `slug`, `client_name`, `category`, `description`, `cover_image` JSONB, `gallery` JSONB, `video` JSONB, `external_url`, `is_featured`, `display_order`, `is_published`, timestamps.
12. **`services`**: `id`, `name`, `slug`, `short_description`, `detailed_content`, `deliverables` JSONB, `icon_name`, `artwork_image` JSONB, `cover_image` JSONB, `cta_label`, `cta_href`, `display_order`, `is_published`, timestamps.
13. **`client_brands`**: `id`, `name`, `logo` JSONB, `alt_text`, `website_url`, `display_order`, `is_visible`, timestamps.
14. **`testimonials`**: `id`, `client_name`, `designation`, `company`, `portrait` JSONB, `review_content`, `video_testimonial` JSONB, `display_order`, `is_visible`, timestamps.
15. **`faqs`**: `id`, `question`, `answer`, `category`, `display_order`, `is_visible`, timestamps.
16. **`contact_enquiries`**: `id`, `sender_name`, `sender_email`, `service_interest`, `project_overview`, `source_section`, `status` (`'new' | 'reviewed' | 'replied' | 'archived'`), `admin_notes`, timestamps.

### 4.2 Draft / Publish Separation & Row Level Security (RLS)

- Helper SQL function `public.is_admin()` (`SECURITY DEFINER`, checks `admin_profiles` where `id = auth.uid() AND is_active = true`).
- **Draft / Admin-Only Tables** (`admin_profiles`, `page_sections`, `section_revisions`, `website_pages`, `global_theme_settings`, `navigation_menus`, `navigation_items`, `seo_settings`, `contact_enquiries`):
  - `anon` has **zero** `SELECT` access to `page_sections` drafts or `contact_enquiries`.
  - Public enquiry submission uses an `INSERT`-only policy (or `submit_contact_enquiry` RPC with rate/length validation) on `contact_enquiries`; only admins can `SELECT`/`UPDATE`/`DELETE` enquiries.
- **Public Published Snapshot & Collections**:
  - `publish_revisions`: `anon` can `SELECT` ONLY where `is_current = true`.
  - `portfolio_projects` & `services`: `anon` can `SELECT` ONLY where `is_published = true`.
  - `client_brands`, `testimonials`, `faqs`: `anon` can `SELECT` ONLY where `is_visible = true`.
  - `media_assets`: `anon` can `SELECT` metadata needed for rendering; only `is_admin()` can upload, replace, or delete.
- **Atomic Publish & Rollback RPCs**:
  - `publish_page_snapshot(p_page_id uuid, p_note text)`: verifies `is_admin()`, validates structure, marks prior `is_current = false`, inserts a new `publish_revisions` snapshot + `section_revisions`, and returns the published version.
  - `restore_publish_revision(p_revision_id uuid)`: restores an earlier snapshot into working draft tables (or re-publishes cleanly) inside a transaction.
  - `check_media_dependencies(p_media_id uuid)`: scans `page_sections` (plus current `publish_revisions` and collection tables) before allowing storage deletion.

### 4.3 Supabase Storage Buckets & Validation

- Buckets:
  - `studio-media` (public read, admin-only write/update/delete; subfolders `images/`, `logos/`, `videos/`, `portfolio/`, `services/`, `testimonials/`).
- Size & MIME enforcement (client + storage policy + bucket config):
  - Images: `webp`, `png`, `jpeg`, `avif` (`<= 5 MB`)
  - Logos: `svg`, `png`, `webp` (`<= 2 MB`, SVG sanitized/trusted admin upload only)
  - Videos: `mp4`, `webm` (`<= 50 MB`)

---

## 5. Three-Panel Visual Website Editor & Admin Routes

- Route structure via `react-router-dom`:
  - `/` -> Public site (`PublishedSiteProvider` + fallback config + dynamic section renderer)
  - `/admin/login` -> Supabase Auth login screen
  - `/admin` -> Protected layout (sidebar navigation across Dashboard Overview, Visual Website Editor, Navigation, Portfolio, Services, Trusted Brands, Testimonials, FAQs, Media Library, Contact Enquiries, SEO Settings, Global Theme Settings)
  - `/admin/editor` -> Three-panel Shopify-style Visual Website Editor:
    - **Left Panel**: Section list (`dnd-kit` drag-and-drop reorder, Add Section library modal, visibility toggle, duplicate, delete with confirmation)
    - **Center Panel**: Live iframe-isolated or container-scoped preview rendering the **actual React components** at Desktop (`1440px`), Tablet (`768px`), and Mobile (`390px`) widths with active section outline highlighting
    - **Right Panel**: 5-tab RHF + Zod inspector (`Content`, `Design`, `Desktop`, `Mobile`, `Animation`) + inline Media Library picker + Save Draft / Preview Draft / Publish / Reset Section / Undo-Redo controls

---

## 6. Phased Migration Plan (Zero-Regression Strategy)

- **Phase A (Current — Complete)**: Codebase audit, hardcoded inventory, typed schema architecture (`src/types/cms.ts`), `DESIGN_SPEC.md`, and `PROJECT_STATUS.md`.
- **Phase B**: Install CMS dependencies, create Supabase SQL migrations (tables, RLS policies, RPCs, storage bucket & policies), configure `.env.example` & Supabase client singleton (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` only — never `service_role`).
- **Phase C**: Build Zod runtime schemas, CSS custom-property design adapter, `sectionRegistry`, and `SiteConfigProvider` (with bundled static fallback + stale-while-revalidate cache).
- **Phase D**: Connect `Header` and `HeroSection` to `SiteConfigProvider` and `SectionConfig<'hero'>` while verifying pixel-identical desktop/tablet/mobile snapshots against `.qa/hero*.png` and `.qa/nav*.png`.
- **Phase E**: Build `/admin` auth guard, responsive sidebar shell, and the three-panel visual editor (`dnd-kit`, `React Hook Form`, `Zod`, live component preview).
- **Phase F**: Build remaining sections (`marquee_band`, `trusted_brands`, `services`, `portfolio`, `about_approach`, `testimonials`, `faq`, `contact_cta`, `footer`) in pairs: public component + Zod/RHF editor controls + collection CRUD module.
- **Phase G**: Complete draft/preview/publish workflow, revision restore, Media Library with dependency checks, Contact Enquiries inbox, SEO & Global Theme panels.
- **Phase H**: Full responsive (`320px`–`1920px`), functional, performance (lazy loading, CLS, caching), and security verification (RLS verification for `anon` vs admin).
