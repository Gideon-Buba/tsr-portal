import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Plus, X, Loader2, AlertTriangle } from 'lucide-react'

interface Period {
  id: string
  name: string
  start_date: string
  end_date: string
  deadline: string
  status: 'OPEN' | 'CLOSED'
}

function authHeaders(json = false): Record<string, string> {
  const h: Record<string, string> = {
    Authorization: `Bearer ${localStorage.getItem('access_token') ?? ''}`,
  }
  if (json) h['Content-Type'] = 'application/json'
  return h
}

function fmtDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

interface CreateDrawerProps {
  onClose: () => void
  onCreate: (p: Period) => void
}

function CreateDrawer({ onClose, onCreate }: CreateDrawerProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', start_date: '', end_date: '', deadline: '' })

  function set(k: keyof typeof form, v: string) {
    setForm((prev) => ({ ...prev, [k]: v }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const r = await fetch('/api/periods', {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify(form),
      })
      if (!r.ok) {
        const body = await r.json().catch(() => ({})) as Record<string, unknown>
        throw new Error((body.message as string) ?? `${r.status}`)
      }
      const created = await r.json() as Period
      onCreate(created)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create period')
    } finally {
      setLoading(false)
    }
  }

  return createPortal(
    <>
      <div className="fixed inset-0 bg-black/50 z-30" onClick={onClose} />
      <aside className="fixed inset-y-0 right-0 w-96 bg-bg-surface border-l border-border z-40 flex flex-col animate-fade-in">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h2 className="font-syne font-semibold text-text-primary text-lg">New Reporting Period</h2>
          <button onClick={onClose} aria-label="Close" className="w-9 h-9 rounded flex items-center justify-center text-text-secondary hover:bg-bg-subtle transition-colors">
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
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Period Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="e.g. Q2 2026"
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Start Date</label>
            <input
              required type="date"
              value={form.start_date}
              onChange={(e) => set('start_date', e.target.value)}
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">End Date</label>
            <input
              required type="date"
              value={form.end_date}
              onChange={(e) => set('end_date', e.target.value)}
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Submission Deadline</label>
            <input
              required type="date"
              value={form.deadline}
              onChange={(e) => set('deadline', e.target.value)}
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none"
            />
          </div>
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium py-2.5 rounded flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
            >
              {loading && <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />}
              {loading ? 'Creating…' : 'Create Period'}
            </button>
          </div>
        </form>
      </aside>
    </>,
    document.body,
  )
}

export default function AdminPeriodsPage() {
  const [periods, setPeriods] = useState<Period[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/periods', { headers: authHeaders() })
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
        return r.json() as Promise<Period[]>
      })
      .then(setPeriods)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load periods'))
      .finally(() => setLoading(false))
  }, [])

  async function toggleStatus(period: Period) {
    const action = period.status === 'OPEN' ? 'close' : 'reopen'
    setActionLoading(period.id + ':toggle')
    try {
      const r = await fetch(`/api/periods/${period.id}/${action}`, {
        method: 'PATCH',
        headers: authHeaders(),
      })
      if (!r.ok) throw new Error(`${r.status}`)
      const updated = await r.json() as Period
      setPeriods((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
    } finally {
      setActionLoading(null)
    }
  }

  async function regenerate(period: Period) {
    setActionLoading(period.id + ':regen')
    try {
      const r = await fetch(`/api/periods/${period.id}/regenerate-reports`, {
        method: 'POST',
        headers: authHeaders(),
      })
      if (!r.ok) throw new Error(`${r.status}`)
      const { generated } = await r.json() as { generated: number }
      alert(`Generated ${generated} new draft report${generated !== 1 ? 's' : ''}.`)
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-syne font-bold text-text-primary text-2xl">Reporting Periods</h1>
          <p className="text-text-secondary text-sm mt-1">
            {loading ? 'Loading…' : error ? 'Error loading' : `${periods.length} period${periods.length !== 1 ? 's' : ''} configured`}
          </p>
        </div>
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex items-center gap-2 bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium px-4 py-2 rounded transition-colors duration-120"
        >
          <Plus size={15} strokeWidth={1.5} />
          New Period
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
            <p className="text-text-secondary font-medium text-[15px]">Could not load periods</p>
            <p className="text-text-muted text-sm">{error}</p>
          </div>
        ) : periods.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-text-secondary font-medium text-[15px]">No periods yet</p>
            <p className="text-text-muted text-sm mt-1">Create a reporting period to get started.</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-bg-subtle">
                {['Period', 'Start Date', 'End Date', 'Deadline', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {periods.map((p) => (
                <tr key={p.id} className="border-b border-border hover:bg-bg-subtle transition-colors duration-150">
                  <td className="px-4 py-3 text-text-primary text-sm font-medium">{p.name}</td>
                  <td className="px-4 py-3 text-text-secondary font-mono text-xs">{fmtDate(p.start_date)}</td>
                  <td className="px-4 py-3 text-text-secondary font-mono text-xs">{fmtDate(p.end_date)}</td>
                  <td className="px-4 py-3 text-text-secondary font-mono text-xs">{fmtDate(p.deadline)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wider ${
                      p.status === 'OPEN'
                        ? 'bg-status-reviewed text-success'
                        : 'bg-status-draft text-text-muted'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {p.status === 'OPEN' && (
                        <button
                          onClick={() => regenerate(p)}
                          disabled={actionLoading === p.id + ':regen'}
                          className="text-xs font-medium px-3 py-1 rounded transition-colors duration-120 disabled:opacity-50 flex items-center gap-1.5 text-info border border-info hover:bg-info hover:text-white"
                          title="Generate draft reports for all active unit/dept heads"
                        >
                          {actionLoading === p.id + ':regen' && <Loader2 size={11} strokeWidth={1.5} className="animate-spin" />}
                          Generate Reports
                        </button>
                      )}
                      <button
                        onClick={() => toggleStatus(p)}
                        disabled={actionLoading === p.id + ':toggle'}
                        className={`text-xs font-medium px-3 py-1 rounded transition-colors duration-120 disabled:opacity-50 flex items-center gap-1.5 ${
                          p.status === 'OPEN'
                            ? 'text-danger border border-danger hover:bg-danger hover:text-white'
                            : 'text-success border border-success hover:bg-success hover:text-white'
                        }`}
                      >
                        {actionLoading === p.id + ':toggle' && <Loader2 size={11} strokeWidth={1.5} className="animate-spin" />}
                        {p.status === 'OPEN' ? 'Close' : 'Reopen'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {drawerOpen && (
        <CreateDrawer
          onClose={() => setDrawerOpen(false)}
          onCreate={(p) => setPeriods((prev) => [p, ...prev])}
        />
      )}
    </div>
  )
}
