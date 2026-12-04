'use client'

import { useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  useAdminStore,
  type AdminProject,
  type ContentStatus,
  type ProjectVisibility,
} from '@/context/admin-store'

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

export default function AdminProjectEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, createProject, updateProject, deleteProject } = useAdminStore()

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

  function handleTitleChange(value: string) {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugTouched ? prev.slug : slugify(value),
    }))
    setErrorMessage('')
    setSavedNotice('')
  }

  function handleCoverUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, coverImage: reader.result as string }))
      }
    }
    reader.readAsDataURL(file)
  }

  function handleGalleryUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setForm((prev) => ({
            ...prev,
            gallery: [...prev.gallery, reader.result as string],
          }))
        }
      }
      reader.readAsDataURL(file)
    })
  }

  function handleArchitectureUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({
          ...prev,
          architectureImage: reader.result as string,
        }))
      }
    }
    reader.readAsDataURL(file)
  }

  function saveProject(targetStatus: ContentStatus) {
    if (!form.title.trim()) {
      setErrorMessage('Project title is required before saving.')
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

    setForm((prev) => ({ ...prev, slug: cleanSlug, status: targetStatus }))
    setErrorMessage('')

    if (existing) {
      updateProject(existing.id, payload)
      setSavedNotice(
        targetStatus === 'Published'
          ? 'Project published and updated.'
          : 'Draft changes saved.',
      )
    } else {
      const created = createProject(payload)
      navigate(`/admin/projects/${created.id}/edit`, { replace: true })
    }
  }

  function handleDelete() {
    if (!existing) return
    deleteProject(existing.id)
    navigate('/admin/projects')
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
            onClick={() => setPreviewOpen((open) => !open)}
            type="button"
          >
            {previewOpen ? 'Close Preview' : 'Preview'}
          </button>
          <button
            className="admin-btn admin-btn--outline"
            onClick={() => saveProject('Draft')}
            type="button"
          >
            Save Draft
          </button>
          <button
            className="admin-btn"
            onClick={() => saveProject('Published')}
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
                    onClick={() => setConfirmDeleteOpen(true)}
                    type="button"
                  >
                    Delete Project
                  </button>
                ) : (
                  <div className="admin-danger-confirm">
                    <p>Permanently remove this project?</p>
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
