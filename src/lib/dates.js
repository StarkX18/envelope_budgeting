export function daysUntil(deadline) {
  if (!deadline) return null
  const diff = new Date(deadline) - new Date()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function formatDeadline(deadline) {
  if (!deadline) return null
  const days = daysUntil(deadline)
  if (days === null) return null
  if (days < 0) return 'Overdue'
  if (days === 0) return 'Today'
  if (days < 30) return `${days}d left`
  if (days < 365) return `${Math.round(days / 30)}mo left`
  return `${(days / 365).toFixed(1)}yr left`
}

export function deadlineStatus(envelope) {
  const { balance, target, deadline } = envelope
  if (!target || !deadline) return 'no-goal'
  if (balance >= target) return 'funded'
  const days = daysUntil(deadline)
  if (days === null || days <= 0) return 'behind'
  const pct = balance / target
  // Simple heuristic: if need to fill more than 80% in < 6 months, behind
  const needed = 1 - pct
  const monthsLeft = days / 30
  if (needed / monthsLeft > 0.15) return 'behind'
  if (pct > 0.6) return 'ahead'
  return 'on-track'
}

export function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}
