'use client'

import { useEffect, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { AdminModalEditorProps } from '@/components/admin/admin-modal'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import {
  useAdminStore,
  type AdminEducation,
  type ContentStatus,
} from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import { detectMediaFileType } from '@/lib/media-upload'

type EducationForm = {
  institution: string
  degree: string
  location: string
  startDate: string
  endDate: string
  currentlyEnrolled: boolean
  description: string
  achievementsText: string
  schoolLogo: string
  displayOrder: number
  status: ContentStatus
}

function toForm(entry: AdminEducation): EducationForm {
  return {
    institution: entry.institution,
    degree: entry.degree,
    location: entry.location,
    startDate: entry.startDate,
    endDate: entry.endDate,
    currentlyEnrolled: entry.currentlyEnrolled,
    description: entry.description,
    achievementsText: entry.achievements.join('\n'),
    schoolLogo: entry.schoolLogo,
    displayOrder: entry.displayOrder,
    status: entry.status,
  }
}

export default function AdminEducationEditorPage({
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
    createEducation,
    updateEducation,
    deleteEducation,
    createMediaAsset,
  } = useAdminStore()
  const toast = useAdminToast()

  const existing = id ? state.education.find((e) => e.id === id) : undefined
  const isEditing = Boolean(existing)

  const [form, setForm] = useState<EducationForm>(() =>
    existing
      ? toForm(existing)
      : {
          institution: '',
          degree: '',
          location: '',
          startDate: '',
          endDate: '',
          currentlyEnrolled: false,
          description: '',
          achievementsText: '',
          schoolLogo: '',
          displayOrder: state.education.length + 1,
          status: 'Draft',
        },
  )

  const [errorMessage, setErrorMessage] = useState('')
  const [savedNotice, setSavedNotice] = useState('')
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const [submittingAction, setSubmittingAction] = useState<
    null | 'draft' | 'publish' | 'delete'
  >(null)

  const isBusy = submittingAction !== null || uploadingMedia

  useEffect(() => {
    onSubmittingChange?.(isBusy)
  }, [isBusy, onSubmittingChange])

  async function handleLogoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setErrorMessage('')
    setSavedNotice('')
    setUploadingMedia(true)
    try {
      const uploaded = await createMediaAsset(
        {
          fileName: file.name,
          url: '',
          folder: 'Education',
          fileType: detectMediaFileType(file),
          sizeBytes: file.size,
          dimensions: 'Institution Logo',
        },
        file,
      )
      setForm((prev) => ({ ...prev, schoolLogo: uploaded.url }))
      toast.success('Institution logo uploaded', 'Saved to Vercel Blob media storage.')
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Institution logo upload failed.'
      setErrorMessage(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingMedia(false)
    }
  }

  async function save(targetStatus: ContentStatus) {
    if (isBusy) return
    if (!form.institution.trim() || !form.degree.trim()) {
      setErrorMessage('School / institution and degree / program are required.')
      return
    }

    const payload: Omit<AdminEducation, 'id' | 'updatedAt'> = {
      institution: form.institution.trim(),
      degree: form.degree.trim(),
      location: form.location.trim(),
      startDate: form.startDate.trim(),
      endDate: form.endDate.trim(),
      currentlyEnrolled: form.currentlyEnrolled,
      description: form.description.trim(),
      achievements: form.achievementsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      schoolLogo: form.schoolLogo.trim(),
      displayOrder: Number(form.displayOrder) || 1,
      status: targetStatus,
    }

    setErrorMessage('')
    setSavedNotice('')
    setSubmittingAction(targetStatus === 'Published' ? 'publish' : 'draft')

    try {
      if (existing) {
        await updateEducation(existing.id, payload)
        setForm((prev) => ({ ...prev, status: targetStatus }))
        toast.success(
          targetStatus === 'Published' ? 'Education updated & published' : 'Education updated',
          `“${payload.institution}” was saved.`,
        )
        if (modalMode) {
          onSuccess?.()
        } else {
          setSavedNotice(
            targetStatus === 'Published'
              ? 'Education record published and updated.'
              : 'Draft saved.',
          )
        }
      } else {
        const created = await createEducation(payload)
        setForm((prev) => ({ ...prev, status: targetStatus }))
        toast.success(
          targetStatus === 'Published' ? 'Education added & published' : 'Education draft created',
          `“${payload.institution}” was saved.`,
        )
        if (modalMode) {
          onSuccess?.()
        } else {
          navigate(`/admin/education/${created.id}/edit`, { replace: true })
        }
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to save education.'
      setErrorMessage(msg)
      toast.error('Could not save education', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  async function handleDelete() {
    if (!existing || isBusy) return
    setSubmittingAction('delete')
    try {
      await deleteEducation(existing.id)
      toast.success('Education deleted', `“${existing.institution}” was removed.`)
      if (modalMode) {
        onSuccess?.()
      } else {
        navigate('/admin/education')
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to delete education.'
      setErrorMessage(msg)
      toast.error('Could not delete education', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  return (
    <div className="admin-stack">
      {!modalMode && (
        <div className="admin-editor-topbar">
          <div className="admin-editor-crumb">
            <Link className="admin-inline-link" to="/admin/education">
              ← Education
            </Link>
            <span aria-hidden="true">/</span>
            <strong>
              {isEditing ? form.institution || 'Edit Education' : 'Add Education'}
            </strong>
          </div>

          <div className="admin-header-btns">
            <AdminSubmitButton
              disabled={isBusy}
              idleLabel="Save Draft"
              isSubmitting={submittingAction === 'draft'}
              loadingLabel="Saving..."
              onClick={() => void save('Draft')}
              variant="outline"
            />
            <AdminSubmitButton
              disabled={isBusy}
              idleLabel={isEditing ? 'Update & Publish' : 'Publish'}
              isSubmitting={submittingAction === 'publish'}
              loadingLabel={isEditing ? 'Updating...' : 'Saving...'}
              onClick={() => void save('Published')}
            />
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="admin-alert-banner" role="alert">
          {errorMessage}
        </div>
      )}

      {savedNotice && (
        <div className="admin-saved-banner" role="status">
          {savedNotice}
        </div>
      )}

      <div className="admin-editor-grid">
        <div className="admin-editor-main">
          <div className="admin-card admin-panel admin-form">
            <p className="admin-eyebrow">Education Details</p>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>School / Institution</span>
                <input
                  onChange={(e) => {
                    setErrorMessage('')
                    setForm({ ...form, institution: e.target.value })
                  }}
                  placeholder="e.g. Cebu Technological University"
                  required
                  type="text"
                  value={form.institution}
                />
              </label>

              <label className="admin-field">
                <span>Degree or Program</span>
                <input
                  onChange={(e) => {
                    setErrorMessage('')
                    setForm({ ...form, degree: e.target.value })
                  }}
                  placeholder="e.g. Bachelor of Science in Information Technology"
                  required
                  type="text"
                  value={form.degree}
                />
              </label>
            </div>

            <label className="admin-field">
              <span>Location</span>
              <input
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Cebu, Philippines"
                type="text"
                value={form.location}
              />
            </label>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Start Date</span>
                <input
                  onChange={(e) =>
                    setForm({ ...form, startDate: e.target.value })
                  }
                  placeholder="e.g. 2023"
                  type="text"
                  value={form.startDate}
                />
              </label>

              <label className="admin-field">
                <span>End Date (or Expected Graduation)</span>
                <input
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  placeholder={form.currentlyEnrolled ? 'e.g. 2027 (Expected)' : 'e.g. 2027'}
                  type="text"
                  value={form.endDate}
                />
              </label>
            </div>

            <label className="admin-checkbox-row">
              <input
                checked={form.currentlyEnrolled}
                onChange={(e) =>
                  setForm({ ...form, currentlyEnrolled: e.target.checked })
                }
                type="checkbox"
              />
              <span>Currently enrolled</span>
            </label>

            <label className="admin-field">
              <span>Description</span>
              <textarea
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Relevant coursework, labs, and technical focus areas."
                rows={4}
                value={form.description}
              />
            </label>

            <label className="admin-field">
              <span>Achievements / Honors (one per line)</span>
              <textarea
                onChange={(e) =>
                  setForm({ ...form, achievementsText: e.target.value })
                }
                placeholder={'Dean’s Lister\nCapstone Project Manager — Ensemble'}
                rows={3}
                value={form.achievementsText}
              />
            </label>

            <div className="admin-field">
              <span>School Logo (URL or Upload)</span>
              <input
                onChange={(e) =>
                  setForm({ ...form, schoolLogo: e.target.value })
                }
                placeholder="/art/ctu-logo.svg"
                type="text"
                value={form.schoolLogo}
              />
              <input
                accept="image/*"
                aria-label="Upload school logo"
                className="admin-file-input"
                onChange={handleLogoUpload}
                type="file"
              />
              {form.schoolLogo && (
                <div className="admin-upload-preview">
                  <img alt="School logo preview" src={form.schoolLogo} />
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="admin-editor-sidebar">
          <div className="admin-card admin-panel admin-form">
            <p className="admin-eyebrow">Publishing & Order</p>

            <label className="admin-field">
              <span>Publication Status</span>
              <select
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as ContentStatus })
                }
                value={form.status}
              >
                <option value="Draft">Draft</option>
                <option value="Published">Published</option>
                <option value="Archived">Archived</option>
              </select>
            </label>

            <label className="admin-field">
              <span>Display Order</span>
              <input
                min={1}
                onChange={(e) =>
                  setForm({
                    ...form,
                    displayOrder: Number(e.target.value) || 1,
                  })
                }
                type="number"
                value={form.displayOrder}
              />
            </label>

            {isEditing && (
              <div className="admin-danger-zone">
                {!confirmDeleteOpen ? (
                  <button
                    className="admin-inline-btn admin-inline-btn--danger"
                    disabled={isBusy}
                    onClick={() => setConfirmDeleteOpen(true)}
                    type="button"
                  >
                    Delete Education
                  </button>
                ) : (
                  <div className="admin-danger-confirm">
                    <p>Remove this education record?</p>
                    <div className="admin-form-actions">
                      <AdminSubmitButton
                        disabled={isBusy}
                        idleLabel="Confirm"
                        isSubmitting={submittingAction === 'delete'}
                        loadingLabel="Deleting..."
                        onClick={() => void handleDelete()}
                        variant="danger"
                      />
                      <button
                        className="admin-btn admin-btn--outline"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteOpen(false)}
                        type="button"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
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
            onClick={() => void save('Draft')}
            variant="outline"
          />
          <AdminSubmitButton
            disabled={isBusy}
            idleLabel={isEditing ? 'Save Changes' : 'Publish Education'}
            isSubmitting={submittingAction === 'publish'}
            loadingLabel={isEditing ? 'Updating...' : 'Saving...'}
            onClick={() => void save('Published')}
          />
        </div>
      )}
    </div>
  )
}
