import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { ArrowLeft, Loader2, Plus, CheckCircle2, AlertTriangle, Circle, XCircle, HelpCircle, X, ChevronDown } from 'lucide-react'
import DetailTour from '../components/tour/DetailTour'
import TourButton from '../components/tour/TourButton'
import { initiativesService } from '../services/initiatives.service'
import type {
  Initiative,
  InitiativeStatus,
  RagStatus,
  MilestoneStatus,
  RiskSeverity,
  RiskStatus,
  PilotStatus,
} from '../types/initiatives'

// ── Shared badge/indicator helpers ────────────────────────────────────────────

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
const SEVERITY_STYLE: Record<RiskSeverity, string> = {
  LOW: 'text-success', MEDIUM: 'text-warning', HIGH: 'text-danger', CRITICAL: 'text-danger font-bold',
}
const RISK_STATUS_STYLE: Record<RiskStatus, string> = {
  OPEN: 'bg-[rgba(220,38,38,0.08)] text-danger',
  MITIGATED: 'bg-[rgba(5,150,105,0.08)] text-success',
  ESCALATED: 'bg-[rgba(217,119,6,0.08)] text-warning',
}
const MILESTONE_ICON: Record<MilestoneStatus, React.ReactNode> = {
  PENDING:   <Circle size={15} strokeWidth={1.5} className="text-text-muted" />,
  COMPLETED: <CheckCircle2 size={15} strokeWidth={1.5} className="text-success" />,
  MISSED:    <XCircle size={15} strokeWidth={1.5} className="text-danger" />,
}
const PILOT_STATUS_STYLE: Record<PilotStatus, string> = {
  PLANNED:      'bg-[#F3F4F6] text-text-secondary',
  IN_PROGRESS:  'bg-[rgba(37,99,235,0.08)] text-info',
  EVALUATING:   'bg-[rgba(217,119,6,0.08)] text-warning',
  SCALED:       'bg-[rgba(5,150,105,0.08)] text-success',
  DISCONTINUED: 'bg-[rgba(220,38,38,0.08)] text-danger',
}

// ── Tab help content ─────────────────────────────────────────────────────────

type HelpEntry = { term: string; dot?: string; def: string }
type HelpSection = { heading: string; entries: HelpEntry[] }

