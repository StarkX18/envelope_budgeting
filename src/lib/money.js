export function formatMoney(amount) {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}k`
  return `₹${amount}`
}

export function formatMoneyFull(amount) {
  return `₹${Math.abs(amount).toLocaleString('en-IN')}`
}

export function parseMoney(str) {
  if (!str && str !== 0) return 0
  const n = parseFloat(String(str).replace(/[^0-9.]/g, ''))
  return isNaN(n) ? 0 : Math.round(n)
}
