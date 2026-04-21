import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, TrendingUp } from 'lucide-react'
import { initiativesService } from '../../services/initiatives.service'
import type { Initiative, RagStatus } from '../../types/initiatives'

const RAG_DOT: Record<RagStatus, string> = {
  ON_TRACK: 'bg-success', AT_RISK: 'bg-warning', DELAYED: 'bg-danger', COMPLETED: 'bg-text-muted',
}
const RAG_LABEL: Record<RagStatus, string> = {
  ON_TRACK: 'On Track', AT_RISK: 'At Risk', DELAYED: 'Delayed', COMPLETED: 'Completed',
}

export default function InitiativesDashboardPanel() {
  const navigate = useNavigate()
  const [initiatives, setInitiatives] = useState<Initiative[]>([])

  useEffect(() => {
    initiativesService.list()
      .then(list => setInitiatives(list.filter(i => i.status === 'ACTIVE').slice(0, 5)))
      .catch(() => {})
  }, [])

  const atRisk = initiatives.filter(i => i.rag_status === 'AT_RISK' || i.rag_status === 'DELAYED').length

  return (
    <div className="bg-bg-surface border border-border rounded-md overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <TrendingUp size={15} strokeWidth={1.5} className="text-text-muted" />
          <p className="font-medium text-text-primary text-sm">Active Initiatives</p>
        </div>
        {atRisk > 0 && (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wide bg-[rgba(220,38,38,0.08)] text-danger">
            {atRisk} at risk
          </span>
        )}
      </div>

      {initiatives.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-text-muted text-sm">No active initiatives</p>
        </div>
      ) : (
        <div>
          {initiatives.map((i, idx) => (
            <button
              key={i.id}
              onClick={() => navigate(`/initiatives/${i.id}`)}
              className={`w-full flex items-center gap-3 px-5 py-3 hover:bg-bg-subtle transition-colors text-left ${idx < initiatives.length - 1 ? 'border-b border-border' : ''}`}
            >
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${RAG_DOT[i.rag_status]}`} title={RAG_LABEL[i.rag_status]} />
              <div className="flex-1 min-w-0">
                <p className="text-text-primary text-sm font-medium truncate">{i.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className="w-16 bg-bg-subtle rounded-full h-1 overflow-hidden">
                    <div className="h-full bg-accent rounded-full" style={{ width: `${i.percent_complete}%` }} />
                  </div>
                  <span className="text-xs font-mono text-text-muted">{i.percent_complete}%</span>
                </div>
              </div>
              <ChevronRight size={13} strokeWidth={1.5} className="text-text-muted flex-shrink-0" />
            </button>
          ))}
        </div>
      )}

      <div className="px-5 py-3 border-t border-border">
        <button
          onClick={() => navigate('/initiatives')}
          className="text-accent text-xs font-medium hover:text-accent-hover transition-colors"
        >
          View all initiatives →
        </button>
      </div>
    </div>
  )
}
