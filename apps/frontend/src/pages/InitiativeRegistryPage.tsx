import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { Plus, X, Loader2, ChevronRight, AlertCircle, HelpCircle } from 'lucide-react'
import { initiativesService } from '../services/initiatives.service'
import type { Initiative, InitiativeStatus, RagStatus, CreateInitiativePayload } from '../types/initiatives'
import RegistryTour from '../components/tour/RegistryTour'
import TourButton from '../components/tour/TourButton'

// ── Badges & indicators ───────────────────────────────────────────────────────

const STATUS_STYLE: Record<InitiativeStatus, string> = {
  PIPELINE:     'bg-[#F3F4F6] text-text-secondary',
  ACTIVE:       'bg-[rgba(37,99,235,0.08)] text-info',
  ON_HOLD:      'bg-[rgba(217,119,6,0.08)] text-warning',
  COMPLETED:    'bg-[rgba(5,150,105,0.08)] text-success',
  DISCONTINUED: 'bg-[rgba(220,38,38,0.08)] text-danger',
}

const STATUS_LABEL: Record<InitiativeStatus, string> = {
  PIPELINE: 'Pipeline', ACTIVE: 'Active', ON_HOLD: 'On Hold', COMPLETED: 'Completed', DISCONTINUED: 'Discontinued',
}

const RAG_DOT: Record<RagStatus, string> = {
  ON_TRACK: 'bg-success', AT_RISK: 'bg-warning', DELAYED: 'bg-danger', COMPLETED: 'bg-text-muted',
}

const RAG_LABEL: Record<RagStatus, string> = {
  ON_TRACK: 'On Track', AT_RISK: 'At Risk', DELAYED: 'Delayed', COMPLETED: 'Completed',
}

