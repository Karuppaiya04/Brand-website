import { useEffect, useRef, type CSSProperties } from 'react'
import {
  contactEnquiryConfig,
  sanitizeContactEnquiryConfig,
} from '../../config/sections/contactEnquiry.config'
import { resolveSafeColor } from '../../config/sections/trustedBrands.config'
import type {
  EnquirySubmissionResult,
  ProjectEnquiryPayload,
} from '../../services/enquiryService'
import type { ContactEnquirySectionConfig } from '../../types/cms'
import { ContactEditorialHeading } from './contact/ContactEditorialHeading'
import { ContactGradientArtwork } from './contact/ContactGradientArtwork'
import { ContactInformation } from './contact/ContactInformation'
import {
  ProjectEnquiryForm,
  type ProjectEnquiryFormHandle,
} from './contact/ProjectEnquiryForm'
import {
  initContactMotion,
  triggerContactSuccessCelebration,
} from './contact/contactMotion'
import './ContactEnquirySection.css'

interface ContactEnquirySectionProps {
  config?: ContactEnquirySectionConfig
  customSubmitHandler?: (
    payload: ProjectEnquiryPayload,
  ) => Promise<EnquirySubmissionResult>
  forceProductionMode?: boolean
}

function buildMobileOrderMap(
  order: ContactEnquirySectionConfig['mobile']['blockOrder'],
) {
  const map: Record<string, number> = {
    heading: 0,
    artwork: 1,
    form: 2,
    contact_info: 3,
  }
  order.forEach((key, idx) => {
    map[key] = idx
  })
  return map
}

