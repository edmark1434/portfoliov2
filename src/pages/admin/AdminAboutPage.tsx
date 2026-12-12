'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import { useAdminStore } from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import {
  DEFAULT_ABOUT_CONTENT,
  type AboutPageContent,
} from '@/data/site-content'

export default function AdminAboutPage() {
  const { state, updateSettings, updateProfile, createMediaAsset } =
    useAdminStore()
  const toast = useAdminToast()
  const [content, setContent] = useState<AboutPageContent>(() => ({
    ...DEFAULT_ABOUT_CONTENT,
    ...(state.settings.aboutContent || {}),
    aboutPhotoUrl:
      state.settings.aboutPhotoUrl ||
      state.settings.aboutContent?.aboutPhotoUrl ||
      state.profile.photoUrl,
  }))
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [saveError, setSaveError] = useState('')

  function handleAboutPhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const url = reader.result
        setUploadError('')
        void createMediaAsset({
          fileName: file.name,
          url,
          folder: 'Profile',
          fileType: file.type.includes('svg')
            ? 'SVG'
            : file.type.includes('png')
              ? 'PNG'
              : file.type.includes('webp')
                ? 'WebP'
                : file.type.includes('gif')
                  ? 'GIF'
                  : file.type.includes('jpeg')
                    ? 'JPEG'
                    : 'Image',
          sizeBytes: file.size,
          dimensions: 'Profile Photo',
        }, file)
          .then((created) => {
            setContent((prev) => ({
              ...prev,
              aboutPhotoUrl: created.url,
            }))
            setSaved(false)
          })
          .catch((error: unknown) => {
            setUploadError(
              error instanceof Error ? error.message : 'Photo upload failed.',
            )
          })
      }
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    const normalized: AboutPageContent = {
      ...content,
      principles: content.principles.map((p, idx) => ({
        ...p,
        index: String(idx + 1).padStart(2, '0'),
      })),
      careerDirections: content.careerDirections.map((d, idx) => ({
        ...d,
        index: String(idx + 1).padStart(2, '0'),
      })),
    }

    setSaving(true)
    setSaveError('')
    setSaved(false)
    try {
      await updateSettings({
        ...state.settings,
        aboutPhotoUrl: normalized.aboutPhotoUrl,
        aboutContent: normalized,
      })
      await updateProfile({
        ...state.profile,
        aboutMe: normalized.lead,
      })
      setContent(normalized)
      setSaved(true)
      toast.success('About page updated', 'About & Journey changes were saved.')
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'About page changes could not be saved.'
      setSaveError(msg)
      toast.error('Could not save About page', msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>About Page & Journey</h2>
          <p className="admin-section-desc">
            Manage your About Me profile photo, bio, highlights, journey timeline,
            working principles, and career directions.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/about">
            View Public About ↗
          </Link>
        </div>
      </div>

      {saved && (
        <div className="admin-saved-banner" role="status">
          About page content saved and synced to the database.
        </div>
      )}
      {saveError && (
        <div className="admin-alert-banner" role="alert">
          {saveError}
        </div>
      )}

      <form className="admin-stack" onSubmit={handleSave}>
        {/* About Me Profile & Photo */}
        <section className="admin-card admin-panel admin-stack">
          <p className="admin-eyebrow">About Me Profile</p>
          <div className="admin-form-grid">
            <div className="admin-field">
              <span>About Me profile image</span>
              <div className="admin-media-preview-row">
                <img
                  alt="About profile preview"
                  className="admin-profile-thumb"
                  src={content.aboutPhotoUrl || '/art/portrait-placeholder.svg'}
                />
                <div className="admin-stack" style={{ flex: 1 }}>
                  <input
                    accept="image/*"
                    className="admin-input"
                    onChange={handleAboutPhotoUpload}
                    type="file"
                  />
                  {uploadError && (
                    <p className="form-error" role="alert">
                      {uploadError}
                    </p>
                  )}
                  <select
                    aria-label="Choose About photo from Media Library"
                    className="admin-input"
                    onChange={(e) => {
                      if (e.target.value) {
                        setContent((prev) => ({
                          ...prev,
                          aboutPhotoUrl: e.target.value,
                        }))
                        setSaved(false)
                      }
                    }}
                    value={content.aboutPhotoUrl}
                  >
                    <option value="">Choose from Media Library...</option>
                    {state.media.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.fileName} ({m.folder})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <label className="admin-field">
              <span>About Me Lead Bio</span>
              <textarea
                className="admin-input"
                onChange={(e) => {
                  setContent((prev) => ({ ...prev, lead: e.target.value }))
                  setSaved(false)
                }}
                rows={5}
                value={content.lead}
              />
            </label>
          </div>
        </section>

        {/* Journey Timeline */}
        <section className="admin-card admin-panel admin-stack">
          <div className="admin-section-header">
            <div>
              <p className="admin-eyebrow">Journey Section</p>
              <h3>Journey Timeline</h3>
            </div>
            <button
              className="admin-btn admin-btn--outline"
              onClick={() => {
                setContent((prev) => ({
                  ...prev,
                  journey: [
                    ...prev.journey,
                    { year: '2026', title: '', detail: '' },
                  ],
                }))
                setSaved(false)
              }}
              type="button"
            >
              + Add Milestone
            </button>
          </div>

          {content.journey.map((step, index) => (
            <div className="admin-repeater-card" key={`journey-${index}`}>
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Year</span>
                  <input
                    className="admin-input"
                    onChange={(e) => {
                      const next = content.journey.map((item, i) =>
                        i === index ? { ...item, year: e.target.value } : item,
                      )
                      setContent((prev) => ({ ...prev, journey: next }))
                      setSaved(false)
                    }}
                    type="text"
                    value={step.year}
                  />
                </label>
                <label className="admin-field">
                  <span>Milestone title</span>
                  <input
                    className="admin-input"
                    onChange={(e) => {
                      const next = content.journey.map((item, i) =>
                        i === index ? { ...item, title: e.target.value } : item,
                      )
                      setContent((prev) => ({ ...prev, journey: next }))
                      setSaved(false)
                    }}
                    type="text"
                    value={step.title}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Description</span>
                <textarea
                  className="admin-input"
                  onChange={(e) => {
                    const next = content.journey.map((item, i) =>
                      i === index ? { ...item, detail: e.target.value } : item,
                    )
                    setContent((prev) => ({ ...prev, journey: next }))
                    setSaved(false)
                  }}
                  rows={2}
                  value={step.detail}
                />
              </label>
              <div className="admin-row-actions">
                <button
                  className="admin-chip admin-chip--danger"
                  onClick={() => {
                    setContent((prev) => ({
                      ...prev,
                      journey: prev.journey.filter((_, i) => i !== index),
                    }))
                    setSaved(false)
                  }}
                  type="button"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </section>

        {/* About Highlights */}
        <section className="admin-card admin-panel admin-stack">
          <div className="admin-section-header">
            <div>
              <p className="admin-eyebrow">Intro Cards</p>
              <h3>About Highlights</h3>
            </div>
            <button
              className="admin-btn admin-btn--outline"
              onClick={() => {
                setContent((prev) => ({
                  ...prev,
                  highlights: [...prev.highlights, { label: '', detail: '' }],
                }))
                setSaved(false)
              }}
              type="button"
            >
              + Add Highlight
            </button>
          </div>

          {content.highlights.map((item, index) => (
            <div className="admin-repeater-card" key={`hl-${index}`}>
              <label className="admin-field">
                <span>Heading</span>
                <input
                  className="admin-input"
                  onChange={(e) => {
                    const next = content.highlights.map((h, i) =>
                      i === index ? { ...h, label: e.target.value } : h,
                    )
                    setContent((prev) => ({ ...prev, highlights: next }))
                    setSaved(false)
                  }}
                  type="text"
                  value={item.label}
                />
              </label>
              <label className="admin-field">
                <span>Detail</span>
                <textarea
                  className="admin-input"
                  onChange={(e) => {
                    const next = content.highlights.map((h, i) =>
                      i === index ? { ...h, detail: e.target.value } : h,
                    )
                    setContent((prev) => ({ ...prev, highlights: next }))
                    setSaved(false)
                  }}
                  rows={2}
                  value={item.detail}
                />
              </label>
              <div className="admin-row-actions">
                <button
                  className="admin-chip admin-chip--danger"
                  onClick={() => {
                    setContent((prev) => ({
                      ...prev,
                      highlights: prev.highlights.filter((_, i) => i !== index),
                    }))
                    setSaved(false)
                  }}
                  type="button"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </section>

        {/* Working Principles & Career Directions */}
        <div className="admin-form-grid">
          <section className="admin-card admin-panel admin-stack">
            <div className="admin-section-header">
              <h3>Working Principles</h3>
              <button
                className="admin-chip"
                onClick={() => {
                  setContent((prev) => ({
                    ...prev,
                    principles: [
                      ...prev.principles,
                      {
                        index: String(prev.principles.length + 1).padStart(2, '0'),
                        title: '',
                        detail: '',
                      },
                    ],
                  }))
                  setSaved(false)
                }}
                type="button"
              >
                + Add
              </button>
            </div>
            {content.principles.map((item, index) => (
              <div className="admin-repeater-card" key={`pr-${index}`}>
                <input
                  className="admin-input"
                  onChange={(e) => {
                    const next = content.principles.map((p, i) =>
                      i === index ? { ...p, title: e.target.value } : p,
                    )
                    setContent((prev) => ({ ...prev, principles: next }))
                    setSaved(false)
                  }}
                  placeholder="Principle title"
                  type="text"
                  value={item.title}
                />
                <textarea
                  className="admin-input"
                  onChange={(e) => {
                    const next = content.principles.map((p, i) =>
                      i === index ? { ...p, detail: e.target.value } : p,
                    )
                    setContent((prev) => ({ ...prev, principles: next }))
                    setSaved(false)
                  }}
                  placeholder="Description"
                  rows={2}
                  value={item.detail}
                />
                <button
                  className="admin-chip admin-chip--danger"
                  onClick={() => {
                    setContent((prev) => ({
                      ...prev,
                      principles: prev.principles.filter((_, i) => i !== index),
                    }))
                    setSaved(false)
                  }}
                  type="button"
                >
                  Remove
                </button>
              </div>
            ))}
          </section>

          <section className="admin-card admin-panel admin-stack">
            <div className="admin-section-header">
              <h3>Career Directions</h3>
              <button
                className="admin-chip"
                onClick={() => {
                  setContent((prev) => ({
                    ...prev,
                    careerDirections: [
                      ...prev.careerDirections,
                      {
                        index: String(prev.careerDirections.length + 1).padStart(
                          2,
                          '0',
                        ),
                        area: '',
                        detail: '',
                      },
                    ],
                  }))
                  setSaved(false)
                }}
                type="button"
              >
                + Add
              </button>
            </div>
            {content.careerDirections.map((item, index) => (
              <div className="admin-repeater-card" key={`dir-${index}`}>
                <input
                  className="admin-input"
                  onChange={(e) => {
                    const next = content.careerDirections.map((d, i) =>
                      i === index ? { ...d, area: e.target.value } : d,
                    )
                    setContent((prev) => ({ ...prev, careerDirections: next }))
                    setSaved(false)
                  }}
                  placeholder="Role / Area"
                  type="text"
                  value={item.area}
                />
                <textarea
                  className="admin-input"
                  onChange={(e) => {
                    const next = content.careerDirections.map((d, i) =>
                      i === index ? { ...d, detail: e.target.value } : d,
                    )
                    setContent((prev) => ({ ...prev, careerDirections: next }))
                    setSaved(false)
                  }}
                  placeholder="Description"
                  rows={2}
                  value={item.detail}
                />
                <button
                  className="admin-chip admin-chip--danger"
                  onClick={() => {
                    setContent((prev) => ({
                      ...prev,
                      careerDirections: prev.careerDirections.filter(
                        (_, i) => i !== index,
                      ),
                    }))
                    setSaved(false)
                  }}
                  type="button"
                >
                  Remove
                </button>
              </div>
            ))}
          </section>
        </div>

        <div className="admin-form-actions">
          <AdminSubmitButton
            idleLabel="Save About Page"
            isSubmitting={saving}
            loadingLabel="Saving..."
            type="submit"
          />
        </div>
      </form>
    </div>
  )
}
