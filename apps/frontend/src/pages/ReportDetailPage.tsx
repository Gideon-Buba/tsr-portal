import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'

interface Period     { id: string; name: string; deadline: string }
interface Department { id: string; name: string }
interface Unit       { id: string; name: string }
interface Review     {
  id: string
  reviewer_role: 'DEPT_HEAD' | 'GD'
  decision: 'APPROVED' | 'RETURNED'
  comment: string | null
  created_at: string
}

interface Report {
  id: string
  status: string
  period: Period | undefined
  department: Department | null
  unit: Unit | null
  submitted_at: string | null
  updated_at: string
  reviews: Review[]
}

function authHeaders(json = false): Record<string, string> {
  const h: Record<string, string> = { Authorization: `Bearer ${localStorage.getItem('access_token') ?? ''}` }
  if (json) h['Content-Type'] = 'application/json'
  return h
}

function fmt(d: string) {
  return new Date(d).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

const STATUS_STYLE: Record<string, string> = {
  DRAFT:         'bg-status-draft     text-text-secondary',
  SUBMITTED:     'bg-status-submitted text-info',
  DEPT_REVIEWED: 'bg-status-reviewed  text-success',
  GD_REVIEWED:   'bg-status-reviewed  text-success',
  RETURNED:      'bg-status-returned  text-danger',
}
const STATUS_LABEL: Record<string, string> = {
  DRAFT: 'Draft', SUBMITTED: 'Submitted', DEPT_REVIEWED: 'Dept Reviewed',
  GD_REVIEWED: 'GD Reviewed', RETURNED: 'Returned',
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wider ${STATUS_STYLE[status] ?? 'bg-bg-subtle text-text-muted'}`}>
      {STATUS_LABEL[status] ?? status}
    </span>
  )
}

// ── Submit panel ──────────────────────────────────────────────────────────────

function SubmitPanel({ reportId, onDone }: { reportId: string; onDone: () => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit() {
    setLoading(true)
    setError(null)
    try {
      const r = await fetch(`/api/reports/${reportId}/submit`, {
        method: 'PATCH',
        headers: authHeaders(),
      })
      if (!r.ok) {
        const body = await r.json().catch(() => ({})) as Record<string, unknown>
        throw new Error((body.message as string) ?? `${r.status}`)
      }
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
      <div className="px-5 py-4 border-b border-border">
        <h2 className="font-syne font-semibold text-text-primary text-[17px]">Submit Report</h2>
      </div>
      <div className="px-5 py-5 space-y-4">
        <p className="text-text-secondary text-sm">
          Once submitted, this report will be sent to your department head for review. Make sure all content is complete before submitting.
        </p>
        {error && (
          <div className="flex items-start gap-2 p-3 rounded bg-[rgba(220,38,38,0.08)] border border-[rgba(220,38,38,0.2)] text-danger text-sm">
            <AlertTriangle size={14} strokeWidth={1.5} className="flex-shrink-0 mt-0.5" />
            {error}
          </div>
        )}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium py-2.5 rounded flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
        >
          {loading && <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />}
          {loading ? 'Submitting…' : 'Submit for Review'}
        </button>
      </div>
    </div>
  )
}

// ── Review panel ──────────────────────────────────────────────────────────────

function ReviewPanel({ reportId, onDone }: { reportId: string; onDone: () => void }) {
  const [decision, setDecision] = useState<'APPROVED' | 'RETURNED' | null>(null)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!decision) return
    if (decision === 'RETURNED' && !comment.trim()) {
      setError('A comment is required when returning a report.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const r = await fetch(`/api/reports/${reportId}/reviews`, {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify({ decision, comment: comment.trim() || undefined }),
      })
      if (!r.ok) {
        const body = await r.json().catch(() => ({})) as Record<string, unknown>
        throw new Error((body.message as string) ?? `${r.status}`)
      }
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit review')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
      <div className="px-5 py-4 border-b border-border">
        <h2 className="font-syne font-semibold text-text-primary text-[17px]">Review Decision</h2>
      </div>
      <form onSubmit={handleSubmit} className="px-5 py-5 space-y-5">
        <div>
          <p className="text-text-secondary text-xs font-medium uppercase tracking-wider mb-3">Decision</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDecision('APPROVED')}
              className={[
                'py-2.5 rounded text-sm font-medium border transition-colors duration-120 flex items-center justify-center gap-2',
                decision === 'APPROVED'
                  ? 'bg-[rgba(5,150,105,0.08)] border-success text-success'
                  : 'border-border text-text-primary hover:bg-bg-subtle',
              ].join(' ')}
            >
              <CheckCircle size={14} strokeWidth={1.5} />
              Approve
            </button>
            <button
              type="button"
              onClick={() => setDecision('RETURNED')}
              className={[
                'py-2.5 rounded text-sm font-medium border transition-colors duration-120 flex items-center justify-center gap-2',
                decision === 'RETURNED'
                  ? 'bg-[rgba(220,38,38,0.08)] border-danger text-danger'
                  : 'border-border text-text-primary hover:bg-bg-subtle',
              ].join(' ')}
            >
              <XCircle size={14} strokeWidth={1.5} />
              Return
            </button>
          </div>
        </div>
        <div>
          <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">
            Comment {decision === 'RETURNED' && <span className="text-danger">*</span>}
          </label>
          <textarea
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment for the submitting officer…"
            className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none resize-y min-h-[90px]"
          />
        </div>
        {error && (
          <div className="flex items-start gap-2 p-3 rounded bg-[rgba(220,38,38,0.08)] border border-[rgba(220,38,38,0.2)] text-danger text-sm">
            <AlertTriangle size={14} strokeWidth={1.5} className="flex-shrink-0 mt-0.5" />
            {error}
          </div>
        )}
        <button
          type="submit"
          disabled={!decision || loading}
          className="w-full bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium py-2.5 rounded flex items-center justify-center gap-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading && <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />}
          {loading ? 'Submitting…' : 'Submit Review'}
        </button>
      </form>
    </div>
  )
}

// ── Review history ────────────────────────────────────────────────────────────

function ReviewHistory({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return (
      <div className="bg-bg-surface border border-border rounded-md px-5 py-5">
        <p className="text-text-muted text-xs font-medium uppercase tracking-wider mb-2">Review History</p>
        <p className="text-text-muted text-sm">No reviews yet.</p>
      </div>
    )
  }
  return (
    <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
      <div className="px-5 py-4 border-b border-border">
        <p className="text-text-muted text-xs font-medium uppercase tracking-wider">Review History</p>
      </div>
      <ul className="divide-y divide-border">
        {reviews.map((rv) => (
          <li key={rv.id} className="px-5 py-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-text-primary text-sm font-medium">
                {rv.reviewer_role === 'DEPT_HEAD' ? 'Department Head' : 'Group Director'}
              </span>
              <span className={`text-xs font-medium ${rv.decision === 'APPROVED' ? 'text-success' : 'text-danger'}`}>
                {rv.decision === 'APPROVED' ? '✓ Approved' : '↩ Returned'}
              </span>
            </div>
            {rv.comment && (
              <p className="text-text-secondary text-sm mt-1 italic">"{rv.comment}"</p>
            )}
            <p className="text-text-muted text-xs font-mono mt-1.5">{fmt(rv.created_at)}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getRole(): string {
  try {
    const token = localStorage.getItem('access_token') ?? ''
    return (JSON.parse(atob(token.split('.')[1])) as { role: string }).role
  } catch {
    return ''
  }
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function ReportDetailPage() {
  const { reportId } = useParams<{ reportId: string }>()
  const navigate = useNavigate()
  const [report, setReport] = useState<Report | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  function load() {
    setLoading(true)
    fetch(`/api/reports/${reportId}`, { headers: authHeaders() })
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
        return r.json() as Promise<Report>
      })
      .then(setReport)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load report'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [reportId])

  const role = getRole()
  const canSubmit =
    (report?.status === 'DRAFT' || report?.status === 'RETURNED') &&
    (role === 'UNIT_HEAD' || role === 'DEPT_HEAD')
  const canReview =
    (report?.status === 'SUBMITTED' || report?.status === 'DEPT_REVIEWED') &&
    (role === 'DEPT_HEAD' || role === 'GD')

  if (loading) {
    return (
      <div className="py-24 flex items-center justify-center">
        <Loader2 size={22} strokeWidth={1.5} className="animate-spin text-text-muted" />
      </div>
    )
  }

  if (error || !report) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-2">
        <AlertTriangle size={22} strokeWidth={1.5} className="text-danger" />
        <p className="text-text-secondary font-medium">Could not load report</p>
        <p className="text-text-muted text-sm">{error}</p>
      </div>
    )
  }

  const title = report.unit?.name ?? report.department?.name ?? 'Report'
  const subtitle = report.period?.name ?? '—'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-text-muted text-sm hover:text-text-secondary transition-colors mb-4"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          Back
        </button>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-syne font-bold text-text-primary text-2xl">{title}</h1>
            <p className="text-text-secondary text-sm mt-1">{subtitle}</p>
          </div>
          <StatusBadge status={report.status} />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">

        {/* Left — report info + content placeholder */}
        <div className="col-span-8 space-y-5">

          {/* Metadata card */}
          <div className="bg-bg-surface border border-border rounded-md px-6 py-5">
            <h2 className="font-syne font-semibold text-text-primary text-base mb-4">Report Details</h2>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-4">
              <div>
                <dt className="text-text-muted text-[11px] uppercase tracking-wider font-medium mb-0.5">Period</dt>
                <dd className="text-text-primary text-sm">{report.period?.name ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-text-muted text-[11px] uppercase tracking-wider font-medium mb-0.5">Status</dt>
                <dd><StatusBadge status={report.status} /></dd>
              </div>
              {report.unit && (
                <div>
                  <dt className="text-text-muted text-[11px] uppercase tracking-wider font-medium mb-0.5">Division</dt>
                  <dd className="text-text-primary text-sm">{report.unit.name}</dd>
                </div>
              )}
              {report.department && (
                <div>
                  <dt className="text-text-muted text-[11px] uppercase tracking-wider font-medium mb-0.5">Department</dt>
                  <dd className="text-text-primary text-sm">{report.department.name}</dd>
                </div>
              )}
              {report.submitted_at && (
                <div>
                  <dt className="text-text-muted text-[11px] uppercase tracking-wider font-medium mb-0.5">Submitted</dt>
                  <dd className="text-text-muted text-sm font-mono">{fmt(report.submitted_at)}</dd>
                </div>
              )}
              <div>
                <dt className="text-text-muted text-[11px] uppercase tracking-wider font-medium mb-0.5">Last Updated</dt>
                <dd className="text-text-muted text-sm font-mono">{fmt(report.updated_at)}</dd>
              </div>
            </dl>
          </div>

          {/* Content placeholder — filled when dept content modules are built */}
          <div className="bg-bg-surface border border-border rounded-md px-6 py-12 flex flex-col items-center text-center">
            <div className="w-10 h-10 rounded-md bg-bg-subtle flex items-center justify-center mb-3">
              <Loader2 size={18} strokeWidth={1.5} className="text-text-muted" />
            </div>
            <p className="text-text-secondary text-sm font-medium">Report content not yet available</p>
            <p className="text-text-muted text-sm mt-1">
              Structured content fields (KPIs, activities, deliverables etc.) will appear here once the department module is built.
            </p>
          </div>
        </div>

        {/* Right — actions + review history */}
        <div className="col-span-4 space-y-4">
          {canSubmit && (
            <SubmitPanel reportId={report.id} onDone={load} />
          )}
          {canReview && (
            <ReviewPanel reportId={report.id} onDone={load} />
          )}
          <ReviewHistory reviews={report.reviews} />
        </div>
      </div>
    </div>
  )
}
