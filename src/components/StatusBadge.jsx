export const STAGES = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'review', label: 'In Review' },
  { key: 'quoted', label: 'Quote Sent' },
  { key: 'progress', label: 'In Progress' },
  { key: 'done', label: 'Completed' },
]

export function stageIndex(key) {
  const i = STAGES.findIndex((s) => s.key === key)
  return i === -1 ? 0 : i
}

export default function StatusBadge({ stage }) {
  const s = STAGES.find((s) => s.key === stage) || STAGES[0]
  return <span className={`badge ${s.key}`}>{s.label}</span>
}
