'use client'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  formatEducationPeriod,
  useAdminStore,
  type AdminEducation,
} from '@/context/admin-store'

export default function AdminEducationPage() {
  const { state, updateEducation, deleteEducation } = useAdminStore()
  const [pendingDelete, setPendingDelete] = useState<AdminEducation | null>(null)

  const sorted = [...state.education].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  )

  function handleTogglePublish(entry: AdminEducation) {
    updateEducation(entry.id, {
      status: entry.status === 'Published' ? 'Draft' : 'Published',
    })
  }

  function confirmDelete() {
    if (!pendingDelete) return
    deleteEducation(pendingDelete.id)
    setPendingDelete(null)
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>Education</h2>
          <p className="admin-section-desc">
            Manage your academic background, degrees, and honors.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/experience">
            Public Education ↗
          </Link>
          <Link className="admin-btn" to="/admin/education/new">
            + Add Education
          </Link>
        </div>
      </div>

      {pendingDelete && (
        <div
          aria-label="Confirm education deletion"
          className="admin-confirm-bar"
          role="alertdialog"
        >
          <div>
            <strong>Delete “{pendingDelete.institution}”?</strong>
            <span>This removes the education record from your CMS workspace.</span>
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
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Institution</th>
                <th>Degree / Program</th>
                <th>Period</th>
                <th>Status</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td className="admin-empty-cell" colSpan={5}>
                    No education records yet. Add your school or degree to get started.
                  </td>
                </tr>
              ) : (
                sorted.map((entry) => (
                  <tr key={entry.id}>
                    <td>
                      <div className="admin-project-cell">
                        <Link
                          className="admin-project-title"
                          to={`/admin/education/${entry.id}/edit`}
                        >
                          {entry.institution}
                        </Link>
                        {entry.currentlyEnrolled && (
                          <span className="admin-featured-tag">Enrolled</span>
                        )}
                      </div>
                      <div className="admin-row-sub">
                        #{entry.displayOrder} · {entry.location || 'Location not set'}
                      </div>
                    </td>
                    <td>{entry.degree}</td>
                    <td className="admin-mono-cell">
                      {formatEducationPeriod(entry)}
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
                          to={`/admin/education/${entry.id}/edit`}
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
