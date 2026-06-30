import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { UserPlus, X, Loader2, AlertTriangle } from 'lucide-react'

interface OrgItem { id: string; name: string }
interface OrgUnit extends OrgItem { department_id: string }

interface User {
  id: string
  full_name: string
  email: string
  role: 'GD' | 'ADMIN' | 'DEPT_HEAD' | 'UNIT_HEAD'
  status: 'ACTIVE' | 'INVITED' | 'DEACTIVATED'
  last_login_at: string | null
  department: OrgItem | null
  unit: OrgItem | null
}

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

function authHeaders(json = false): Record<string, string> {
  const h: Record<string, string> = {
    Authorization: `Bearer ${localStorage.getItem('access_token') ?? ''}`,
  }
  if (json) h['Content-Type'] = 'application/json'
  return h
}

function fmtLogin(dateStr: string | null): string {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function scope(user: User): string {
  if (user.role === 'GD' || user.role === 'ADMIN') return 'All Departments'
  return user.unit?.name ?? user.department?.name ?? '—'
}

interface InviteDrawerProps {
  onClose: () => void
  onInvited: (u: User) => void
}

function InviteDrawer({ onClose, onInvited }: InviteDrawerProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [departments, setDepartments] = useState<OrgItem[]>([])
  const [units, setUnits] = useState<OrgUnit[]>([])
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    role: '' as User['role'] | '',
    department_id: '',
    unit_id: '',
  })

  useEffect(() => {
    fetch('/api/org/departments', { headers: authHeaders() })
      .then((r) => r.json() as Promise<OrgItem[]>)
      .then(setDepartments)
      .catch(() => {})
    fetch('/api/org/units', { headers: authHeaders() })
      .then((r) => r.json() as Promise<OrgUnit[]>)
      .then(setUnits)
      .catch(() => {})
  }, [])

  function set<K extends keyof typeof form>(k: K, v: typeof form[K]) {
    setForm((prev) => ({ ...prev, [k]: v }))
  }

  const filteredUnits = form.department_id
    ? units.filter((u) => u.department_id === form.department_id)
    : units

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.role) return
    setLoading(true)
    setError(null)
    try {
      const payload: Record<string, string> = {
        full_name: form.full_name,
        email: form.email,
        role: form.role,
      }
      if (form.department_id) payload.department_id = form.department_id
      if (form.unit_id) payload.unit_id = form.unit_id

      const r = await fetch('/api/users', {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify(payload),
      })
      if (!r.ok) {
        const body = await r.json().catch(() => ({})) as Record<string, unknown>
        throw new Error((body.message as string) ?? `${r.status}`)
      }
      const created = await r.json() as User
      onInvited(created)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send invite')
    } finally {
      setLoading(false)
    }
  }

  return createPortal(
    <>
      <div className="fixed inset-0 bg-black/50 z-30 transition-opacity" onClick={onClose} />
      <aside className="fixed inset-y-0 right-0 w-96 bg-bg-surface border-l border-border z-40 flex flex-col animate-fade-in">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h2 className="font-syne font-semibold text-text-primary text-lg">Invite User</h2>
          <button onClick={onClose} aria-label="Close drawer" className="w-9 h-9 rounded flex items-center justify-center text-text-secondary hover:bg-bg-subtle hover:text-text-primary transition-colors">
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {error && (
            <div className="flex items-start gap-2 p-3 rounded bg-[rgba(220,38,38,0.08)] border border-[rgba(220,38,38,0.2)] text-danger text-sm">
              <AlertTriangle size={15} strokeWidth={1.5} className="flex-shrink-0 mt-0.5" />
              {error}
            </div>
          )}
          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Full Name</label>
            <input
              required
              value={form.full_name}
              onChange={(e) => set('full_name', e.target.value)}
              placeholder="e.g. Amara Okafor"
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Email Address</label>
            <input
              type="email" required
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              placeholder="user@nrs.gov.ng"
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Role</label>
            <select
              required
              value={form.role}
              onChange={(e) => set('role', e.target.value as User['role'])}
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none appearance-none"
            >
              <option value="">Select a role…</option>
              <option value="GD">Group Director</option>
              <option value="DEPT_HEAD">Department Head</option>
              <option value="UNIT_HEAD">Division Head</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Department</label>
            <select
              value={form.department_id}
              onChange={(e) => { set('department_id', e.target.value); set('unit_id', '') }}
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none appearance-none"
            >
              <option value="">Select department…</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Division (if applicable)</label>
            <select
              value={form.unit_id}
              onChange={(e) => set('unit_id', e.target.value)}
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none appearance-none"
            >
              <option value="">Select division…</option>
              {filteredUnits.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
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
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/users', { headers: authHeaders() })
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
        return r.json() as Promise<User[]>
      })
      .then(setUsers)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load users'))
      .finally(() => setLoading(false))
  }, [])

  async function deactivate(userId: string) {
    setActionLoading(userId)
    try {
      const r = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      })
      if (!r.ok) throw new Error(`${r.status}`)
      const updated = await r.json() as User
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-syne font-bold text-text-primary text-2xl">User Management</h1>
          <p className="text-text-secondary text-sm mt-1">
            {loading ? 'Loading…' : error ? 'Error loading' : `${users.length} user${users.length !== 1 ? 's' : ''} provisioned`}
          </p>
        </div>
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex items-center gap-2 bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium px-4 py-2 rounded transition-colors duration-120"
        >
          <UserPlus size={15} strokeWidth={1.5} />
          Invite User
        </button>
      </div>

      <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center">
            <Loader2 size={20} strokeWidth={1.5} className="animate-spin text-text-muted" />
          </div>
        ) : error ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2">
            <AlertTriangle size={20} strokeWidth={1.5} className="text-danger" />
            <p className="text-text-secondary font-medium text-[15px]">Could not load users</p>
            <p className="text-text-muted text-sm">{error}</p>
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-text-secondary font-medium text-[15px]">No users yet</p>
            <p className="text-text-muted text-sm mt-1">Invite users to get started.</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-bg-subtle">
                {['Name', 'Role', 'Department / Division', 'Status', 'Last Login', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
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
                  <td className="px-4 py-3 text-text-secondary text-sm">{scope(user)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wider ${statusStyle[user.status]}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-muted font-mono text-xs">
                    {fmtLogin(user.last_login_at)}
                  </td>
                  <td className="px-4 py-3">
                    {user.status !== 'DEACTIVATED' ? (
                      <button
                        onClick={() => deactivate(user.id)}
                        disabled={actionLoading === user.id}
                        className="text-xs font-medium text-danger border border-danger px-3 py-1 rounded hover:bg-danger hover:text-white transition-colors duration-120 disabled:opacity-50 flex items-center gap-1"
                      >
                        {actionLoading === user.id && <Loader2 size={11} strokeWidth={1.5} className="animate-spin" />}
                        Deactivate
                      </button>
                    ) : (
                      <span className="text-xs text-text-muted">Deactivated</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {drawerOpen && (
        <InviteDrawer
          onClose={() => setDrawerOpen(false)}
          onInvited={(u) => setUsers((prev) => [u, ...prev])}
        />
      )}
    </div>
  )
}
