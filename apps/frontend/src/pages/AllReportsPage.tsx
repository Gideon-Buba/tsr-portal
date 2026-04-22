
const REPORTS = [
  { id: '1', unit: 'Enterprise Performance Management', dept: 'Monitoring & Evaluation', period: 'Q1 2026', status: 'SUBMITTED',      updated: '2026-04-18 09:41' },
  { id: '2', unit: 'Evaluation & Rewards',              dept: 'Monitoring & Evaluation', period: 'Q1 2026', status: 'DRAFT',           updated: '2026-04-16 08:30' },
  { id: '3', unit: 'Corporate Strategy & Coordination', dept: 'Planning & Strategy',     period: 'Q1 2026', status: 'DEPT_REVIEWED',   updated: '2026-04-19 11:05' },
  { id: '4', unit: 'Event Management',                  dept: 'Planning & Strategy',     period: 'Q1 2026', status: 'SUBMITTED',       updated: '2026-04-17 14:22' },
  { id: '5', unit: 'Enterprise Adoption',               dept: 'Change Management',       period: 'Q1 2026', status: 'RETURNED',        updated: '2026-04-17 15:10' },
  { id: '6', unit: 'D/H Strategic Initiatives',         dept: 'D/H Strategic Initiatives', period: 'Q1 2026', status: 'GD_REVIEWED',   updated: '2026-04-18 09:41' },
]

const statusStyle: Record<string, string> = {
  DRAFT:         'bg-status-draft     text-text-secondary',
  SUBMITTED:     'bg-status-submitted text-info',
  DEPT_REVIEWED: 'bg-status-reviewed  text-success',
  GD_REVIEWED:   'bg-status-reviewed  text-success',
  RETURNED:      'bg-status-returned  text-danger',
}

export default function AllReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-syne font-bold text-text-primary text-2xl">All Reports</h1>
          <p className="text-text-secondary text-sm mt-1">Q1 2026 — {REPORTS.length} reports across all departments</p>
        </div>
      </div>

      <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-bg-subtle">
              {['Division / Department', 'Period', 'Status', 'Last Updated', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {REPORTS.map((r) => (
              <tr key={r.id} className="border-b border-border hover:bg-bg-subtle transition-colors duration-150">
                <td className="px-4 py-3">
                  <p className="text-text-primary text-sm font-medium">{r.unit}</p>
                  <p className="text-text-muted text-xs mt-0.5">{r.dept}</p>
                </td>
                <td className="px-4 py-3 text-text-secondary text-sm">{r.period}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wider ${statusStyle[r.status]}`}>
                    {r.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-4 py-3 text-text-muted font-mono text-xs">{r.updated}</td>
                <td className="px-4 py-3">
                  <button className="text-xs font-medium text-accent border border-accent px-3 py-1 rounded hover:bg-accent hover:text-text-inverse transition-colors duration-120">
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
