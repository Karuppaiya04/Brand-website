import { footerConfig, sanitizeFooter } from '../../config/sections/footer.config'

export const storageKey = 'ics.footer.v1'

export function readDraft() {
  try {
    return sanitizeFooter(JSON.parse(localStorage.getItem(storageKey) ?? 'null'))
  } catch {
    return footerConfig
  }
}
