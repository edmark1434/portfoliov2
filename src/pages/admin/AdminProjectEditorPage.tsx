'use client'

import { useEffect, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { AdminModalEditorProps } from '@/components/admin/admin-modal'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import {
  useAdminStore,
  type AdminProject,
  type ContentStatus,
  type ProjectVisibility,
} from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import { detectMediaFileType } from '@/lib/media-upload'

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

type EditorForm = {
  title: string
  slug: string
  shortDescription: string
  fullDescription: string
  problem: string
  solution: string
  role: string
  responsibilitiesText: string
  technologiesText: string
  coverImage: string
  gallery: string[]
  demoUrl: string
  repoUrl: string
  challengesAndLessons: string
  architectureNotes: string
  architectureImage: string
  status: ContentStatus
  featured: boolean
  category: AdminProject['category']
  displayOrder: number
  visibility: ProjectVisibility
}

function projectToForm(project: AdminProject): EditorForm {
  return {
    title: project.title,
    slug: project.slug,
    shortDescription: project.shortDescription,
    fullDescription: project.fullDescription,
    problem: project.problem,
    solution: project.solution,
    role: project.role,
    responsibilitiesText: project.responsibilities.join('\n'),
    technologiesText: project.technologies.join(', '),
    coverImage: project.coverImage,
    gallery: project.gallery,
    demoUrl: project.demoUrl,
    repoUrl: project.repoUrl,
    challengesAndLessons: project.challengesAndLessons,
    architectureNotes: project.architectureNotes,
    architectureImage: project.architectureImage,
    status: project.status,
    featured: project.featured,
    category: project.category,
    displayOrder: project.displayOrder,
    visibility: project.visibility,
  }
}

export default function AdminProjectEditorPage({
  modalMode = false,
  recordId,
  onSuccess,
  onCancel,
  onSubmittingChange,
}: AdminModalEditorProps = {}) {
  const params = useParams()
  const id = modalMode ? recordId ?? undefined : params.id
  const navigate = useNavigate()
  const { state, createProject, updateProject, deleteProject, createMediaAsset } =
    useAdminStore()
  const toast = useAdminToast()

  const existing = id ? state.projects.find((p) => p.id === id) : undefined
  const isEditing = Boolean(existing)

  const [form, setForm] = useState<EditorForm>(() =>
    existing
      ? projectToForm(existing)
      : {
          title: '',
          slug: '',
          shortDescription: '',
          fullDescription: '',
          problem: '',
          solution: '',
          role: '',
          responsibilitiesText: '',
          technologiesText: '',
          coverImage: '/art/project-one.svg',
          gallery: [],
          demoUrl: '',
          repoUrl: '',
          challengesAndLessons: '',
          architectureNotes: '',
          architectureImage: '',
          status: 'Draft',
          featured: false,
          category: 'Web',
          displayOrder: state.projects.length + 1,
          visibility: 'Public',
        },
  )

  const [slugTouched, setSlugTouched] = useState(isEditing)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [savedNotice, setSavedNotice] = useState('')
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const [submittingAction, setSubmittingAction] = useState<
    null | 'draft' | 'publish' | 'delete'
  >(null)

  const isBusy = submittingAction !== null || uploadingMedia

  useEffect(() => {
    onSubmittingChange?.(isBusy)
  }, [isBusy, onSubmittingChange])

  function handleTitleChange(value: string) {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }))
    setErrorMessage('')
    setSavedNotice('')
  }

  async function handleCoverUpload(event: ChangeEvent<HTMLInputElement>) {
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
          folder: 'Projects',
          fileType: detectMediaFileType(file),
          sizeBytes: file.size,
          dimensions: 'Project Cover',
        },
        file,
      )
      setForm((prev) => ({ ...prev, coverImage: uploaded.url }))
      toast.success('Cover image uploaded', 'Saved to Vercel Blob media storage.')
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Cover image upload failed.'
      setErrorMessage(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingMedia(false)
    }
  }

  async function handleGalleryUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length === 0) return

    setErrorMessage('')
    setSavedNotice('')
    setUploadingMedia(true)
    try {
      const uploadedUrls: string[] = []
      for (const file of files) {
        const uploaded = await createMediaAsset(
          {
            fileName: file.name,
            url: '',
            folder: 'Projects',
            fileType: detectMediaFileType(file),
            sizeBytes: file.size,
            dimensions: 'Project Gallery',
          },
          file,
        )
        uploadedUrls.push(uploaded.url)
      }
      setForm((prev) => ({
        ...prev,
        gallery: [...prev.gallery, ...uploadedUrls],
      }))
      toast.success(
        `Uploaded ${uploadedUrls.length} screenshot${uploadedUrls.length > 1 ? 's' : ''}`,
        'Saved to Vercel Blob media storage.',
      )
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Gallery image upload failed.'
      setErrorMessage(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingMedia(false)
    }
  }

  async function handleArchitectureUpload(event: ChangeEvent<HTMLInputElement>) {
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
          folder: 'Projects',
          fileType: detectMediaFileType(file),
          sizeBytes: file.size,
          dimensions: 'Architecture Diagram',
        },
        file,
      )
      setForm((prev) => ({ ...prev, architectureImage: uploaded.url }))
      toast.success('Architecture diagram uploaded', 'Saved to Vercel Blob media storage.')
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Architecture diagram upload failed.'
      setErrorMessage(message)
      toast.error('Upload failed', message)
    } finally {
      setUploadingMedia(false)
    }
  }

  async function saveProject(targetStatus: ContentStatus) {
    if (isBusy) return

    if (!form.title.trim()) {
      setErrorMessage('Project title is required before saving.')
      return
    }
    if (!form.shortDescription.trim()) {
      setErrorMessage('Short description is required before saving.')
      return
    }

    const cleanSlug = slugify(form.slug || form.title) || `project-${Date.now()}`
    const payload: Omit<AdminProject, 'id' | 'updatedAt'> = {
      title: form.title.trim(),
      slug: cleanSlug,
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      problem: form.problem.trim(),
      solution: form.solution.trim(),
      role: form.role.trim(),
      responsibilities: form.responsibilitiesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      technologies: form.technologiesText
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      coverImage: form.coverImage.trim() || '/art/project-one.svg',
      gallery: form.gallery,
      demoUrl: form.demoUrl.trim(),
      repoUrl: form.repoUrl.trim(),
      challengesAndLessons: form.challengesAndLessons.trim(),
      architectureNotes: form.architectureNotes.trim(),
      architectureImage: form.architectureImage,
      status: targetStatus,
      featured: form.featured,
      category: form.category,
      displayOrder: Number(form.displayOrder) || 1,
      visibility: form.visibility,
    }

    setErrorMessage('')
    setSavedNotice('')
    setSubmittingAction(targetStatus === 'Published' ? 'publish' : 'draft')

    try {
      if (existing) {
        await updateProject(existing.id, payload)
        setForm((prev) => ({ ...prev, slug: cleanSlug, status: targetStatus }))
        toast.success(
          targetStatus === 'Published' ? 'Project updated & published' : 'Project updated',
          `“${payload.title}” was saved to the database.`,
        )
        if (modalMode) {
          onSuccess?.()
        } else {
          setSavedNotice(
            targetStatus === 'Published'
              ? 'Project published and updated.'
              : 'Draft changes saved.',
          )
        }
      } else {
        const created = await createProject(payload)
        setForm((prev) => ({ ...prev, slug: cleanSlug, status: targetStatus }))
        toast.success(
          targetStatus === 'Published' ? 'Project created & published' : 'Project draft created',
          `“${payload.title}” was saved to the database.`,
        )
        if (modalMode) {
          onSuccess?.()
        } else {
          navigate(`/admin/projects/${created.id}/edit`, { replace: true })
        }
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to save project.'
      setErrorMessage(msg)
      toast.error('Could not save project', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  async function handleDelete() {
    if (!existing || isBusy) return
    setSubmittingAction('delete')
    try {
      await deleteProject(existing.id)
      toast.success('Project deleted', `“${existing.title}” was removed.`)
      if (modalMode) {
        onSuccess?.()
      } else {
        navigate('/admin/projects')
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to delete project.'
      setErrorMessage(msg)
      toast.error('Could not delete project', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  const parsedTech = form.technologiesText
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

  const parsedResponsibilities = form.responsibilitiesText
    .split('\n')
    .map((r) => r.trim())
    .filter(Boolean)

  return (
    <div className="admin-stack">
      {!modalMode && (
        <div className="admin-editor-topbar">
          <div className="admin-editor-crumb">
            <Link className="admin-inline-link" to="/admin/projects">
              ← Projects
            </Link>
            <span aria-hidden="true">/</span>
            <strong>{isEditing ? form.title || 'Edit Project' : 'Add Project'}</strong>
          </div>

          <div className="admin-header-btns">
            <button
              className="admin-btn admin-btn--outline"
              disabled={isBusy}
              onClick={() => setPreviewOpen((open) => !open)}
              type="button"
            >
              {previewOpen ? 'Close Preview' : 'Preview'}
            </button>
            <AdminSubmitButton
              disabled={isBusy}
              idleLabel="Save Draft"
              isSubmitting={submittingAction === 'draft'}
              loadingLabel="Saving..."
              onClick={() => void saveProject('Draft')}
              variant="outline"
            />
            <AdminSubmitButton
              disabled={isBusy}
              idleLabel={isEditing ? 'Update & Publish' : 'Publish'}
              isSubmitting={submittingAction === 'publish'}
              loadingLabel={isEditing ? 'Updating...' : 'Saving...'}
              onClick={() => void saveProject('Published')}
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

      {previewOpen && (
        <section
          aria-label="Public project preview"
          className="admin-card admin-panel admin-preview-panel"
        >
          <div className="admin-panel-header">
            <div>
              <p className="admin-eyebrow">Pre-Publish Preview</p>
              <h2 className="admin-panel-title">
                {form.title || 'Untitled Project'}
              </h2>
            </div>
            <span className="admin-mono-meta">/projects/{form.slug || 'slug'}</span>
          </div>

          <p className="admin-section-desc">
            {form.shortDescription || 'Short description will appear here.'}
          </p>

          <div className="admin-preview-cover">
            <img
              alt={`${form.title || 'Project'} cover preview`}
              src={form.coverImage || '/art/project-one.svg'}
            />
          </div>

          <div className="admin-preview-grid">
            <div>
              <span className="admin-eyebrow">Problem</span>
              <p>{form.problem || 'Not added yet.'}</p>
            </div>
            <div>
              <span className="admin-eyebrow">Solution</span>
              <p>{form.solution || 'Not added yet.'}</p>
            </div>
            <div>
              <span className="admin-eyebrow">My Role · {form.role || '—'}</span>
              {parsedResponsibilities.length > 0 ? (
                <ul className="admin-preview-list">
                  {parsedResponsibilities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p>No responsibilities listed yet.</p>
              )}
            </div>
            <div>
              <span className="admin-eyebrow">Tech Stack</span>
              <div className="admin-preview-tags">
                {parsedTech.length > 0 ? (
                  parsedTech.map((tag) => (
                    <span className="admin-status admin-status--published" key={tag}>
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="admin-mono-meta">No tags yet</span>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="admin-editor-grid">
        <div className="admin-editor-main">
          <div className="admin-card admin-panel admin-form">
            <p className="admin-eyebrow">Main Content</p>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Project Title</span>
                <input
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Ensemble"
                  required
                  type="text"
                  value={form.title}
                />
              </label>

              <label className="admin-field">
                <span>Slug</span>
                <input
                  onChange={(e) => {
                    setSlugTouched(true)
                    setForm({ ...form, slug: slugify(e.target.value) })
                  }}
                  placeholder="e.g. ensemble"
                  type="text"
                  value={form.slug}
                />
              </label>
            </div>

            <label className="admin-field">
              <span>Short Description</span>
              <input
                onChange={(e) =>
                  setForm({ ...form, shortDescription: e.target.value })
                }
                placeholder="One-sentence summary shown on project cards"
                type="text"
                value={form.shortDescription}
              />
            </label>

            <label className="admin-field">
              <span>Full Description</span>
              <textarea
                onChange={(e) =>
                  setForm({ ...form, fullDescription: e.target.value })
                }
                placeholder="What is the project, why was it created, and who is it for?"
                rows={4}
                value={form.fullDescription}
              />
            </label>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Problem</span>
                <textarea
                  onChange={(e) => setForm({ ...form, problem: e.target.value })}
                  placeholder="What problem were you trying to solve?"
                  rows={4}
                  value={form.problem}
                />
              </label>

              <label className="admin-field">
                <span>Solution</span>
                <textarea
                  onChange={(e) => setForm({ ...form, solution: e.target.value })}
                  placeholder="How does the project address the problem?"
                  rows={4}
                  value={form.solution}
                />
              </label>
            </div>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>My Role</span>
                <input
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="e.g. Project Manager · Backend Developer"
                  type="text"
                  value={form.role}
                />
              </label>

              <label className="admin-field">
                <span>Technologies / Stack (comma-separated)</span>
                <input
                  onChange={(e) =>
                    setForm({ ...form, technologiesText: e.target.value })
                  }
                  placeholder="Node.js, React, PostgreSQL, WebSockets"
                  type="text"
                  value={form.technologiesText}
                />
              </label>
            </div>

            <label className="admin-field">
              <span>Responsibilities (one per line)</span>
              <textarea
                onChange={(e) =>
                  setForm({ ...form, responsibilitiesText: e.target.value })
                }
                placeholder={'Authentication\nChat system\nRAG chatbot\nPayment integration'}
                rows={4}
                value={form.responsibilitiesText}
              />
            </label>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Demo URL</span>
                <input
                  onChange={(e) => setForm({ ...form, demoUrl: e.target.value })}
                  placeholder="https://demo.example.com"
                  type="url"
                  value={form.demoUrl}
                />
              </label>

              <label className="admin-field">
                <span>Repository URL</span>
                <input
                  onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
                  placeholder="https://github.com/your-username/project"
                  type="url"
                  value={form.repoUrl}
                />
              </label>
            </div>

            <label className="admin-field">
              <span>Challenges & Lessons</span>
              <textarea
                onChange={(e) =>
                  setForm({ ...form, challengesAndLessons: e.target.value })
                }
                placeholder="What was difficult, how did you approach it, and what did you learn?"
                rows={4}
                value={form.challengesAndLessons}
              />
            </label>

            <div className="admin-media-section">
              <div className="admin-form-grid">
                <div className="admin-field">
                  <span>Project Cover Image</span>
                  <input
                    onChange={(e) =>
                      setForm({ ...form, coverImage: e.target.value })
                    }
                    placeholder="/art/project-one.svg"
                    type="text"
                    value={form.coverImage}
                  />
                  <input
                    accept="image/*"
                    aria-label="Upload project cover image"
                    className="admin-file-input"
                    onChange={handleCoverUpload}
                    type="file"
                  />
                  {form.coverImage && (
                    <div className="admin-upload-preview">
                      <img alt="Cover preview" src={form.coverImage} />
                    </div>
                  )}
                </div>

                <div className="admin-field">
                  <span>Architecture Diagram</span>
                  <textarea
                    onChange={(e) =>
                      setForm({ ...form, architectureNotes: e.target.value })
                    }
                    placeholder={'Client: Web App, Admin\nAPI: Auth, Chat, Payments\nData: PostgreSQL, Redis'}
                    rows={3}
                    value={form.architectureNotes}
                  />
                  <input
                    accept="image/*"
                    aria-label="Upload architecture diagram image"
                    className="admin-file-input"
                    onChange={handleArchitectureUpload}
                    type="file"
                  />
                  {form.architectureImage && (
                    <div className="admin-upload-preview">
                      <img alt="Architecture preview" src={form.architectureImage} />
                    </div>
                  )}
                </div>
              </div>

              <div className="admin-field">
                <span>Gallery / Screenshots</span>
                <input
                  accept="image/*"
                  aria-label="Upload project gallery screenshots"
                  className="admin-file-input"
                  multiple
                  onChange={handleGalleryUpload}
                  type="file"
                />
                {form.gallery.length > 0 && (
                  <div className="admin-gallery-strip">
                    {form.gallery.map((src, index) => (
                      <div className="admin-gallery-thumb" key={`${src}-${index}`}>
                        <img alt={`Screenshot ${index + 1}`} src={src} />
                        <button
                          aria-label={`Remove screenshot ${index + 1}`}
                          className="admin-inline-btn admin-inline-btn--danger"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              gallery: prev.gallery.filter((_, i) => i !== index),
                            }))
                          }
                          type="button"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <aside className="admin-editor-sidebar">
          <div className="admin-card admin-panel admin-form">
            <p className="admin-eyebrow">Publishing & Metadata</p>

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

            <label className="admin-checkbox-row">
              <input
                checked={form.featured}
                onChange={(e) =>
                  setForm({ ...form, featured: e.target.checked })
                }
                type="checkbox"
              />
              <span>Feature on homepage</span>
            </label>

            <label className="admin-field">
              <span>Category</span>
              <select
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as AdminProject['category'],
                  })
                }
                value={form.category}
              >
                <option value="Web">Web</option>
                <option value="Backend">Backend</option>
                <option value="Systems">Systems</option>
                <option value="Networking">Networking</option>
                <option value="Security">Security</option>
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

            <label className="admin-field">
              <span>Visibility</span>
              <select
                onChange={(e) =>
                  setForm({
                    ...form,
                    visibility: e.target.value as ProjectVisibility,
                  })
                }
                value={form.visibility}
              >
                <option value="Public">Public</option>
                <option value="Unlisted">Unlisted</option>
                <option value="Private">Private</option>
              </select>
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
                    Delete Project
                  </button>
                ) : (
                  <div className="admin-danger-confirm">
                    <p>Permanently remove this project?</p>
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
          <div className="admin-modal-footer-left">
            <button
              className="admin-btn admin-btn--outline"
              disabled={isBusy}
              onClick={() => setPreviewOpen((open) => !open)}
              type="button"
            >
              {previewOpen ? 'Hide Preview' : 'Preview'}
            </button>
          </div>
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
            onClick={() => void saveProject('Draft')}
            variant="outline"
          />
          <AdminSubmitButton
            disabled={isBusy}
            idleLabel={isEditing ? 'Save Changes' : 'Publish Project'}
            isSubmitting={submittingAction === 'publish'}
            loadingLabel={isEditing ? 'Updating...' : 'Saving...'}
            onClick={() => void saveProject('Published')}
          />
        </div>
      )}
    </div>
  )
}
