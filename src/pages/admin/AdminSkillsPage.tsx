'use client'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  useAdminStore,
  type AdminSkill,
  type SkillCategory,
  type SkillExperienceLevel,
} from '@/context/admin-store'

export default function AdminSkillsPage() {
  const { state, updateSkill, deleteSkill } = useAdminStore()
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'All' | SkillCategory>('All')
  const [levelFilter, setLevelFilter] = useState<'All' | SkillExperienceLevel>('All')
  const [pendingDelete, setPendingDelete] = useState<AdminSkill | null>(null)

  const normalizedQuery = query.trim().toLowerCase()

  const filtered = state.skills
    .filter((skill) => {
      const matchesCategory =
        categoryFilter === 'All' || skill.category === categoryFilter
      const matchesLevel = levelFilter === 'All' || skill.level === levelFilter
      const matchesQuery =
        !normalizedQuery ||
        skill.name.toLowerCase().includes(normalizedQuery) ||
        skill.category.toLowerCase().includes(normalizedQuery) ||
        skill.description.toLowerCase().includes(normalizedQuery)
      return matchesCategory && matchesLevel && matchesQuery
    })
    .sort((a, b) => a.displayOrder - b.displayOrder)

  function getProjectName(projectId: string) {
    if (!projectId) return ''
    return state.projects.find((p) => p.id === projectId)?.title ?? projectId
  }

  function getLabName(labId: string) {
    if (!labId) return ''
    return state.collections.labs.find((l) => l.id === labId)?.title ?? labId
  }

  function confirmDelete() {
    if (!pendingDelete) return
    deleteSkill(pendingDelete.id)
    setPendingDelete(null)
  }

  return (
    <div className="admin-stack">
      <div className="admin-section-header">
        <div>
          <p className="admin-eyebrow">Content Management</p>
          <h2>Skills</h2>
          <p className="admin-section-desc">
            Organize technical skills by category and worded experience level—no percentage bars.
          </p>
        </div>
        <div className="admin-header-btns">
          <Link className="admin-btn admin-btn--outline" to="/skills">
            Public Skills ↗
          </Link>
          <Link className="admin-btn" to="/admin/skills/new">
            + Add Skill
          </Link>
        </div>
      </div>

      {pendingDelete && (
        <div
          aria-label="Confirm skill deletion"
          className="admin-confirm-bar"
          role="alertdialog"
        >
          <div>
            <strong>Delete “{pendingDelete.name}”?</strong>
            <span>This removes the skill from your CMS workspace.</span>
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
            <label className="sr-only" htmlFor="admin-skills-search">
              Search skills
            </label>
            <input
              className="admin-search-input"
              id="admin-skills-search"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills by name, category, or description..."
              type="search"
              value={query}
            />
          </div>

          <div className="admin-select-group">
            <label className="sr-only" htmlFor="admin-skills-category">
              Filter by category
            </label>
            <select
              className="admin-select"
              id="admin-skills-category"
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'All' | SkillCategory)
              }
              value={categoryFilter}
            >
              <option value="All">All Categories</option>
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="admin-skills-level">
              Filter by experience level
            </label>
            <select
              className="admin-select"
              id="admin-skills-level"
              onChange={(e) =>
                setLevelFilter(e.target.value as 'All' | SkillExperienceLevel)
              }
              value={levelFilter}
            >
              <option value="All">All Experience Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Skill</th>
                <th>Category</th>
                <th>Level</th>
                <th className="admin-th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td className="admin-empty-cell" colSpan={4}>
                    No skills match your search or filters.
                  </td>
                </tr>
              ) : (
                filtered.map((skill) => {
                  const relatedParts = [
                    skill.relatedProjectId
                      ? `Project: ${getProjectName(skill.relatedProjectId)}`
                      : '',
                    skill.relatedLabId
                      ? `Lab: ${getLabName(skill.relatedLabId)}`
                      : '',
                  ].filter(Boolean)

                  return (
                    <tr key={skill.id}>
                      <td>
                        <div className="admin-project-cell">
                          <Link
                            className="admin-project-title"
                            to={`/admin/skills/${skill.id}/edit`}
                          >
                            {skill.name}
                          </Link>
                          {!skill.visible && (
                            <span className="admin-status admin-status--archived">
                              Hidden
                            </span>
                          )}
                        </div>
                        <div className="admin-row-sub">
                          #{skill.displayOrder}
                          {relatedParts.length > 0
                            ? ` · ${relatedParts.join(' · ')}`
                            : ''}
                        </div>
                      </td>
                      <td>{skill.category}</td>
                      <td>
                        <span className="admin-status admin-status--published">
                          {skill.level}
                        </span>
                      </td>
                      <td className="admin-td-right">
                        <div className="admin-row-actions">
                          <Link
                            className="admin-inline-link"
                            to={`/admin/skills/${skill.id}/edit`}
                          >
                            Edit
                          </Link>
                          <button
                            className="admin-inline-btn"
                            onClick={() =>
                              updateSkill(skill.id, { visible: !skill.visible })
                            }
                            type="button"
                          >
                            {skill.visible ? 'Hide' : 'Show'}
                          </button>
                          <button
                            className="admin-inline-btn admin-inline-btn--danger"
                            onClick={() => setPendingDelete(skill)}
                            type="button"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
