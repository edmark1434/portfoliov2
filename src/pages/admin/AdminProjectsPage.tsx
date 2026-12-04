'use client'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  useAdminStore,
  type AdminProject,
  type ContentStatus,
} from '@/context/admin-store'

const PAGE_SIZE = 5

const categories = ['All', 'Web', 'Backend', 'Systems', 'Networking', 'Security'] as const
const statuses: ('All' | ContentStatus)[] = ['All', 'Published', 'Draft', 'Archived']

export default function AdminProjectsPage() {
  const { state, updateProject, deleteProject } = useAdminStore()
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | ContentStatus>('All')
  const [page, setPage] = useState(1)
  const [pendingDelete, setPendingDelete] = useState<AdminProject | null>(null)

  const normalizedQuery = query.trim().toLowerCase()

  const filtered = state.projects
    .filter((project) => {
      const matchesCategory =
        categoryFilter === 'All' || project.category === categoryFilter
      const matchesStatus =
        statusFilter === 'All' || project.status === statusFilter
      const matchesQuery =
        !normalizedQuery ||
        project.title.toLowerCase().includes(normalizedQuery) ||
        project.slug.toLowerCase().includes(normalizedQuery) ||
        project.technologies.some((t) => t.toLowerCase().includes(normalizedQuery))
      return matchesCategory && matchesStatus && matchesQuery
    })
    .sort((a, b) => a.displayOrder - b.displayOrder)

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const startIndex = (safePage - 1) * PAGE_SIZE
  const paginated = filtered.slice(startIndex, startIndex + PAGE_SIZE)

  function handleTogglePublish(project: AdminProject) {
    const nextStatus: ContentStatus =
      project.status === 'Published' ? 'Draft' : 'Published'
    updateProject(project.id, { status: nextStatus })
  }

  function handleToggleFeatured(project: AdminProject) {
    updateProject(project.id, { featured: !project.featured })
  }

  function confirmDelete() {
    if (!pendingDelete) return
    deleteProject(pendingDelete.id)
    setPendingDelete(null)
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>Projects</h2>
          <p className="admin-section-desc">
            Manage all projects shown on your public portfolio.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/projects">
            Public Projects ↗
          </Link>
          <Link className="admin-btn" to="/admin/projects/new">
            + Add Project
          </Link>
        </div>
      </div>

      {pendingDelete && (
        <div className="admin-confirm-bar" role="alertdialog" aria-label="Confirm project deletion">
          <div>
            <strong>Delete “{pendingDelete.title}”?</strong>
            <span>This removes the project record from your CMS workspace.</span>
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
            <label className="sr-only" htmlFor="admin-project-search">
              Search projects
            </label>
            <input
              className="admin-search-input"
              id="admin-project-search"
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(1)
              }}
              placeholder="Search projects by title, slug, or stack..."
              type="search"
              value={query}
            />
          </div>

          <div className="admin-select-group">
            <label className="sr-only" htmlFor="admin-project-category">
              Filter by category
            </label>
            <select
              className="admin-select"
              id="admin-project-category"
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setPage(1)
              }}
              value={categoryFilter}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="admin-project-status">
              Filter by status
            </label>
            <select
              className="admin-select"
              id="admin-project-status"
              onChange={(e) => {
                setStatusFilter(e.target.value as 'All' | ContentStatus)
                setPage(1)
              }}
              value={statusFilter}
            >
              {statuses.map((st) => (
                <option key={st} value={st}>
                  {st === 'All' ? 'All Statuses' : st === 'Published' ? 'Live (Published)' : st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Thumbnail</th>
                <th>Project</th>
                <th>Category</th>
                <th>Status</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td className="admin-empty-cell" colSpan={5}>
                    No projects match your current search or filters.
                  </td>
                </tr>
              ) : (
                paginated.map((project) => (
                  <tr key={project.id}>
                    <td className="admin-thumb-cell">
                      <div className="admin-thumb">
                        <img
                          alt={`${project.title} thumbnail`}
                          src={project.coverImage || '/art/project-one.svg'}
                        />
                      </div>
                    </td>
                    <td>
                      <div className="admin-project-cell">
                        <Link
                          className="admin-project-title"
                          to={`/admin/projects/${project.id}/edit`}
                        >
                          {project.title}
                        </Link>
                        {project.featured && (
                          <span className="admin-featured-tag">Featured</span>
                        )}
                      </div>
                      <div className="admin-row-sub">
                        #{project.displayOrder} · /projects/{project.slug}
                      </div>
                    </td>
                    <td>{project.category}</td>
                    <td>
                      <span
                        className={`admin-status admin-status--${project.status.toLowerCase()}`}
                      >
                        {project.status === 'Published' ? 'Live' : project.status}
                      </span>
                    </td>
                    <td className="admin-td-right">
                      <div className="admin-row-actions">
                        <Link
                          className="admin-inline-link"
                          to={`/admin/projects/${project.id}/edit`}
                        >
                          Edit
                        </Link>
                        <button
                          className="admin-inline-btn"
                          onClick={() => handleTogglePublish(project)}
                          type="button"
                        >
                          {project.status === 'Published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          className="admin-inline-btn"
                          onClick={() => handleToggleFeatured(project)}
                          type="button"
                        >
                          {project.featured ? 'Unfeature' : 'Feature'}
                        </button>
                        <button
                          className="admin-inline-btn admin-inline-btn--danger"
                          onClick={() => setPendingDelete(project)}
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

        <div className="admin-pagination">
          <span className="admin-mono-meta">
            Showing {filtered.length === 0 ? 0 : startIndex + 1}–
            {Math.min(startIndex + PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div className="admin-pagination-controls">
            <button
              className="admin-chip"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              type="button"
            >
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((num) => (
              <button
                aria-current={safePage === num ? 'page' : undefined}
                className={`admin-chip${safePage === num ? ' is-active' : ''}`}
                key={num}
                onClick={() => setPage(num)}
                type="button"
              >
                {num}
              </button>
            ))}
            <button
              className="admin-chip"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              type="button"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
