import { useEffect, useState } from 'react'
import { Building2, Users, ChevronRight, LayoutList, GitFork, Loader2, AlertTriangle } from 'lucide-react'
import OrgTreeView, { type OrgGroup } from '../components/org/OrgTreeView'

type ViewMode = 'list' | 'tree'

export default function AdminOrgPage() {
  const [view, setView] = useState<ViewMode>('list')
  const [orgGroup, setOrgGroup] = useState<OrgGroup | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/org/group', {
      headers: { Authorization: `Bearer ${localStorage.getItem('access_token') ?? ''}` },
    })
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
        return r.json() as Promise<OrgGroup>
      })
      .then(setOrgGroup)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load org structure'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-syne font-bold text-text-primary text-2xl">Org Structure</h1>
          <p className="text-text-secondary text-sm mt-1">
            {orgGroup
              ? `${orgGroup.name} — ${orgGroup.departments.length} departments`
              : loading ? 'Loading…' : 'Transformation & Strategy Group'}
          </p>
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

      {/* States */}
      {loading && (
        <div className="py-16 flex items-center justify-center">
          <Loader2 size={20} strokeWidth={1.5} className="animate-spin text-text-muted" />
        </div>
      )}

      {!loading && error && (
        <div className="py-16 flex flex-col items-center justify-center gap-2">
          <AlertTriangle size={20} strokeWidth={1.5} className="text-danger" />
          <p className="text-text-secondary font-medium text-[15px]">Could not load org structure</p>
          <p className="text-text-muted text-sm">{error}</p>
        </div>
      )}

      {/* List view */}
      {!loading && !error && orgGroup && view === 'list' && (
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
      {!loading && !error && orgGroup && view === 'tree' && (
        <div style={{ height: 'calc(100vh - 220px)', minHeight: 480 }}>
          <OrgTreeView orgGroup={orgGroup} />
        </div>
      )}
    </div>
  )
}
