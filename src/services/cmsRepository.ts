import { footerConfig as defaultFooterConfig, sanitizeFooter, type FooterConfig } from '../config/sections/footer.config'
import { getSupabaseClient, isSupabaseConfigured, validateMediaUpload } from '../lib/supabase'
import type {
  AnyPageSectionRecord,
  ContactEnquiryRecord,
  EnquiryStatus,
  MediaAssetKind,
  MediaAssetRecord,
  PublishedSiteSnapshot,
} from '../types/cms'
import {
  createInitialWorkspaceState,
  type CmsRevisionEntry,
  type CmsWorkspaceState,
} from './cmsDefaults'

const WORKSPACE_KEY = 'ics.cms.workspace.v1'
const PUBLISHED_KEY = 'ics.cms.published.v1'
const ENQUIRIES_KEY = 'ics.cms.enquiries.v1'
const SESSION_KEY = 'ics.cms.session.v1'
const SYNC_EVENT = 'ics:cms-updated'

export interface CmsAdminSession {
  userId: string
  email: string
  fullName: string
  mode: 'supabase' | 'local'
  signedInAt: string
}

export interface SubmitEnquiryInput {
  fullName: string
  email: string
  phoneNumber?: string | null
  companyName?: string | null
  serviceInterest: string
  estimatedBudget?: string | null
  projectDescription: string
  sourceSection?: string
}

function broadcastChange(): void {
  window.dispatchEvent(new CustomEvent(SYNC_EVENT))
  try {
    if ('BroadcastChannel' in window) {
      const ch = new BroadcastChannel('ics-cms-sync')
      ch.postMessage({ ts: Date.now() })
      ch.close()
    }
  } catch {
    // BroadcastChannel unavailable in restricted browser contexts
  }
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function safeWriteJson<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

function readEnquiriesLocal(): ContactEnquiryRecord[] {
  return safeReadJson<ContactEnquiryRecord[]>(ENQUIRIES_KEY, [])
}

function writeEnquiriesLocal(items: ContactEnquiryRecord[]): void {
  safeWriteJson(ENQUIRIES_KEY, items)
  broadcastChange()
}

export function mergeWithSeedDefaults(
  partial: Partial<CmsWorkspaceState> | null | undefined,
): CmsWorkspaceState {
  const seed = createInitialWorkspaceState()
  if (!partial) {
    return {
      ...seed,
      enquiries: readEnquiriesLocal(),
    }
  }

  return {
    ...seed,
    ...partial,
    page: partial.page ?? seed.page,
    theme: { ...seed.theme, ...(partial.theme ?? {}) },
    seo: { ...seed.seo, ...(partial.seo ?? {}) },
    headerMenu: partial.headerMenu?.items?.length
      ? partial.headerMenu
      : seed.headerMenu,
    sections:
      Array.isArray(partial.sections) && partial.sections.length > 0
        ? partial.sections
        : seed.sections,
    footerConfig: partial.footerConfig
      ? sanitizeFooter(partial.footerConfig)
      : defaultFooterConfig,
    mediaAssets:
      Array.isArray(partial.mediaAssets) && partial.mediaAssets.length > 0
        ? partial.mediaAssets
        : seed.mediaAssets,
    revisions:
      Array.isArray(partial.revisions) && partial.revisions.length > 0
        ? partial.revisions
        : seed.revisions,
    enquiries: readEnquiriesLocal(),
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Failed to read media file'))
    reader.readAsDataURL(file)
  })
}

