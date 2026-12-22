import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { CmsContext } from './cmsContextDef'
import type { FooterConfig } from '../config/sections/footer.config'
import { cmsRepository, type CmsAdminSession } from '../services/cmsRepository'
import {
  createBlankSectionRecord,
  type CmsWorkspaceState,
} from '../services/cmsDefaults'
import type {
  AnyPageSectionRecord,
  ContactEnquiryRecord,
  EnquiryStatus,
  GlobalThemeSettings,
  MediaAssetKind,
  MediaAssetRecord,
  NavigationMenu,
  SectionType,
  SeoSettings,
} from '../types/cms'

export interface CmsContextValue {
  workspace: CmsWorkspaceState
  published: ReturnType<typeof cmsRepository.loadPublishedSite>
  session: CmsAdminSession | null
  authChecked: boolean
  isDraftPreviewMode: boolean
  setDraftPreviewMode: (enabled: boolean) => void
  canUndo: boolean
  canRedo: boolean
  undo: () => void
  redo: () => void
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ ok: true } | { ok: false; error: string }>
  signOut: () => Promise<void>
  updateWorkspace: (updater: (prev: CmsWorkspaceState) => CmsWorkspaceState) => void
  updateSection: (
    sectionId: string,
    updater: (section: AnyPageSectionRecord) => AnyPageSectionRecord,
  ) => void
  addSection: (type: SectionType) => AnyPageSectionRecord
  duplicateSection: (sectionId: string) => void
  deleteSection: (sectionId: string) => void
  toggleSectionEnabled: (sectionId: string) => void
  reorderSections: (orderedIds: string[]) => void
  resetSectionToDefault: (sectionId: string) => void
  updateFooter: (updater: (prev: FooterConfig) => FooterConfig) => void
  updateTheme: (updater: (prev: GlobalThemeSettings) => GlobalThemeSettings) => void
  updateSeo: (updater: (prev: SeoSettings) => SeoSettings) => void
  updateHeaderMenu: (updater: (prev: NavigationMenu) => NavigationMenu) => void
  publishChanges: (note?: string) => Promise<void>
  restoreRevision: (revisionId: string) => Promise<boolean>
  refreshEnquiries: () => Promise<void>
  updateEnquiry: (
    id: string,
    patch: { status?: EnquiryStatus; adminNotes?: string | null },
  ) => Promise<void>
  deleteEnquiry: (id: string) => Promise<void>
  addUploadedMedia: (
    file: File,
    kind: MediaAssetKind,
    altText: string,
  ) => Promise<{ ok: true; asset: MediaAssetRecord } | { ok: false; error: string }>
  removeMediaAsset: (
    mediaId: string,
  ) => { ok: true } | { ok: false; dependencies: string[] }
  enquiries: ContactEnquiryRecord[]
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const [workspace, setWorkspace] = useState<CmsWorkspaceState>(() =>
    cmsRepository.loadWorkspace(),
  )
  const [published, setPublished] = useState(() => cmsRepository.loadPublishedSite())
  const [session, setSession] = useState<CmsAdminSession | null>(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [isDraftPreviewMode, setDraftPreviewMode] = useState(false)
  const [historyPast, setHistoryPast] = useState<CmsWorkspaceState[]>([])
  const [historyFuture, setHistoryFuture] = useState<CmsWorkspaceState[]>([])

  useEffect(() => {
    void cmsRepository.getAdminSession().then((sess) => {
      setSession(sess)
      setAuthChecked(true)
    })
    void cmsRepository.hydratePublishedFromRemote().then((remote) => {
      if (remote) setPublished(remote)
    })
    void cmsRepository.fetchEnquiries().then((enq) => {
      setWorkspace((prev) => ({ ...prev, enquiries: enq }))
    })
  }, [])

  useEffect(() => {
    return cmsRepository.subscribe(() => {
      setWorkspace(cmsRepository.loadWorkspace())
      setPublished(cmsRepository.loadPublishedSite())
      void cmsRepository.getAdminSession().then(setSession)
    })
  }, [])

  // Apply Global Theme palette & SEO metadata to document head safely
  useEffect(() => {
    const activeTheme = isDraftPreviewMode
      ? workspace.theme
      : published.snapshot.theme
    const activeSeo = isDraftPreviewMode ? workspace.seo : published.snapshot.seo
    const root = document.documentElement
    for (const [token, hex] of Object.entries(activeTheme.palette)) {
      root.style.setProperty(`--color-${token}`, hex)
    }
    root.style.setProperty('--container-studio', `${activeTheme.containerMaxWidthPx}px`)
    if (activeSeo.metaTitle) {
      document.title = activeSeo.metaTitle
    }
    const descEl = document.querySelector('meta[name="description"]')
    if (descEl && activeSeo.metaDescription) {
      descEl.setAttribute('content', activeSeo.metaDescription)
    }
  }, [isDraftPreviewMode, workspace.theme, workspace.seo, published.snapshot.theme, published.snapshot.seo])

  const commitWorkspace = useCallback(
    (updater: (prev: CmsWorkspaceState) => CmsWorkspaceState, recordUndo = true) => {
      setWorkspace((prev) => {
        if (recordUndo) {
          setHistoryPast((past) => [...past.slice(-24), prev])
          setHistoryFuture([])
        }
        const next = updater(prev)
        return cmsRepository.saveDraft(next)
      })
    },
    [],
  )

  const undo = useCallback(() => {
    setHistoryPast((past) => {
      if (past.length === 0) return past
      const previous = past[past.length - 1]
      setWorkspace((current) => {
        setHistoryFuture((fut) => [current, ...fut.slice(0, 24)])
        cmsRepository.saveDraft(previous)
        return previous
      })
      return past.slice(0, -1)
    })
  }, [])

  const redo = useCallback(() => {
    setHistoryFuture((fut) => {
      if (fut.length === 0) return fut
      const next = fut[0]
      setWorkspace((current) => {
        setHistoryPast((past) => [...past.slice(-24), current])
        cmsRepository.saveDraft(next)
        return next
      })
      return fut.slice(1)
    })
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const res = await cmsRepository.signInAdmin(email, password)
    if (!res.ok) return res
    setSession(res.session)
    return { ok: true as const }
  }, [])

  const signOut = useCallback(async () => {
    await cmsRepository.signOutAdmin()
    setSession(null)
  }, [])

  const updateSection = useCallback(
    (sectionId: string, updater: (section: AnyPageSectionRecord) => AnyPageSectionRecord) => {
      commitWorkspace((prev) => ({
        ...prev,
        sections: prev.sections.map((s) =>
          s.id === sectionId
            ? { ...updater(s), updatedAt: new Date().toISOString() }
            : s,
        ),
      }))
    },
    [commitWorkspace],
  )

  const addSection = useCallback(
    (type: SectionType) => {
      const created = createBlankSectionRecord(type, workspace.sections.length)
      commitWorkspace((prev) => ({
        ...prev,
        sections: [...prev.sections, created],
      }))
      return created
    },
    [commitWorkspace, workspace.sections.length],
  )

  const duplicateSection = useCallback(
    (sectionId: string) => {
      commitWorkspace((prev) => {
        const idx = prev.sections.findIndex((s) => s.id === sectionId)
        if (idx < 0) return prev
        const src = prev.sections[idx]
        const uid = String(Date.now()).slice(-6)
        const copy: AnyPageSectionRecord = {
          ...(structuredClone(src) as AnyPageSectionRecord),
          id: `${src.id}-copy-${uid}`,
          sectionKey: `${src.sectionKey}-${uid}`,
          label: `${src.label} (Copy)`,
          updatedAt: new Date().toISOString(),
        }
        const list = [...prev.sections]
        list.splice(idx + 1, 0, copy)
        return {
          ...prev,
          sections: list.map((item, order) => ({ ...item, displayOrder: order })),
        }
      })
    },
    [commitWorkspace],
  )

  const deleteSection = useCallback(
    (sectionId: string) => {
      commitWorkspace((prev) => ({
        ...prev,
        sections: prev.sections
          .filter((s) => s.id !== sectionId)
          .map((item, order) => ({ ...item, displayOrder: order })),
      }))
    },
    [commitWorkspace],
  )

  const toggleSectionEnabled = useCallback(
    (sectionId: string) => {
      commitWorkspace((prev) => ({
        ...prev,
        sections: prev.sections.map((s) =>
          s.id === sectionId ? { ...s, isEnabled: !s.isEnabled } : s,
        ),
      }))
    },
    [commitWorkspace],
  )

  const reorderSections = useCallback(
    (orderedIds: string[]) => {
      commitWorkspace((prev) => {
        const map = new Map(prev.sections.map((s) => [s.id, s]))
        const next: AnyPageSectionRecord[] = []
        for (const id of orderedIds) {
          const item = map.get(id)
          if (item) next.push(item)
        }
        for (const item of prev.sections) {
          if (!orderedIds.includes(item.id)) next.push(item)
        }
        return {
          ...prev,
          sections: next.map((s, idx) => ({ ...s, displayOrder: idx })),
        }
      })
    },
    [commitWorkspace],
  )

  const resetSectionToDefault = useCallback(
    (sectionId: string) => {
      commitWorkspace((prev) => {
        const target = prev.sections.find((s) => s.id === sectionId)
        if (!target) return prev
        const fresh = createBlankSectionRecord(target.type, target.displayOrder)
        return {
          ...prev,
          sections: prev.sections.map((s) =>
            s.id === sectionId
              ? ({ ...fresh, id: target.id, sectionKey: target.sectionKey, label: target.label } as AnyPageSectionRecord)
              : s,
          ),
        }
      })
    },
    [commitWorkspace],
  )

  const updateFooter = useCallback(
    (updater: (prev: FooterConfig) => FooterConfig) => {
      commitWorkspace((prev) => ({
        ...prev,
        footerConfig: updater(prev.footerConfig),
      }))
    },
    [commitWorkspace],
  )

  const updateTheme = useCallback(
    (updater: (prev: GlobalThemeSettings) => GlobalThemeSettings) => {
      commitWorkspace((prev) => ({
        ...prev,
        theme: updater(prev.theme),
      }))
    },
    [commitWorkspace],
  )

  const updateSeo = useCallback(
    (updater: (prev: SeoSettings) => SeoSettings) => {
      commitWorkspace((prev) => ({
        ...prev,
        seo: updater(prev.seo),
      }))
    },
    [commitWorkspace],
  )

  const updateHeaderMenu = useCallback(
    (updater: (prev: NavigationMenu) => NavigationMenu) => {
      commitWorkspace((prev) => ({
        ...prev,
        headerMenu: updater(prev.headerMenu),
      }))
    },
    [commitWorkspace],
  )

  const publishChanges = useCallback(
    async (note?: string) => {
      const next = await cmsRepository.publishWorkspace(workspace, note)
      setWorkspace(next)
      setPublished(cmsRepository.loadPublishedSite())
    },
    [workspace],
  )

  const restoreRevision = useCallback(
    async (revisionId: string) => {
      const next = await cmsRepository.restoreRevision(workspace, revisionId)
      if (!next) return false
      setWorkspace(next)
      setPublished(cmsRepository.loadPublishedSite())
      return true
    },
    [workspace],
  )

  const refreshEnquiries = useCallback(async () => {
    const items = await cmsRepository.fetchEnquiries()
    setWorkspace((prev) => ({ ...prev, enquiries: items }))
  }, [])

  const updateEnquiry = useCallback(
    async (id: string, patch: { status?: EnquiryStatus; adminNotes?: string | null }) => {
      const next = await cmsRepository.updateEnquiry(id, patch)
      setWorkspace((prev) => ({ ...prev, enquiries: next }))
    },
    [],
  )

  const deleteEnquiry = useCallback(async (id: string) => {
    const next = await cmsRepository.deleteEnquiry(id)
    setWorkspace((prev) => ({ ...prev, enquiries: next }))
  }, [])

  const addUploadedMedia = useCallback(
    async (file: File, kind: MediaAssetKind, altText: string) => {
      const res = await cmsRepository.uploadMediaFile(file, kind, altText)
      if (!res.ok) return res
      commitWorkspace(
        (prev) => ({
          ...prev,
          mediaAssets: [res.asset, ...prev.mediaAssets],
        }),
        false,
      )
      return res
    },
    [commitWorkspace],
  )

  const removeMediaAsset = useCallback(
    (mediaId: string) => {
      const asset = workspace.mediaAssets.find((m) => m.id === mediaId)
      if (!asset) return { ok: true as const }
      const deps = cmsRepository.findMediaDependencies(workspace, asset.publicUrl, asset.id)
      if (deps.length > 0) {
        return { ok: false as const, dependencies: deps }
      }
      commitWorkspace(
        (prev) => ({
          ...prev,
          mediaAssets: prev.mediaAssets.filter((m) => m.id !== mediaId),
        }),
        false,
      )
      return { ok: true as const }
    },
    [commitWorkspace, workspace],
  )

  return (
    <CmsContext.Provider
      value={{
        workspace,
        published,
        session,
        authChecked,
        isDraftPreviewMode,
        setDraftPreviewMode,
        canUndo: historyPast.length > 0,
        canRedo: historyFuture.length > 0,
        undo,
        redo,
        signIn,
        signOut,
        updateWorkspace: (updater) => commitWorkspace(updater),
        updateSection,
        addSection,
        duplicateSection,
        deleteSection,
        toggleSectionEnabled,
        reorderSections,
        resetSectionToDefault,
        updateFooter,
        updateTheme,
        updateSeo,
        updateHeaderMenu,
        publishChanges,
        restoreRevision,
        refreshEnquiries,
        updateEnquiry,
        deleteEnquiry,
        addUploadedMedia,
        removeMediaAsset,
        enquiries: workspace.enquiries,
      }}
    >
      {children}
    </CmsContext.Provider>
  )
}
