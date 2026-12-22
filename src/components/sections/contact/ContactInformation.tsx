import { ArrowUpRight, Clock, Globe, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { ContactDetailItem } from '../../../types/cms'

interface ContactInformationProps {
  visible: boolean
  contactDetails: ContactDetailItem[]
  socialLinks: Array<{ id: string; enabled: boolean; order: number; label: string; href: string }>
}

function DetailIcon({ name }: { name: ContactDetailItem['iconName'] }) {
  if (name === 'mail') return <Mail size={16} aria-hidden="true" />
  if (name === 'phone') return <Phone size={16} aria-hidden="true" />
  if (name === 'map-pin') return <MapPin size={16} aria-hidden="true" />
  if (name === 'clock') return <Clock size={16} aria-hidden="true" />
  if (name === 'message-circle') return <MessageCircle size={16} aria-hidden="true" />
  return <Globe size={16} aria-hidden="true" />
}

export function ContactInformation({
  visible,
  contactDetails,
  socialLinks,
}: ContactInformationProps) {
  if (!visible) return null

  const activeDetails = contactDetails
    .filter((d) => d.enabled && d.value.trim().length > 0 && d.href.trim().length > 0)
    .sort((a, b) => a.order - b.order)

  const activeSocials = socialLinks
    .filter((s) => s.enabled && s.label.trim().length > 0 && s.href.trim().length > 0)
    .sort((a, b) => a.order - b.order)

  if (activeDetails.length === 0 && activeSocials.length === 0) {
    return null
  }

  return (
    <div className="ct-contact-info" data-ct-entrance="contact-info">
      {activeDetails.length > 0 && (
        <ul className="ct-contact-details-list" aria-label="Direct contact channels">
          {activeDetails.map((item) => {
            const external = item.href.startsWith('http')
            return (
              <li key={item.id} className="ct-contact-detail-item">
                <a
                  href={item.href}
                  className="ct-contact-detail-link"
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                >
                  <span className="ct-contact-detail-icon">
                    <DetailIcon name={item.iconName} />
                  </span>
                  <span className="ct-contact-detail-meta">
                    <span className="ct-contact-detail-label">{item.label}</span>
                    <span className="ct-contact-detail-value">{item.value}</span>
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      )}

      {activeSocials.length > 0 && (
        <div className="ct-social-row" aria-label="Approved studio social links">
          {activeSocials.map((soc) => (
            <a
              key={soc.id}
              href={soc.href}
              target="_blank"
              rel="noopener noreferrer"
              className="ct-social-pill"
            >
              <span>{soc.label}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
