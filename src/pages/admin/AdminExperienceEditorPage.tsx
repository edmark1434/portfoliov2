'use client'

import { useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  useAdminStore,
  type AdminExperience,
  type ContentStatus,
  type EmploymentType,
} from '@/context/admin-store'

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

export default function AdminExperienceEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, createExperience, updateExperience, deleteExperience } =
    useAdminStore()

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

  function handleLogoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, companyLogo: reader.result as string }))
      }
    }
    reader.readAsDataURL(file)
  }

  function save(targetStatus: ContentStatus) {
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
    setForm((prev) => ({ ...prev, status: targetStatus }))

    if (existing) {
      updateExperience(existing.id, payload)
      setSavedNotice(
        targetStatus === 'Published'
          ? 'Experience published and updated.'
          : 'Draft saved.',
      )
    } else {
      const created = createExperience(payload)
      navigate(`/admin/experience/${created.id}/edit`, { replace: true })
    }
  }

  function handleDelete() {
    if (!existing) return
    deleteExperience(existing.id)
    navigate('/admin/experience')
  }

  return (
    <div className="admin-stack">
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
          <button
            className="admin-btn admin-btn--outline"
            onClick={() => save('Draft')}
            type="button"
          >
            Save Draft
          </button>
          <button
            className="admin-btn"
            onClick={() => save('Published')}
            type="button"
          >
            Publish
          </button>
        </div>
      </div>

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
                    onClick={() => setConfirmDeleteOpen(true)}
                    type="button"
                  >
                    Delete Experience
                  </button>
                ) : (
                  <div className="admin-danger-confirm">
                    <p>Remove this experience entry?</p>
                    <div className="admin-form-actions">
                      <button
                        className="admin-btn admin-btn--danger"
                        onClick={handleDelete}
                        type="button"
                      >
                        Confirm
                      </button>
                      <button
                        className="admin-btn admin-btn--outline"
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
    </div>
  )
}