const TAB_HELP: Record<string, { title: string; sections: HelpSection[] }> = {
  overview: {
    title: 'Overview',
    sections: [
      {
        heading: 'Key Fields',
        entries: [
          { term: 'Sponsor',       def: 'Executive champion accountable for the initiative\'s success and strategic alignment.' },
          { term: 'Department',    def: 'The T&S department responsible for day-to-day delivery.' },
          { term: 'Assigned To',   def: 'The individual directly managing and driving the initiative.' },
          { term: 'Progress %',    def: 'Estimated completion percentage as assessed by the initiative owner.' },
        ],
      },
      {
        heading: 'RAG Status',
        entries: [
          { term: 'On Track',  dot: 'bg-success',    def: 'Progressing to plan — no material issues.' },
          { term: 'At Risk',   dot: 'bg-warning',    def: 'Issues identified that need attention; may impact delivery.' },
          { term: 'Delayed',   dot: 'bg-danger',     def: 'Behind schedule or blocked — intervention required.' },
          { term: 'Completed', dot: 'bg-text-muted', def: 'Fully delivered and closed.' },
        ],
      },
    ],
  },
  milestones: {
    title: 'Milestones',
    sections: [
      {
        heading: 'What are Milestones?',
        entries: [
          { term: 'Milestone', def: 'A discrete, time-bound deliverable or checkpoint that marks meaningful progress toward the initiative\'s goal.' },
        ],
      },
      {
        heading: 'Milestone Status',
        entries: [
          { term: 'Pending',   def: 'Not yet started or still in progress — the default state when created.' },
          { term: 'Completed', def: 'The deliverable has been met and verified.' },
          { term: 'Missed',    def: 'The due date passed without the deliverable being met.' },
        ],
      },
    ],
  },
  risks: {
    title: 'Risks',
    sections: [
      {
        heading: 'What is a Risk?',
        entries: [
          { term: 'Risk', def: 'Any threat or uncertainty that could prevent the initiative from being delivered on time, within scope, or to the required quality.' },
        ],
      },
      {
        heading: 'Severity',
        entries: [
          { term: 'Low',      def: 'Minor impact — manageable within normal operations.' },
          { term: 'Medium',   def: 'Moderate impact — requires monitoring and a mitigation plan.' },
          { term: 'High',     def: 'Significant impact — escalation and active mitigation needed.' },
          { term: 'Critical', def: 'Existential threat to delivery — immediate action and executive attention required.' },
        ],
      },
      {
        heading: 'Risk Status',
        entries: [
          { term: 'Open',      def: 'Active risk — mitigation not yet in place or insufficient.' },
          { term: 'Mitigated', def: 'Controls have been applied and the risk is under management.' },
          { term: 'Escalated', def: 'Risk has been elevated to a higher authority for resolution.' },
        ],
      },
    ],
  },
  pilots: {
    title: 'Pilots',
    sections: [
      {
        heading: 'What is a Pilot?',
        entries: [
          { term: 'Pilot', def: 'A controlled, small-scale test run of the initiative in a limited environment before full national rollout — used to validate assumptions and surface implementation issues early.' },
        ],
      },
      {
        heading: 'Pilot Status',
        entries: [
          { term: 'Planned',      def: 'Approved and scheduled but not yet started.' },
          { term: 'In Progress',  def: 'Currently running — data is being collected.' },
          { term: 'Evaluating',   def: 'Pilot is complete; results are being analysed before a go/no-go decision.' },
          { term: 'Scaled',       def: 'Pilot was successful and has been approved for full rollout.' },
          { term: 'Discontinued', def: 'Pilot was stopped before completion or not taken forward.' },
        ],
      },
    ],
  },
  updates: {
    title: 'Updates',
    sections: [
      {
        heading: 'What are Updates?',
        entries: [
          { term: 'Update', def: 'A narrative progress note posted by the initiative owner or reviewer — a running log of key developments, blockers, and decisions. Updates are timestamped and cannot be edited after posting.' },
        ],
      },
      {
        heading: 'When to post',
        entries: [
          { term: 'Regular cadence', def: 'Post at least once per reporting period to maintain an accurate audit trail.' },
          { term: 'Event-driven',    def: 'Also post when a significant event occurs — milestone hit, risk escalated, scope change approved.' },
        ],
      },
    ],
  },
  handover: {
    title: 'Handover',
    sections: [
      {
        heading: 'What is a Handover?',
        entries: [
          { term: 'Handover', def: 'The formal transfer of an initiative from D/H Strategic Initiatives to the receiving operational department. Marks the transition from project delivery to business-as-usual operations.' },
        ],
      },
      {
        heading: 'Handover Status',
        entries: [
          { term: 'Pending',   def: 'Handover record created but not yet signed off by an authorised reviewer.' },
          { term: 'Completed', def: 'Handover signed off — the receiving department has formally accepted ownership.' },
        ],
      },
      {
        heading: 'Fields',
        entries: [
          { term: 'Receiving Dept', def: 'The T&S department (or external entity) that will own ongoing operations after handover.' },
          { term: 'Handover Date',  def: 'The agreed date on which ownership is formally transferred.' },
          { term: 'Sign Off',       def: 'Acknowledgement by a GD or authorised reviewer that the handover is complete and accepted.' },
        ],
      },
    ],
  },
}

