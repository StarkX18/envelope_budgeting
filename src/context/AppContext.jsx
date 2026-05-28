import { createContext, useContext, useMemo, useState } from 'react'
import { initialEnvelopes, initialIncomeRules, initialTransactions } from '../data/seedData.js'
import { applySplits, calculateTotalBalance, previewExpenseDepletion, previewIncomeAllocation } from '../lib/budgeting.js'
import { parseMoney } from '../lib/money.js'
import { parse, evaluate, generateScript } from '../lang/index.js'

const AppContext = createContext(null)
const COLORS = ['#10b981', '#6366f1', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4', '#ef4444']

function makeId(name) {
  return `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now()}`
}

export function AppProvider({ children }) {
  const [envelopes, setEnvelopes]     = useState(initialEnvelopes)
  const [incomeRules, setIncomeRules] = useState(initialIncomeRules)
  const [transactions, setTransactions] = useState(initialTransactions)
  const [sheetState, setSheetState]   = useState(null)
  // null = use visual rules; string = use script evaluator
  const [script, setScript]           = useState(null)

  const totalBalance = useMemo(() => calculateTotalBalance(envelopes), [envelopes])
  const ruleTotal = incomeRules.reduce((s, r) => r.type === 'percentage' ? s + Number(r.value || 0) : s, 0)

  function record(tx) {
    setTransactions(c => [{ id: `tx-${Date.now()}`, createdAt: new Date().toISOString(), ...tx }, ...c])
  }

  function runScript(event, n) {
    try {
      const ast = parse(script)
      const result = evaluate(ast, envelopes, event, n)
      if (result.error) return { error: result.error }
      if (!result.splits.length) return { error: `No '${event}' handler matched` }
      return { splits: result.splits, remaining: result.remaining }
    } catch (e) {
      return { error: `Script error: ${e.message}` }
    }
  }

  function applyIncome({ amount, description }) {
    const n = parseMoney(amount)
    if (!n) return { error: 'Enter a valid amount' }

    let splits
    if (script) {
      const r = runScript('income', n)
      if (r.error) return r
      splits = r.splits
    } else {
      const preview = previewIncomeAllocation(n, incomeRules, envelopes)
      if (preview.isOverAllocated) return { error: 'Income rules exceed 100% — fix in Rules' }
      splits = preview.splits
    }

    setEnvelopes(c => applySplits(c, splits))
    record({ kind: 'income', description: description || 'Income', amount: n, splits })
    return { splits }
  }

  function applyExpense({ amount, description, mode, envelopeId }) {
    const n = parseMoney(amount)
    if (!n) return { error: 'Enter a valid amount' }

    let splits
    // Direct manual debit always bypasses script
    if (mode === 'manual' && envelopeId) {
      const preview = previewExpenseDepletion(n, envelopes, { mode: 'manual', envelopeId })
      if (preview.shortfall > 0) return { error: `Insufficient funds in that envelope` }
      splits = preview.splits
    } else if (script) {
      const r = runScript('expense', n)
      if (r.error) return r
      const covered = r.splits.reduce((s, sp) => s + Math.abs(sp.amount), 0)
      if (covered < n) return { error: `Short by ₹${(n - covered).toLocaleString('en-IN')}` }
      splits = r.splits
    } else {
      const preview = previewExpenseDepletion(n, envelopes, { mode: mode || 'waterfall', envelopeId })
      if (preview.shortfall > 0) return { error: `Insufficient funds — short by ₹${preview.shortfall.toLocaleString('en-IN')}` }
      if (!preview.splits.length) return { error: 'No funds available' }
      splits = preview.splits
    }

    setEnvelopes(c => applySplits(c, splits))
    record({ kind: 'expense', description: description || 'Expense', amount: n, splits })
    return { splits }
  }

  function updateRule(ruleId, value) {
    setIncomeRules(c => c.map(r => r.id === ruleId ? { ...r, value: Math.max(0, Number(value || 0)) } : r))
  }

  function addEnvelope(form) {
    const name = form.name.trim()
    const target = parseMoney(form.target)
    if (!name || !target || !form.deadline) return { error: 'Name, target, and deadline required' }
    const id = makeId(name)
    setEnvelopes(c => [...c, {
      id, name,
      description: form.description?.trim() || '',
      balance: parseMoney(form.balance) || 0,
      target, deadline: form.deadline,
      priority: c.length + 1,
      color: COLORS[c.length % COLORS.length],
    }])
    setIncomeRules(c => [...c, { id: `rule-${id}`, envelopeId: id, type: 'percentage', value: 0 }])
    return {}
  }

  function deleteEnvelope(id) {
    setEnvelopes(c => c.filter(e => e.id !== id).map((e, i) => ({ ...e, priority: i + 1 })))
    setIncomeRules(c => c.filter(r => r.envelopeId !== id))
  }

  function movePriority(id, dir) {
    setEnvelopes(c => {
      const idx = c.findIndex(e => e.id === id)
      const next = idx + dir
      if (next < 0 || next >= c.length) return c
      const arr = [...c]
      ;[arr[idx], arr[next]] = [arr[next], arr[idx]]
      return arr.map((e, i) => ({ ...e, priority: i + 1 }))
    })
  }

  function openSheet(mode = 'expense', envelopeId = null) { setSheetState({ mode, envelopeId }) }
  function closeSheet() { setSheetState(null) }

  function activateScript(src) { setScript(src) }
  function deactivateScript()  { setScript(null) }
  function generateDefaultScript() { return generateScript(envelopes, incomeRules) }

  return (
    <AppContext.Provider value={{
      envelopes, incomeRules, transactions,
      totalBalance, ruleTotal,
      script,
      sheetState, openSheet, closeSheet,
      applyIncome, applyExpense,
      updateRule, addEnvelope, deleteEnvelope, movePriority,
      activateScript, deactivateScript, generateDefaultScript,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
