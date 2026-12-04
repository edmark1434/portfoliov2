'use client'

import { useEffect } from 'react'
import {
  formatCertificateDate,
  getCredentialStatus,
  isValidVerificationUrl,
  type CertificateRecord,
} from '@/data/certificates'

export default function CertificateDetailModal({
  certificate,
  onClose,
}: {
  certificate: CertificateRecord | null
  onClose: () => void
}) {
  useEffect(() => {
    if (!certificate) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [certificate, onClose])

  if (!certificate) return null

  const status = getCredentialStatus(certificate)
  const hasValidLink = isValidVerificationUrl(certificate.verificationUrl)
  const isPdf =
    certificate.mediaMimeType === 'application/pdf' ||
    certificate.previewUrl.toLowerCase().endsWith('.pdf') ||
    certificate.previewUrl.startsWith('data:application/pdf')

  return (
    <div
      aria-labelledby="certificate-modal-title"
      aria-modal="true"
      className="cert-modal-backdrop"
      onClick={onClose}
      role="dialog"
    >
      <div
        className="cert-modal-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="cert-modal-topbar">
          <div className="cert-modal-badges">
            <span className="mono-label">{certificate.category}</span>
            <span
              className={`cert-status-badge${status === 'Verified' ? ' is-verified' : ''}`}
            >
              {status}
            </span>
          </div>
          <button
            aria-label="Close certificate details"
            className="cert-modal-close"
            onClick={onClose}
            type="button"
          >
            ✕
          </button>
        </div>

        <div className="cert-modal-preview">
          {isPdf ? (
            <div className="cert-pdf-preview">
              <span className="mono-label">PDF DOCUMENT</span>
              <strong>{certificate.mediaFileName || certificate.title}</strong>
              <a
                className="button button--outline button--sm"
                href={certificate.previewUrl}
                rel="noreferrer"
                target="_blank"
              >
                Open PDF Certificate <span aria-hidden="true">↗</span>
              </a>
            </div>
          ) : (
            <img
              alt={`${certificate.title} certificate preview`}
              decoding="async"
              src={certificate.previewUrl || '/art/certificate-default.svg'}
            />
          )}
        </div>

        <div className="cert-modal-body">
          <h2 id="certificate-modal-title">{certificate.title}</h2>
          {certificate.description && (
            <p className="cert-modal-desc">{certificate.description}</p>
          )}

          <dl className="cert-modal-meta">
            <div>
              <dt className="mono-label">Issuing organization</dt>
              <dd>{certificate.issuer}</dd>
            </div>
            <div>
              <dt className="mono-label">Date issued</dt>
              <dd>{formatCertificateDate(certificate.issueDate)}</dd>
            </div>
            {certificate.expirationDate && (
              <div>
                <dt className="mono-label">Expiration date</dt>
                <dd>{formatCertificateDate(certificate.expirationDate)}</dd>
              </div>
            )}
            <div>
              <dt className="mono-label">Category</dt>
              <dd>{certificate.category}</dd>
            </div>
            {certificate.credentialId && (
              <div>
                <dt className="mono-label">Credential ID</dt>
                <dd className="mono-label">{certificate.credentialId}</dd>
              </div>
            )}
          </dl>

          <div className="cert-modal-actions">
            {hasValidLink && (
              <a
                className="button"
                href={certificate.verificationUrl}
                rel="noreferrer"
                target="_blank"
              >
                View original certificate <span aria-hidden="true">↗</span>
              </a>
            )}
            <button
              className="button button--outline"
              onClick={onClose}
              type="button"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
