'use client'

import { useEffect, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { AdminModalEditorProps } from '@/components/admin/admin-modal'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import MarkdownContent from '@/components/blog/markdown-content'
import {
  useAdminStore,
  type AdminArticle,
  type ContentStatus,
} from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import { ARTICLE_CATEGORIES, type ArticleCategory } from '@/data/articles'
import { detectMediaFileType } from '@/lib/media-upload'

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

type ArticleForm = {
  title: string
  slug: string
  excerpt: string
  coverImage: string
  content: string
  category: ArticleCategory
  tagsText: string
  status: ContentStatus
  publishDate: string
  seoTitle: string
  seoDescription: string
}

function toForm(article: AdminArticle): ArticleForm {
  return {
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    coverImage: article.coverImage,
    content: article.content,
    category: article.category,
    tagsText: article.tags.join(', '),
    status: article.status,
    publishDate: article.publishDate,
    seoTitle: article.seoTitle,
    seoDescription: article.seoDescription,
  }
}

export default function AdminBlogEditorPage({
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
    createArticle,
    updateArticle,
    deleteArticle,
    createMediaAsset,
  } = useAdminStore()
  const toast = useAdminToast()

  const existing = id ? state.articles.find((a) => a.id === id) : undefined
  const isEditing = Boolean(existing)

  const [form, setForm] = useState<ArticleForm>(() =>
    existing
      ? toForm(existing)
      : {
          title: '',
          slug: '',
          excerpt: '',
          coverImage: '/art/project-one.svg',
          content:
            '## Introduction\n\nWrite what you built, configured, or troubleshooted.\n\n```\n# Add commands or code blocks here\n```\n\n## Key Takeaway\n\nSummarize what you learned.',
          category: 'Development',
          tagsText: '',
          status: 'Draft',
          publishDate: new Date().toISOString().slice(0, 10),
          seoTitle: '',
          seoDescription: '',
        },
  )

  const [slugTouched, setSlugTouched] = useState(isEditing)
  const [previewOpen, setPreviewOpen] = useState(false)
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
          folder: 'Blog',
          fileType: detectMediaFileType(file),
          sizeBytes: file.size,
          dimensions: 'Article Cover',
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

  function insertSnippet(snippet: string) {
    setForm((prev) => ({
      ...prev,
      content: `${prev.content}${prev.content.endsWith('\n') || !prev.content ? '' : '\n\n'}${snippet}`,
    }))
  }

  async function save(targetStatus?: ContentStatus) {
    if (isBusy) return
    if (!form.title.trim()) {
      setErrorMessage('Article title is required.')
      return
    }
    if (!form.content.trim()) {
      setErrorMessage('Article content is required.')
      return
    }

    const nextStatus = targetStatus ?? form.status
    const cleanSlug = slugify(form.slug || form.title) || `article-${Date.now()}`
    const payload: Omit<AdminArticle, 'id' | 'updatedAt'> = {
      title: form.title.trim(),
      slug: cleanSlug,
      excerpt: form.excerpt.trim(),
      coverImage: form.coverImage.trim() || '/art/project-one.svg',
      content: form.content,
      category: form.category,
      tags: form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      status: nextStatus,
      publishDate: form.publishDate,
      seoTitle: form.seoTitle.trim() || `${form.title.trim()} — Edmark`,
      seoDescription: form.seoDescription.trim() || form.excerpt.trim(),
    }

    setErrorMessage('')
    setSavedNotice('')
    setSubmittingAction(nextStatus === 'Published' ? 'publish' : 'draft')

    try {
      if (existing) {
        await updateArticle(existing.id, payload)
        setForm((prev) => ({ ...prev, slug: cleanSlug, status: nextStatus }))
        toast.success(
          nextStatus === 'Published' ? 'Article updated & published' : 'Article updated',
          `“${payload.title}” was saved.`,
        )
        if (modalMode) {
          onSuccess?.()
        } else {
          setSavedNotice(
            nextStatus === 'Published'
              ? 'Article published and updated.'
              : 'Article saved.',
          )
        }
      } else {
        const created = await createArticle(payload)
        setForm((prev) => ({ ...prev, slug: cleanSlug, status: nextStatus }))
        toast.success(
          nextStatus === 'Published' ? 'Article published' : 'Article draft created',
          `“${payload.title}” was saved.`,
        )
        if (modalMode) {
          onSuccess?.()
        } else {
          navigate(`/admin/blog/${created.id}/edit`, { replace: true })
        }
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to save article.'
      setErrorMessage(msg)
      toast.error('Could not save article', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  async function handleDelete() {
    if (!existing || isBusy) return
    setSubmittingAction('delete')
    try {
      await deleteArticle(existing.id)
      toast.success('Article deleted', `“${existing.title}” was removed.`)
      if (modalMode) {
        onSuccess?.()
      } else {
        navigate('/admin/blog')
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to delete article.'
      setErrorMessage(msg)
      toast.error('Could not delete article', msg)
    } finally {
      setSubmittingAction(null)
    }
  }

  return (
    <div className="admin-stack">
      {!modalMode && (
        <div className="admin-editor-topbar">
          <div className="admin-editor-crumb">
            <Link className="admin-inline-link" to="/admin/blog">
              ← Articles
            </Link>
            <span aria-hidden="true">/</span>
            <strong>{isEditing ? form.title || 'Article Editor' : 'Create Article'}</strong>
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

      {previewOpen && (
        <section
          aria-label="Article preview"
          className="admin-card admin-panel admin-preview-panel"
        >
          <div className="admin-panel-header">
            <div>
              <p className="admin-eyebrow">
                Preview · {form.category} · {form.publishDate}
              </p>
              <h2 className="admin-panel-title">
                {form.title || 'Untitled Article'}
              </h2>
            </div>
            <span className="admin-mono-meta">/blog/{form.slug || 'slug'}</span>
          </div>

          {form.excerpt && <p className="admin-section-desc">{form.excerpt}</p>}

          {form.coverImage && (
            <div className="admin-preview-cover">
              <img alt="Article cover preview" src={form.coverImage} />
            </div>
          )}

          <div className="admin-md-preview">
            <MarkdownContent content={form.content} />
          </div>
        </section>
      )}

      <div className="admin-editor-grid">
        <div className="admin-editor-main">
          <div className="admin-card admin-panel admin-form">
            <p className="admin-eyebrow">Article Content</p>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Title</span>
                <input
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. How I Configured My First VLAN Lab"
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
                  placeholder="how-i-configured-my-first-vlan-lab"
                  type="text"
                  value={form.slug}
                />
              </label>
            </div>

            <label className="admin-field">
              <span>Excerpt</span>
              <textarea
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                placeholder="Short summary shown on the Notes & Articles listing"
                rows={2}
                value={form.excerpt}
              />
            </label>

            <div className="admin-field">
              <span>Cover Image</span>
              <input
                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                placeholder="/art/project-one.svg"
                type="text"
                value={form.coverImage}
              />
              <input
                accept="image/*"
                aria-label="Upload article cover image"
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
              <span>Content Editor (Markdown)</span>
              <div
                aria-label="Markdown formatting shortcuts"
                className="admin-md-toolbar"
                role="toolbar"
              >
                <button
                  className="admin-chip"
                  onClick={() => insertSnippet('## Heading\n\n')}
                  type="button"
                >
                  H2
                </button>
                <button
                  className="admin-chip"
                  onClick={() => insertSnippet('### Subheading\n\n')}
                  type="button"
                >
                  H3
                </button>
                <button
                  className="admin-chip"
                  onClick={() => insertSnippet('- List item 1\n- List item 2\n')}
                  type="button"
                >
                  List
                </button>
                <button
                  className="admin-chip"
                  onClick={() => insertSnippet('```\n# code block\n```\n')}
                  type="button"
                >
                  Code Block
                </button>
                <button
                  className="admin-chip"
                  onClick={() => insertSnippet('[Link text](https://example.com)')}
                  type="button"
                >
                  Link
                </button>
              </div>
              <textarea
                className="admin-code-textarea"
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Write your article in Markdown..."
                rows={14}
                value={form.content}
              />
            </div>

            <div className="admin-media-section">
              <p className="admin-eyebrow">SEO Metadata</p>
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>SEO Title ({form.seoTitle.length}/60)</span>
                  <input
                    onChange={(e) =>
                      setForm({ ...form, seoTitle: e.target.value })
                    }
                    placeholder="Custom search engine title"
                    type="text"
                    value={form.seoTitle}
                  />
                </label>

                <label className="admin-field">
                  <span>SEO Description ({form.seoDescription.length}/160)</span>
                  <input
                    onChange={(e) =>
                      setForm({ ...form, seoDescription: e.target.value })
                    }
                    placeholder="Concise summary for search results"
                    type="text"
                    value={form.seoDescription}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        <aside className="admin-editor-sidebar">
          <div className="admin-card admin-panel admin-form">
            <p className="admin-eyebrow">Article Settings</p>

            <label className="admin-field">
              <span>Category</span>
              <select
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as ArticleCategory,
                  })
                }
                value={form.category}
              >
                {ARTICLE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="admin-field">
              <span>Tags (comma-separated)</span>
              <input
                onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                placeholder="VLAN, Networking, Linux"
                type="text"
                value={form.tagsText}
              />
            </label>

            <label className="admin-field">
              <span>Status</span>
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
              <span>Publish Date</span>
              <input
                onChange={(e) =>
                  setForm({ ...form, publishDate: e.target.value })
                }
                type="date"
                value={form.publishDate}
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
                    Delete Article
                  </button>
                ) : (
                  <div className="admin-danger-confirm">
                    <p>Remove this article?</p>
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
            onClick={() => void save('Draft')}
            variant="outline"
          />
          <AdminSubmitButton
            disabled={isBusy}
            idleLabel={isEditing ? 'Save Changes' : 'Publish Article'}
            isSubmitting={submittingAction === 'publish'}
            loadingLabel={isEditing ? 'Updating...' : 'Saving...'}
            onClick={() => void save('Published')}
          />
        </div>
      )}
    </div>
  )
}
