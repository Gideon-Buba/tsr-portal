import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, AlertTriangle } from 'lucide-react'

interface Period { id: string; name: string }
interface Department { id: string; name: string }
interface Unit { id: string; name: string }

interface Report {
  id: string
  status: string
  period: Period | undefined
  department: Department | null
  unit: Unit | null
  updated_at: string
  submitted_at: string | null
}

const statusStyle: Record<string, string> = {
  DRAFT:         'bg-status-draft     text-text-secondary',
  SUBMITTED:     'bg-status-submitted text-info',
  DEPT_REVIEWED: 'bg-status-reviewed  text-success',
  GD_REVIEWED:   'bg-status-reviewed  text-success',
  RETURNED:      'bg-status-returned  text-danger',
}

const statusLabel: Record<string, string> = {
  DRAFT:         'Draft',
  SUBMITTED:     'Submitted',
  DEPT_REVIEWED: 'Dept Reviewed',
  GD_REVIEWED:   'GD Reviewed',
  RETURNED:      'Returned',
}

function fmt(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function authHeaders(): Record<string, string> {
  return { Authorization: `Bearer ${localStorage.getItem('access_token') ?? ''}` }
}

export default function AllReportsPage() {
  const navigate = useNavigate()
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/reports', { headers: authHeaders() })
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
        return r.json() as Promise<Report[]>
      })
      .then(setReports)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load reports'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-syne font-bold text-text-primary text-2xl">All Reports</h1>
          <p className="text-text-secondary text-sm mt-1">
            {loading ? 'Loading…' : error ? 'Error loading' : `${reports.length} report${reports.length !== 1 ? 's' : ''} visible to your role`}
          </p>
        </div>
      </div>

      <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center">
            <Loader2 size={20} strokeWidth={1.5} className="animate-spin text-text-muted" />
          </div>
        ) : error ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2">
            <AlertTriangle size={20} strokeWidth={1.5} className="text-danger" />
            <p className="text-text-secondary font-medium text-[15px]">Could not load reports</p>
            <p className="text-text-muted text-sm">{error}</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-text-secondary font-medium text-[15px]">No reports found</p>
            <p className="text-text-muted text-sm mt-1">Reports are auto-generated when a period opens.</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-bg-subtle">
                {['Division / Department', 'Period', 'Status', 'Last Updated', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-border hover:bg-bg-subtle transition-colors duration-150 cursor-pointer"
                  onClick={() => navigate(`/reports/${r.id}`)}
                >
                  <td className="px-4 py-3">
                    <p className="text-text-primary text-sm font-medium">
                      {r.unit?.name ?? r.department?.name ?? '—'}
                    </p>
                    {r.unit && r.department && (
                      <p className="text-text-muted text-xs mt-0.5">{r.department.name}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-text-secondary text-sm">{r.period?.name ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wider ${statusStyle[r.status] ?? 'bg-bg-subtle text-text-muted'}`}>
                      {statusLabel[r.status] ?? r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-muted font-mono text-xs">{fmt(r.updated_at)}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/reports/${r.id}`) }}
                      className="text-xs font-medium text-accent border border-accent px-3 py-1 rounded hover:bg-accent hover:text-text-inverse transition-colors duration-120"
                    >
                      View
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
