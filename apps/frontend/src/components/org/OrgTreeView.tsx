import { useCallback, useMemo } from 'react'
import {
  ReactFlow,
  ReactFlowProvider,
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeProps,
  Handle,
  Position,
  MarkerType,
} from '@xyflow/react'
import dagre from '@dagrejs/dagre'
import '@xyflow/react/dist/style.css'

// ─── Shared types (re-exported for AdminOrgPage) ──────────────────────────────

export interface OrgUnit {
  id: string
  name: string
}

export interface OrgDept {
  id: string
  name: string
  units: OrgUnit[]
}

export interface OrgGroup {
  id: string
  name: string
  departments: OrgDept[]
}

// ─── Node sizes (must match rendered dimensions exactly for dagre) ────────────

const GROUP_W = 260
const GROUP_H = 64
const DEPT_W  = 210
const DEPT_H  = 68
const UNIT_W  = 198
const UNIT_H  = 56

// ─── Stripped wrapper style — removes React Flow's default node border ────────

const BARE: React.CSSProperties = { border: 0, padding: 0, background: 'transparent' }

// ─── Custom nodes ─────────────────────────────────────────────────────────────

function GroupNode({ data }: NodeProps) {
  return (
    <div style={{
      width: GROUP_W,
      background: '#18202E',
      border: '1.5px solid #C41230',
      borderRadius: 10,
      padding: '12px 18px',
      boxShadow: '0 4px 16px rgba(196,18,48,0.18)',
    }}>
      <div style={{ fontSize: 10, color: '#C41230', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>
        Group
      </div>
      <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, fontFamily: 'Syne, sans-serif', lineHeight: 1.3 }}>
        {data.label as string}
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: '#C41230', width: 8, height: 8 }} />
    </div>
  )
}