function StatusBadge({ status }: { status: InitiativeStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wider ${STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  )
}

function RagIndicator({ rag }: { rag: RagStatus }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${RAG_DOT[rag]}`} />
      <span className="text-sm text-text-secondary">{RAG_LABEL[rag]}</span>
    </span>
  )
}

// ── Create drawer ─────────────────────────────────────────────────────────────

const DEPARTMENTS = [
  'D/H Strategic Initiatives',
  'Change Management',
  'Planning & Strategy',
  'Monitoring & Evaluation',
  'Single Window Operations',
]

function CreateDrawer({ onClose, onCreate }: { onClose: () => void; onCreate: (i: Initiative) => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState<CreateInitiativePayload>({
    title: '',
    sponsor: '',
    department_owner: '',
  })

  function set(key: keyof CreateInitiativePayload, value: string) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const created = await initiativesService.create(form)
      onCreate(created)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create initiative')
    } finally {
      setLoading(false)
    }
  }

  return createPortal(
    <>
      <div className="fixed inset-0 bg-black/50 z-30" onClick={onClose} />
      <aside className="fixed inset-y-0 right-0 w-96 bg-bg-surface border-l border-border z-40 flex flex-col animate-fade-in">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h2 className="font-syne font-semibold text-text-primary text-lg">New Initiative</h2>
          <button onClick={onClose} aria-label="Close" className="w-9 h-9 rounded flex items-center justify-center text-text-secondary hover:bg-bg-subtle transition-colors">
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {error && (
            <div className="flex items-start gap-2 p-3 rounded bg-[rgba(220,38,38,0.08)] border border-[rgba(220,38,38,0.2)] text-danger text-sm">
              <AlertCircle size={15} strokeWidth={1.5} className="flex-shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Title</label>
            <input
              required
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="e.g. Enterprise Tax Digitalisation Programme"
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Description</label>
            <textarea
              value={form.description ?? ''}
              onChange={e => set('description', e.target.value)}
              placeholder="Brief summary of the initiative's scope and objectives"
              rows={3}
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none resize-y"
            />
          </div>

          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Sponsor</label>
            <input
              required
              value={form.sponsor}
              onChange={e => set('sponsor', e.target.value)}
              placeholder="e.g. Director General, NRS"
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Department Owner</label>
            <select
              required
              value={form.department_owner}
              onChange={e => set('department_owner', e.target.value)}
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none appearance-none"
            >
              <option value="">Select department…</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Start Date</label>
              <input
                type="date"
                value={form.start_date ?? ''}
                onChange={e => set('start_date', e.target.value)}
                className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Target Date</label>
              <input
                type="date"
                value={form.target_date ?? ''}
                onChange={e => set('target_date', e.target.value)}
                className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium py-2.5 rounded flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
            >
              {loading && <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />}
              {loading ? 'Creating…' : 'Create Initiative'}
            </button>
          </div>
        </form>
      </aside>
    </>,
    document.body,
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────

const STATUS_FILTERS: Array<InitiativeStatus | 'ALL'> = ['ALL', 'PIPELINE', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'DISCONTINUED']

export default function InitiativeRegistryPage() {
  const navigate = useNavigate()
  const [initiatives, setInitiatives] = useState<Initiative[]>([])
  const [loading, setLoading] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState<InitiativeStatus | 'ALL'>('ALL')
  const [search, setSearch] = useState('')
  const [helpOpen, setHelpOpen] = useState(false)
  const [tourOpen, setTourOpen] = useState(false)

  useEffect(() => {
    initiativesService.list()
      .then(setInitiatives)
      .catch(() => setInitiatives(MOCK_INITIATIVES))
      .finally(() => setLoading(false))
  }, [])

  const filtered = initiatives.filter(i => {
    const matchStatus = statusFilter === 'ALL' || i.status === statusFilter
    const matchSearch = search === '' ||
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.sponsor.toLowerCase().includes(search.toLowerCase()) ||
      i.department_owner.toLowerCase().includes(search.toLowerCase())
    return matchStatus && matchSearch
  })

  return (
    <div className="space-y-6 tour-registry-page">
      <RegistryTour run={tourOpen} onFinish={() => setTourOpen(false)} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-syne font-bold text-text-primary text-2xl">D/H Strategic Initiatives</h1>
          <p className="text-text-secondary text-sm mt-1">
            {loading ? 'Loading…' : `${initiatives.length} initiative${initiatives.length !== 1 ? 's' : ''} tracked`}
          </p>
        </div>
        <button
          onClick={() => setDrawerOpen(true)}
          className="tour-registry-new flex items-center gap-2 bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium px-4 py-2 rounded transition-colors"
        >
          <Plus size={15} strokeWidth={1.5} />
          New Initiative
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search initiatives…"
          className="tour-registry-search bg-bg-surface border border-border rounded px-3 py-2 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none w-64"
        />
        <div className="tour-registry-filters flex items-center gap-1">
          {STATUS_FILTERS.map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={[
                'px-3 py-1.5 rounded text-xs font-medium uppercase tracking-wide transition-colors',
                statusFilter === s
                  ? 'bg-accent text-text-inverse'
                  : 'text-text-muted hover:text-text-secondary hover:bg-bg-subtle',
              ].join(' ')}
            >
              {s === 'ALL' ? 'All' : STATUS_LABEL[s]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <TourButton onClick={() => setTourOpen(true)} />
          <button
            onClick={() => setHelpOpen(true)}
            aria-label="Terminology guide"
            className="tour-registry-help w-8 h-8 flex items-center justify-center rounded text-text-muted hover:text-text-secondary hover:bg-bg-subtle transition-colors"
          >
            <HelpCircle size={16} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {helpOpen && createPortal(
        <>
          <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setHelpOpen(false)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-bg-surface border border-border rounded-lg shadow-xl w-full max-w-lg animate-fade-in">
              <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                <h2 className="font-syne font-semibold text-text-primary text-base">Terminology Guide</h2>
                <button onClick={() => setHelpOpen(false)} aria-label="Close" className="w-8 h-8 rounded flex items-center justify-center text-text-secondary hover:bg-bg-subtle transition-colors">
                  <X size={15} strokeWidth={1.5} />
                </button>
              </div>
              <div className="px-6 py-5 space-y-5 overflow-y-auto max-h-[70vh]">
                <section>
                  <h3 className="text-[11px] font-semibold uppercase tracking-widest text-text-muted mb-2">Initiative Status</h3>
                  <dl className="space-y-2">
                    {([
                      ['Pipeline',      'Registered and approved for tracking but not yet started.'],
                      ['Active',        'Currently in execution — work is ongoing.'],
                      ['On Hold',       'Temporarily paused, typically pending a decision or resource.'],
                      ['Completed',     'All deliverables have been met and the initiative is closed.'],
                      ['Discontinued',  'Cancelled before completion — no further action expected.'],
                    ] as [string, string][]).map(([term, def]) => (
                      <div key={term} className="flex gap-3">
                        <dt className="w-28 flex-shrink-0 text-sm font-medium text-text-primary">{term}</dt>
                        <dd className="text-sm text-text-secondary">{def}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
                <section>
                  <h3 className="text-[11px] font-semibold uppercase tracking-widest text-text-muted mb-2">RAG Status</h3>
                  <dl className="space-y-2">
                    {([
                      ['On Track',  'bg-success',      'Progressing to plan — no material issues.'],
                      ['At Risk',   'bg-warning',      'Issues identified that need attention; may impact delivery.'],
                      ['Delayed',   'bg-danger',       'Behind schedule or blocked — intervention required.'],
                      ['Completed', 'bg-text-muted',   'Initiative fully delivered and closed.'],
                    ] as [string, string, string][]).map(([term, dot, def]) => (
                      <div key={term} className="flex items-start gap-3">
                        <dt className="w-28 flex-shrink-0 flex items-center gap-1.5 text-sm font-medium text-text-primary">
                          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${dot}`} />
                          {term}
                        </dt>
                        <dd className="text-sm text-text-secondary">{def}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
                <section>
                  <h3 className="text-[11px] font-semibold uppercase tracking-widest text-text-muted mb-2">Other Fields</h3>
                  <dl className="space-y-2">
                    {([
                      ['Progress %',        'Estimated completion percentage as assessed by the initiative owner.'],
                      ['Sponsor',           'Executive champion accountable for the initiative\'s success and strategic alignment.'],
                      ['Department Owner',  'The T&S department responsible for day-to-day delivery of the initiative.'],
                    ] as [string, string][]).map(([term, def]) => (
                      <div key={term} className="flex gap-3">
                        <dt className="w-28 flex-shrink-0 text-sm font-medium text-text-primary">{term}</dt>
                        <dd className="text-sm text-text-secondary">{def}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              </div>
            </div>
          </div>
        </>,
        document.body,
      )}

      {/* Table */}
      <div className="tour-registry-table bg-bg-surface border border-border rounded-md overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center">
            <Loader2 size={20} strokeWidth={1.5} className="animate-spin text-text-muted" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-text-secondary font-medium text-[15px]">No initiatives found</p>
            <p className="text-text-muted text-sm mt-1">Adjust your filters or create a new initiative.</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-bg-subtle">
                {['Initiative', 'Department', 'Sponsor', 'Status', 'RAG', 'Progress', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(initiative => (
                <tr
                  key={initiative.id}
                  className="border-b border-border hover:bg-bg-subtle transition-colors cursor-pointer"
                  onClick={() => navigate(`/initiatives/${initiative.id}`)}
                >
                  <td className="px-4 py-3">
                    <p className="text-text-primary text-sm font-medium leading-snug max-w-xs truncate">{initiative.title}</p>
                    {initiative.target_date && (
                      <p className="text-text-muted text-xs font-mono mt-0.5">
                        Target: {new Date(initiative.target_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-text-secondary text-sm">{initiative.department_owner}</td>
                  <td className="px-4 py-3 text-text-secondary text-sm">{initiative.sponsor}</td>
                  <td className="px-4 py-3"><StatusBadge status={initiative.status} /></td>
                  <td className="px-4 py-3"><RagIndicator rag={initiative.rag_status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-bg-subtle rounded-full h-1.5 overflow-hidden">
                        <div
                          className="h-full bg-accent rounded-full transition-all"
                          style={{ width: `${initiative.percent_complete}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono text-text-muted w-8">{initiative.percent_complete}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <ChevronRight size={14} strokeWidth={1.5} className="text-text-muted" />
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
          onCreate={created => setInitiatives(prev => [created, ...prev])}
        />
      )}
    </div>
  )
}

// ── Mock data (fallback when API is offline) ──────────────────────────────────

const MOCK_INITIATIVES: Initiative[] = [
  {
    id: '1',
    title: 'Enterprise Tax Digitalisation Programme',
    description: 'End-to-end digitisation of tax filing and payment systems across all 36 states.',
    sponsor: 'Director General, NRS',
    department_owner: 'D/H Strategic Initiatives',
    status: 'ACTIVE',
    rag_status: 'ON_TRACK',
    percent_complete: 62,
    start_date: '2025-01-15',
    target_date: '2026-12-31',
    actual_completion_date: null,
    created_by: { id: '1', full_name: 'Group Director', email: 'gd@nrs.gov.ng' },
    assigned_to: null,
    milestones: [],
    risks: [],
    pilots: [],
    updates: [],
    handover: null,
    created_at: '2025-01-10T08:00:00Z',
    updated_at: '2026-04-15T10:30:00Z',
  },
  {
    id: '2',
    title: 'Taxpayer Education & Awareness Campaign',
    description: 'Nationwide campaign to improve voluntary compliance rates.',
    sponsor: 'Commissioner, Operations',
    department_owner: 'Change Management',
    status: 'ACTIVE',
    rag_status: 'AT_RISK',
    percent_complete: 38,
    start_date: '2025-03-01',
    target_date: '2026-09-30',
    actual_completion_date: null,
    created_by: { id: '1', full_name: 'Group Director' },
    assigned_to: null,
    milestones: [],
    risks: [],
    pilots: [],
    updates: [],
    handover: null,
    created_at: '2025-02-20T09:00:00Z',
    updated_at: '2026-04-10T14:00:00Z',
  },
  {
    id: '3',
    title: 'Single Window Modernisation',
    description: 'Consolidation of all taxpayer-facing services into a unified portal.',
    sponsor: 'Director General, NRS',
    department_owner: 'Single Window Operations',
    status: 'PIPELINE',
    rag_status: 'ON_TRACK',
    percent_complete: 5,
    start_date: null,
    target_date: '2027-06-30',
    actual_completion_date: null,
    created_by: { id: '1', full_name: 'Group Director' },
    assigned_to: null,
    milestones: [],
    risks: [],
    pilots: [],
    updates: [],
    handover: null,
    created_at: '2026-01-05T08:00:00Z',
    updated_at: '2026-04-01T11:00:00Z',
  },
  {
    id: '4',
    title: 'M&E Framework Overhaul',
    description: 'Complete redesign of monitoring and evaluation processes for all departments.',
    sponsor: 'Group Director, T&S',
    department_owner: 'Monitoring & Evaluation',
    status: 'COMPLETED',
    rag_status: 'COMPLETED',
    percent_complete: 100,
    start_date: '2024-06-01',
    target_date: '2025-12-31',
    actual_completion_date: '2025-11-30',
    created_by: { id: '1', full_name: 'Group Director' },
    assigned_to: null,
    milestones: [],
    risks: [],
    pilots: [],
    updates: [],
    handover: null,
    created_at: '2024-05-20T09:00:00Z',
    updated_at: '2025-12-01T15:00:00Z',
  },
]
