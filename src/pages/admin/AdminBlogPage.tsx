'use client'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  useAdminStore,
  type AdminArticle,
  type ContentStatus,
} from '@/context/admin-store'
import { ARTICLE_CATEGORIES, type ArticleCategory } from '@/data/articles'

const statuses: ('All' | ContentStatus)[] = [
  'All',
  'Published',
  'Draft',
  'Archived',
]

export default function AdminBlogPage() {
  const { state, updateArticle, deleteArticle } = useAdminStore()
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'All' | ArticleCategory>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | ContentStatus>('All')
  const [pendingDelete, setPendingDelete] = useState<AdminArticle | null>(null)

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

  function confirmDelete() {
    if (!pendingDelete) return
    deleteArticle(pendingDelete.id)
    setPendingDelete(null)
  }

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
          <Link className="admin-btn" to="/admin/blog/new">
            + Create Article
          </Link>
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
            <button
              className="admin-btn admin-btn--danger"
              onClick={confirmDelete}
              type="button"
            >
              Confirm Delete
            </button>
            <button
              className="admin-btn admin-btn--outline"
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
          <table className="admin-table">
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
                <tr>
                  <td className="admin-empty-cell" colSpan={5}>
                    No articles match your search or filters.
                  </td>
                </tr>
              ) : (
                filtered.map((article) => (
                  <tr key={article.id}>
                    <td>
                      <Link
                        className="admin-project-title"
                        to={`/admin/blog/${article.id}/edit`}
                      >
                        {article.title}
                      </Link>
                      <div className="admin-row-sub">
                        /blog/{article.slug}
                        {article.tags.length > 0
                          ? ` · ${article.tags.join(', ')}`
                          : ''}
                      </div>
                    </td>
                    <td>{article.category}</td>
                    <td>
                      <span
                        className={`admin-status admin-status--${article.status.toLowerCase()}`}
                      >
                        {article.status}
                      </span>
                    </td>
                    <td className="admin-mono-cell">{article.updatedAt}</td>
                    <td className="admin-td-right">
                      <div className="admin-row-actions">
                        <Link
                          className="admin-inline-link"
                          to={`/admin/blog/${article.id}/edit`}
                        >
                          Edit
                        </Link>
                        <button
                          className="admin-inline-btn"
                          onClick={() =>
                            updateArticle(article.id, {
                              status:
                                article.status === 'Published'
                                  ? 'Draft'
                                  : 'Published',
                            })
                          }
                          type="button"
                        >
                          {article.status === 'Published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          className="admin-inline-btn admin-inline-btn--danger"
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
    </div>
  )
}
