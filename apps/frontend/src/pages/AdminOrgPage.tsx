import { Building2, Users, ChevronRight } from 'lucide-react'

const ORG = [
  {
    name: 'Strategic Initiatives',
    units: [],
  },
  {
    name: 'Change Management',
    units: ['Enterprise Adoption', 'Communications, Culture & Behaviour Reinforcement'],
  },
  {
    name: 'Planning & Strategy',
    units: ['Corporate Strategy & Enterprise Coordination', 'Event Management'],
  },
  {
    name: 'Monitoring & Evaluation',
    units: ['Enterprise Performance Management', 'Evaluation & Rewards', 'Organisational Health'],
  },
  {
    name: 'Single Window Operations',
    units: [],
  },
]

export default function AdminOrgPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-syne font-bold text-text-primary text-2xl">Org Structure</h1>
        <p className="text-text-secondary text-sm mt-1">Transformation &amp; Strategy Group — {ORG.length} departments</p>
      </div>

      <div className="space-y-3">
        {ORG.map((dept) => (
          <div key={dept.name} className="bg-bg-surface border border-border rounded-md overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-bg-subtle">
              <Building2 size={16} strokeWidth={1.5} className="text-accent flex-shrink-0" />
              <span className="font-syne font-semibold text-text-primary text-[15px]">{dept.name}</span>
              {dept.units.length === 0 && (
                <span className="ml-auto text-[11px] text-text-muted uppercase tracking-wider font-medium">
                  Reports directly
                </span>
              )}
            </div>

            {dept.units.length > 0 && (
              <ul className="divide-y divide-border">
                {dept.units.map((unit) => (
                  <li key={unit} className="flex items-center gap-3 px-5 py-3 hover:bg-bg-subtle transition-colors">
                    <ChevronRight size={13} strokeWidth={1.5} className="text-text-muted flex-shrink-0 ml-2" />
                    <Users size={14} strokeWidth={1.5} className="text-text-muted flex-shrink-0" />
                    <span className="text-text-secondary text-sm">{unit}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
