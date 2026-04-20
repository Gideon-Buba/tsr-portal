import { useState } from 'react'
import { Loader2 } from 'lucide-react'

type Decision = 'APPROVED' | 'RETURNED' | null

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    DRAFT:          'bg-status-draft     text-text-secondary',
    SUBMITTED:      'bg-status-submitted text-info',
    DEPT_REVIEWED:  'bg-status-reviewed  text-success',
    GD_REVIEWED:    'bg-status-reviewed  text-success',
    RETURNED:       'bg-status-returned  text-danger',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wider ${styles[status] ?? styles['DRAFT']}`}>
      {status.replace('_', ' ')}
    </span>
  )
}

function RagDot({ rag }: { rag: 'GREEN' | 'AMBER' | 'RED' }) {
  const color = { GREEN: 'var(--color-rag-green)', AMBER: 'var(--color-rag-amber)', RED: 'var(--color-rag-red)' }
  const label = { GREEN: 'On Track', AMBER: 'At Risk', RED: 'Delayed' }
  return (
    <span className="flex items-center gap-2 text-text-secondary text-sm">
      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color[rag] }} />
      {label[rag]}
    </span>
  )
}

export default function ReviewViewPage() {
  const [decision, setDecision] = useState<Decision>(null)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!decision) return
    setSubmitting(true)
    setTimeout(() => setSubmitting(false), 1500)
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="font-syne font-bold text-text-primary text-2xl">Review Report</h1>
        <p className="text-text-secondary text-sm mt-1">
          Enterprise Performance Management &mdash; Q1 2026
        </p>
      </div>

      <div className="flex gap-6 items-start">

        {/* Report content — 65% */}
        <div className="flex-[65] space-y-5 min-w-0">

          {/* KPI section */}
          <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
            <div className="px-6 py-4 border-b border-border">
              <h2 className="font-syne font-semibold text-text-primary text-[17px]">KPI Performance</h2>
            </div>
            <table className="w-full">
              <thead>
                <tr className="bg-bg-subtle">
                  {['Metric', 'Target', 'Actual', 'Trend', 'RAG'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { metric: 'Tax Filing Compliance Rate', target: '85%', actual: '78.4%', trend: '↑', rag: 'AMBER' as const },
                  { metric: 'Audit Completion Rate',      target: '90%', actual: '93.1%', trend: '↑', rag: 'GREEN' as const },
                  { metric: 'Dispute Resolution Time',    target: '30d', actual: '38d',   trend: '↓', rag: 'RED'   as const },
                ].map((row) => (
                  <tr key={row.metric} className="border-b border-border hover:bg-bg-subtle transition-colors duration-150">
                    <td className="px-4 py-3 text-text-primary text-sm font-medium">{row.metric}</td>
                    <td className="px-4 py-3 text-text-secondary text-sm">{row.target}</td>
                    <td className="px-4 py-3 text-text-primary text-sm font-medium">{row.actual}</td>
                    <td className="px-4 py-3 text-text-secondary text-sm">{row.trend}</td>
                    <td className="px-4 py-3"><RagDot rag={row.rag} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Evaluations section */}
          <div className="bg-bg-surface border border-border rounded-md px-6 py-5">
            <h2 className="font-syne font-semibold text-text-primary text-[17px] mb-4">Evaluations</h2>
            <div className="space-y-4">
              {[
                { name: 'Taxpayer Education Programme 2025', type: 'Impact Evaluation', status: 'Completed', findings: 'Programme reached 1.2M taxpayers. 34% increase in voluntary compliance in target zones observed.' },
                { name: 'Audit Efficiency Review',          type: 'Process Evaluation', status: 'In Progress', findings: 'Preliminary findings indicate 22% reduction in manual processing steps achieved.' },
              ].map((ev) => (
                <div key={ev.name} className="border-b border-border pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-text-primary text-sm font-medium">{ev.name}</p>
                    <span className="text-text-muted text-xs font-mono">{ev.status}</span>
                  </div>
                  <p className="text-text-muted text-xs uppercase tracking-wider mb-1.5">{ev.type}</p>
                  <p className="text-text-secondary text-sm">{ev.findings}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Review panel — 35%, sticky */}
        <aside className="flex-[35] sticky top-6 min-w-0">
          <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <h2 className="font-syne font-semibold text-text-primary text-[17px]">Review</h2>
              <StatusBadge status="SUBMITTED" />
            </div>

            <form onSubmit={handleSubmit} className="px-5 py-5 space-y-5">
              {/* Decision buttons */}
              <div>
                <p className="text-text-secondary text-xs font-medium uppercase tracking-wider mb-3">Decision</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDecision('APPROVED')}
                    className={[
                      'py-2.5 rounded text-sm font-medium border transition-colors duration-120',
                      decision === 'APPROVED'
                        ? 'bg-accent-dim border-accent text-accent'
                        : 'border-border-strong text-text-primary hover:bg-bg-subtle',
                    ].join(' ')}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setDecision('RETURNED')}
                    className={[
                      'py-2.5 rounded text-sm font-medium border transition-colors duration-120',
                      decision === 'RETURNED'
                        ? 'bg-status-returned border-danger text-danger'
                        : 'border-border-strong text-text-primary hover:bg-bg-subtle',
                    ].join(' ')}
                  >
                    Return
                  </button>
                </div>
              </div>

              {/* Comment */}
              <div>
                <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">
                  Comment {decision === 'RETURNED' && <span className="text-danger">*</span>}
                </label>
                <textarea
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add a comment for the submitting officer…"
                  className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none resize-y min-h-[100px]"
                />
              </div>

              <button
                type="submit"
                disabled={!decision || submitting}
                className="w-full bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium py-2.5 rounded flex items-center justify-center gap-2 transition-colors duration-120 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting && <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />}
                {submitting ? 'Submitting…' : 'Submit Review'}
              </button>
            </form>

            {/* Previous reviews */}
            <div className="border-t border-border px-5 py-4">
              <p className="text-text-muted text-xs font-medium uppercase tracking-wider mb-3">Review History</p>
              <p className="text-text-muted text-sm">No previous reviews.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