export const cmsRepository = {
  isSupabaseConfigured,

  subscribe(callback: () => void): () => void {
    const onCustom = () => callback()
    const onStorage = () => callback()
    window.addEventListener(SYNC_EVENT, onCustom)
    window.addEventListener('storage', onStorage)

    let bc: BroadcastChannel | null = null
    try {
      if ('BroadcastChannel' in window) {
        bc = new BroadcastChannel('ics-cms-sync')
        bc.onmessage = () => callback()
      }
    } catch {
      bc = null
    }

    return () => {
      window.removeEventListener(SYNC_EVENT, onCustom)
      window.removeEventListener('storage', onStorage)
      bc?.close()
    }
  },

  async getAdminSession(): Promise<CmsAdminSession | null> {
    const supabase = getSupabaseClient()
    if (supabase) {
      const { data } = await supabase.auth.getSession()
      const user = data.session?.user
      if (!user) return null
      const { data: profile } = await supabase
        .from('admin_profiles')
        .select('id,email,full_name,is_active')
        .eq('id', user.id)
        .eq('is_active', true)
        .maybeSingle()
      if (!profile) return null
      return {
        userId: user.id,
        email: profile.email || user.email || '',
        fullName: profile.full_name || 'Studio Admin',
        mode: 'supabase',
        signedInAt: new Date().toISOString(),
      }
    }

    return safeReadJson<CmsAdminSession | null>(SESSION_KEY, null)
  },

  async signInAdmin(
    email: string,
    password: string,
  ): Promise<{ ok: true; session: CmsAdminSession } | { ok: false; error: string }> {
    const cleanEmail = email.trim().toLowerCase()
    const supabase = getSupabaseClient()
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      })
      if (error || !data.user) {
        return { ok: false, error: error?.message || 'Invalid login credentials' }
      }
      const { data: profile } = await supabase
        .from('admin_profiles')
        .select('id,email,full_name,is_active')
        .eq('id', data.user.id)
        .eq('is_active', true)
        .maybeSingle()
      if (!profile) {
        await supabase.auth.signOut()
        return {
          ok: false,
          error: 'Account authenticated, but not authorized in admin_profiles.',
        }
      }
      const session: CmsAdminSession = {
        userId: data.user.id,
        email: profile.email || cleanEmail,
        fullName: profile.full_name || 'Studio Admin',
        mode: 'supabase',
        signedInAt: new Date().toISOString(),
      }
      return { ok: true, session }
    }

    // Local browser Studio Admin mode when Supabase env vars are not configured yet
    if (password.trim().length < 4) {
      return { ok: false, error: 'Passphrase must be at least 4 characters.' }
    }
    const localSession: CmsAdminSession = {
      userId: 'local-admin',
      email: cleanEmail || 'admin@ics.studio',
      fullName: 'Studio Admin (Local Mode)',
      mode: 'local',
      signedInAt: new Date().toISOString(),
    }
    safeWriteJson(SESSION_KEY, localSession)
    broadcastChange()
    return { ok: true, session: localSession }
  },

  async signOutAdmin(): Promise<void> {
    const supabase = getSupabaseClient()
    if (supabase) {
      await supabase.auth.signOut()
    }
    localStorage.removeItem(SESSION_KEY)
    broadcastChange()
  },

  loadWorkspace(): CmsWorkspaceState {
    const stored = safeReadJson<Partial<CmsWorkspaceState> | null>(WORKSPACE_KEY, null)
    return mergeWithSeedDefaults(stored)
  },

  loadPublishedSite(): {
    snapshot: PublishedSiteSnapshot
    footerConfig: FooterConfig
  } {
    const seed = createInitialWorkspaceState()
    const published = safeReadJson<{
      snapshot?: PublishedSiteSnapshot
      footerConfig?: FooterConfig
    } | null>(PUBLISHED_KEY, null)
    if (!published?.snapshot) {
      return {
        snapshot: seed.revisions[0].snapshot,
        footerConfig: seed.footerConfig,
      }
    }
    return {
      snapshot: published.snapshot,
      footerConfig: published.footerConfig
        ? sanitizeFooter(published.footerConfig)
        : seed.footerConfig,
    }
  },

  async hydratePublishedFromRemote(): Promise<{
    snapshot: PublishedSiteSnapshot
    footerConfig: FooterConfig
  } | null> {
    const supabase = getSupabaseClient()
    if (!supabase) return null

    const { data, error } = await supabase
      .from('publish_revisions')
      .select('id,version,snapshot,published_at:created_at')
      .eq('is_current', true)
      .order('version', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error || !data?.snapshot) return null
    const snap = data.snapshot as PublishedSiteSnapshot
    const maybeFooter = (snap as unknown as { footerConfig?: FooterConfig }).footerConfig
    const next = {
      snapshot: { ...snap, revisionId: data.id, version: data.version },
      footerConfig: maybeFooter ? sanitizeFooter(maybeFooter) : defaultFooterConfig,
    }
    safeWriteJson(PUBLISHED_KEY, next)
    return next
  },

  saveDraft(nextWorkspace: CmsWorkspaceState): CmsWorkspaceState {
    const updated: CmsWorkspaceState = {
      ...nextWorkspace,
      hasUnpublishedChanges: true,
      lastSavedAt: new Date().toISOString(),
    }
    safeWriteJson(WORKSPACE_KEY, updated)
    broadcastChange()
    return updated
  },

  async publishWorkspace(
    workspace: CmsWorkspaceState,
    note = 'Published update from Visual Editor',
  ): Promise<CmsWorkspaceState> {
    const nextVersion = workspace.publishedVersion + 1
    const now = new Date().toISOString()
    const revisionId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `rev-${Date.now()}`

    const snapshot: PublishedSiteSnapshot = {
      revisionId,
      version: nextVersion,
      page: { ...workspace.page, isPublished: true, updatedAt: now },
      theme: { ...workspace.theme, updatedAt: now },
      seo: { ...workspace.seo, updatedAt: now },
      headerMenu: workspace.headerMenu,
      sections: workspace.sections.map((s, idx) => ({
        ...s,
        displayOrder: idx,
        updatedAt: now,
      })) as AnyPageSectionRecord[],
      publishedAt: now,
    }

    const entry: CmsRevisionEntry = {
      revisionId,
      version: nextVersion,
      note,
      publishedAt: now,
      snapshot,
      footerConfig: sanitizeFooter(workspace.footerConfig),
    }

    const publishedPayload = {
      snapshot,
      footerConfig: entry.footerConfig,
    }

    const supabase = getSupabaseClient()
    if (supabase) {
      await supabase.from('publish_revisions').update({ is_current: false }).eq('page_id', workspace.page.id)
      await supabase.from('publish_revisions').insert({
        page_id: workspace.page.id,
        version: nextVersion,
        snapshot: { ...snapshot, footerConfig: entry.footerConfig },
        is_current: true,
        note,
      })
    }

    safeWriteJson(PUBLISHED_KEY, publishedPayload)
    const nextWorkspace: CmsWorkspaceState = {
      ...workspace,
      page: snapshot.page,
      sections: snapshot.sections,
      revisions: [entry, ...workspace.revisions].slice(0, 20),
      hasUnpublishedChanges: false,
      lastSavedAt: now,
      publishedVersion: nextVersion,
    }
    safeWriteJson(WORKSPACE_KEY, nextWorkspace)
    broadcastChange()
    return nextWorkspace
  },

  async restoreRevision(
    workspace: CmsWorkspaceState,
    revisionId: string,
  ): Promise<CmsWorkspaceState | null> {
    const target = workspace.revisions.find((r) => r.revisionId === revisionId)
    if (!target) return null
    const now = new Date().toISOString()

    const restored: CmsWorkspaceState = {
      ...workspace,
      page: target.snapshot.page,
      theme: target.snapshot.theme,
      seo: target.snapshot.seo,
      headerMenu: target.snapshot.headerMenu,
      sections: target.snapshot.sections,
      footerConfig: sanitizeFooter(target.footerConfig),
      hasUnpublishedChanges: true,
      lastSavedAt: now,
    }
    safeWriteJson(WORKSPACE_KEY, restored)
    safeWriteJson(PUBLISHED_KEY, {
      snapshot: target.snapshot,
      footerConfig: sanitizeFooter(target.footerConfig),
    })
    broadcastChange()
    return restored
  },

  async submitContactEnquiry(input: SubmitEnquiryInput): Promise<{
    ok: true
    enquiry: ContactEnquiryRecord
    mode: 'live'
  } | {
    ok: false
    error: string
  }> {
    const now = new Date().toISOString()
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `enq-${Date.now()}`

    const record: ContactEnquiryRecord = {
      id,
      senderName: input.fullName.trim(),
      senderEmail: input.email.trim(),
      phoneNumber: input.phoneNumber ?? null,
      companyName: input.companyName ?? null,
      serviceInterest: input.serviceInterest.trim() || 'General',
      estimatedBudget: input.estimatedBudget ?? null,
      projectOverview: input.projectDescription.trim(),
      sourceSection: input.sourceSection || 'contact',
      status: 'new',
      adminNotes: null,
      createdAt: now,
      updatedAt: now,
    }

    const supabase = getSupabaseClient()
    if (supabase) {
      const { error } = await supabase.from('contact_enquiries').insert({
        id: record.id,
        sender_name: record.senderName,
        sender_email: record.senderEmail,
        service_interest: record.serviceInterest,
        project_overview: record.projectOverview,
        source_section: record.sourceSection,
        status: 'new',
      })
      if (error) {
        return { ok: false, error: error.message || 'Unable to submit enquiry right now.' }
      }
    }

    const existing = readEnquiriesLocal()
    writeEnquiriesLocal([record, ...existing])
    return { ok: true, enquiry: record, mode: 'live' }
  },

  async fetchEnquiries(): Promise<ContactEnquiryRecord[]> {
    const supabase = getSupabaseClient()
    if (supabase) {
      const { data, error } = await supabase
        .from('contact_enquiries')
        .select('*')
        .order('created_at', { ascending: false })
      if (!error && Array.isArray(data)) {
        const mapped: ContactEnquiryRecord[] = data.map((row) => ({
          id: String(row.id),
          senderName: String(row.sender_name),
          senderEmail: String(row.sender_email),
          serviceInterest: String(row.service_interest || 'General'),
          projectOverview: String(row.project_overview || ''),
          sourceSection: String(row.source_section || 'contact'),
          status: (row.status as EnquiryStatus) || 'new',
          adminNotes: row.admin_notes ? String(row.admin_notes) : null,
          createdAt: String(row.created_at),
          updatedAt: String(row.updated_at || row.created_at),
        }))
        writeEnquiriesLocal(mapped)
        return mapped
      }
    }
    return readEnquiriesLocal()
  },

  async updateEnquiry(
    id: string,
    patch: { status?: EnquiryStatus; adminNotes?: string | null },
  ): Promise<ContactEnquiryRecord[]> {
    const supabase = getSupabaseClient()
    if (supabase) {
      await supabase
        .from('contact_enquiries')
        .update({
          ...(patch.status ? { status: patch.status } : {}),
          ...(patch.adminNotes !== undefined ? { admin_notes: patch.adminNotes } : {}),
        })
        .eq('id', id)
    }

    const next = readEnquiriesLocal().map((item) =>
      item.id === id
        ? {
            ...item,
            ...(patch.status ? { status: patch.status } : {}),
            ...(patch.adminNotes !== undefined ? { adminNotes: patch.adminNotes } : {}),
            updatedAt: new Date().toISOString(),
          }
        : item,
    )
    writeEnquiriesLocal(next)
    return next
  },

  async deleteEnquiry(id: string): Promise<ContactEnquiryRecord[]> {
    const supabase = getSupabaseClient()
    if (supabase) {
      await supabase.from('contact_enquiries').delete().eq('id', id)
    }
    const next = readEnquiriesLocal().filter((item) => item.id !== id)
    writeEnquiriesLocal(next)
    return next
  },

  async uploadMediaFile(
    file: File,
    kind: MediaAssetKind,
    altText: string,
  ): Promise<{ ok: true; asset: MediaAssetRecord } | { ok: false; error: string }> {
    const check = validateMediaUpload(file, kind)
    if (!check.ok) return { ok: false, error: check.message }

    const now = new Date().toISOString()
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `media-${Date.now()}`
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const storagePath = `${kind}s/${Date.now()}-${safeName}`

    const supabase = getSupabaseClient()
    if (supabase) {
      const { error: uploadError } = await supabase.storage
        .from('studio-media')
        .upload(storagePath, file, { contentType: file.type, upsert: false })
      if (uploadError) {
        return { ok: false, error: uploadError.message }
      }
      const { data: pub } = supabase.storage.from('studio-media').getPublicUrl(storagePath)
      const asset: MediaAssetRecord = {
        id,
        bucket: 'studio-media',
        storagePath,
        publicUrl: pub.publicUrl,
        fileName: file.name,
        kind,
        mimeType: file.type,
        sizeBytes: file.size,
        width: null,
        height: null,
        durationSec: null,
        altText: altText.trim() || file.name,
        uploadedBy: null,
        createdAt: now,
        updatedAt: now,
      }
      await supabase.from('media_assets').insert({
        id: asset.id,
        bucket: asset.bucket,
        storage_path: asset.storagePath,
        public_url: asset.publicUrl,
        file_name: asset.fileName,
        kind: asset.kind,
        mime_type: asset.mimeType,
        size_bytes: asset.sizeBytes,
        alt_text: asset.altText,
      })
      return { ok: true, asset }
    }

    // Local browser fallback: embed images <= 1.5MB as DataURL, larger/video as session ObjectURL
    const publicUrl =
      kind !== 'video' && file.size <= 1.5 * 1024 * 1024
        ? await readFileAsDataUrl(file)
        : URL.createObjectURL(file)

    return {
      ok: true,
      asset: {
        id,
        bucket: 'studio-media',
        storagePath,
        publicUrl,
        fileName: file.name,
        kind,
        mimeType: file.type,
        sizeBytes: file.size,
        width: null,
        height: null,
        durationSec: null,
        altText: altText.trim() || file.name,
        uploadedBy: 'local-admin',
        createdAt: now,
        updatedAt: now,
      },
    }
  },

  findMediaDependencies(workspace: CmsWorkspaceState, mediaUrl: string, mediaId: string): string[] {
    const refs: string[] = []
    for (const sec of workspace.sections) {
      const serialized = JSON.stringify(sec.config)
      if (serialized.includes(mediaUrl) || (mediaId && serialized.includes(mediaId))) {
        refs.push(`Section: ${sec.label}`)
      }
    }
    return refs
  },
}
