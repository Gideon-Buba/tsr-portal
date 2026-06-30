import { useEffect, useState } from 'react'
import { Loader2, AlertTriangle } from 'lucide-react'
import InitiativesDashboardPanel from '../components/initiatives/InitiativesDashboardPanel'

interface DepartmentSummary {
  id: string
  name: string
  report_count: number
  submitted_count: number
  reviewed_count: number
}

interface DashboardSummary {
  total_departments: number
  open_periods: number
  reports_by_status: Record<string, number>
  departments: DepartmentSummary[]
}

function authHeaders(): Record<string, string> {
  return { Authorization: `Bearer ${localStorage.getItem('access_token') ?? ''}` }
}

interface StatCardProps {
  label: string
  value: string | number
  accentColor: string
}

function StatCard({ label, value, accentColor }: StatCardProps) {
  return (
    <div
      className="bg-bg-surface border border-border rounded-md px-6 py-5 flex flex-col gap-3"
      style={{ borderLeft: `3px solid ${accentColor}` }}
    >
      <p className="text-text-muted text-[11px] font-medium uppercase tracking-widest">{label}</p>
      <span className="font-syne font-bold text-text-primary text-[32px] leading-none">{value}</span>
    </div>
  )
}

type RagKey = 'GREEN' | 'AMBER' | 'RED'
const ragColor = { GREEN: 'var(--color-rag-green)', AMBER: 'var(--color-rag-amber)', RED: 'var(--color-rag-red)' }
const ragLabel = { GREEN: 'On Track', AMBER: 'Partial', RED: 'None submitted' }

function deptRag(dept: DepartmentSummary): RagKey {
  if (dept.report_count === 0) return 'GREEN'
  if (dept.submitted_count === dept.report_count) return 'GREEN'
  if (dept.submitted_count > 0) return 'AMBER'
  return 'RED'
}

export default function GDDashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/dashboard/summary', { headers: authHeaders() })
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
        return r.json() as Promise<DashboardSummary>
      })
      .then(setSummary)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  const totalReports = summary
    ? Object.values(summary.reports_by_status).reduce((a, b) => a + b, 0)
    : 0

  const submittedOrBeyond = summary
    ? (summary.reports_by_status['SUBMITTED'] ?? 0) +
      (summary.reports_by_status['DEPT_REVIEWED'] ?? 0) +
      (summary.reports_by_status['GD_REVIEWED'] ?? 0)
    : 0

  const pendingReview = summary
    ? (summary.reports_by_status['SUBMITTED'] ?? 0) +
      (summary.reports_by_status['DEPT_REVIEWED'] ?? 0)
    : 0

  const deptsAtRisk = summary
    ? summary.departments.filter((d) => deptRag(d) === 'RED').length
    : 0

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-syne font-bold text-text-primary text-2xl">Dashboard</h1>
        <p className="text-text-secondary text-sm mt-1">
          {summary
            ? `${summary.open_periods} open reporting period${summary.open_periods !== 1 ? 's' : ''}`
            : 'Loading…'}
        </p>
      </div>

      {loading ? (
        <div className="py-24 flex items-center justify-center">
          <Loader2 size={24} strokeWidth={1.5} className="animate-spin text-text-muted" />
        </div>
      ) : error ? (
        <div className="py-24 flex flex-col items-center justify-center gap-2">
          <AlertTriangle size={22} strokeWidth={1.5} className="text-danger" />
          <p className="text-text-secondary font-medium">Could not load dashboard</p>
          <p className="text-text-muted text-sm">{error}</p>
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-4 gap-4">
            <StatCard label="Total Reports"       value={totalReports}     accentColor="var(--color-info)"    />
            <StatCard label="Submitted"           value={submittedOrBeyond} accentColor="var(--color-success)" />
            <StatCard label="Pending Review"      value={pendingReview}    accentColor="var(--color-warning)" />
            <StatCard label="Departments at Risk" value={deptsAtRisk}      accentColor="var(--color-danger)"  />
          </div>

          {/* Department table + initiatives panel */}
          <div className="grid grid-cols-12 gap-6">

            {/* Department status table */}
            <div className="col-span-8 bg-bg-surface border border-border rounded-md overflow-hidden">
              <div className="px-6 py-4 border-b border-border">
                <h2 className="font-syne font-semibold text-text-primary text-lg">Department Status</h2>
              </div>
              {summary!.departments.length === 0 ? (
                <div className="py-10 text-center text-text-muted text-sm">No departments found.</div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="bg-bg-subtle">
                      <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">Department</th>
                      <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">Status</th>
                      <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">Submission Progress</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary!.departments.map((d) => {
                      const rag = deptRag(d)
                      const pct = d.report_count > 0
                        ? Math.round((d.submitted_count / d.report_count) * 100)
                        : 0
                      return (
                        <tr key={d.id} className="border-b border-border hover:bg-bg-subtle transition-colors duration-150">
                          <td className="px-4 py-3 text-text-primary text-sm font-medium">{d.name}</td>
                          <td className="px-4 py-3">
                            <span className="flex items-center gap-2 text-sm">
                              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: ragColor[rag] }} />
                              <span className="text-text-secondary">{ragLabel[rag]}</span>
                            </span>
                          </td>
                          <td className="px-4 py-3 w-52">
                            <div className="flex items-center gap-3">
                              <div className="flex-1 h-1.5 bg-bg-subtle rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{ width: `${pct}%`, backgroundColor: ragColor[rag] }}
                                />
                              </div>
                              <span className="text-text-muted font-mono text-xs w-16 text-right">
                                {d.submitted_count}/{d.report_count}
                              </span>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Active initiatives panel */}
            <div className="col-span-4">
              <InitiativesDashboardPanel />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