function TabHelpModal({ tabKey, onClose }: { tabKey: string; onClose: () => void }) {
  const help = TAB_HELP[tabKey]
  if (!help) return null

  return createPortal(
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-bg-surface border border-border rounded-lg shadow-xl w-full max-w-lg animate-fade-in">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <h2 className="font-syne font-semibold text-text-primary text-base">{help.title} — Terminology</h2>
            <button onClick={onClose} aria-label="Close" className="w-8 h-8 rounded flex items-center justify-center text-text-secondary hover:bg-bg-subtle transition-colors">
              <X size={15} strokeWidth={1.5} />
            </button>
          </div>
          <div className="px-6 py-5 space-y-5 overflow-y-auto max-h-[70vh]">
            {help.sections.map(section => (
              <section key={section.heading}>
                <h3 className="text-[11px] font-semibold uppercase tracking-widest text-text-muted mb-2">{section.heading}</h3>
                <dl className="space-y-2">
                  {section.entries.map(({ term, dot, def }) => (
                    <div key={term} className="flex gap-3">
                      <dt className="w-28 flex-shrink-0 flex items-center gap-1.5 text-sm font-medium text-text-primary">
                        {dot && <span className={`w-2 h-2 rounded-full flex-shrink-0 ${dot}`} />}
                        {term}
                      </dt>
                      <dd className="text-sm text-text-secondary">{def}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>,
    document.body,
  )
}

// ── Tab definitions ───────────────────────────────────────────────────────────

type TabKey = 'overview' | 'milestones' | 'risks' | 'pilots' | 'updates' | 'handover'
const TABS: Array<{ key: TabKey; label: string }> = [
  { key: 'overview',   label: 'Overview' },
  { key: 'milestones', label: 'Milestones' },
  { key: 'risks',      label: 'Risks' },
  { key: 'pilots',     label: 'Pilots' },
  { key: 'updates',    label: 'Updates' },
  { key: 'handover',   label: 'Handover' },
]

// ── Tab content components ────────────────────────────────────────────────────

function OverviewTab({ initiative }: { initiative: Initiative }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-bg-surface border border-border rounded-md p-5">
          <p className="text-[11px] font-medium uppercase tracking-widest text-text-muted mb-3">Details</p>
          <dl className="space-y-3">
            {[
              ['Sponsor', initiative.sponsor],
              ['Department', initiative.department_owner],
              ['Assigned To', initiative.assigned_to?.full_name ?? '—'],
              ['Created By', initiative.created_by.full_name],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4">
                <dt className="text-text-muted text-sm">{label}</dt>
                <dd className="text-text-primary text-sm font-medium text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="bg-bg-surface border border-border rounded-md p-5">
          <p className="text-[11px] font-medium uppercase tracking-widest text-text-muted mb-3">Timeline</p>
          <dl className="space-y-3">
            {[
              ['Start Date', initiative.start_date ? new Date(initiative.start_date).toLocaleDateString('en-GB') : '—'],
              ['Target Date', initiative.target_date ? new Date(initiative.target_date).toLocaleDateString('en-GB') : '—'],
              ['Completion', initiative.actual_completion_date ? new Date(initiative.actual_completion_date).toLocaleDateString('en-GB') : '—'],
              ['Last Updated', new Date(initiative.updated_at).toLocaleDateString('en-GB')],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4">
                <dt className="text-text-muted text-sm">{label}</dt>
                <dd className="text-text-primary text-sm font-medium font-mono">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      {initiative.description && (
        <div className="bg-bg-surface border border-border rounded-md p-5">
          <p className="text-[11px] font-medium uppercase tracking-widest text-text-muted mb-2">Description</p>
          <p className="text-text-secondary text-sm leading-relaxed">{initiative.description}</p>
        </div>
      )}
    </div>
  )
}

function MilestonesTab({ initiative, onRefresh }: { initiative: Initiative; onRefresh: () => void }) {
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ title: '', due_date: '', notes: '' })
  const [loading, setLoading] = useState(false)
  const [optimistic, setOptimistic] = useState<Record<string, MilestoneStatus>>({})

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await initiativesService.addMilestone(initiative.id, form)
      setForm({ title: '', due_date: '', notes: '' })
      setAdding(false)
      onRefresh()
    } finally {
      setLoading(false)
    }
  }

  async function toggleStatus(milestoneId: string, current: MilestoneStatus) {
    const next: MilestoneStatus = current === 'COMPLETED' ? 'PENDING' : 'COMPLETED'
    setOptimistic(prev => ({ ...prev, [milestoneId]: next }))
    try {
      await initiativesService.updateMilestone(milestoneId, { status: next })
      onRefresh()
    } catch {
      setOptimistic(prev => ({ ...prev, [milestoneId]: current }))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setAdding(true)} className="flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover transition-colors">
          <Plus size={14} strokeWidth={1.5} /> Add Milestone
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="bg-bg-surface border border-border rounded-md p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1">Title</label>
              <input
                required
                value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text-primary text-sm focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1">Due Date</label>
              <input
                type="date"
                required
                value={form.due_date}
                onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))}
                className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text-primary text-sm focus:border-accent focus:outline-none"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="submit" disabled={loading} className="bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium px-4 py-1.5 rounded flex items-center gap-1.5 transition-colors disabled:opacity-70">
              {loading && <Loader2 size={12} className="animate-spin" />}
              Add
            </button>
            <button type="button" onClick={() => setAdding(false)} className="text-text-muted text-sm hover:text-text-secondary">Cancel</button>
          </div>
        </form>
      )}

      {initiative.milestones.length === 0 && !adding ? (
        <div className="py-12 text-center">
          <p className="text-text-secondary font-medium text-[15px]">No milestones yet</p>
          <p className="text-text-muted text-sm mt-1">Add milestones to track key deliverables.</p>
        </div>
      ) : (
        <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
          {initiative.milestones.map((m, idx) => {
            const status = optimistic[m.id] ?? m.status
            return (
              <div key={m.id} className={`flex items-center gap-4 px-4 py-3 ${idx < initiative.milestones.length - 1 ? 'border-b border-border' : ''}`}>
                <button onClick={() => void toggleStatus(m.id, m.status)} className="flex-shrink-0 hover:opacity-70 transition-opacity">
                  {MILESTONE_ICON[status]}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium transition-colors ${status === 'COMPLETED' ? 'line-through text-text-muted' : 'text-text-primary'}`}>{m.title}</p>
                  {m.notes && <p className="text-xs text-text-muted mt-0.5">{m.notes}</p>}
                </div>
                <span className="text-xs font-mono text-text-muted flex-shrink-0">
                  {new Date(m.due_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function RisksTab({ initiative, onRefresh }: { initiative: Initiative; onRefresh: () => void }) {
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ description: '', severity: 'MEDIUM' as RiskSeverity, mitigation: '' })
  const [loading, setLoading] = useState(false)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await initiativesService.addRisk(initiative.id, form)
      setForm({ description: '', severity: 'MEDIUM', mitigation: '' })
      setAdding(false)
      onRefresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setAdding(true)} className="flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover transition-colors">
          <Plus size={14} strokeWidth={1.5} /> Log Risk
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="bg-bg-surface border border-border rounded-md p-4 space-y-3">
          <div>
            <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1">Description</label>
            <textarea
              required
              value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              rows={2}
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text-primary text-sm focus:border-accent focus:outline-none resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1">Severity</label>
              <select
                value={form.severity}
                onChange={e => setForm(p => ({ ...p, severity: e.target.value as RiskSeverity }))}
                className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text-primary text-sm focus:border-accent focus:outline-none appearance-none"
              >
                {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as RiskSeverity[]).map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1">Mitigation</label>
              <input
                value={form.mitigation}
                onChange={e => setForm(p => ({ ...p, mitigation: e.target.value }))}
                placeholder="Optional"
                className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text-primary text-sm focus:border-accent focus:outline-none"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="submit" disabled={loading} className="bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium px-4 py-1.5 rounded flex items-center gap-1.5 transition-colors disabled:opacity-70">
              {loading && <Loader2 size={12} className="animate-spin" />}
              Log Risk
            </button>
            <button type="button" onClick={() => setAdding(false)} className="text-text-muted text-sm hover:text-text-secondary">Cancel</button>
          </div>
        </form>
      )}

      {initiative.risks.length === 0 && !adding ? (
        <div className="py-12 text-center">
          <p className="text-text-secondary font-medium text-[15px]">No risks logged</p>
          <p className="text-text-muted text-sm mt-1">Log risks to maintain an active risk register.</p>
        </div>
      ) : (
        <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-bg-subtle">
                {['Description', 'Severity', 'Status', 'Mitigation', 'Raised By'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {initiative.risks.map((r, idx) => (
                <tr key={r.id} className={idx < initiative.risks.length - 1 ? 'border-b border-border' : ''}>
                  <td className="px-4 py-3 text-text-primary text-sm max-w-xs">{r.description}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium ${SEVERITY_STYLE[r.severity]}`}>{r.severity}</span>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={r.status}
                      onChange={async e => {
                        await initiativesService.updateRisk(r.id, { status: e.target.value as RiskStatus })
                        onRefresh()
                      }}
                      className={`text-[11px] font-medium uppercase tracking-wider px-2.5 py-0.5 rounded-full border-0 cursor-pointer focus:outline-none focus:ring-1 focus:ring-accent ${RISK_STATUS_STYLE[r.status]}`}
                    >
                      <option value="OPEN">Open</option>
                      <option value="MITIGATED">Mitigated</option>
                      <option value="ESCALATED">Escalated</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-text-secondary text-sm">{r.mitigation ?? '—'}</td>
                  <td className="px-4 py-3 text-text-muted text-sm">{r.raised_by.full_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function PilotsTab({ initiative, onRefresh }: { initiative: Initiative; onRefresh: () => void }) {
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ title: '', objective: '', start_date: '', end_date: '', status: 'PLANNED' as PilotStatus })
  const [loading, setLoading] = useState(false)
  const [expandedPilot, setExpandedPilot] = useState<string | null>(null)
  const [outcomeText, setOutcomeText] = useState<Record<string, string>>({})

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await initiativesService.addPilot(initiative.id, form)
      setForm({ title: '', objective: '', start_date: '', end_date: '', status: 'PLANNED' })
      setAdding(false)
      onRefresh()
    } finally {
      setLoading(false)
    }
  }

  async function handlePilotUpdate(pilotId: string, patch: { status?: PilotStatus; outcome_summary?: string }) {
    await initiativesService.updatePilot(pilotId, patch)
    onRefresh()
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setAdding(true)} className="flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover transition-colors">
          <Plus size={14} strokeWidth={1.5} /> Add Pilot
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="bg-bg-surface border border-border rounded-md p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1">Title</label>
              <input required value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text-primary text-sm focus:border-accent focus:outline-none" />
            </div>
            <div>
              <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1">Objective</label>
              <input required value={form.objective} onChange={e => setForm(p => ({ ...p, objective: e.target.value }))} className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text-primary text-sm focus:border-accent focus:outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1">Start Date</label>
              <input type="date" value={form.start_date} onChange={e => setForm(p => ({ ...p, start_date: e.target.value }))} className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text-primary text-sm focus:border-accent focus:outline-none" />
            </div>
            <div>
              <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1">End Date</label>
              <input type="date" value={form.end_date} onChange={e => setForm(p => ({ ...p, end_date: e.target.value }))} className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text-primary text-sm focus:border-accent focus:outline-none" />
            </div>
            <div>
              <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1">Status</label>
              <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value as PilotStatus }))} className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text-primary text-sm focus:border-accent focus:outline-none appearance-none">
                <option value="PLANNED">Planned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="EVALUATING">Evaluating</option>
                <option value="SCALED">Scaled</option>
                <option value="DISCONTINUED">Discontinued</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="submit" disabled={loading} className="bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium px-4 py-1.5 rounded flex items-center gap-1.5 transition-colors disabled:opacity-70">
              {loading && <Loader2 size={12} className="animate-spin" />} Add
            </button>
            <button type="button" onClick={() => setAdding(false)} className="text-text-muted text-sm hover:text-text-secondary">Cancel</button>
          </div>
        </form>
      )}

      {initiative.pilots.length === 0 && !adding ? (
        <div className="py-12 text-center">
          <p className="text-text-secondary font-medium text-[15px]">No pilots recorded</p>
          <p className="text-text-muted text-sm mt-1">Track pilot programmes before full-scale deployment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {initiative.pilots.map(p => (
            <div key={p.id} className="bg-bg-surface border border-border rounded-md p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-text-primary text-sm font-medium">{p.title}</p>
                <select
                  value={p.status}
                  onChange={e => void handlePilotUpdate(p.id, { status: e.target.value as PilotStatus })}
                  className={`text-[10px] font-medium uppercase tracking-wide px-2 py-0.5 rounded-full border-0 cursor-pointer focus:outline-none focus:ring-1 focus:ring-accent flex-shrink-0 ${PILOT_STATUS_STYLE[p.status]}`}
                >
                  <option value="PLANNED">Planned</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="EVALUATING">Evaluating</option>
                  <option value="SCALED">Scaled</option>
                  <option value="DISCONTINUED">Discontinued</option>
                </select>
              </div>
              <p className="text-text-muted text-xs leading-relaxed">{p.objective}</p>
              {(p.start_date || p.end_date) && (
                <p className="text-text-muted text-xs font-mono">
                  {p.start_date ? new Date(p.start_date).toLocaleDateString('en-GB') : '?'} → {p.end_date ? new Date(p.end_date).toLocaleDateString('en-GB') : 'Ongoing'}
                </p>
              )}
              {p.outcome_summary && expandedPilot !== p.id && (
                <p className="text-text-secondary text-xs leading-relaxed border-t border-border pt-2">{p.outcome_summary}</p>
              )}
              {expandedPilot === p.id ? (
                <div className="border-t border-border pt-2 space-y-2">
                  <textarea
                    rows={3}
                    value={outcomeText[p.id] ?? p.outcome_summary ?? ''}
                    onChange={e => setOutcomeText(prev => ({ ...prev, [p.id]: e.target.value }))}
                    placeholder="Summarise the pilot outcome…"
                    className="w-full bg-bg-elevated border border-border rounded px-3 py-2 text-text-primary text-xs focus:border-accent focus:outline-none resize-none"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        await handlePilotUpdate(p.id, { outcome_summary: outcomeText[p.id] ?? '' })
                        setExpandedPilot(null)
                      }}
                      className="bg-accent hover:bg-accent-hover text-text-inverse text-xs font-medium px-3 py-1 rounded transition-colors"
                    >
                      Save
                    </button>
                    <button onClick={() => setExpandedPilot(null)} className="text-text-muted text-xs hover:text-text-secondary">Cancel</button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setOutcomeText(prev => ({ ...prev, [p.id]: p.outcome_summary ?? '' }))
                    setExpandedPilot(p.id)
                  }}
                  className="text-[11px] text-accent hover:text-accent-hover font-medium transition-colors"
                >
                  {p.outcome_summary ? 'Edit outcome' : '+ Add outcome'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function UpdatesTab({ initiative, onRefresh }: { initiative: Initiative; onRefresh: () => void }) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  async function handlePost(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim()) return
    setLoading(true)
    try {
      await initiativesService.postUpdate(initiative.id, content)
      setContent('')
      onRefresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handlePost} className="bg-bg-surface border border-border rounded-md p-4 space-y-3">
        <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1">Post an Update</label>
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="What's the current status? Any blockers or key developments?"
          rows={3}
          className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none resize-none"
        />
        <button
          type="submit"
          disabled={loading || !content.trim()}
          className="bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium px-4 py-2 rounded flex items-center gap-1.5 transition-colors disabled:opacity-70"
        >
          {loading && <Loader2 size={12} className="animate-spin" />}
          Post Update
        </button>
      </form>

      {initiative.updates.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-text-muted text-sm">No updates posted yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {initiative.updates.map(u => (
            <div key={u.id} className="bg-bg-surface border border-border rounded-md p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-text-primary text-sm font-medium">{u.posted_by.full_name}</p>
                <p className="text-text-muted text-xs font-mono">
                  {new Date(u.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </p>
              </div>
              <p className="text-text-secondary text-sm leading-relaxed">{u.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const TS_DEPARTMENTS = [
  'D/H Strategic Initiatives',
  'Change Management',
  'Planning & Strategy',
  'Monitoring & Evaluation',
  'Single Window Operations',
]

function HandoverTab({ initiative, onRefresh }: { initiative: Initiative; onRefresh: () => void }) {
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ receiving_department: '', handover_date: '', notes: '' })
  const [isOther, setIsOther] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await initiativesService.createHandover(initiative.id, form)
      setAdding(false)
      onRefresh()
    } finally {
      setLoading(false)
    }
  }

  async function handleSignOff() {
    if (!initiative.handover) return
    await initiativesService.signOffHandover(initiative.handover.id)
    onRefresh()
  }

  if (!initiative.handover && !adding) {
    return (
      <div className="py-12 text-center space-y-3">
        <AlertTriangle size={20} strokeWidth={1.5} className="text-text-muted mx-auto" />
        <p className="text-text-secondary font-medium text-[15px]">No handover record</p>
        <p className="text-text-muted text-sm">Create a handover record when this initiative is ready for transfer.</p>
        <button
          onClick={() => setAdding(true)}
          className="inline-flex items-center gap-1.5 bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium px-4 py-2 rounded transition-colors"
        >
          <Plus size={14} strokeWidth={1.5} /> Create Handover
        </button>
      </div>
    )
  }

  if (adding) {
    return (
      <form onSubmit={handleCreate} className="bg-bg-surface border border-border rounded-md p-5 space-y-4 max-w-lg">
        <p className="font-syne font-semibold text-text-primary">Handover Details</p>
        <div>
          <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Receiving Department</label>
          <select
            required={!isOther}
            value={isOther ? 'OTHER' : form.receiving_department}
            onChange={e => {
              if (e.target.value === 'OTHER') {
                setIsOther(true)
                setForm(p => ({ ...p, receiving_department: '' }))
              } else {
                setIsOther(false)
                setForm(p => ({ ...p, receiving_department: e.target.value }))
              }
            }}
            className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none appearance-none"
          >
            <option value="">Select department…</option>
            {TS_DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            <option value="OTHER">Other (outside T&S)…</option>
          </select>
          {isOther && (
            <input
              required
              autoFocus
              value={form.receiving_department}
              onChange={e => setForm(p => ({ ...p, receiving_department: e.target.value }))}
              placeholder="e.g. IT Directorate, FIRS, Lagos IRS…"
              className="w-full mt-2 bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none"
            />
          )}
        </div>
        <div>
          <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Handover Date</label>
          <input type="date" required value={form.handover_date} onChange={e => setForm(p => ({ ...p, handover_date: e.target.value }))} className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none" />
        </div>
        <div>
          <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">Notes</label>
          <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} rows={3} className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none resize-none" />
        </div>
        <div className="flex gap-2">
          <button type="submit" disabled={loading} className="bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium px-4 py-2 rounded flex items-center gap-1.5 transition-colors disabled:opacity-70">
            {loading && <Loader2 size={12} className="animate-spin" />} Create
          </button>
          <button type="button" onClick={() => setAdding(false)} className="border border-border-strong text-text-primary text-sm font-medium px-4 py-2 rounded hover:bg-bg-subtle transition-colors">Cancel</button>
        </div>
      </form>
    )
  }

  const h = initiative.handover!
  return (
    <div className="max-w-lg space-y-4">
      <div className="bg-bg-surface border border-border rounded-md p-5 space-y-3">
        <div className="flex items-center justify-between">
          <p className="font-syne font-semibold text-text-primary">Handover Record</p>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wider ${h.status === 'COMPLETED' ? 'bg-[rgba(5,150,105,0.08)] text-success' : 'bg-[rgba(217,119,6,0.08)] text-warning'}`}>
            {h.status}
          </span>
        </div>
        {[
          ['To', h.receiving_department],
          ['Date', new Date(h.handover_date).toLocaleDateString('en-GB')],
          ['Signed Off By', h.signed_off_by?.full_name ?? 'Pending'],
        ].map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-4">
            <dt className="text-text-muted text-sm">{label}</dt>
            <dd className="text-text-primary text-sm font-medium">{value}</dd>
          </div>
        ))}
        {h.notes && <p className="text-text-secondary text-sm border-t border-border pt-3">{h.notes}</p>}
      </div>
      {h.status === 'PENDING' && (
        <button onClick={() => void handleSignOff()} className="flex items-center gap-2 bg-success text-white text-sm font-medium px-4 py-2 rounded transition-colors hover:opacity-90">
          <CheckCircle2 size={14} strokeWidth={1.5} /> Sign Off Handover
        </button>
      )}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function InitiativeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [initiative, setInitiative] = useState<Initiative | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<TabKey>('overview')
  const [helpTab, setHelpTab] = useState<string | null>(null)
  const [optStatus, setOptStatus] = useState<InitiativeStatus | null>(null)
  const [optRag, setOptRag] = useState<RagStatus | null>(null)
  const [optProgress, setOptProgress] = useState<number | null>(null)
  const [tourOpen, setTourOpen] = useState(false)

  async function load() {
    if (!id) return
    try {
      const data = await initiativesService.get(id)
      setInitiative(data)
    } catch {
      // keep null
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 size={20} strokeWidth={1.5} className="animate-spin text-text-muted" />
      </div>
    )
  }

  if (!initiative) {
    return (
      <div className="py-32 text-center">
        <p className="text-text-secondary font-medium text-[15px]">Initiative not found</p>
        <button onClick={() => navigate('/initiatives')} className="mt-4 text-accent text-sm hover:underline">Back to registry</button>
      </div>
    )
  }

  return (
    <div className="space-y-0">
      <DetailTour run={tourOpen} onFinish={() => setTourOpen(false)} />

      {/* Back + tour trigger */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={() => navigate('/initiatives')}
          className="flex items-center gap-1.5 text-text-muted text-sm hover:text-text-secondary transition-colors"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          D/H Strategic Initiatives
        </button>
        <TourButton onClick={() => setTourOpen(true)} />
      </div>

      {/* Header block */}
      <div className="tour-detail-header bg-bg-surface border border-border rounded-md p-6 mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h1 className="font-syne font-bold text-text-primary text-2xl leading-tight">{initiative.title}</h1>
          {/* Status selector */}
          <select
            value={optStatus ?? initiative.status}
            onChange={async e => {
              const next = e.target.value as InitiativeStatus
              const prev = initiative.status
              setOptStatus(next)
              try {
                await initiativesService.update(initiative.id, { status: next })
                void load()
              } catch {
                setOptStatus(prev)
              }
            }}
            className={`tour-detail-status text-[11px] font-medium uppercase tracking-wider px-3 py-1 rounded-full border-0 cursor-pointer focus:outline-none focus:ring-1 focus:ring-accent flex-shrink-0 ${STATUS_STYLE[optStatus ?? initiative.status]}`}
          >
            {(Object.keys(STATUS_LABEL) as InitiativeStatus[]).map(s => (
              <option key={s} value={s}>{STATUS_LABEL[s]}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 flex-wrap text-text-muted text-sm mt-1">
          <span>{initiative.department_owner}</span>
          <span>·</span>
          <span>Sponsor: {initiative.sponsor}</span>
        </div>

        {/* Editable controls row */}
        <div className="mt-5 flex items-end gap-4 flex-wrap">

          {/* RAG */}
          <div className="tour-detail-rag flex flex-col gap-1.5">
            <p className="text-[11px] font-medium uppercase tracking-widest text-text-muted">RAG Status</p>
            <div className="relative">
              <span className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full pointer-events-none ${RAG_DOT[optRag ?? initiative.rag_status]}`} />
              <select
                value={optRag ?? initiative.rag_status}
                onChange={async e => {
                  const next = e.target.value as RagStatus
                  const prev = initiative.rag_status
                  setOptRag(next)
                  try {
                    await initiativesService.updateRag(initiative.id, next)
                    void load()
                  } catch {
                    setOptRag(prev)
                  }
                }}
                className="pl-7 pr-8 py-1.5 text-sm text-text-primary bg-bg-subtle border border-border rounded cursor-pointer focus:outline-none focus:border-accent appearance-none"
              >
                {(Object.keys(RAG_LABEL) as RagStatus[]).map(r => (
                  <option key={r} value={r}>{RAG_LABEL[r]}</option>
                ))}
              </select>
              <ChevronDown size={12} strokeWidth={1.5} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            </div>
          </div>

          {/* Progress */}
          <div className="tour-detail-progress flex flex-col gap-1.5">
            <p className="text-[11px] font-medium uppercase tracking-widest text-text-muted">Progress</p>
            <form
              onSubmit={async e => {
                e.preventDefault()
                const val = Number((e.currentTarget.elements.namedItem('pct') as HTMLInputElement).value)
                if (val >= 0 && val <= 100) {
                  const prev = initiative.percent_complete
                  setOptProgress(val)
                  try {
                    await initiativesService.updateProgress(initiative.id, val)
                    void load()
                  } catch {
                    setOptProgress(prev)
                  }
                }
              }}
              className="flex items-center gap-2"
            >
              <input
                name="pct"
                type="number"
                min={0}
                max={100}
                defaultValue={initiative.percent_complete}
                key={initiative.percent_complete}
                className="w-20 text-sm font-mono text-text-primary bg-bg-subtle border border-border rounded px-3 py-1.5 focus:border-accent focus:outline-none"
              />
              <span className="text-sm text-text-muted">%</span>
              <button type="submit" className="text-sm font-medium text-text-inverse bg-accent hover:bg-accent-hover px-3 py-1.5 rounded transition-colors">
                Update
              </button>
            </form>
          </div>

        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="w-full bg-bg-subtle rounded-full h-1.5 overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-300"
              style={{ width: `${optProgress ?? initiative.percent_complete}%` }}
            />
          </div>
          <p className="text-xs font-mono text-text-muted mt-1 text-right">{optProgress ?? initiative.percent_complete}%</p>
        </div>
      </div>

      {/* Tab strip */}
      <div className="tour-detail-tabs border-b border-border mb-6 flex items-center gap-0">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={[
              `tour-detail-tab-${tab.key}`,
              'flex items-center gap-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors',
              activeTab === tab.key
                ? 'border-accent text-text-primary'
                : 'border-transparent text-text-muted hover:text-text-secondary',
            ].join(' ')}
          >
            {tab.label}
            {tab.key === 'milestones' && initiative.milestones.length > 0 && (
              <span className="text-xs text-text-muted">({initiative.milestones.length})</span>
            )}
            {tab.key === 'risks' && initiative.risks.length > 0 && (
              <span className="text-xs text-text-muted">({initiative.risks.length})</span>
            )}
            <span
              role="button"
              aria-label={`Help for ${tab.label}`}
              onClick={e => { e.stopPropagation(); setHelpTab(tab.key) }}
              className="ml-0.5 text-text-muted hover:text-text-secondary transition-colors"
            >
              <HelpCircle size={12} strokeWidth={1.5} />
            </span>
          </button>
        ))}
      </div>

      {helpTab && <TabHelpModal tabKey={helpTab} onClose={() => setHelpTab(null)} />}

      {/* Tab content */}
      <div>
        {activeTab === 'overview'   && <OverviewTab initiative={initiative} />}
        {activeTab === 'milestones' && <MilestonesTab initiative={initiative} onRefresh={load} />}
        {activeTab === 'risks'      && <RisksTab initiative={initiative} onRefresh={load} />}
        {activeTab === 'pilots'     && <PilotsTab initiative={initiative} onRefresh={load} />}
        {activeTab === 'updates'    && <UpdatesTab initiative={initiative} onRefresh={load} />}
        {activeTab === 'handover'   && <HandoverTab initiative={initiative} onRefresh={load} />}
      </div>
    </div>
  )
}
