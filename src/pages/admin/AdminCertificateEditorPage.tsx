'use client'

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { AdminModalEditorProps } from '@/components/admin/admin-modal'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import {
  useAdminStore,
  type AdminCertificate,
  type MediaFileType,
} from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import {
  CERTIFICATE_CATEGORIES,
  formatCertificateDate,
  getCredentialStatus,
  isValidVerificationUrl,
  type CertificateCategory,
} from '@/data/certificates'

const ALLOWED_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
]
const MAX_BYTES = 5 * 1024 * 1024 // 5 MB

function detectFileType(mimeType: string): MediaFileType {
  if (mimeType === 'application/pdf') return 'PDF'
  if (mimeType === 'image/png') return 'PNG'
  if (mimeType === 'image/jpeg') return 'JPEG'
  if (mimeType === 'image/webp') return 'WebP'
  if (mimeType === 'image/svg+xml') return 'SVG'
  return 'Image'
}

export default function AdminCertificateEditorPage({
  modalMode = false,
  recordId,
  onSuccess,
  onCancel,
  onSubmittingChange,
}: AdminModalEditorProps = {}) {
  const params = useParams()
  const id = modalMode ? recordId ?? undefined : params.id
  const navigate = useNavigate()
  const {
    state,
    createCertificate,
    updateCertificate,
    createMediaAsset,
  } = useAdminStore()
  const toast = useAdminToast()

  const existing = id
    ? state.certificates.find((c) => c.id === id)
    : undefined

  const [title, setTitle] = useState(existing?.title ?? '')
  const [issuer, setIssuer] = useState(existing?.issuer ?? '')
  const [category, setCategory] = useState<CertificateCategory>(
    existing?.category ?? 'Networking',
  )
  const [description, setDescription] = useState(existing?.description ?? '')
  const [credentialId, setCredentialId] = useState(
    existing?.credentialId ?? '',
  )
  const [verificationUrl, setVerificationUrl] = useState(
    existing?.verificationUrl ?? '',
  )
  const [issueDate, setIssueDate] = useState(
    existing?.issueDate ?? new Date().toISOString().slice(0, 10),
  )
  const [expirationDate, setExpirationDate] = useState(
    existing?.expirationDate ?? '',
  )
  const [mediaAssetId, setMediaAssetId] = useState(
    existing?.mediaAssetId ?? '',
  )
  const [previewUrl, setPreviewUrl] = useState(
    existing?.previewUrl ?? '/art/certificate-default.svg',
  )
  const [mediaFileName, setMediaFileName] = useState(
    existing?.mediaFileName ?? '',
  )
  const [mediaMimeType, setMediaMimeType] = useState(
    existing?.mediaMimeType ?? '',
  )
  const [isFeatured, setIsFeatured] = useState(existing?.isFeatured ?? false)
  const [isPublished, setIsPublished] = useState(
    existing?.isPublished ?? false,
  )
  const [sortOrder, setSortOrder] = useState(
    existing?.sortOrder ?? state.certificates.length + 1,
  )
  const [error, setError] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const [submittingAction, setSubmittingAction] = useState<
    null | 'draft' | 'publish'
  >(null)

  const isBusy = submittingAction !== null || uploadingMedia

  useEffect(() => {
    onSubmittingChange?.(isBusy)
  }, [isBusy, onSubmittingChange])

  const mediaAssets = state.media

  async function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    setUploadError('')
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError(
        'Unsupported file type. Upload PNG, JPG, WebP, SVG, or PDF only.',
      )
      return
    }
    if (file.size > MAX_BYTES) {
      setUploadError('File exceeds the 5 MB size limit.')
      return
    }

    setUploadingMedia(true)
    try {
      const createdMedia = await createMediaAsset(
        {
          fileName: file.name,
          url: '',
          folder: 'Certificates',
          fileType: detectFileType(file.type),
          sizeBytes: file.size,
          dimensions:
            file.type === 'application/pdf' ? 'PDF Document' : 'Uploaded',
        },
        file,
      )
      setMediaAssetId(createdMedia.id)
      setPreviewUrl(createdMedia.url)
      setMediaFileName(file.name)
      setMediaMimeType(file.type)
      toast.success('Certificate uploaded', 'Saved to Vercel Blob media storage.')
    } catch (uploadErr: unknown) {
      const message =
        uploadErr instanceof Error
          ? uploadErr.message
          : 'Certificate upload failed.'
      setUploadError(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingMedia(false)
    }
  }

  function handleSelectMedia(assetId: string) {
    setMediaAssetId(assetId)
    if (!assetId) {
      setPreviewUrl('/art/certificate-default.svg')
      setMediaFileName('')
      setMediaMimeType('')
      return
    }
    const found = mediaAssets.find((m) => m.id === assetId)
    if (found) {
      setPreviewUrl(found.url)
      setMediaFileName(found.fileName)
      setMediaMimeType(found.fileType === 'PDF' ? 'application/pdf' : '')
    }
  }

  async function saveRecord(publishFlag: boolean) {
    if (isBusy) return
    setError('')

    if (!title.trim()) {
      setError('Certificate title is required.')
      return
    }
    if (!issuer.trim()) {
      setError('Issuing organization is required.')
      return
    }
    if (!issueDate) {
      setError('Issue date is required.')
      return
    }
    if (expirationDate && expirationDate < issueDate) {
      setError('Expiration date cannot be earlier than the issue date.')
      return
    }
    if (verificationUrl.trim() && !isValidVerificationUrl(verificationUrl)) {
      setError('Verification URL must start with http:// or https://.')
      return
    }

    const payload: Omit<AdminCertificate, 'id' | 'createdAt' | 'updatedAt'> = {
      title: title.trim(),
      issuer: issuer.trim(),
      category,
      description: description.trim(),
      credentialId: credentialId.trim(),
      verificationUrl: verificationUrl.trim(),
      issueDate,
      expirationDate,
      mediaAssetId,
      previewUrl: previewUrl || '/art/certificate-default.svg',
      mediaFileName,
      mediaMimeType,
      isFeatured,
      isPublished: publishFlag,
      sortOrder: Number(sortOrder) || 0,
    }

    setSubmittingAction(publishFlag ? 'publish' : 'draft')
    try {
      if (existing) {
        await updateCertificate(existing.id, payload)
        toast.success(
          publishFlag ? 'Certificate updated & published' : 'Certificate updated',
          `“${payload.title}” was saved.`,
        )
      } else {
        await createCertificate(payload)
        toast.success(
          publishFlag ? 'Certificate published' : 'Certificate draft created',
          `“${payload.title}” was saved.`,
        )
      }
      if (modalMode) {
        onSuccess?.()
      } else {
        navigate('/admin/certificates')
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to save certificate.'
      setError(msg)
      toast.error('Could not save certificate', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    void saveRecord(isPublished)
  }

  const previewStatus = getCredentialStatus({ verificationUrl, credentialId })
  const isPdfPreview =
    mediaMimeType === 'application/pdf' ||
    previewUrl.toLowerCase().endsWith('.pdf') ||
    previewUrl.startsWith('data:application/pdf')

  return (
    <div className="admin-stack">
      {!modalMode && (
        <div className="admin-section-header">
          <div>
            <p className="admin-eyebrow">Content Management · Certificates</p>
            <h2>{existing ? 'Edit Certificate' : 'Add Certificate'}</h2>
            <p className="admin-section-desc">
              Add credentials, attach verified proof from Media Library, and
              preview how the card appears on your portfolio.
            </p>
          </div>
          <div className="admin-header-btns">
            <Link className="admin-btn admin-btn--outline" to="/admin/certificates">
              ← Back to Certificates
            </Link>
          </div>
        </div>
      )}

      {error && (
        <div className="admin-confirm-bar" role="alert">
          <strong>{error}</strong>
        </div>
      )}

      <div className="admin-cert-editor-grid">
        <form className="admin-card admin-panel admin-stack" onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Certificate title *</span>
              <input
                className="admin-input"
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Cisco Networking Fundamentals"
                required
                type="text"
                value={title}
              />
            </label>

            <label className="admin-field">
              <span>Issuing organization *</span>
              <input
                className="admin-input"
                onChange={(e) => setIssuer(e.target.value)}
                placeholder="e.g. Cisco Networking Academy"
                required
                type="text"
                value={issuer}
              />
            </label>

            <label className="admin-field">
              <span>Category *</span>
              <select
                className="admin-input"
                onChange={(e) =>
                  setCategory(e.target.value as CertificateCategory)
                }
                value={category}
              >
                {CERTIFICATE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="admin-field">
              <span>Display order</span>
              <input
                className="admin-input"
                min={0}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                type="number"
                value={sortOrder}
              />
            </label>

            <label className="admin-field">
              <span>Issue date *</span>
              <input
                className="admin-input"
                onChange={(e) => setIssueDate(e.target.value)}
                required
                type="date"
                value={issueDate}
              />
            </label>

            <label className="admin-field">
              <span>Expiration date (Optional)</span>
              <input
                className="admin-input"
                onChange={(e) => setExpirationDate(e.target.value)}
                type="date"
                value={expirationDate}
              />
            </label>

            <label className="admin-field">
              <span>Credential ID</span>
              <input
                className="admin-input"
                onChange={(e) => setCredentialId(e.target.value)}
                placeholder="Optional identifier (e.g. CNA-NET-2026)"
                type="text"
                value={credentialId}
              />
            </label>

            <label className="admin-field">
              <span>Verification URL</span>
              <input
                className="admin-input"
                onChange={(e) => setVerificationUrl(e.target.value)}
                placeholder="https://..."
                type="url"
                value={verificationUrl}
              />
            </label>
          </div>

          <label className="admin-field">
            <span>Description</span>
            <textarea
              className="admin-input"
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe what this certification or training covers."
              rows={4}
              value={description}
            />
          </label>

          {/* Media Upload & Picker */}
          <div className="admin-cert-media-box">
            <p className="admin-eyebrow">Certificate image or PDF</p>
            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Upload certificate (PNG, JPG, WebP, SVG, or PDF · max 5 MB)</span>
                <input
                  accept=".png,.jpg,.jpeg,.webp,.svg,.pdf"
                  className="admin-input"
                  onChange={handleFileUpload}
                  type="file"
                />
              </label>

              <label className="admin-field">
                <span>Or choose from Media Library</span>
                <select
                  className="admin-input"
                  onChange={(e) => handleSelectMedia(e.target.value)}
                  value={mediaAssetId}
                >
                  <option value="">Default certificate graphic</option>
                  {mediaAssets.map((asset) => (
                    <option key={asset.id} value={asset.id}>
                      {asset.fileName} ({asset.folder})
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {uploadError && (
              <p className="form-error" role="alert">
                {uploadError}
              </p>
            )}
          </div>

          {/* Publishing Options */}
          <div className="admin-cert-options">
            <p className="admin-eyebrow">Publishing options</p>
            <label className="admin-checkbox-row">
              <input
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                type="checkbox"
              />
              <span>Feature this certificate on the homepage</span>
            </label>
            <label className="admin-checkbox-row">
              <input
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                type="checkbox"
              />
              <span>Display on public /certificates page (Published)</span>
            </label>
          </div>

          {!modalMode && (
            <div className="admin-form-actions">
              <AdminSubmitButton
                disabled={isBusy}
                idleLabel="Save Draft"
                isSubmitting={submittingAction === 'draft'}
                loadingLabel="Saving..."
                onClick={() => void saveRecord(false)}
                variant="outline"
              />
              <AdminSubmitButton
                disabled={isBusy}
                idleLabel={existing ? 'Save Changes' : 'Publish Certificate'}
                isSubmitting={submittingAction === 'publish'}
                loadingLabel={existing ? 'Updating...' : 'Saving...'}
                onClick={() => void saveRecord(true)}
              />
            </div>
          )}
        </form>

        {/* Live Editor Preview Column */}
        <aside className="admin-card admin-panel admin-cert-preview-col">
          <p className="admin-eyebrow">Editor preview</p>
          <div className="admin-cert-preview-thumb">
            {isPdfPreview ? (
              <div className="cert-pdf-preview">
                <span className="mono-label">PDF PREVIEW</span>
                <strong>{mediaFileName || 'Certificate.pdf'}</strong>
              </div>
            ) : (
              <img
                alt="Certificate preview"
                src={previewUrl || '/art/certificate-default.svg'}
              />
            )}
          </div>

          <div className="admin-cert-preview-meta">
            <span className="mono-label">{category}</span>
            <span
              className={`admin-status-pill ${
                previewStatus === 'Verified'
                  ? 'admin-status-pill--published'
                  : 'admin-status-pill--draft'
              }`}
            >
              {previewStatus}
            </span>
          </div>

          <h3 className="admin-cert-preview-title">
            {title.trim() || 'Certificate title'}
          </h3>
          <p className="admin-cert-preview-issuer">
            {issuer.trim() || 'Issuing organization'} ·{' '}
            {formatCertificateDate(issueDate)}
          </p>
          {description.trim() && (
            <p className="admin-cert-preview-desc">{description.trim()}</p>
          )}

          <div className="admin-cert-preview-flags">
            <span className="mono-label">
              Visibility: {isPublished ? 'Public' : 'Draft only'}
            </span>
            <span className="mono-label">
              Homepage: {isFeatured ? 'Featured' : 'Standard'}
            </span>
          </div>
        </aside>
      </div>

      {modalMode && (
        <div className="admin-modal-footer">
          <button
            className="admin-btn admin-btn--outline"
            disabled={isBusy}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <AdminSubmitButton
            disabled={isBusy}
            idleLabel="Save Draft"
            isSubmitting={submittingAction === 'draft'}
            loadingLabel="Saving..."
            onClick={() => void saveRecord(false)}
            variant="outline"
          />
          <AdminSubmitButton
            disabled={isBusy}
            idleLabel={existing ? 'Save Changes' : 'Publish Certificate'}
            isSubmitting={submittingAction === 'publish'}
            loadingLabel={existing ? 'Updating...' : 'Saving...'}
            onClick={() => void saveRecord(true)}
          />
        </div>
      )}
    </div>
  )
}
