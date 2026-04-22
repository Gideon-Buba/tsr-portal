import { useState } from 'react'
import { createPortal } from 'react-dom'
import { UserPlus, X, Loader2 } from 'lucide-react'

interface User {
  id: string
  full_name: string
  email: string
  role: string
  scope: string
  status: 'ACTIVE' | 'INVITED' | 'DEACTIVATED'
  last_login: string | null
}

const MOCK_USERS: User[] = [
  { id: '1', full_name: 'Chukwuemeka Obi',    email: 'c.obi@nrs.gov.ng',      role: 'GD',        scope: 'All Departments',                    status: 'ACTIVE',      last_login: '2026-04-20 08:14' },
  { id: '2', full_name: 'Aisha Musa',          email: 'a.musa@nrs.gov.ng',     role: 'DEPT_HEAD', scope: 'Monitoring & Evaluation',            status: 'ACTIVE',      last_login: '2026-04-19 17:32' },
  { id: '3', full_name: 'Oluwaseun Adeyemi',   email: 'o.adeyemi@nrs.gov.ng',  role: 'DEPT_HEAD', scope: 'Planning & Strategy',                status: 'ACTIVE',      last_login: '2026-04-19 11:05' },
  { id: '4', full_name: 'Emeka Nwosu',         email: 'e.nwosu@nrs.gov.ng',    role: 'UNIT_HEAD', scope: 'Corporate Strategy & Coordination',  status: 'ACTIVE',      last_login: '2026-04-18 09:40' },
  { id: '5', full_name: 'Fatima Suleiman',     email: 'f.suleiman@nrs.gov.ng', role: 'UNIT_HEAD', scope: 'Enterprise Performance Management',  status: 'INVITED',     last_login: null },
  { id: '6', full_name: 'Kelechi Ibrahim',     email: 'k.ibrahim@nrs.gov.ng',  role: 'UNIT_HEAD', scope: 'Evaluation & Rewards',               status: 'DEACTIVATED', last_login: '2026-02-11 10:20' },
]

const statusStyle: Record<string, string> = {
  ACTIVE:      'bg-status-reviewed  text-success',
  INVITED:     'bg-status-submitted text-info',
  DEACTIVATED: 'bg-status-draft     text-text-muted',
}

const roleStyle: Record<string, string> = {
  GD:        'text-warning',
  ADMIN:     'text-danger',
  DEPT_HEAD: 'text-info',
  UNIT_HEAD: 'text-text-secondary',
}

const roleLabel: Record<string, string> = {
  GD:        'Group Director',
  ADMIN:     'Admin',
  DEPT_HEAD: 'Dept Head',
  UNIT_HEAD: 'Division Head',
}

function InviteDrawer({ onClose }: { onClose: () => void }) {
  const [loading, setLoading] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => { setLoading(false); onClose() }, 1500)
  }

  return createPortal(
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-30 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <aside className="fixed inset-y-0 right-0 w-96 bg-bg-surface border-l border-border z-40 flex flex-col animate-fade-in">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h2 className="font-syne font-semibold text-text-primary text-lg">Invite User</h2>
          <button
            onClick={onClose}
            aria-label="Close drawer"
            className="w-9 h-9 rounded flex items-center justify-center text-text-secondary hover:bg-bg-subtle hover:text-text-primary transition-colors"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Full Name</label>
            <input
              required
              placeholder="e.g. Amara Okafor"
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Email Address</label>
            <input
              type="email"
              required
              placeholder="user@nrs.gov.ng"
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Role</label>
            <select className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none appearance-none">
              <option value="">Select a role…</option>
              <option value="GD">Group Director</option>
              <option value="DEPT_HEAD">Department Head</option>
              <option value="UNIT_HEAD">Division Head</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Department</label>
            <select className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none appearance-none">
              <option value="">Select department…</option>
              <option>D/H Strategic Initiatives</option>
              <option>Change Management</option>
              <option>Planning & Strategy</option>
              <option>Monitoring & Evaluation</option>
              <option>Single Window Operations</option>
            </select>
          </div>

          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Division (if applicable)</label>
            <select className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none appearance-none">
              <option value="">Select division…</option>
              <option>Innovation & Solution Design</option>
              <option>Transformation Delivery Unit</option>
              <option>Strategic Platforms & Governance</option>
              <option>Enterprise Adoption</option>
              <option>Communications, Culture & Behaviour Reinforcement</option>
              <option>Corporate Strategy & Enterprise Coordination</option>
              <option>Event Management</option>
              <option>Enterprise Performance Management</option>
              <option>Evaluation & Rewards</option>
              <option>Organisational Health</option>
            </select>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium py-2.5 rounded flex items-center justify-center gap-2 transition-colors duration-120 disabled:opacity-70"
            >
              {loading && <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />}
              {loading ? 'Sending invite…' : 'Send Invite'}
            </button>
            <p className="text-text-muted text-xs text-center mt-3">
              An invite link valid for 72 hours will be sent to this email.
            </p>
          </div>
        </form>
      </aside>
    </>,
    document.body,
  )
}

export default function AdminUsersPage() {
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-syne font-bold text-text-primary text-2xl">User Management</h1>
          <p className="text-text-secondary text-sm mt-1">{MOCK_USERS.length} users provisioned</p>
        </div>
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex items-center gap-2 bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium px-4 py-2 rounded transition-colors duration-120"
        >
          <UserPlus size={15} strokeWidth={1.5} />
          Invite User
        </button>
      </div>

      {/* Users table */}
      <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-bg-subtle">
              {['Name', 'Role', 'Department / Division', 'Status', 'Last Login', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MOCK_USERS.map((user) => (
              <tr key={user.id} className="border-b border-border hover:bg-bg-subtle transition-colors duration-150">
                <td className="px-4 py-3">
                  <p className="text-text-primary text-sm font-medium">{user.full_name}</p>
                  <p className="text-text-muted text-xs font-mono mt-0.5">{user.email}</p>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-sm font-medium ${roleStyle[user.role] ?? 'text-text-secondary'}`}>
                    {roleLabel[user.role] ?? user.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-text-secondary text-sm">{user.scope}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wider ${statusStyle[user.status]}`}>
                    {user.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-text-muted font-mono text-xs">
                  {user.last_login ?? '—'}
                </td>
                <td className="px-4 py-3">
                  {user.status !== 'DEACTIVATED' ? (
                    <button className="text-xs font-medium text-danger border border-danger px-3 py-1 rounded hover:bg-danger hover:text-white transition-colors duration-120">
                      Deactivate
                    </button>
                  ) : (
                    <button className="text-xs font-medium text-success border border-success px-3 py-1 rounded hover:bg-success hover:text-text-inverse transition-colors duration-120">
                      Activate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {drawerOpen && <InviteDrawer onClose={() => setDrawerOpen(false)} />}
    </div>
  )
}
