import { createContext } from 'react'
import type { CmsContextValue } from './CmsContext'

export const CmsContext = createContext<CmsContextValue | null>(null)
