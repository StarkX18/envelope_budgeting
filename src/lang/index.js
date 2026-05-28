export { lex }        from './lexer.js'
export { parse }      from './parser.js'
export { evaluate, slugify } from './evaluator.js'
export { highlight }  from './highlight.js'

import { slugify } from './evaluator.js'

export function generateScript(envelopes, incomeRules) {
  const sorted = [...envelopes].sort((a, b) => a.priority - b.priority)
  const s = e => slugify(e.name)

  const ref = sorted.map(e => `#   ${s(e).padEnd(24)} →  ${e.name}`).join('\n')

  const incomeLines = sorted
    .map(env => {
      const rule = incomeRules.find(r => r.envelopeId === env.id)
      if (!rule?.value) return null
      return `    ${s(env)}.fill(amount * ${(rule.value / 100).toFixed(2)})`
    })
    .filter(Boolean)

  if (!incomeLines.length) incomeLines.push('    # no allocation rules — e.g: emergency_fund.fill(amount * 0.10)')

  const expLines = sorted.length
    ? [
        `    ${s(sorted[0])}.drain(min(amount, ${s(sorted[0])}.balance))`,
        ...sorted.slice(1).flatMap(env => [
          `    if remaining > 0:`,
          `        ${s(env)}.drain(min(remaining, ${s(env)}.balance))`,
        ]),
      ]
    : ['    # no envelopes']

  return `# Vault Rule Script
# Envelope variables:
${ref}
#
# Methods : envelope.fill(amount)   envelope.drain(amount)
# Attrs   : envelope.balance        envelope.target
# Magic   : remaining               amount
# Built-in: min(a, b)  max(a, b)  abs(x)

on income(amount):
${incomeLines.join('\n')}

on expense(amount):
${expLines.join('\n')}
`
}
