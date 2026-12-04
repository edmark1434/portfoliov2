'use client'

import { useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  useAdminStore,
  type AdminEducation,
  type ContentStatus,
} from '@/context/admin-store'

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

export default function AdminEducationEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, createEducation, updateEducation, deleteEducation } =
    useAdminStore()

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

  function handleLogoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, schoolLogo: reader.result as string }))
      }
    }
    reader.readAsDataURL(file)
  }

  function save(targetStatus: ContentStatus) {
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
    setForm((prev) => ({ ...prev, status: targetStatus }))

    if (existing) {
      updateEducation(existing.id, payload)
      setSavedNotice(
        targetStatus === 'Published'
          ? 'Education record published and updated.'
          : 'Draft saved.',
      )
    } else {
      const created = createEducation(payload)
      navigate(`/admin/education/${created.id}/edit`, { replace: true })
    }
  }

  function handleDelete() {
    if (!existing) return
    deleteEducation(existing.id)
    navigate('/admin/education')
  }

  return (
    <div className="admin-stack">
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
                    onClick={() => setConfirmDeleteOpen(true)}
                    type="button"
                  >
                    Delete Education
                  </button>
                ) : (
                  <div className="admin-danger-confirm">
                    <p>Remove this education record?</p>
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
