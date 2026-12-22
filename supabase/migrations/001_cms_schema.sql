-- =============================================================================
-- ICS Creative Media Studio — Dynamic CMS & Custom Admin Schema
-- Run this migration in your Supabase SQL Editor (PostgreSQL 15+).
-- Covers 16 core tables, RLS draft/publish separation, Storage policies,
-- atomic publish snapshots, revision rollback, and media dependency checks.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------------------------
-- 1. Admin Profiles & Authorization Helper
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text,
  role text NOT NULL DEFAULT 'editor' CHECK (role IN ('super_admin', 'editor')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
      AND is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- 2. Pages, Draft Sections & Revisions
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.website_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  is_home boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.page_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id uuid NOT NULL REFERENCES public.website_pages(id) ON DELETE CASCADE,
  section_key text NOT NULL,
  type text NOT NULL CHECK (type IN (
    'hero', 'marquee_band', 'trusted_brands', 'services', 'portfolio',
    'about_approach', 'showreel', 'results_impact', 'about_us',
    'testimonials', 'faq', 'contact_cta', 'footer'
  )),
  label text NOT NULL,
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  is_enabled boolean NOT NULL DEFAULT true,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (page_id, section_key)
);

CREATE INDEX IF NOT EXISTS idx_page_sections_order
  ON public.page_sections (page_id, display_order);

CREATE TABLE IF NOT EXISTS public.section_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id uuid NOT NULL REFERENCES public.page_sections(id) ON DELETE CASCADE,
  version integer NOT NULL,
  config_snapshot jsonb NOT NULL,
  published_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.publish_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id uuid NOT NULL REFERENCES public.website_pages(id) ON DELETE CASCADE,
  version integer NOT NULL,
  snapshot jsonb NOT NULL,
  is_current boolean NOT NULL DEFAULT false,
  published_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_one_current_publish_per_page
  ON public.publish_revisions (page_id)
  WHERE is_current = true;

-- ---------------------------------------------------------------------------
-- 3. Global Theme, Navigation & SEO Settings
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.global_theme_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  studio_name text NOT NULL DEFAULT 'ICS',
  logo_light jsonb NOT NULL DEFAULT '{}'::jsonb,
  logo_dark jsonb,
  favicon jsonb,
  palette jsonb NOT NULL DEFAULT '{}'::jsonb,
  display_font text NOT NULL DEFAULT 'Satoshi',
  body_font text NOT NULL DEFAULT 'Satoshi',
  container_max_width_px integer NOT NULL DEFAULT 1600 CHECK (container_max_width_px BETWEEN 960 AND 1920),
  contact_email text,
  social_profiles jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.navigation_menus (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE CHECK (key IN ('header_main', 'footer_links')),
  title text NOT NULL,
  cta_label text NOT NULL DEFAULT 'Let’s Create',
  cta_target jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.navigation_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id uuid NOT NULL REFERENCES public.navigation_menus(id) ON DELETE CASCADE,
  label text NOT NULL,
  target_type text NOT NULL DEFAULT 'anchor' CHECK (target_type IN ('anchor', 'route', 'external', 'modal')),
  href text NOT NULL,
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  is_visible boolean NOT NULL DEFAULT true,
  open_in_new_tab boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.seo_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id uuid REFERENCES public.website_pages(id) ON DELETE CASCADE,
  meta_title text NOT NULL DEFAULT 'ICS — Creative Media Studio',
  meta_description text NOT NULL DEFAULT '',
  canonical_url text,
  og_title text NOT NULL DEFAULT '',
  og_description text NOT NULL DEFAULT '',
  og_image jsonb,
  robots_index boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 4. Media Assets & Agency Collections
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket text NOT NULL DEFAULT 'studio-media',
  storage_path text NOT NULL UNIQUE,
  public_url text NOT NULL,
  file_name text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('image', 'logo', 'video')),
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 52428800),
  width integer,
  height integer,
  duration_sec numeric,
  alt_text text NOT NULL DEFAULT '',
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.portfolio_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  client_name text NOT NULL DEFAULT '',
  category text NOT NULL,
  description text NOT NULL DEFAULT '',
  deliverables jsonb NOT NULL DEFAULT '[]'::jsonb,
  cover_image jsonb NOT NULL DEFAULT '{}'::jsonb,
  mobile_cover_image jsonb,
  gallery jsonb NOT NULL DEFAULT '[]'::jsonb,
  media_type text NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
  video jsonb,
  video_thumbnail jsonb,
  media_aspect_ratio text NOT NULL DEFAULT '16/10',
  external_url text,
  is_featured boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  is_placeholder boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  short_description text NOT NULL DEFAULT '',
  detailed_content text NOT NULL DEFAULT '',
  deliverables jsonb NOT NULL DEFAULT '[]'::jsonb,
  icon_name text NOT NULL DEFAULT 'sparkles',
  artwork_image jsonb,
  cover_image jsonb,
  cta_label text NOT NULL DEFAULT 'Details',
  cta_href text NOT NULL DEFAULT '#contact',
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.client_brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo jsonb NOT NULL DEFAULT '{}'::jsonb,
  alt_text text NOT NULL DEFAULT '',
  website_url text,
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL,
  designation text NOT NULL DEFAULT '',
  company text NOT NULL DEFAULT '',
  portrait jsonb,
  review_content text NOT NULL,
  video_testimonial jsonb,
  service_category text NOT NULL DEFAULT 'branding',
  is_approved boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  category text,
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 5. Contact & Project Enquiries Inbox
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name text NOT NULL CHECK (char_length(trim(sender_name)) BETWEEN 2 AND 120),
  sender_email text NOT NULL CHECK (char_length(trim(sender_email)) BETWEEN 5 AND 160),
  service_interest text NOT NULL DEFAULT 'General',
  project_overview text NOT NULL CHECK (char_length(trim(project_overview)) BETWEEN 3 AND 3000),
  source_section text NOT NULL DEFAULT 'contact',
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'replied', 'archived')),
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 6. Automatic updated_at triggers
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  tbl text;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'admin_profiles', 'website_pages', 'page_sections',
      'global_theme_settings', 'navigation_menus', 'navigation_items',
      'seo_settings', 'media_assets', 'portfolio_projects',
      'services', 'client_brands', 'testimonials', 'faqs', 'contact_enquiries'
    ])
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at()',
      tbl, tbl
    );
  END LOOP;
