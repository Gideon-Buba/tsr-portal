import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, AlertTriangle } from 'lucide-react'

interface Period { id: string; name: string }
interface Department { id: string; name: string }
interface Unit { id: string; name: string }

interface Report {
  id: string
  status: 'SUBMITTED' | 'DEPT_REVIEWED' | string
  period: Period | undefined
  department: Department | null
  unit: Unit | null
  submitted_at: string | null
  updated_at: string
}

function authHeaders(): Record<string, string> {
  return { Authorization: `Bearer ${localStorage.getItem('access_token') ?? ''}` }
}

function fmt(dateStr: string | null): string {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

const awaitingLabel: Record<string, string> = {
  SUBMITTED:     'Dept Head',
  DEPT_REVIEWED: 'Group Director',
}

export default function ReviewQueuePage() {
  const navigate = useNavigate()
  const [queue, setQueue] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/reports', { headers: authHeaders() })
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
        return r.json() as Promise<Report[]>
      })
      .then((reports) =>
        setQueue(reports.filter((r) => r.status === 'SUBMITTED' || r.status === 'DEPT_REVIEWED')),
      )
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load queue'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-syne font-bold text-text-primary text-2xl">Review Queue</h1>
        <p className="text-text-secondary text-sm mt-1">
          {loading ? 'Loading…' : error ? 'Error loading' : `${queue.length} report${queue.length !== 1 ? 's' : ''} pending review`}
        </p>
      </div>

      <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center">
            <Loader2 size={20} strokeWidth={1.5} className="animate-spin text-text-muted" />
          </div>
        ) : error ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2">
            <AlertTriangle size={20} strokeWidth={1.5} className="text-danger" />
            <p className="text-text-secondary font-medium text-[15px]">Could not load review queue</p>
            <p className="text-text-muted text-sm">{error}</p>
          </div>
        ) : queue.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-text-secondary font-medium text-[15px]">No reports pending review</p>
            <p className="text-text-muted text-sm mt-1">Reports will appear here once submitted.</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-bg-subtle">
                {['Division / Department', 'Period', 'Submitted', 'Awaiting', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {queue.map((r) => (
                <tr key={r.id} className="border-b border-border hover:bg-bg-subtle transition-colors duration-150">
                  <td className="px-4 py-3">
                    <p className="text-text-primary text-sm font-medium">
                      {r.unit?.name ?? r.department?.name ?? '—'}
                    </p>
                    {r.unit && r.department && (
                      <p className="text-text-muted text-xs mt-0.5">{r.department.name}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-text-secondary text-sm">{r.period?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-text-muted font-mono text-xs">{fmt(r.submitted_at)}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-medium text-text-secondary bg-bg-subtle px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      {awaitingLabel[r.status] ?? r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => navigate(`/reports/${r.id}`)}
                      className="text-xs font-medium text-text-inverse bg-accent hover:bg-accent-hover px-3 py-1 rounded transition-colors duration-120"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