export function ContactEnquirySection({
  config = contactEnquiryConfig,
  customSubmitHandler,
  forceProductionMode = false,
}: ContactEnquirySectionProps) {
  const safeConfig = sanitizeContactEnquiryConfig(config)
  const { content, design, desktop, mobile, animation } = safeConfig
  const sectionRef = useRef<HTMLElement>(null)
  const enquiryFormActionsRef = useRef<ProjectEnquiryFormHandle>(null)

  useEffect(() => {
    const root = sectionRef.current
    if (!root || !safeConfig.visible || !design.visible) return
    const cleanup = initContactMotion(root, animation)
    return cleanup
  }, [safeConfig.visible, design.visible, animation])

  if (!safeConfig.visible || !design.visible) return null

  const mobileOrders = buildMobileOrderMap(mobile.blockOrder)

  const sectionVars = {
    '--ct-bg': resolveSafeColor(design.backgroundColor, '#08080C'),
    '--ct-heading-color': resolveSafeColor(design.headingColor, '#FFFFFF'),
    '--ct-highlight-color': resolveSafeColor(design.highlightColor, '#DAFF55'),
    '--ct-desc-color': resolveSafeColor(design.descriptionColor, '#B5B5C2'),
    '--ct-divider': resolveSafeColor(design.dividerColor, '#393940'),
    '--ct-input-bg': resolveSafeColor(design.inputBgColor, '#101018'),
    '--ct-input-text': resolveSafeColor(design.inputTextColor, '#FFFFFF'),
    '--ct-input-border': resolveSafeColor(design.inputBorderColor, '#393940'),
    '--ct-input-focus': resolveSafeColor(design.inputFocusColor, '#DAFF55'),
    '--ct-placeholder': resolveSafeColor(design.placeholderColor, '#8E8E9E'),
    '--ct-pill-selected-bg': resolveSafeColor(design.selectedPillBgColor, '#DAFF55'),
    '--ct-pill-selected-text': resolveSafeColor(design.selectedPillTextColor, '#08080C'),
    '--ct-btn-bg': resolveSafeColor(design.buttonBgColor, '#DAFF55'),
    '--ct-btn-text': resolveSafeColor(design.buttonTextColor, '#08080C'),
    '--ct-heading-weight': String(design.headingWeight),
    '--ct-left-width': `${desktop.leftColumnWidthPct}%`,
    '--ct-gap-desktop': `${desktop.columnGapPx}px`,
    '--ct-pad-top-desktop': `${desktop.paddingTop}px`,
    '--ct-pad-bottom-desktop': `${desktop.paddingBottom}px`,
    '--ct-pad-x-desktop': `${desktop.paddingX}px`,
    '--ct-heading-desktop': String(desktop.headingSizePx),
    '--ct-heading-lh-desktop': String(desktop.headingLineHeight),
    '--ct-heading-align-desktop': desktop.headingAlign,
    '--ct-desc-desktop': String(desktop.descriptionSizePx),
    '--ct-group-heading-desktop': String(desktop.groupHeadingSizePx),
    '--ct-field-size-desktop': String(desktop.fieldFontSizePx),
    '--ct-field-height-desktop': `${desktop.fieldHeightPx}px`,
    '--ct-textarea-height-desktop': `${desktop.textareaHeightPx}px`,
    '--ct-submit-height-desktop': `${desktop.submitButtonHeightPx}px`,
    '--ct-group-gap-desktop': `${desktop.groupSpacingPx}px`,
    '--ct-field-gap-desktop': `${desktop.fieldSpacingPx}px`,
    '--ct-artwork-desktop': `${desktop.artworkSizePx}px`,
    '--ct-pad-top-mobile': `${mobile.paddingTop}px`,
    '--ct-pad-bottom-mobile': `${mobile.paddingBottom}px`,
    '--ct-pad-x-mobile': `${mobile.paddingX}px`,
    '--ct-heading-mobile': String(mobile.headingSizePx),
    '--ct-heading-lh-mobile': String(mobile.headingLineHeight),
    '--ct-heading-align-mobile': mobile.headingAlign,
    '--ct-desc-mobile': String(mobile.descriptionSizePx),
    '--ct-group-heading-mobile': String(mobile.groupHeadingSizePx),
    '--ct-field-size-mobile': String(mobile.fieldFontSizePx),
    '--ct-field-height-mobile': `${mobile.fieldHeightPx}px`,
    '--ct-textarea-height-mobile': `${mobile.textareaHeightPx}px`,
    '--ct-submit-height-mobile': `${mobile.submitButtonHeightPx}px`,
    '--ct-group-gap-mobile': `${mobile.groupSpacingPx}px`,
    '--ct-field-gap-mobile': `${mobile.fieldSpacingPx}px`,
    '--ct-pill-py-mobile': String(mobile.pillPaddingY),
    '--ct-pill-px-mobile': String(mobile.pillPaddingX),
    '--ct-artwork-mobile': `${mobile.artworkSizePx}px`,
    '--ct-gradient-speed': `${animation.gradientSpeedSec}s`,
    '--ct-order-heading': String(mobileOrders.heading),
    '--ct-order-artwork': String(mobileOrders.artwork),
    '--ct-order-form': String(mobileOrders.form),
    '--ct-order-contact_info': String(mobileOrders.contact_info),
  } as CSSProperties

  return (
    <section
      id={safeConfig.id}
      ref={sectionRef}
      className={[
        'ct-section',
        desktop.visible ? 'ct-desktop-visible' : 'ct-desktop-hidden',
        mobile.visible ? 'ct-mobile-visible' : 'ct-mobile-hidden',
      ].join(' ')}
      style={sectionVars}
      aria-labelledby="contact-heading"
    >
      <div className="ct-container">
        <div className="ct-layout">
          <div className={`ct-left-column${desktop.stickyLeftColumn ? ' is-sticky' : ''}`}>
            <div className="ct-left-heading-slot">
              <ContactEditorialHeading
                showHeading={content.showHeading}
                headingLine1={content.headingLine1}
                headingLine2={content.headingLine2}
                headingHighlight={content.headingHighlight}
                showDescription={content.showDescription}
                description={content.description}
              />
            </div>

            <div className="ct-left-artwork-slot">
              <ContactGradientArtwork
                showArtworkCanvas={design.showArtworkCanvas}
                showGeometricAccents={design.showGeometricAccents}
                accentVisibility={design.accentVisibility}
                showSupportingStatement={content.showSupportingStatement}
                supportingStatement={content.supportingStatement}
                gradientAnimated={animation.enableGradientAnimation}
                hideOnMobile={!mobile.showArtwork}
                onBookStrategyCall={() => enquiryFormActionsRef.current?.bookStrategyCall()}
              />
            </div>

            <div className="ct-left-info-slot">
              <ContactInformation
                visible={content.showContactInfo}
                contactDetails={content.contactDetails}
                socialLinks={content.socialLinks}
              />
            </div>
          </div>

          <div className="ct-right-column">
            <ProjectEnquiryForm
              content={content}
              design={design}
              animation={animation}
              actionsRef={enquiryFormActionsRef}
              customSubmitHandler={customSubmitHandler}
              forceProductionMode={forceProductionMode}
              onConfirmedSuccessVisual={() => {
                if (animation.enableSuccessAnimation && sectionRef.current) {
                  triggerContactSuccessCelebration(sectionRef.current)
                }
              }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
