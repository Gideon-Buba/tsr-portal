import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string | number
  trend?: { direction: 'up' | 'down' | 'flat'; value: string }
  accentColor: string
}

function StatCard({ label, value, trend, accentColor }: StatCardProps) {
  const TrendIcon = trend?.direction === 'up' ? TrendingUp : trend?.direction === 'down' ? TrendingDown : Minus
  const trendColor = trend?.direction === 'up' ? 'text-success' : trend?.direction === 'down' ? 'text-danger' : 'text-text-muted'

  return (
    <div
      className="bg-bg-surface border border-border rounded-md px-6 py-5 flex flex-col gap-3"
      style={{ borderLeft: `3px solid ${accentColor}` }}
    >
      <p className="text-text-muted text-[11px] font-medium uppercase tracking-widest">{label}</p>
      <div className="flex items-end justify-between gap-2">
        <span className="font-syne font-bold text-text-primary text-[32px] leading-none">{value}</span>
        {trend && (
          <span className={`flex items-center gap-1 text-xs font-medium mb-1 ${trendColor}`}>
            <TrendIcon size={13} strokeWidth={1.5} />
            {trend.value}
          </span>
        )}
      </div>
    </div>
  )
}

interface DeptRowProps {
  name: string
  rag: 'GREEN' | 'AMBER' | 'RED'
  submitted: number
  total: number
  lastActivity: string
}

const ragColor = { GREEN: 'var(--color-rag-green)', AMBER: 'var(--color-rag-amber)', RED: 'var(--color-rag-red)' }
const ragLabel = { GREEN: 'On Track', AMBER: 'At Risk', RED: 'Delayed' }

function DeptRow({ name, rag, submitted, total, lastActivity }: DeptRowProps) {
  const pct = Math.round((submitted / total) * 100)
  return (
    <tr className="border-b border-border hover:bg-bg-subtle transition-colors duration-150">
      <td className="px-4 py-3 text-text-primary text-sm font-medium">{name}</td>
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
          <span className="text-text-muted font-mono text-xs w-16 text-right">{submitted}/{total}</span>
        </div>
      </td>
      <td className="px-4 py-3 text-text-muted font-mono text-xs">{lastActivity}</td>
    </tr>
  )
}

const DEPT_DATA: DeptRowProps[] = [
  { name: 'D/H Strategic Initiatives', rag: 'GREEN', submitted: 1, total: 1, lastActivity: '2026-04-18 09:41' },
  { name: 'Change Management',        rag: 'AMBER', submitted: 1, total: 2, lastActivity: '2026-04-17 14:22' },
  { name: 'Planning & Strategy',      rag: 'GREEN', submitted: 2, total: 2, lastActivity: '2026-04-19 11:05' },
  { name: 'Monitoring & Evaluation',  rag: 'RED',   submitted: 1, total: 3, lastActivity: '2026-04-16 08:30' },
  { name: 'Single Window Operations', rag: 'AMBER', submitted: 0, total: 1, lastActivity: '2026-04-15 16:47' },
]

const ACTIVITY = [
  { actor: 'O. Adeyemi',  action: 'submitted report',   dept: 'Planning & Strategy',     time: '2026-04-19 11:05' },
  { actor: 'E. Nwosu',    action: 'submitted report',   dept: 'D/H Strategic Initiatives', time: '2026-04-18 09:41' },
  { actor: 'K. Ibrahim',  action: 'returned report',    dept: 'Change Management',       time: '2026-04-17 15:10' },
  { actor: 'A. Okafor',   action: 'submitted report',   dept: 'Change Management',       time: '2026-04-17 14:22' },
  { actor: 'C. Eze',      action: 'approved report',    dept: 'Planning & Strategy',     time: '2026-04-17 10:00' },
  { actor: 'M. Suleiman', action: 'submitted report',   dept: 'M&E',                     time: '2026-04-16 08:30' },
]

export default function GDDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="font-syne font-bold text-text-primary text-2xl">Dashboard</h1>
        <p className="text-text-secondary text-sm mt-1">Q1 2026 Reporting Period — open until 10 Apr 2026</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total Reports"   value={9}  accentColor="var(--color-info)"    trend={{ direction: 'flat', value: 'no change' }} />
        <StatCard label="Submitted"       value={5}  accentColor="var(--color-success)" trend={{ direction: 'up',   value: '+2 this week' }} />
        <StatCard label="Pending Review"  value={3}  accentColor="var(--color-warning)" />
        <StatCard label="Departments at Risk" value={2} accentColor="var(--color-danger)" trend={{ direction: 'down', value: '-1 from last week' }} />
      </div>

      {/* Department grid + activity feed */}
      <div className="grid grid-cols-12 gap-6">

        {/* Department status table */}
        <div className="col-span-8 bg-bg-surface border border-border rounded-md overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="font-syne font-semibold text-text-primary text-lg">Department Status</h2>
          </div>
          <table className="w-full">
            <thead>
              <tr className="bg-bg-subtle">
                <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">Department</th>
                <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">RAG</th>
                <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">Submission Progress</th>
                <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-widest text-text-muted">Last Activity</th>
              </tr>
            </thead>
            <tbody>
              {DEPT_DATA.map((d) => (
                <DeptRow key={d.name} {...d} />
              ))}
            </tbody>
          </table>
        </div>

        {/* Activity feed */}
        <div className="col-span-4 bg-bg-surface border border-border rounded-md overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-syne font-semibold text-text-primary text-lg">Recent Activity</h2>
          </div>
          <ul className="divide-y divide-border">
            {ACTIVITY.map((a, i) => (
              <li key={i} className="px-5 py-3.5">
                <p className="text-text-primary text-sm">
                  <span className="font-medium">{a.actor}</span>{' '}
                  <span className="text-text-secondary">{a.action}</span>
                </p>
                <p className="text-text-muted text-xs mt-0.5">{a.dept}</p>
                <p className="text-text-muted font-mono text-[11px] mt-1">{a.time}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
