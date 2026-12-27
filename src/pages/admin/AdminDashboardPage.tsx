import { Link } from 'react-router-dom'
import { useAdminStore, type CollectionKey } from '@/context/admin-store'

const statusRows: { key: CollectionKey; label: string; to: string }[] = [
  { key: 'projects', label: 'Projects', to: '/admin/projects' },
  { key: 'labs', label: 'Labs & Case Studies', to: '/admin/labs' },
  { key: 'blog', label: 'Blog / Articles', to: '/admin/blog' },
  { key: 'experience', label: 'Experience', to: '/admin/experience' },
  { key: 'skills', label: 'Skills', to: '/admin/skills' },
  { key: 'education', label: 'Education', to: '/admin/education' },
]

export default function AdminDashboardPage() {
  const { state } = useAdminStore()

  const projects = state.collections.projects
  const totalProjects = projects.length
  const publishedProjects = projects.filter((p) => p.status === 'Published').length

  const allItems = Object.values(state.collections).flat()
  const totalDrafts = allItems.filter((item) => item.status === 'Draft').length
  const unreadMessages = state.messages.filter(
    (m) => !m.read && !m.archived && !m.spam,
  ).length

  return (
    <div className="admin-stack">
      <section aria-labelledby="admin-overview-heading" className="admin-section">
        <div className="admin-section-header">
          <div>
            <p className="admin-eyebrow">Overview</p>
            <h2 id="admin-overview-heading">Portfolio at a glance</h2>
          </div>
          <Link className="admin-btn admin-btn--outline" to="/admin/overview">
            Website Overview →
          </Link>
        </div>

        <div className="admin-kpi-grid">
          <Link className="admin-card admin-kpi-card" to="/admin/projects">
            <span className="admin-kpi-label">Total Projects</span>
            <strong className="admin-kpi-value">{totalProjects}</strong>
            <span className="admin-kpi-meta">All project records</span>
          </Link>

          <Link className="admin-card admin-kpi-card" to="/admin/projects">
            <span className="admin-kpi-label">Published Projects</span>
            <strong className="admin-kpi-value">{publishedProjects}</strong>
            <span className="admin-kpi-meta">Live on public site</span>
          </Link>

          <Link className="admin-card admin-kpi-card" to="/admin/projects">
            <span className="admin-kpi-label">Drafts</span>
            <strong className="admin-kpi-value">{totalDrafts}</strong>
            <span className="admin-kpi-meta">Unpublished items</span>
          </Link>

          <Link className="admin-card admin-kpi-card" to="/admin/messages">
            <span className="admin-kpi-label">Unread Messages</span>
            <strong className="admin-kpi-value">{unreadMessages}</strong>
            <span className="admin-kpi-meta">Awaiting review</span>
          </Link>
        </div>
      </section>

      <section aria-label="Activity and quick actions" className="admin-two-col">
        <div className="admin-card admin-panel">
          <div className="admin-panel-header">
            <p className="admin-eyebrow">Recent Activity</p>
            <span className="admin-mono-meta">{state.activity.length} events</span>
          </div>
          <ul className="admin-activity-list">
            {state.activity.slice(0, 6).map((item) => (
              <li className="admin-activity-row" key={item.id}>
                <div>
                  <strong>{item.action}</strong>
                  <span>{item.target}</span>
                </div>
                <time className="admin-mono-meta">{item.timestamp}</time>
              </li>
            ))}
          </ul>
        </div>

        <div className="admin-card admin-panel">
          <div className="admin-panel-header">
            <p className="admin-eyebrow">Quick Actions</p>
            <span className="admin-mono-meta">Create content</span>
          </div>
          <div className="admin-quick-actions">
            <Link className="admin-btn" to="/admin/projects/new">
              + Project
            </Link>
            <Link className="admin-btn admin-btn--outline" to="/admin/experience/new">
              + Experience
            </Link>
            <Link className="admin-btn admin-btn--outline" to="/admin/labs/new">
              + New Lab
            </Link>
            <Link className="admin-btn admin-btn--outline" to="/admin/blog/new">
              + Article
            </Link>
            <Link className="admin-btn admin-btn--outline" to="/admin/messages">
              Review Messages ({unreadMessages})
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="content-status-heading" className="admin-card admin-panel">
        <div className="admin-panel-header">
          <div>
            <p className="admin-eyebrow">Content Status</p>
            <h2 className="admin-panel-title" id="content-status-heading">
              Published, draft, and archived breakdown
            </h2>
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table admin-table--responsive">
            <thead>
              <tr>
                <th>Collection</th>
                <th>Published</th>
                <th>Draft</th>
                <th>Archived</th>
                <th>Total</th>
                <th className="admin-th-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {statusRows.map((row) => {
                const items = state.collections[row.key]
                const published = items.filter((i) => i.status === 'Published').length
                const draft = items.filter((i) => i.status === 'Draft').length
                const archived = items.filter((i) => i.status === 'Archived').length
                return (
                  <tr key={row.key}>
                    <td className="admin-cell-primary" data-label="Collection">
                      <strong>{row.label}</strong>
                    </td>
                    <td className="admin-mono-cell" data-label="Published">{published}</td>
                    <td className="admin-mono-cell" data-label="Draft">{draft}</td>
                    <td className="admin-mono-cell" data-label="Archived">{archived}</td>
                    <td className="admin-mono-cell" data-label="Total">{items.length}</td>
                    <td className="admin-td-right admin-cell-actions" data-label="Action">
                      <div className="admin-row-actions">
                        <Link className="admin-inline-link" to={row.to}>
                          Manage →
                        </Link>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
