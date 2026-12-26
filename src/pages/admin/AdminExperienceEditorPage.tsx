'use client'

import { useEffect, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { AdminModalEditorProps } from '@/components/admin/admin-modal'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import {
  useAdminStore,
  type AdminExperience,
  type ContentStatus,
  type EmploymentType,
} from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import { detectMediaFileType } from '@/lib/media-upload'

type ExperienceForm = {
  position: string
  organization: string
  employmentType: EmploymentType
  location: string
  startDate: string
  endDate: string
  currentlyWorking: boolean
  description: string
  responsibilitiesText: string
  achievementsText: string
  technologiesText: string
  companyLogo: string
  displayOrder: number
  status: ContentStatus
}

function toForm(entry: AdminExperience): ExperienceForm {
  return {
    position: entry.position,
    organization: entry.organization,
    employmentType: entry.employmentType,
    location: entry.location,
    startDate: entry.startDate,
    endDate: entry.endDate,
    currentlyWorking: entry.currentlyWorking,
    description: entry.description,
    responsibilitiesText: entry.responsibilities.join('\n'),
    achievementsText: entry.achievements.join('\n'),
    technologiesText: entry.technologies.join(', '),
    companyLogo: entry.companyLogo,
    displayOrder: entry.displayOrder,
    status: entry.status,
  }
}

export default function AdminExperienceEditorPage({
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
    createExperience,
    updateExperience,
    deleteExperience,
    createMediaAsset,
  } = useAdminStore()
  const toast = useAdminToast()

  const existing = id ? state.experiences.find((e) => e.id === id) : undefined
  const isEditing = Boolean(existing)

  const [form, setForm] = useState<ExperienceForm>(() =>
    existing
      ? toForm(existing)
      : {
          position: '',
          organization: '',
          employmentType: 'Internship',
          location: '',
          startDate: '',
          endDate: '',
          currentlyWorking: false,
          description: '',
          responsibilitiesText: '',
          achievementsText: '',
          technologiesText: '',
          companyLogo: '',
          displayOrder: state.experiences.length + 1,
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
          folder: 'Experience',
          fileType: detectMediaFileType(file),
          sizeBytes: file.size,
          dimensions: 'Company Logo',
        },
        file,
      )
      setForm((prev) => ({ ...prev, companyLogo: uploaded.url }))
      toast.success('Company logo uploaded', 'Saved to Vercel Blob media storage.')
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Company logo upload failed.'
      setErrorMessage(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingMedia(false)
    }
  }

  async function save(targetStatus: ContentStatus) {
    if (isBusy) return
    if (!form.position.trim() || !form.organization.trim()) {
      setErrorMessage('Job title / position and organization are required.')
      return
    }

    const payload: Omit<AdminExperience, 'id' | 'updatedAt'> = {
      position: form.position.trim(),
      organization: form.organization.trim(),
      employmentType: form.employmentType,
      location: form.location.trim(),
      startDate: form.startDate.trim(),
      endDate: form.currentlyWorking ? '' : form.endDate.trim(),
      currentlyWorking: form.currentlyWorking,
      description: form.description.trim(),
      responsibilities: form.responsibilitiesText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      achievements: form.achievementsText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      technologies: form.technologiesText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      companyLogo: form.companyLogo.trim(),
      displayOrder: Number(form.displayOrder) || 1,
      status: targetStatus,
    }

    setErrorMessage('')
    setSavedNotice('')
    setSubmittingAction(targetStatus === 'Published' ? 'publish' : 'draft')

    try {
      if (existing) {
        await updateExperience(existing.id, payload)
        setForm((prev) => ({ ...prev, status: targetStatus }))
        toast.success(
          targetStatus === 'Published' ? 'Experience updated & published' : 'Experience updated',
          `“${payload.position}” at ${payload.organization} saved.`,
        )
        if (modalMode) {
          onSuccess?.()
        } else {
          setSavedNotice(
            targetStatus === 'Published'
              ? 'Experience published and updated.'
              : 'Draft saved.',
          )
        }
      } else {
        const created = await createExperience(payload)
        setForm((prev) => ({ ...prev, status: targetStatus }))
        toast.success(
          targetStatus === 'Published' ? 'Experience added & published' : 'Experience draft created',
          `“${payload.position}” at ${payload.organization} saved.`,
        )
        if (modalMode) {
          onSuccess?.()
        } else {
          navigate(`/admin/experience/${created.id}/edit`, { replace: true })
        }
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to save experience.'
      setErrorMessage(msg)
      toast.error('Could not save experience', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  async function handleDelete() {
    if (!existing || isBusy) return
    setSubmittingAction('delete')
    try {
      await deleteExperience(existing.id)
      toast.success(
        'Experience deleted',
        `“${existing.position}” was removed.`,
      )
      if (modalMode) {
        onSuccess?.()
      } else {
        navigate('/admin/experience')
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to delete experience.'
      setErrorMessage(msg)
      toast.error('Could not delete experience', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  return (
    <div className="admin-stack">
      {!modalMode && (
        <div className="admin-editor-topbar">
          <div className="admin-editor-crumb">
            <Link className="admin-inline-link" to="/admin/experience">
              ← Experience
            </Link>
            <span aria-hidden="true">/</span>
            <strong>
              {isEditing ? form.position || 'Edit Experience' : 'Add Experience'}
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
            <p className="admin-eyebrow">Experience Details</p>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Job Title / Position</span>
                <input
                  onChange={(e) => {
                    setErrorMessage('')
                    setForm({ ...form, position: e.target.value })
                  }}
                  placeholder="e.g. IT Support Intern"
                  required
                  type="text"
                  value={form.position}
                />
              </label>

              <label className="admin-field">
                <span>Company or Organization</span>
                <input
                  onChange={(e) => {
                    setErrorMessage('')
                    setForm({ ...form, organization: e.target.value })
                  }}
                  placeholder="e.g. MSY Corporation"
                  required
                  type="text"
                  value={form.organization}
                />
              </label>
            </div>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Employment Type</span>
                <select
                  onChange={(e) =>
                    setForm({
                      ...form,
                      employmentType: e.target.value as EmploymentType,
                    })
                  }
                  value={form.employmentType}
                >
                  <option value="Internship">Internship</option>
                  <option value="Freelance">Freelance</option>
                  <option value="Project">Project</option>
                  <option value="Volunteer">Volunteer</option>
                </select>
              </label>

              <label className="admin-field">
                <span>Location</span>
                <input
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g. Cebu, Philippines or Remote"
                  type="text"
                  value={form.location}
                />
              </label>
            </div>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Start Date</span>
                <input
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  placeholder="e.g. 2023 or Jan 2023"
                  type="text"
                  value={form.startDate}
                />
              </label>

              <label className="admin-field">
                <span>End Date</span>
                <input
                  disabled={form.currentlyWorking}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  placeholder={form.currentlyWorking ? 'Present' : 'e.g. 2024 or Dec 2024'}
                  type="text"
                  value={form.currentlyWorking ? 'Present' : form.endDate}
                />
              </label>
            </div>

            <label className="admin-checkbox-row">
              <input
                checked={form.currentlyWorking}
                onChange={(e) =>
                  setForm({
                    ...form,
                    currentlyWorking: e.target.checked,
                    endDate: e.target.checked ? '' : form.endDate,
                  })
                }
                type="checkbox"
              />
              <span>Currently working in this role</span>
            </label>

            <label className="admin-field">
              <span>Description</span>
              <textarea
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Honest overview of your role, context, and contribution."
                rows={3}
                value={form.description}
              />
            </label>

            <label className="admin-field">
              <span>Responsibilities (one per line)</span>
              <textarea
                onChange={(e) =>
                  setForm({ ...form, responsibilitiesText: e.target.value })
                }
                placeholder={
                  'Troubleshooting employee computers\nWindows and software support\nNetwork connectivity'
                }
                rows={5}
                value={form.responsibilitiesText}
              />
            </label>

            <label className="admin-field">
              <span>Achievements (optional, one per line)</span>
              <textarea
                onChange={(e) =>
                  setForm({ ...form, achievementsText: e.target.value })
                }
                placeholder="Specific outcomes, improvements, or milestones"
                rows={3}
                value={form.achievementsText}
              />
            </label>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Technologies Used (comma-separated)</span>
                <input
                  onChange={(e) =>
                    setForm({ ...form, technologiesText: e.target.value })
                  }
                  placeholder="Windows, Office 365, Networking, Hardware"
                  type="text"
                  value={form.technologiesText}
                />
              </label>

              <div className="admin-field">
                <span>Company Logo (URL or Upload)</span>
                <input
                  onChange={(e) =>
                    setForm({ ...form, companyLogo: e.target.value })
                  }
                  placeholder="/art/company-logo.svg"
                  type="text"
                  value={form.companyLogo}
                />
                <input
                  accept="image/*"
                  aria-label="Upload company logo"
                  className="admin-file-input"
                  onChange={handleLogoUpload}
                  type="file"
                />
                {form.companyLogo && (
                  <div className="admin-upload-preview">
                    <img alt="Company logo preview" src={form.companyLogo} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <aside className="admin-editor-sidebar">
          <div className="admin-card admin-panel admin-form">
            <p className="admin-eyebrow">Publishing & Order</p>

            <label className="admin-field">
              <span>Publish Status</span>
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
                    Delete Experience
                  </button>
                ) : (
                  <div className="admin-danger-confirm">
                    <p>Remove this experience entry?</p>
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
            idleLabel={isEditing ? 'Save Changes' : 'Publish Experience'}
            isSubmitting={submittingAction === 'publish'}
            loadingLabel={isEditing ? 'Updating...' : 'Saving...'}
            onClick={() => void save('Published')}
          />
        </div>
      )}
    </div>
  )
}
