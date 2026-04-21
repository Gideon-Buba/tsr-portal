export type InitiativeStatus = 'PIPELINE' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'DISCONTINUED'
export type RagStatus = 'ON_TRACK' | 'AT_RISK' | 'DELAYED' | 'COMPLETED'
export type MilestoneStatus = 'PENDING' | 'COMPLETED' | 'MISSED'
export type RiskSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type RiskStatus = 'OPEN' | 'MITIGATED' | 'ESCALATED'
export type PilotStatus = 'PLANNED' | 'IN_PROGRESS' | 'EVALUATING' | 'SCALED' | 'DISCONTINUED'
export type HandoverStatus = 'PENDING' | 'COMPLETED'

export interface UserRef {
  id: string
  full_name: string
  email?: string
}

export interface InitiativeMilestone {
  id: string
  initiative_id: string
  title: string
  due_date: string
  status: MilestoneStatus
  notes: string | null
  completed_at: string | null
  created_at: string
}

export interface InitiativeRisk {
  id: string
  initiative_id: string
  description: string
  severity: RiskSeverity
  mitigation: string | null
  status: RiskStatus
  raised_by: UserRef
  raised_at: string
}

export interface InitiativePilot {
  id: string
  initiative_id: string | null
  title: string
  objective: string
  status: PilotStatus
  start_date: string | null
  end_date: string | null
  outcome_summary: string | null
  evaluation_metrics: Record<string, unknown> | null
  created_at: string
  updated_at: string
}

export interface InitiativeUpdate {
  id: string
  initiative_id: string
  content: string
  posted_by: UserRef
  created_at: string
}

export interface InitiativeHandover {
  id: string
  initiative_id: string
  receiving_department: string
  handover_date: string
  notes: string | null
  status: HandoverStatus
  signed_off_by: UserRef | null
  created_at: string
}

export interface Initiative {
  id: string
  title: string
  description: string | null
  sponsor: string
  department_owner: string
  status: InitiativeStatus
  rag_status: RagStatus
  percent_complete: number
  start_date: string | null
  target_date: string | null
  actual_completion_date: string | null
  created_by: UserRef
  assigned_to: UserRef | null
  milestones: InitiativeMilestone[]
  risks: InitiativeRisk[]
  pilots: InitiativePilot[]
  updates: InitiativeUpdate[]
  handover: InitiativeHandover | null
  created_at: string
  updated_at: string
}

export interface InitiativeSummary {
  total: number
  by_status: Record<string, number>
  by_rag: Record<string, number>
  avg_completion: number
}

export interface CreateInitiativePayload {
  title: string
  description?: string
  sponsor: string
  department_owner: string
  status?: InitiativeStatus
  rag_status?: RagStatus
  percent_complete?: number
  start_date?: string
  target_date?: string
  assigned_to_id?: string
}

export interface CreateMilestonePayload {
  title: string
  due_date: string
  notes?: string
}

export interface CreateRiskPayload {
  description: string
  severity: RiskSeverity
  mitigation?: string
}

export interface CreatePilotPayload {
  title: string
  objective: string
  status?: PilotStatus
  start_date?: string
  end_date?: string
}
