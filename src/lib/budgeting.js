export function previewIncomeAllocation(amount, rules, envelopes) {
  const splits = []
  let allocated = 0
  const totalPct = rules.reduce((s, r) => r.type === 'percentage' ? s + Number(r.value || 0) : s, 0)

  for (const rule of rules) {
    const env = envelopes.find(e => e.id === rule.envelopeId)
    if (!env || !rule.value) continue
    const split = Math.round(amount * (Number(rule.value) / 100))
    if (split > 0) {
      splits.push({ envelopeId: rule.envelopeId, amount: split, name: env.name, color: env.color })
      allocated += split
    }
  }

  return { splits, unallocated: amount - allocated, isOverAllocated: totalPct > 100, totalPct }
}

export function previewExpenseDepletion(amount, envelopes, { mode, envelopeId }) {
  if (mode === 'manual' && envelopeId) {
    const env = envelopes.find(e => e.id === envelopeId)
    if (!env) return { splits: [], shortfall: amount }
    const take = Math.min(amount, env.balance)
    return {
      splits: take > 0 ? [{ envelopeId, amount: -take, name: env.name, color: env.color }] : [],
      shortfall: amount - take,
    }
  }

  // Waterfall: sorted by priority ascending
  const sorted = [...envelopes].sort((a, b) => a.priority - b.priority).filter(e => e.balance > 0)
  let remaining = amount
  const splits = []

  for (const env of sorted) {
    if (remaining <= 0) break
    const take = Math.min(remaining, env.balance)
    splits.push({ envelopeId: env.id, amount: -take, name: env.name, color: env.color })
    remaining -= take
  }

  return { splits, shortfall: remaining }
}

export function applySplits(envelopes, splits) {
  const delta = {}
  for (const s of splits) delta[s.envelopeId] = (delta[s.envelopeId] || 0) + s.amount
  return envelopes.map(e =>
    delta[e.id] !== undefined ? { ...e, balance: Math.max(0, e.balance + delta[e.id]) } : e
  )
}

export function calculateTotalBalance(envelopes) {
  return envelopes.reduce((s, e) => s + e.balance, 0)
}