END $$;

-- ---------------------------------------------------------------------------
-- 7. Strict Row Level Security (Draft/Publish & Admin Protection)
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  tbl text;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'admin_profiles', 'website_pages', 'page_sections', 'section_revisions',
      'publish_revisions', 'global_theme_settings', 'navigation_menus',
      'navigation_items', 'seo_settings', 'media_assets', 'portfolio_projects',
      'services', 'client_brands', 'testimonials', 'faqs', 'contact_enquiries'
    ])
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
  END LOOP;
END $$;

-- Admin-only full policies
DO $$
DECLARE
  tbl text;
BEGIN
  FOR tbl IN
    SELECT unnest(ARRAY[
      'admin_profiles', 'website_pages', 'page_sections', 'section_revisions',
      'publish_revisions', 'global_theme_settings', 'navigation_menus',
      'navigation_items', 'seo_settings', 'media_assets', 'portfolio_projects',
      'services', 'client_brands', 'testimonials', 'faqs', 'contact_enquiries'
    ])
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "%s_admin_all" ON public.%I', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "%s_admin_all" ON public.%I FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())',
      tbl, tbl
    );
  END LOOP;
END $$;

-- Public (`anon` / `authenticated` visitors) policies: PUBLISHED / VISIBLE ONLY
DROP POLICY IF EXISTS "publish_revisions_public_read" ON public.publish_revisions;
CREATE POLICY "publish_revisions_public_read"
  ON public.publish_revisions FOR SELECT TO anon, authenticated
  USING (is_current = true);

DROP POLICY IF EXISTS "portfolio_public_read" ON public.portfolio_projects;
CREATE POLICY "portfolio_public_read"
  ON public.portfolio_projects FOR SELECT TO anon, authenticated
  USING (is_published = true);

DROP POLICY IF EXISTS "services_public_read" ON public.services;
CREATE POLICY "services_public_read"
  ON public.services FOR SELECT TO anon, authenticated
  USING (is_published = true);

DROP POLICY IF EXISTS "brands_public_read" ON public.client_brands;
CREATE POLICY "brands_public_read"
  ON public.client_brands FOR SELECT TO anon, authenticated
  USING (is_visible = true);

