import { useEffect, useState } from 'react'
import { Building2, Users, ChevronRight, LayoutList, GitFork } from 'lucide-react'
import OrgTreeView, { type OrgGroup } from '../components/org/OrgTreeView'

// Fallback used before the API is wired up / during loading
const FALLBACK: OrgGroup = {
  id: 'fallback',
  name: 'Transformation & Strategy',
  departments: [
    {
      id: 'd0',
      name: 'D/H Strategic Initiatives',
      units: [
        { id: 'u7', name: 'Innovation & Solution Design' },
        { id: 'u8', name: 'Transformation Delivery Unit' },
        { id: 'u9', name: 'Strategic Platforms & Governance' },
      ],
    },
    {
      id: 'd1',
      name: 'Change Management',
      units: [
        { id: 'u0', name: 'Enterprise Adoption' },
        { id: 'u1', name: 'Communications, Culture & Behaviour Reinforcement' },
      ],
    },
    {
      id: 'd2',
      name: 'Planning & Strategy',
      units: [
        { id: 'u2', name: 'Corporate Strategy & Enterprise Coordination' },
        { id: 'u3', name: 'Event Management' },
      ],
    },
    {
      id: 'd3',
      name: 'Monitoring & Evaluation',
      units: [
        { id: 'u4', name: 'Enterprise Performance Management' },
        { id: 'u5', name: 'Evaluation & Rewards' },
        { id: 'u6', name: 'Organisational Health' },
      ],
    },
    { id: 'd4', name: 'Single Window Operations', units: [] },
  ],
}

type ViewMode = 'list' | 'tree'

export default function AdminOrgPage() {
  const [view, setView] = useState<ViewMode>('list')
  const [orgGroup, setOrgGroup] = useState<OrgGroup>(FALLBACK)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/org/group', {
      headers: { Authorization: `Bearer ${localStorage.getItem('access_token') ?? ''}` },
    })
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status}`)
        return r.json() as Promise<OrgGroup>
      })
      .then((data) => { setOrgGroup(data); setLoading(false) })
      .catch(() => {
        // API not reachable yet — keep fallback data, clear loading
        setError('Using static data — connect the API to see live org structure.')
        setLoading(false)
      })
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-syne font-bold text-text-primary text-2xl">Org Structure</h1>
          <p className="text-text-secondary text-sm mt-1">
            {orgGroup.name} — {orgGroup.departments.length} departments
          </p>
          {error && (
            <p className="text-[11px] text-text-muted mt-1">{error}</p>
          )}
        </div>

        {/* View toggle */}
        <div className="flex items-center rounded-md overflow-hidden border border-border" style={{ flexShrink: 0 }}>
          <button
            onClick={() => setView('list')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium transition-colors"
            style={{
              background: view === 'list' ? 'var(--color-accent)' : 'var(--color-bg-surface)',
              color: view === 'list' ? '#fff' : 'var(--color-text-secondary)',
            }}
          >
            <LayoutList size={14} strokeWidth={1.8} />
            List
          </button>
          <button
            onClick={() => setView('tree')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium transition-colors"
            style={{
              background: view === 'tree' ? 'var(--color-accent)' : 'var(--color-bg-surface)',
              color: view === 'tree' ? '#fff' : 'var(--color-text-secondary)',
            }}
          >
            <GitFork size={14} strokeWidth={1.8} />
            Tree
          </button>
        </div>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-16 rounded-md" />
          ))}
        </div>
      )}

      {/* List view */}
      {!loading && view === 'list' && (
        <div className="space-y-3">
          {orgGroup.departments.map((dept) => (
            <div key={dept.id} className="bg-bg-surface border border-border rounded-md overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-bg-subtle">
                <Building2 size={16} strokeWidth={1.5} className="text-accent flex-shrink-0" />
                <span className="font-syne font-semibold text-text-primary text-[15px]">{dept.name}</span>
                {dept.units.length === 0 && (
                  <span className="ml-auto text-[11px] text-text-muted uppercase tracking-wider font-medium">
                    No divisions — reports directly
                  </span>
                )}
              </div>
              {dept.units.length > 0 && (
                <ul className="divide-y divide-border">
                  {dept.units.map((unit) => (
                    <li key={unit.id} className="flex items-center gap-3 px-5 py-3 hover:bg-bg-subtle transition-colors">
                      <ChevronRight size={13} strokeWidth={1.5} className="text-text-muted flex-shrink-0 ml-2" />
                      <Users size={14} strokeWidth={1.5} className="text-text-muted flex-shrink-0" />
                      <span className="text-text-secondary text-sm">{unit.name}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tree view */}
      {!loading && view === 'tree' && (
        <div style={{ height: 'calc(100vh - 220px)', minHeight: 480 }}>
          <OrgTreeView orgGroup={orgGroup} />
        </div>
      )}
    </div>
  )
}
