import type {
  Initiative,
  InitiativeSummary,
  InitiativeMilestone,
  InitiativeRisk,
  InitiativePilot,
  InitiativeUpdate,
  InitiativeHandover,
  CreateInitiativePayload,
  CreateMilestonePayload,
  CreateRiskPayload,
  CreatePilotPayload,
  RagStatus,
  RiskStatus,
  MilestoneStatus,
  PilotStatus,
} from '../types/initiatives'

const BASE = '/api/initiatives'

function authHeaders(): HeadersInit {
  const token = localStorage.getItem('access_token')
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

async function req<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...options, headers: authHeaders() })
  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as { message?: string }
    throw new Error(body.message ?? `Request failed: ${res.status}`)
  }
  if (res.status === 204) return undefined as unknown as T
  return res.json() as Promise<T>
}

export const initiativesService = {
  list(): Promise<Initiative[]> {
    return req<Initiative[]>(BASE)
  },

  get(id: string): Promise<Initiative> {
    return req<Initiative>(`${BASE}/${id}`)
  },

  getSummary(): Promise<InitiativeSummary> {
    return req<InitiativeSummary>(`${BASE}/summary`)
  },

  create(payload: CreateInitiativePayload): Promise<Initiative> {
    return req<Initiative>(BASE, { method: 'POST', body: JSON.stringify(payload) })
  },

  update(id: string, payload: Partial<CreateInitiativePayload>): Promise<Initiative> {
    return req<Initiative>(`${BASE}/${id}`, { method: 'PATCH', body: JSON.stringify(payload) })
  },

  updateRag(id: string, rag_status: RagStatus): Promise<Initiative> {
    return req<Initiative>(`${BASE}/${id}/rag`, { method: 'PATCH', body: JSON.stringify({ rag_status }) })
  },

  updateProgress(id: string, percent_complete: number): Promise<Initiative> {
    return req<Initiative>(`${BASE}/${id}/progress`, { method: 'PATCH', body: JSON.stringify({ percent_complete }) })
  },

  remove(id: string): Promise<void> {
    return req<void>(`${BASE}/${id}`, { method: 'DELETE' })
  },

  // Milestones
  addMilestone(id: string, payload: CreateMilestonePayload): Promise<InitiativeMilestone> {
    return req<InitiativeMilestone>(`${BASE}/${id}/milestones`, { method: 'POST', body: JSON.stringify(payload) })
  },

  updateMilestone(milestoneId: string, payload: { title?: string; due_date?: string; status?: MilestoneStatus; notes?: string }): Promise<InitiativeMilestone> {
    return req<InitiativeMilestone>(`${BASE}/milestones/${milestoneId}`, { method: 'PATCH', body: JSON.stringify(payload) })
  },

  removeMilestone(milestoneId: string): Promise<void> {
    return req<void>(`${BASE}/milestones/${milestoneId}`, { method: 'DELETE' })
  },

  // Risks
  addRisk(id: string, payload: CreateRiskPayload): Promise<InitiativeRisk> {
    return req<InitiativeRisk>(`${BASE}/${id}/risks`, { method: 'POST', body: JSON.stringify(payload) })
  },

  updateRisk(riskId: string, payload: { severity?: string; status?: RiskStatus; mitigation?: string }): Promise<InitiativeRisk> {
    return req<InitiativeRisk>(`${BASE}/risks/${riskId}`, { method: 'PATCH', body: JSON.stringify(payload) })
  },

  removeRisk(riskId: string): Promise<void> {
    return req<void>(`${BASE}/risks/${riskId}`, { method: 'DELETE' })
  },

  // Pilots
  addPilot(id: string, payload: CreatePilotPayload): Promise<InitiativePilot> {
    return req<InitiativePilot>(`${BASE}/${id}/pilots`, { method: 'POST', body: JSON.stringify(payload) })
  },

  updatePilot(pilotId: string, payload: { status?: PilotStatus; outcome_summary?: string }): Promise<InitiativePilot> {
    return req<InitiativePilot>(`${BASE}/pilots/${pilotId}`, { method: 'PATCH', body: JSON.stringify(payload) })
  },

  removePilot(pilotId: string): Promise<void> {
    return req<void>(`${BASE}/pilots/${pilotId}`, { method: 'DELETE' })
  },

  // Updates
  postUpdate(id: string, content: string): Promise<InitiativeUpdate> {
    return req<InitiativeUpdate>(`${BASE}/${id}/updates`, { method: 'POST', body: JSON.stringify({ content }) })
  },

  // Handover
  createHandover(id: string, payload: { receiving_department: string; handover_date: string; notes?: string }): Promise<InitiativeHandover> {
    return req<InitiativeHandover>(`${BASE}/${id}/handover`, { method: 'POST', body: JSON.stringify(payload) })
  },

  signOffHandover(handoverId: string): Promise<InitiativeHandover> {
    return req<InitiativeHandover>(`${BASE}/handovers/${handoverId}/sign-off`, { method: 'PATCH' })
  },
}
