import { Plus } from 'lucide-react'

const PERIODS = [
  { id: '1', name: 'Q1 2026', start: '2026-01-01', end: '2026-03-31', deadline: '2026-04-10', status: 'OPEN'   },
  { id: '2', name: 'Q4 2025', start: '2025-10-01', end: '2025-12-31', deadline: '2026-01-10', status: 'CLOSED' },
  { id: '3', name: 'Q3 2025', start: '2025-07-01', end: '2025-09-30', deadline: '2025-10-10', status: 'CLOSED' },
]

export default function AdminPeriodsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-syne font-bold text-text-primary text-2xl">Reporting Periods</h1>
          <p className="text-text-secondary text-sm mt-1">{PERIODS.length} periods configured</p>
        </div>
        <button className="flex items-center gap-2 bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium px-4 py-2 rounded transition-colors duration-120">
          <Plus size={15} strokeWidth={1.5} />
          New Period
        </button>
      </div>

      <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-bg-subtle">
              {['Period', 'Start Date', 'End Date', 'Deadline', 'Status', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERIODS.map((p) => (
              <tr key={p.id} className="border-b border-border hover:bg-bg-subtle transition-colors duration-150">
                <td className="px-4 py-3 text-text-primary text-sm font-medium">{p.name}</td>
                <td className="px-4 py-3 text-text-secondary font-mono text-xs">{p.start}</td>
                <td className="px-4 py-3 text-text-secondary font-mono text-xs">{p.end}</td>
                <td className="px-4 py-3 text-text-secondary font-mono text-xs">{p.deadline}</td>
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
                  {p.status === 'OPEN' ? (
                    <button className="text-xs font-medium text-danger border border-danger px-3 py-1 rounded hover:bg-danger hover:text-white transition-colors duration-120">
                      Close
                    </button>
                  ) : (
                    <button className="text-xs font-medium text-success border border-success px-3 py-1 rounded hover:bg-success hover:text-white transition-colors duration-120">
                      Reopen
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