DROP POLICY IF EXISTS "testimonials_public_read" ON public.testimonials;
CREATE POLICY "testimonials_public_read"
  ON public.testimonials FOR SELECT TO anon, authenticated
  USING (is_visible = true AND is_approved = true);

DROP POLICY IF EXISTS "faqs_public_read" ON public.faqs;
CREATE POLICY "faqs_public_read"
  ON public.faqs FOR SELECT TO anon, authenticated
  USING (is_visible = true);

DROP POLICY IF EXISTS "media_public_read" ON public.media_assets;
CREATE POLICY "media_public_read"
  ON public.media_assets FOR SELECT TO anon, authenticated
  USING (true);

-- Public enquiry submission: INSERT ONLY with status forced to 'new'
DROP POLICY IF EXISTS "contact_enquiries_public_insert" ON public.contact_enquiries;
CREATE POLICY "contact_enquiries_public_insert"
  ON public.contact_enquiries FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'new'
    AND admin_notes IS NULL
    AND char_length(trim(sender_name)) BETWEEN 2 AND 120
    AND char_length(trim(sender_email)) BETWEEN 5 AND 160
    AND char_length(trim(project_overview)) BETWEEN 3 AND 3000
  );

-- ---------------------------------------------------------------------------
-- 8. Atomic Publish, Revision Rollback & Media Dependency RPCs
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.publish_page_snapshot(p_page_id uuid, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_next_version integer;
  v_page jsonb;
  v_theme jsonb;
  v_seo jsonb;
  v_menu jsonb;
  v_sections jsonb;
  v_snapshot jsonb;
  v_rev_id uuid;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: active admin required';
  END IF;

  SELECT COALESCE(MAX(version), 0) + 1 INTO v_next_version
  FROM public.publish_revisions
  WHERE page_id = p_page_id;

  SELECT to_jsonb(p.*) INTO v_page FROM public.website_pages p WHERE p.id = p_page_id;
  SELECT to_jsonb(t.*) INTO v_theme FROM public.global_theme_settings t ORDER BY t.updated_at DESC LIMIT 1;
  SELECT to_jsonb(s.*) INTO v_seo FROM public.seo_settings s WHERE s.page_id = p_page_id OR s.page_id IS NULL ORDER BY s.updated_at DESC LIMIT 1;

  SELECT jsonb_build_object(
    'id', m.id,
    'key', m.key,
    'title', m.title,
    'ctaLabel', m.cta_label,
    'ctaTarget', m.cta_target,
    'items', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', i.id,
        'menuId', i.menu_id,
        'label', i.label,
        'targetType', i.target_type,
        'href', i.href,
        'displayOrder', i.display_order,
        'isVisible', i.is_visible,
        'openInNewTab', i.open_in_new_tab
      ) ORDER BY i.display_order)
      FROM public.navigation_items i WHERE i.menu_id = m.id AND i.is_visible = true
    ), '[]'::jsonb)
  ) INTO v_menu
  FROM public.navigation_menus m
  WHERE m.key = 'header_main'
  LIMIT 1;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', s.id,
    'pageId', s.page_id,
    'sectionKey', s.section_key,
    'type', s.type,
    'label', s.label,
    'displayOrder', s.display_order,
    'isEnabled', s.is_enabled,
    'config', s.config,
    'version', s.version
  ) ORDER BY s.display_order), '[]'::jsonb) INTO v_sections
  FROM public.page_sections s
  WHERE s.page_id = p_page_id;

  v_snapshot := jsonb_build_object(
    'version', v_next_version,
    'page', COALESCE(v_page, '{}'::jsonb),
    'theme', COALESCE(v_theme, '{}'::jsonb),
    'seo', COALESCE(v_seo, '{}'::jsonb),
    'headerMenu', COALESCE(v_menu, '{}'::jsonb),
    'sections', COALESCE(v_sections, '[]'::jsonb),
    'publishedAt', now()
  );

  UPDATE public.publish_revisions SET is_current = false WHERE page_id = p_page_id AND is_current = true;

  INSERT INTO public.publish_revisions (page_id, version, snapshot, is_current, published_by, note)
  VALUES (p_page_id, v_next_version, v_snapshot, true, auth.uid(), p_note)
  RETURNING id INTO v_rev_id;

  UPDATE public.website_pages SET is_published = true WHERE id = p_page_id;

  INSERT INTO public.section_revisions (section_id, version, config_snapshot, published_by, note)
  SELECT s.id, s.version, s.config, auth.uid(), COALESCE(p_note, 'Published snapshot v' || v_next_version)
  FROM public.page_sections s
  WHERE s.page_id = p_page_id;

  RETURN jsonb_build_object('revisionId', v_rev_id, 'version', v_next_version);
