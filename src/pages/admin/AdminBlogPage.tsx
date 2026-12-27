'use client'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminModal from '@/components/admin/admin-modal'
import AdminSubmitButton from '@/components/admin/admin-submit-button'
import {
  useAdminStore,
  type AdminArticle,
  type ContentStatus,
} from '@/context/admin-store'
import { useAdminToast } from '@/context/admin-toast'
import { ARTICLE_CATEGORIES, type ArticleCategory } from '@/data/articles'
import AdminBlogEditorPage from '@/pages/admin/AdminBlogEditorPage'

const statuses: ('All' | ContentStatus)[] = [
  'All',
  'Published',
  'Draft',
  'Archived',
]

export default function AdminBlogPage() {
  const { state, updateArticle, deleteArticle } = useAdminStore()
  const toast = useAdminToast()
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'All' | ArticleCategory>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | ContentStatus>('All')
  const [pendingDelete, setPendingDelete] = useState<AdminArticle | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [modalState, setModalState] = useState<{
    open: boolean
    recordId: string | null
  }>({ open: false, recordId: null })
  const [modalSubmitting, setModalSubmitting] = useState(false)

  const normalizedQuery = query.trim().toLowerCase()

  const filtered = state.articles.filter((article) => {
    const matchesCategory =
      categoryFilter === 'All' || article.category === categoryFilter
    const matchesStatus =
      statusFilter === 'All' || article.status === statusFilter
    const matchesQuery =
      !normalizedQuery ||
      article.title.toLowerCase().includes(normalizedQuery) ||
      article.slug.toLowerCase().includes(normalizedQuery) ||
      article.tags.some((t) => t.toLowerCase().includes(normalizedQuery))
    return matchesCategory && matchesStatus && matchesQuery
  })

  async function handleTogglePublish(article: AdminArticle) {
    if (busyId) return
    const nextStatus: ContentStatus =
      article.status === 'Published' ? 'Draft' : 'Published'
    setBusyId(article.id)
    try {
      await updateArticle(article.id, { status: nextStatus })
      toast.success(
        nextStatus === 'Published' ? 'Article published' : 'Article unpublished',
        `“${article.title}” is now ${nextStatus}.`,
      )
    } catch (err) {
      toast.error(
        'Status update failed',
        err instanceof Error ? err.message : 'Please try again.',
      )
    } finally {
      setBusyId(null)
    }
  }

  async function confirmDelete() {
    if (!pendingDelete || deleting) return
    const target = pendingDelete
    setDeleting(true)
    try {
      await deleteArticle(target.id)
      setPendingDelete(null)
      toast.success('Article deleted', `“${target.title}” was removed.`)
    } catch (err) {
      toast.error(
        'Delete failed',
        err instanceof Error ? err.message : 'Could not delete article.',
      )
    } finally {
      setDeleting(false)
    }
  }

  const editingArticle = modalState.recordId
    ? state.articles.find((a) => a.id === modalState.recordId)
    : null

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>Articles</h2>
          <p className="admin-section-desc">
            Write and manage technical notes, lab write-ups, and engineering articles.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/blog">
            Public Blog ↗
          </Link>
          <button
            className="admin-btn"
            onClick={() => setModalState({ open: true, recordId: null })}
            type="button"
          >
            + Create Article
          </button>
        </div>
      </div>

      {pendingDelete && (
        <div
          aria-label="Confirm article deletion"
          className="admin-confirm-bar"
          role="alertdialog"
        >
          <div>
            <strong>Delete “{pendingDelete.title}”?</strong>
            <span>This removes the article from your CMS workspace.</span>
          </div>
          <div className="admin-form-actions">
            <AdminSubmitButton
              idleLabel="Confirm Delete"
              isSubmitting={deleting}
              loadingLabel="Deleting..."
              onClick={() => void confirmDelete()}
              variant="danger"
            />
            <button
              className="admin-btn admin-btn--outline"
              disabled={deleting}
              onClick={() => setPendingDelete(null)}
              type="button"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="admin-card admin-panel">
        <div className="admin-toolbar">
          <div className="admin-search-wrap">
            <label className="sr-only" htmlFor="admin-blog-search">
              Search articles
            </label>
            <input
              className="admin-search-input"
              id="admin-blog-search"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles by title, slug, or tag..."
              type="search"
              value={query}
            />
          </div>

          <div className="admin-select-group">
            <label className="sr-only" htmlFor="admin-blog-category">
              Filter by category
            </label>
            <select
              className="admin-select"
              id="admin-blog-category"
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'All' | ArticleCategory)
              }
              value={categoryFilter}
            >
              <option value="All">All Categories</option>
              {ARTICLE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="admin-blog-status">
              Filter by status
            </label>
            <select
              className="admin-select"
              id="admin-blog-status"
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | ContentStatus)
              }
              value={statusFilter}
            >
              {statuses.map((st) => (
                <option key={st} value={st}>
                  {st === 'All' ? 'All Statuses' : st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table admin-table--responsive">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Updated</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr className="admin-empty-row">
                  <td className="admin-empty-cell" colSpan={5}>
                    No articles match your search or filters.
                  </td>
                </tr>
              ) : (
                filtered.map((article) => (
                  <tr key={article.id}>
                    <td className="admin-cell-primary" data-label="Title">
                      <button
                        className="admin-project-title admin-inline-btn"
                        onClick={() =>
                          setModalState({ open: true, recordId: article.id })
                        }
                        style={{ padding: 0, textAlign: 'left' }}
                        type="button"
                      >
                        {article.title}
                      </button>
                      <div className="admin-row-sub">
                        /blog/{article.slug}
                        {article.tags.length > 0
                          ? ` · ${article.tags.join(', ')}`
                          : ''}
                      </div>
                    </td>
                    <td data-label="Category">{article.category}</td>
                    <td data-label="Status">
                      <span
                        className={`admin-status admin-status--${article.status.toLowerCase()}`}
                      >
                        {article.status}
                      </span>
                    </td>
                    <td className="admin-mono-cell" data-label="Updated">{article.updatedAt}</td>
                    <td className="admin-td-right admin-cell-actions" data-label="Actions">
                      <div className="admin-row-actions">
                        <button
                          className="admin-inline-btn"
                          onClick={() =>
                            setModalState({ open: true, recordId: article.id })
                          }
                          type="button"
                        >
                          Edit
                        </button>
                        <button
                          className="admin-inline-btn"
                          disabled={busyId === article.id}
                          onClick={() => void handleTogglePublish(article)}
                          type="button"
                        >
                          {article.status === 'Published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          className="admin-inline-btn admin-inline-btn--danger"
                          disabled={busyId === article.id}
                          onClick={() => setPendingDelete(article)}
                          type="button"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminModal
        onClose={() => {
          setModalState({ open: false, recordId: null })
          setModalSubmitting(false)
        }}
        open={modalState.open}
        preventClose={modalSubmitting}
        size="xl"
        subtitle={
          editingArticle
            ? `Editing “${editingArticle.title}”`
            : 'Write a new technical note or engineering article.'
        }
        title={editingArticle ? 'Edit Article' : 'Create Article'}
      >
        <AdminBlogEditorPage
          key={modalState.recordId ?? 'new-article'}
          modalMode
          onCancel={() => setModalState({ open: false, recordId: null })}
          onSubmittingChange={setModalSubmitting}
          onSuccess={() => {
            setModalState({ open: false, recordId: null })
            setModalSubmitting(false)
          }}
          recordId={modalState.recordId}
        />
      </AdminModal>
    </div>
  )
}