function DeptNode({ data }: NodeProps) {
  const direct = data.direct as boolean
  return (
    <div style={{
      width: DEPT_W,
      background: '#fff',
      border: '1.5px solid #DDE0E8',
      borderTop: '3px solid #C41230',
      borderRadius: 8,
      padding: '10px 14px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    }}>
      <Handle type="target" position={Position.Top} style={{ background: '#DDE0E8', width: 7, height: 7 }} />
      <div style={{ fontSize: 9, color: '#9CA3AF', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>
        Department
      </div>
      <div style={{ color: '#111827', fontWeight: 600, fontSize: 12.5, lineHeight: 1.35, fontFamily: 'Syne, sans-serif' }}>
        {data.label as string}
      </div>
      {direct && (
        <div style={{ marginTop: 6, fontSize: 10, color: '#C41230', fontWeight: 600, letterSpacing: '0.04em' }}>
          Reports directly
        </div>
      )}
      {!direct && (
        <Handle type="source" position={Position.Bottom} style={{ background: '#DDE0E8', width: 7, height: 7 }} />
      )}
    </div>
  )
}

function UnitNode({ data }: NodeProps) {
  return (
    <div style={{
      width: UNIT_W,
      background: '#F9FAFB',
      border: '1px solid #DDE0E8',
      borderRadius: 7,
      padding: '9px 13px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
    }}>
      <Handle type="target" position={Position.Top} style={{ background: '#DDE0E8', width: 6, height: 6 }} />
      <div style={{ fontSize: 9, color: '#9CA3AF', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 3 }}>
        Division
      </div>
      <div style={{ color: '#4B5563', fontWeight: 500, fontSize: 11.5, lineHeight: 1.35 }}>
        {data.label as string}
      </div>
    </div>
  )
}

const nodeTypes = { group: GroupNode, dept: DeptNode, unit: UnitNode }

// ─── Build graph from live data ───────────────────────────────────────────────

function buildGraph(orgGroup: OrgGroup): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = []
  const edges: Edge[] = []

  const groupId = `group-${orgGroup.id}`
  nodes.push({
    id: groupId,
    type: 'group',
    data: { label: orgGroup.name },
    position: { x: 0, y: 0 },
    style: BARE,
  })

  orgGroup.departments.forEach((dept) => {
    const deptId = `dept-${dept.id}`
    nodes.push({
      id: deptId,
      type: 'dept',
      data: { label: dept.name, direct: dept.units.length === 0 },
      position: { x: 0, y: 0 },
      style: BARE,
    })
    edges.push({
      id: `e-${groupId}-${deptId}`,
      source: groupId,
      target: deptId,
      type: 'smoothstep',
      markerEnd: { type: MarkerType.ArrowClosed, color: '#C4C8D4', width: 14, height: 14 },
      style: { stroke: '#C4C8D4', strokeWidth: 1.5 },
    })

    dept.units.forEach((unit) => {
      const unitId = `unit-${unit.id}`
      nodes.push({
        id: unitId,
        type: 'unit',
        data: { label: unit.name },
        position: { x: 0, y: 0 },
        style: BARE,
      })
      edges.push({
        id: `e-${deptId}-${unitId}`,
        source: deptId,
        target: unitId,
        type: 'smoothstep',
        markerEnd: { type: MarkerType.ArrowClosed, color: '#DDE0E8', width: 12, height: 12 },
        style: { stroke: '#DDE0E8', strokeWidth: 1.2 },
      })
    })
  })

  return { nodes, edges }
}

// ─── Dagre layout ─────────────────────────────────────────────────────────────

function applyLayout(nodes: Node[], edges: Edge[]): Node[] {
  const g = new dagre.graphlib.Graph()
  g.setDefaultEdgeLabel(() => ({}))
  g.setGraph({ rankdir: 'TB', nodesep: 40, ranksep: 70, marginx: 40, marginy: 40 })

  nodes.forEach((n) => {
    const w = n.type === 'group' ? GROUP_W : n.type === 'dept' ? DEPT_W : UNIT_W
    const h = n.type === 'group' ? GROUP_H : n.type === 'dept' ? DEPT_H : UNIT_H
    g.setNode(n.id, { width: w, height: h })
  })
  edges.forEach((e) => g.setEdge(e.source, e.target))
  dagre.layout(g)

  return nodes.map((n) => {
    const pos = g.node(n.id)
    const w = n.type === 'group' ? GROUP_W : n.type === 'dept' ? DEPT_W : UNIT_W
    const h = n.type === 'group' ? GROUP_H : n.type === 'dept' ? DEPT_H : UNIT_H
    return { ...n, position: { x: pos.x - w / 2, y: pos.y - h / 2 } }
  })
}

// ─── Inner flow ───────────────────────────────────────────────────────────────

function OrgFlow({ orgGroup }: { orgGroup: OrgGroup }) {
  const { nodes: rawNodes, edges: rawEdges } = useMemo(() => buildGraph(orgGroup), [orgGroup])
  const layoutedNodes = useMemo(() => applyLayout(rawNodes, rawEdges), [rawNodes, rawEdges])

  const [nodes, , onNodesChange] = useNodesState(layoutedNodes)
  const [edges, , onEdgesChange] = useEdgesState(rawEdges)

  const onInit = useCallback((instance: { fitView: () => void }) => {
    instance.fitView()
  }, [])

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      nodeTypes={nodeTypes}
      onInit={onInit}
      fitView
      fitViewOptions={{ padding: 0.15 }}
      minZoom={0.1}
      maxZoom={3}
      proOptions={{ hideAttribution: true }}
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={false}
    >
      <Controls showInteractive={false} style={{ bottom: 16, left: 16 }} />
      <MiniMap
        nodeColor={(n) =>
          n.type === 'group' ? '#18202E' : n.type === 'dept' ? '#C41230' : '#DDE0E8'
        }
        style={{ bottom: 16, right: 16, border: '1px solid #DDE0E8', borderRadius: 6 }}
        pannable
        zoomable
      />
      <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#DDE0E8" />
    </ReactFlow>
  )
}

// ─── Export ───────────────────────────────────────────────────────────────────

export default function OrgTreeView({ orgGroup }: { orgGroup: OrgGroup }) {
  return (
    <ReactFlowProvider>
      <div style={{ width: '100%', height: '100%', borderRadius: 8, overflow: 'hidden', border: '1px solid #DDE0E8' }}>
        <OrgFlow orgGroup={orgGroup} />
      </div>
    </ReactFlowProvider>
  )
}
