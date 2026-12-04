'use client'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LAB_CATEGORIES,
  useAdminStore,
  type AdminLab,
  type ContentStatus,
  type LabCategory,
} from '@/context/admin-store'

const statuses: ('All' | ContentStatus)[] = [
  'All',
  'Published',
  'Draft',
  'Archived',
]

export default function AdminLabsPage() {
  const { state, updateLab, deleteLab } = useAdminStore()
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'All' | LabCategory>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | ContentStatus>('All')
  const [pendingDelete, setPendingDelete] = useState<AdminLab | null>(null)

  const normalizedQuery = query.trim().toLowerCase()

  const filtered = state.labs.filter((lab) => {
    const matchesCategory =
      categoryFilter === 'All' || lab.category === categoryFilter
    const matchesStatus = statusFilter === 'All' || lab.status === statusFilter
    const matchesQuery =
      !normalizedQuery ||
      lab.title.toLowerCase().includes(normalizedQuery) ||
      lab.slug.toLowerCase().includes(normalizedQuery) ||
      lab.tools.some((t) => t.toLowerCase().includes(normalizedQuery))
    return matchesCategory && matchesStatus && matchesQuery
  })

  function confirmDelete() {
    if (!pendingDelete) return
    deleteLab(pendingDelete.id)
    setPendingDelete(null)
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>Labs & Case Studies</h2>
          <p className="admin-section-desc">
            Document completed hands-on networking, Linux, systems, and security labs.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/labs">
            Public Labs ↗
          </Link>
          <Link className="admin-btn" to="/admin/labs/new">
            + Add Lab
          </Link>
        </div>
      </div>

      {pendingDelete && (
        <div
          aria-label="Confirm lab deletion"
          className="admin-confirm-bar"
          role="alertdialog"
        >
          <div>
            <strong>Delete “{pendingDelete.title}”?</strong>
            <span>This removes the lab record from your CMS workspace.</span>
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
            <label className="sr-only" htmlFor="admin-labs-search">
              Search labs
            </label>
            <input
              className="admin-search-input"
              id="admin-labs-search"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search labs by title, slug, or tools..."
              type="search"
              value={query}
            />
          </div>

          <div className="admin-select-group">
            <label className="sr-only" htmlFor="admin-labs-category">
              Filter by category
            </label>
            <select
              className="admin-select"
              id="admin-labs-category"
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'All' | LabCategory)
              }
              value={categoryFilter}
            >
              <option value="All">All Categories</option>
              {LAB_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="admin-labs-status">
              Filter by status
            </label>
            <select
              className="admin-select"
              id="admin-labs-status"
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
                <th>Lab Name</th>
                <th>Category</th>
                <th>Status</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td className="admin-empty-cell" colSpan={4}>
                    No labs match your current search or filters.
                  </td>
                </tr>
              ) : (
                filtered.map((lab) => (
                  <tr key={lab.id}>
                    <td>
                      <div className="admin-project-cell">
                        <Link
                          className="admin-project-title"
                          to={`/admin/labs/${lab.id}/edit`}
                        >
                          {lab.title}
                        </Link>
                        {lab.difficulty && (
                          <span className="admin-featured-tag">
                            {lab.difficulty}
                          </span>
                        )}
                      </div>
                      <div className="admin-row-sub">
                        /labs/{lab.slug} · {lab.visibility}
                      </div>
                    </td>
                    <td>{lab.category}</td>
                    <td>
                      <span
                        className={`admin-status admin-status--${lab.status.toLowerCase()}`}
                      >
                        {lab.status}
                      </span>
                    </td>
                    <td className="admin-td-right">
                      <div className="admin-row-actions">
                        <Link
                          className="admin-inline-link"
                          to={`/admin/labs/${lab.id}/edit`}
                        >
                          Edit
                        </Link>
                        <button
                          className="admin-inline-btn"
                          onClick={() =>
                            updateLab(lab.id, {
                              status:
                                lab.status === 'Published' ? 'Draft' : 'Published',
                            })
                          }
                          type="button"
                        >
                          {lab.status === 'Published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          className="admin-inline-btn admin-inline-btn--danger"
                          onClick={() => setPendingDelete(lab)}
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
