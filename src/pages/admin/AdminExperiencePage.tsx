'use client'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  formatExperiencePeriod,
  useAdminStore,
  type AdminExperience,
  type ContentStatus,
  type EmploymentType,
} from '@/context/admin-store'

const employmentTypes: ('All' | EmploymentType)[] = [
  'All',
  'Internship',
  'Freelance',
  'Project',
  'Volunteer',
]

const statuses: ('All' | ContentStatus)[] = [
  'All',
  'Published',
  'Draft',
  'Archived',
]

export default function AdminExperiencePage() {
  const { state, updateExperience, deleteExperience } = useAdminStore()
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<'All' | EmploymentType>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | ContentStatus>('All')
  const [pendingDelete, setPendingDelete] = useState<AdminExperience | null>(null)

  const normalizedQuery = query.trim().toLowerCase()

  const filtered = state.experiences
    .filter((entry) => {
      const matchesType =
        typeFilter === 'All' || entry.employmentType === typeFilter
      const matchesStatus =
        statusFilter === 'All' || entry.status === statusFilter
      const matchesQuery =
        !normalizedQuery ||
        entry.position.toLowerCase().includes(normalizedQuery) ||
        entry.organization.toLowerCase().includes(normalizedQuery) ||
        entry.technologies.some((t) => t.toLowerCase().includes(normalizedQuery))
      return matchesType && matchesStatus && matchesQuery
    })
    .sort((a, b) => a.displayOrder - b.displayOrder)

  function handleTogglePublish(entry: AdminExperience) {
    updateExperience(entry.id, {
      status: entry.status === 'Published' ? 'Draft' : 'Published',
    })
  }

  function confirmDelete() {
    if (!pendingDelete) return
    deleteExperience(pendingDelete.id)
    setPendingDelete(null)
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>Experience</h2>
          <p className="admin-section-desc">
            Manage internships, freelance engagements, project leadership, and volunteer roles.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/experience">
            Public Experience ↗
          </Link>
          <Link className="admin-btn" to="/admin/experience/new">
            + Add Experience
          </Link>
        </div>
      </div>

      {pendingDelete && (
        <div
          aria-label="Confirm experience deletion"
          className="admin-confirm-bar"
          role="alertdialog"
        >
          <div>
            <strong>
              Delete “{pendingDelete.position}” at {pendingDelete.organization}?
            </strong>
            <span>This removes the entry from your CMS workspace.</span>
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
            <label className="sr-only" htmlFor="admin-experience-search">
              Search experience
            </label>
            <input
              className="admin-search-input"
              id="admin-experience-search"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search position, organization, or tools..."
              type="search"
              value={query}
            />
          </div>

          <div className="admin-select-group">
            <label className="sr-only" htmlFor="admin-experience-type">
              Filter by employment type
            </label>
            <select
              className="admin-select"
              id="admin-experience-type"
              onChange={(e) =>
                setTypeFilter(e.target.value as 'All' | EmploymentType)
              }
              value={typeFilter}
            >
              {employmentTypes.map((type) => (
                <option key={type} value={type}>
                  {type === 'All' ? 'All Types' : type}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="admin-experience-status">
              Filter by status
            </label>
            <select
              className="admin-select"
              id="admin-experience-status"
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
                <th>Position</th>
                <th>Organization</th>
                <th>Period</th>
                <th>Status</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td className="admin-empty-cell" colSpan={5}>
                    No experience entries match your search or filters.
                  </td>
                </tr>
              ) : (
                filtered.map((entry) => (
                  <tr key={entry.id}>
                    <td>
                      <div className="admin-project-cell">
                        <Link
                          className="admin-project-title"
                          to={`/admin/experience/${entry.id}/edit`}
                        >
                          {entry.position}
                        </Link>
                        <span className="admin-featured-tag">
                          {entry.employmentType}
                        </span>
                      </div>
                      <div className="admin-row-sub">
                        #{entry.displayOrder} · {entry.location || 'Location not set'}
                      </div>
                    </td>
                    <td>{entry.organization}</td>
                    <td className="admin-mono-cell">
                      {formatExperiencePeriod(entry)}
                    </td>
                    <td>
                      <span
                        className={`admin-status admin-status--${entry.status.toLowerCase()}`}
                      >
                        {entry.status}
                      </span>
                    </td>
                    <td className="admin-td-right">
                      <div className="admin-row-actions">
                        <Link
                          className="admin-inline-link"
                          to={`/admin/experience/${entry.id}/edit`}
                        >
                          Edit
                        </Link>
                        <button
                          className="admin-inline-btn"
                          onClick={() => handleTogglePublish(entry)}
                          type="button"
                        >
                          {entry.status === 'Published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          className="admin-inline-btn admin-inline-btn--danger"
                          onClick={() => setPendingDelete(entry)}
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