END;
$$;

CREATE OR REPLACE FUNCTION public.restore_publish_revision(p_revision_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rev public.publish_revisions%ROWTYPE;
  v_item jsonb;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: active admin required';
  END IF;

  SELECT * INTO v_rev FROM public.publish_revisions WHERE id = p_revision_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Revision not found';
  END IF;

  UPDATE public.publish_revisions SET is_current = false WHERE page_id = v_rev.page_id AND is_current = true;
  UPDATE public.publish_revisions SET is_current = true WHERE id = p_revision_id;

  IF jsonb_typeof(v_rev.snapshot -> 'sections') = 'array' THEN
    FOR v_item IN SELECT * FROM jsonb_array_elements(v_rev.snapshot -> 'sections')
    LOOP
      UPDATE public.page_sections
      SET display_order = COALESCE((v_item ->> 'displayOrder')::integer, display_order),
          is_enabled = COALESCE((v_item ->> 'isEnabled')::boolean, is_enabled),
          label = COALESCE(v_item ->> 'label', label),
          config = COALESCE(v_item -> 'config', config),
          version = version + 1
      WHERE id = (v_item ->> 'id')::uuid;
    END LOOP;
  END IF;

  RETURN jsonb_build_object('restoredRevisionId', v_rev.id, 'version', v_rev.version);
END;
$$;

CREATE OR REPLACE FUNCTION public.check_media_dependencies(p_media_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_needle text := p_media_id::text;
  v_refs jsonb := '[]'::jsonb;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: active admin required';
  END IF;

  SELECT COALESCE(jsonb_agg(jsonb_build_object('kind', kind, 'title', title)), '[]'::jsonb)
  INTO v_refs
  FROM (
    SELECT 'section' AS kind, label AS title FROM public.page_sections WHERE config::text LIKE '%' || v_needle || '%'
    UNION ALL
    SELECT 'portfolio' AS kind, title FROM public.portfolio_projects WHERE cover_image::text LIKE '%' || v_needle || '%' OR gallery::text LIKE '%' || v_needle || '%' OR video::text LIKE '%' || v_needle || '%'
    UNION ALL
    SELECT 'service' AS kind, name AS title FROM public.services WHERE artwork_image::text LIKE '%' || v_needle || '%' OR cover_image::text LIKE '%' || v_needle || '%'
    UNION ALL
    SELECT 'brand' AS kind, name AS title FROM public.client_brands WHERE logo::text LIKE '%' || v_needle || '%'
    UNION ALL
    SELECT 'testimonial' AS kind, client_name AS title FROM public.testimonials WHERE portrait::text LIKE '%' || v_needle || '%' OR video_testimonial::text LIKE '%' || v_needle || '%'
  ) refs;

  RETURN v_refs;
END;
$$;

-- ---------------------------------------------------------------------------
-- 9. Supabase Storage Bucket & Policies
-- ---------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'studio-media',
  'studio-media',
  true,
  52428800,
  ARRAY[
    'image/webp', 'image/png', 'image/jpeg', 'image/avif',
    'image/svg+xml', 'video/mp4', 'video/webm'
  ]
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "studio_media_public_read" ON storage.objects;
CREATE POLICY "studio_media_public_read"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'studio-media');

DROP POLICY IF EXISTS "studio_media_admin_write" ON storage.objects;
CREATE POLICY "studio_media_admin_write"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'studio-media' AND public.is_admin());

DROP POLICY IF EXISTS "studio_media_admin_update" ON storage.objects;
CREATE POLICY "studio_media_admin_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'studio-media' AND public.is_admin());

DROP POLICY IF EXISTS "studio_media_admin_delete" ON storage.objects;
CREATE POLICY "studio_media_admin_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'studio-media' AND public.is_admin());
