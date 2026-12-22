import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { CMS_CONSTRAINTS, type MediaAssetKind } from '../types/cms'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || ''
const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || ''

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

let cachedClient: SupabaseClient | null = null

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  }
  return cachedClient
}

export function validateMediaUpload(
  file: File,
  kind: MediaAssetKind,
): { ok: true } | { ok: false; message: string } {
  const limits = CMS_CONSTRAINTS.media
  if (kind === 'image') {
    if (!limits.allowedImageMimeTypes.includes(file.type as never)) {
      return {
        ok: false,
        message: 'Unsupported image format. Upload WebP, PNG, JPEG, or AVIF.',
      }
    }
    if (file.size > limits.maxImageBytes) {
      return { ok: false, message: 'Images must be 5 MB or smaller.' }
    }
    return { ok: true }
  }

  if (kind === 'logo') {
    if (!limits.allowedLogoMimeTypes.includes(file.type as never)) {
      return {
        ok: false,
        message: 'Unsupported logo format. Upload SVG, PNG, or WebP.',
      }
    }
    if (file.size > limits.maxLogoBytes) {
      return { ok: false, message: 'Logos must be 2 MB or smaller.' }
    }
    return { ok: true }
  }

  if (!limits.allowedVideoMimeTypes.includes(file.type as never)) {
    return { ok: false, message: 'Unsupported video format. Upload MP4 or WebM.' }
  }
  if (file.size > limits.maxVideoBytes) {
    return { ok: false, message: 'Videos must be 50 MB or smaller.' }
  }
  return { ok: true }
}
