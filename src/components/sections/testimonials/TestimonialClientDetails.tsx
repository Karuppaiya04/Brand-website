import { Star } from 'lucide-react'
import { formatTestimonialServiceLabel } from '../../../config/sections/testimonials.config'
import type { TestimonialItemConfig } from '../../../types/cms'

interface TestimonialClientDetailsProps {
  item: TestimonialItemConfig
  transitionKey: number
  showServiceCategory: boolean
  showCompanyLogo: boolean
  showVerifiedRating: boolean
}

export function TestimonialClientDetails({
  item,
  transitionKey,
  showServiceCategory,
  showCompanyLogo,
  showVerifiedRating,
}: TestimonialClientDetailsProps) {
  const serviceLabel = formatTestimonialServiceLabel(item.serviceCategory)
  const hasLogo = showCompanyLogo && Boolean(item.companyLogo?.url)
  const hasRating =
    showVerifiedRating &&
    typeof item.verifiedRating === 'number' &&
    item.verifiedRating >= 1

  return (
    <div
      key={`details-${item.id}-${transitionKey}`}
      className="tm-client-details"
      data-tm-entrance="client-details"
      data-tm-client-details
    >
      <div className="tm-client-primary">
        <div className="tm-client-identity">
          <div className="tm-client-name-row">
            <span className="tm-client-name">{item.clientName}</span>
            {item.isPlaceholder && (
              <span className="tm-unapproved-badge">Dev Preview</span>
            )}
          </div>

          {(item.designation || item.companyName) && (
            <p className="tm-client-role">
              {[item.designation, item.companyName].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>

        {hasLogo && item.companyLogo?.url && (
          <div className="tm-client-logo-box">
            <img
              src={item.companyLogo.url}
              alt={item.companyLogo.alt || `${item.companyName} logo`}
              loading="lazy"
              decoding="async"
            />
          </div>
        )}
      </div>

      <div className="tm-client-meta-row">
        {showServiceCategory && serviceLabel && (
          <span className="tm-service-pill">
            <span className="tm-service-dot" aria-hidden="true" />
            {serviceLabel}
          </span>
        )}

        {item.projectReference && (
          <span className="tm-project-ref">{item.projectReference}</span>
        )}

        {hasRating && item.verifiedRating && (
          <span
            className="tm-rating-stars"
            aria-label={`Verified rating ${item.verifiedRating} out of 5`}
          >
            {Array.from({ length: item.verifiedRating }).map((_, idx) => (
              <Star
                key={idx}
                size={13}
                fill="currentColor"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            ))}
          </span>
        )}
      </div>
    </div>
  )
}
