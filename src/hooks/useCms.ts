import { useContext } from 'react'
import { CmsContext } from '../context/cmsContextDef'
import type { CmsContextValue } from '../context/CmsContext'

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext)
  if (!ctx) {
    throw new Error('useCms must be used within a CmsProvider')
  }
  return ctx
}
