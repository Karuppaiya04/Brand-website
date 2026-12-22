import type { ProjectEnquiryPipelineStatus } from '../types/cms'
import { cmsRepository } from './cmsRepository'

export interface ProjectEnquiryAttachmentMeta {
  fileName: string
  sizeBytes: number
  mimeType: string
}

export interface ProjectEnquiryPayload {
  enquiryId: string
  fullName: string
  email: string
  phoneNumber: string | null
  companyName: string | null
  websiteUrl: string | null
  selectedServices: string[]
  estimatedBudget: string | null
  preferredTimeline: string | null
  projectDescription: string
  attachments: ProjectEnquiryAttachmentMeta[]
  extraFields: Record<string, string | boolean>
  consentAccepted: boolean | null
  submittedAt: string
  status: ProjectEnquiryPipelineStatus
}

export type EnquirySubmissionResult =
  | {
      ok: true
      mode: 'live' | 'dev_simulated'
      enquiryId: string
      submittedAt: string
    }
  | {
      ok: false
      mode: 'live' | 'no_backend'
      reason: 'backend_not_configured' | 'network_error' | 'server_rejected'
      message?: string
    }

export interface SubmitEnquiryOptions {
  endpointUrl?: string | null
  allowSimulatedPreviewInDev: boolean
  isDev: boolean
  honeypotValue?: string
  customSubmitHandler?: (
    payload: ProjectEnquiryPayload,
  ) => Promise<EnquirySubmissionResult>
}

export function createEnquiryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `enq-${Date.now()}`
}

export async function submitProjectEnquiry(
  payload: ProjectEnquiryPayload,
  options: SubmitEnquiryOptions,
): Promise<EnquirySubmissionResult> {
  // Silent honeypot protection without revealing detection logic to bots
  if (options.honeypotValue && options.honeypotValue.trim().length > 0) {
    return {
      ok: true,
      mode: options.isDev ? 'dev_simulated' : 'live',
      enquiryId: payload.enquiryId,
      submittedAt: payload.submittedAt,
    }
  }

  if (options.customSubmitHandler) {
    return options.customSubmitHandler(payload)
  }

  const envEndpoint =
    (import.meta.env.VITE_ENQUIRY_ENDPOINT as string | undefined)?.trim() || null
  const targetEndpoint = options.endpointUrl?.trim() || envEndpoint

  if (targetEndpoint) {
    try {
      const response = await fetch(targetEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        return {
          ok: false,
          mode: 'live',
          reason: 'server_rejected',
          message: `Server returned status ${response.status}.`,
        }
      }
    } catch {
      return {
        ok: false,
        mode: 'live',
        reason: 'network_error',
      }
    }
  }

  // Persist enquiry into Supabase / Admin Enquiries Inbox
  const stored = await cmsRepository.submitContactEnquiry({
    fullName: payload.fullName,
    email: payload.email,
    phoneNumber: payload.phoneNumber,
    companyName: payload.companyName,
    serviceInterest: payload.selectedServices.join(', ') || 'General',
    estimatedBudget: payload.estimatedBudget,
    projectDescription: payload.projectDescription,
    sourceSection: 'contact',
  })

  if (!stored.ok) {
    return {
      ok: false,
      mode: 'live',
      reason: 'server_rejected',
      message: stored.error,
    }
  }

  return {
    ok: true,
    mode: 'live',
    enquiryId: stored.enquiry.id,
    submittedAt: stored.enquiry.createdAt,
  }
}

export function buildEnquiryBriefText(payload: ProjectEnquiryPayload): string {
  const lines = [
    `Project Enquiry Reference: ${payload.enquiryId}`,
    `Name: ${payload.fullName}`,
    `Email: ${payload.email}`,
    payload.companyName ? `Brand / Company: ${payload.companyName}` : null,
    payload.phoneNumber ? `Phone: ${payload.phoneNumber}` : null,
    payload.websiteUrl ? `Website / Social: ${payload.websiteUrl}` : null,
    `Service: ${payload.selectedServices.join(', ') || 'General'}`,
    payload.estimatedBudget ? `Estimated Budget: ${payload.estimatedBudget}` : null,
    payload.preferredTimeline ? `Preferred Timeline: ${payload.preferredTimeline}` : null,
    `Message:\n${payload.projectDescription}`,
    `Created At: ${payload.submittedAt}`,
  ].filter(Boolean)

  return lines.join('\n\n')
}
