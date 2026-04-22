import { useNavigate } from 'react-router-dom'

const QUEUE = [
  { id: 'r1', unit: 'Enterprise Performance Management', dept: 'Monitoring & Evaluation', submitted: '2026-04-18 09:41', awaitingRole: 'DEPT_HEAD' },
  { id: 'r2', unit: 'Event Management',                  dept: 'Planning & Strategy',     submitted: '2026-04-17 14:22', awaitingRole: 'DEPT_HEAD' },
  { id: 'r3', unit: 'Corporate Strategy & Coordination', dept: 'Planning & Strategy',     submitted: '2026-04-19 11:05', awaitingRole: 'GD'        },
]

export default function ReviewQueuePage() {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-syne font-bold text-text-primary text-2xl">Review Queue</h1>
        <p className="text-text-secondary text-sm mt-1">{QUEUE.length} reports awaiting your review</p>
      </div>

      <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-bg-subtle">
              {['Division / Department', 'Submitted', 'Awaiting', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {QUEUE.map((r) => (
              <tr key={r.id} className="border-b border-border hover:bg-bg-subtle transition-colors duration-150">
                <td className="px-4 py-3">
                  <p className="text-text-primary text-sm font-medium">{r.unit}</p>
                  <p className="text-text-muted text-xs mt-0.5">{r.dept}</p>
                </td>
                <td className="px-4 py-3 text-text-muted font-mono text-xs">{r.submitted}</td>
                <td className="px-4 py-3">
                  <span className="text-xs font-medium text-text-secondary bg-bg-subtle px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    {r.awaitingRole.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => navigate(`/reports/${r.id}/review`)}
                    className="text-xs font-medium text-text-inverse bg-accent hover:bg-accent-hover px-3 py-1 rounded transition-colors duration-120"
                  >
                    Review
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
