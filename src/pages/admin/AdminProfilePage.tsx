'use client'

import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { Link } from 'react-router-dom'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import {
  useAdminStore,
  type AdminMediaAsset,
  type AdminProfile,
} from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import { detectMediaFileType } from '@/lib/media-upload'

const MAX_RESUME_BYTES = 10 * 1024 * 1024

export default function AdminProfilePage() {
  const { state, createMediaAsset, updateProfile } = useAdminStore()
  const toast = useAdminToast()
  const [form, setForm] = useState<AdminProfile>(state.profile)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadingResume, setUploadingResume] = useState(false)
  const [saving, setSaving] = useState(false)

  const photoInputRef = useRef<HTMLInputElement>(null)
  const resumeInputRef = useRef<HTMLInputElement>(null)

  function updateField<K extends keyof AdminProfile>(
    key: K,
    value: AdminProfile[K],
  ) {
    setSaved(false)
    setError('')
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setError('')
    setSaved(false)
    setUploadingPhoto(true)
    try {
      const asset: Omit<AdminMediaAsset, 'id' | 'uploadedAt'> = {
        fileName: file.name,
        url: '',
        folder: 'Profile',
        fileType: detectMediaFileType(file),
        sizeBytes: file.size,
        dimensions: 'Profile photo',
      }
      const uploaded = await createMediaAsset(asset, file)
      setForm((prev) => ({
        ...prev,
        photoUrl: uploaded.url,
        photoMediaId: uploaded.id,
      }))
      toast.success('Profile photo uploaded', 'Saved to Vercel Blob media storage. Click Save Changes to apply.')
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : 'Profile photo upload failed.',
      )
    } finally {
      setUploadingPhoto(false)
    }
  }

  async function handleResumeUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf')
    if (!isPdf) {
      setError('Resume must be a PDF file.')
      return
    }
    if (file.size <= 0 || file.size > MAX_RESUME_BYTES) {
      setError('Resume PDF must be between 1 byte and 10 MB.')
      return
    }

    setError('')
    setSaved(false)
    setUploadingResume(true)
    try {
      const uploaded = await createMediaAsset(
        {
          fileName: file.name,
          url: '',
          folder: 'Resume',
          fileType: 'PDF',
          sizeBytes: file.size,
          dimensions: 'PDF Document',
        },
        file,
      )
      setForm((prev) => ({
        ...prev,
        resumeMediaId: uploaded.id,
        resumeFileName: uploaded.fileName,
        resumeFileUrl: `/api/profile/resume/${uploaded.id}`,
      }))
      toast.success('Resume PDF uploaded to Vercel Blob', 'Click Save Changes to publish it to your profile.')
    } catch (uploadError) {
      const msg =
        uploadError instanceof Error
          ? uploadError.message
          : 'Resume PDF upload failed.'
      setError(msg)
      toast.error('Resume upload failed', msg)
    } finally {
      setUploadingResume(false)
    }
  }

  function addSocialLink() {
    updateField('otherLinks', [...form.otherLinks, { label: '', url: '' }])
  }

  function updateSocialLink(
    index: number,
    key: 'label' | 'url',
    value: string,
  ) {
    const next = form.otherLinks.map((item, i) =>
      i === index ? { ...item, [key]: value } : item,
    )
    updateField('otherLinks', next)
  }

  function removeSocialLink(index: number) {
    updateField(
      'otherLinks',
      form.otherLinks.filter((_, i) => i !== index),
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || uploadingPhoto || uploadingResume) return
    if (!form.fullName.trim()) {
      setError('Full name is required.')
      return
    }

    const cleaned: AdminProfile = {
      ...form,
      fullName: form.fullName.trim(),
      professionalTitle: form.professionalTitle.trim(),
      shortIntroduction: form.shortIntroduction.trim(),
      aboutMe: form.aboutMe.trim(),
      location: form.location.trim(),
      email: form.email.trim(),
      githubUrl: form.githubUrl.trim(),
      linkedinUrl: form.linkedinUrl.trim(),
      otherLinks: form.otherLinks.filter(
        (l) => l.label.trim() || l.url.trim(),
      ),
    }

    setSaving(true)
    setError('')
    try {
      await updateProfile(cleaned)
      setForm(cleaned)
      setSaved(true)
      toast.success('Profile updated', 'Your profile changes were saved to the database.')
    } catch (saveError) {
      const msg =
        saveError instanceof Error
          ? saveError.message
          : 'Profile changes could not be saved.'
      setError(msg)
      toast.error('Could not save profile', msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Configuration</p>
          <h2>Profile</h2>
          <p className="admin-section-desc">
            Manage your personal information, homepage intro, social links, and resume
            without editing code.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/about">
            View About Page ↗
          </Link>
        </div>
      </div>

      <form className="admin-stack" onSubmit={handleSubmit}>
        <section className="admin-card admin-panel admin-form">
          <p className="admin-eyebrow">Profile Photo</p>

          <div className="admin-profile-photo-row">
            <div className="admin-profile-photo-frame">
              <img
                alt={`${form.fullName || 'Profile'} portrait`}
                src={form.photoUrl || '/art/portrait-placeholder.svg'}
              />
            </div>

            <div className="admin-profile-photo-actions">
              <input
                accept="image/*"
                aria-label="Upload profile photo"
                className="sr-only"
                onChange={handlePhotoUpload}
                ref={photoInputRef}
                type="file"
              />
              <div className="admin-form-actions">
                <button
                  className="admin-btn admin-btn--outline"
                  onClick={() => photoInputRef.current?.click()}
                  disabled={uploadingPhoto || saving}
                  type="button"
                >
                  {uploadingPhoto ? 'Uploading Photo…' : 'Upload / Change Photo'}
                </button>
                {form.photoUrl !== '/art/portrait-placeholder.svg' && (
                  <button
                    className="admin-inline-btn"
                    disabled={uploadingPhoto || saving}
                    onClick={() => {
                      updateField('photoUrl', '/art/portrait-placeholder.svg')
                      updateField('photoMediaId', '')
                    }}
                    type="button"
                  >
                    Reset Placeholder
                  </button>
                )}
              </div>
              <span className="admin-mono-meta">
                Recommended: square or 4:5 portrait · PNG, JPEG, WebP, or SVG
              </span>
            </div>
          </div>
        </section>

        <section className="admin-card admin-panel admin-form">
          <p className="admin-eyebrow">Personal Information</p>

          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Full Name</span>
              <input
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="e.g. Edmark"
                required
                type="text"
                value={form.fullName}
              />
            </label>

            <label className="admin-field">
              <span>Professional Title</span>
              <input
                onChange={(e) =>
                  updateField('professionalTitle', e.target.value)
                }
                placeholder="e.g. Software Developer · IT Support · Systems"
                type="text"
                value={form.professionalTitle}
              />
            </label>
          </div>

          <label className="admin-field">
            <span>Short Introduction</span>
            <textarea
              onChange={(e) =>
                updateField('shortIntroduction', e.target.value)
              }
              placeholder="Concise introduction shown in the homepage hero section."
              rows={3}
              value={form.shortIntroduction}
            />
          </label>

          <label className="admin-field">
            <span>About Me</span>
            <textarea
              onChange={(e) => updateField('aboutMe', e.target.value)}
              placeholder="Short summary of your background, education, and what motivates you."
              rows={4}
              value={form.aboutMe}
            />
          </label>

          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Location</span>
              <input
                onChange={(e) => updateField('location', e.target.value)}
                placeholder="e.g. Cebu, Philippines"
                type="text"
                value={form.location}
              />
            </label>

            <label className="admin-field">
              <span>Email</span>
              <input
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="you@example.com"
                type="email"
                value={form.email}
              />
            </label>
          </div>
        </section>

        <section className="admin-card admin-panel admin-form">
          <div className="admin-panel-header">
            <p className="admin-eyebrow">Social Links</p>
            <button
              className="admin-inline-btn"
              onClick={addSocialLink}
              type="button"
            >
              + Add Other Link
            </button>
          </div>

          <div className="admin-form-grid">
            <label className="admin-field">
              <span>GitHub URL</span>
              <input
                onChange={(e) => updateField('githubUrl', e.target.value)}
                placeholder="https://github.com/your-username"
                type="url"
                value={form.githubUrl}
              />
            </label>

            <label className="admin-field">
              <span>LinkedIn URL</span>
              <input
                onChange={(e) => updateField('linkedinUrl', e.target.value)}
                placeholder="https://www.linkedin.com/in/your-profile/"
                type="url"
                value={form.linkedinUrl}
              />
            </label>
          </div>

          {form.otherLinks.length > 0 && (
            <div className="admin-other-links">
              <span className="admin-eyebrow">Other Social Links</span>
              {form.otherLinks.map((link, index) => (
                <div className="admin-other-link-row" key={index}>
                  <input
                    aria-label={`Social link ${index + 1} label`}
                    onChange={(e) =>
                      updateSocialLink(index, 'label', e.target.value)
                    }
                    placeholder="Label (e.g. X, Portfolio, Medium)"
                    type="text"
                    value={link.label}
                  />
                  <input
                    aria-label={`Social link ${index + 1} URL`}
                    onChange={(e) =>
                      updateSocialLink(index, 'url', e.target.value)
                    }
                    placeholder="https://..."
                    type="url"
                    value={link.url}
                  />
                  <button
                    className="admin-inline-btn admin-inline-btn--danger"
                    onClick={() => removeSocialLink(index)}
                    type="button"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="admin-card admin-panel admin-form">
          <p className="admin-eyebrow">Resume File</p>

          <input
            accept="application/pdf,.pdf"
            aria-label="Upload resume PDF"
            className="sr-only"
            onChange={handleResumeUpload}
            ref={resumeInputRef}
            type="file"
          />

          <div className="admin-resume-row">
            <div>
              <strong>
                {form.resumeFileName || 'No resume PDF uploaded yet'}
              </strong>
              <span className="admin-row-sub">
                {form.resumeFileName
                  ? 'PDF attached to your profile workspace.'
                  : 'Upload a PDF to manage your public CV download.'}
              </span>
            </div>

            <div className="admin-form-actions">
              <button
                className="admin-btn admin-btn--outline"
                disabled={uploadingResume || saving}
                onClick={() => resumeInputRef.current?.click()}
                type="button"
              >
                {uploadingResume ? 'Uploading PDF…' : 'Upload Resume PDF'}
              </button>
              {form.resumeFileUrl && (
                <>
                  <a
                    className="admin-btn admin-btn--outline"
                    download={form.resumeFileName || 'resume.pdf'}
                    href={form.resumeFileUrl}
                  >
                    Download
                  </a>
                  <button
                    className="admin-inline-btn admin-inline-btn--danger"
                    disabled={uploadingResume || saving}
                    onClick={() => {
                      setSaved(false)
                      setForm((prev) => ({
                        ...prev,
                        resumeMediaId: '',
                        resumeFileName: '',
                        resumeFileUrl: '',
                      }))
                    }}
                    type="button"
                  >
                    Remove
                  </button>
                </>
              )}
            </div>
          </div>
        </section>

        {error && (
          <div className="admin-alert-banner" role="alert">
            {error}
          </div>
        )}

        {saved && (
          <div className="admin-saved-banner" role="status">
            Profile changes saved.
          </div>
        )}

        <div className="admin-form-actions">
          <AdminSubmitButton
            disabled={uploadingPhoto || uploadingResume}
            idleLabel={
              uploadingPhoto || uploadingResume
                ? 'Uploading file...'
                : 'Save Changes'
            }
            isSubmitting={saving}
            loadingLabel="Saving..."
            type="submit"
          />
        </div>
      </form>
    </div>
  )
}
