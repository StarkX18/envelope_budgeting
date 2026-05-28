import { useEffect, useRef, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { previewExpenseDepletion, previewIncomeAllocation } from '../lib/budgeting.js'
import { formatMoneyFull, parseMoney } from '../lib/money.js'

export default function AddTransactionSheet() {
  const { envelopes, incomeRules, sheetState, closeSheet, applyIncome, applyExpense } = useApp()
  const [mode, setMode] = useState(sheetState?.mode || 'expense')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [envelopeId, setEnvelopeId] = useState(sheetState?.envelopeId || 'waterfall')
  const [error, setError] = useState('')
  const amountRef = useRef(null)

  useEffect(() => { amountRef.current?.focus() }, [])

  const parsed = parseMoney(amount)
  const incomePreview = mode === 'income' && parsed > 0
    ? previewIncomeAllocation(parsed, incomeRules, envelopes)
    : null
  const expensePreview = mode === 'expense' && parsed > 0
    ? previewExpenseDepletion(parsed, envelopes, {
        mode: envelopeId === 'waterfall' ? 'waterfall' : 'manual',
        envelopeId: envelopeId === 'waterfall' ? null : envelopeId,
      })
    : null

  function handleApply() {
    setError('')
    let result
    if (mode === 'income') {
      result = applyIncome({ amount, description })
    } else {
      result = applyExpense({
        amount, description,
        mode: envelopeId === 'waterfall' ? 'waterfall' : 'manual',
        envelopeId: envelopeId === 'waterfall' ? null : envelopeId,
      })
    }
    if (result.error) { setError(result.error); return }
    closeSheet()
  }

  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) closeSheet()
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-header">
          <span className="sheet-title">Add Transaction</span>
          <button className="sheet-close" onClick={closeSheet}>✕</button>
        </div>

        <div className="mode-toggle">
          <button
            className={`${mode === 'income' ? 'active active--income' : ''}`}
            onClick={() => { setMode('income'); setError('') }}
          >
            Income
          </button>
          <button
            className={`${mode === 'expense' ? 'active active--expense' : ''}`}
            onClick={() => { setMode('expense'); setError('') }}
          >
            Expense
          </button>
        </div>

        <div className="amount-field">
          <span className="amount-prefix">₹</span>
          <input
            ref={amountRef}
            className="amount-input"
            type="number"
            min="0"
            placeholder="0"
            value={amount}
            onChange={e => { setAmount(e.target.value); setError('') }}
          />
        </div>

        <div className="field">
          <label className="field-label">Description</label>
          <input
            className="field-input"
            type="text"
            placeholder={mode === 'income' ? 'e.g. June salary credit' : 'e.g. BigBasket order'}
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>

        {mode === 'expense' && (
          <div className="field">
            <label className="field-label">Deduct from</label>
            <select
              className="field-select"
              value={envelopeId}
              onChange={e => setEnvelopeId(e.target.value)}
            >
              <option value="waterfall">Auto — Waterfall (priority order)</option>
              {envelopes.map(e => (
                <option key={e.id} value={e.id}>{e.name} · {formatMoneyFull(e.balance)}</option>
              ))}
            </select>
          </div>
        )}

        {mode === 'income' && incomePreview && (
          <div className="preview-box">
            {incomePreview.splits.map(s => (
              <div key={s.envelopeId} className="preview-row">
                <span className="preview-dot" style={{ background: s.color }} />
                <span className="preview-name">{s.name}</span>
                <span className="preview-amount">+{formatMoneyFull(s.amount)}</span>
              </div>
            ))}
            {incomePreview.unallocated > 0 && (
              <div className="preview-unalloc">
                Unallocated: {formatMoneyFull(incomePreview.unallocated)} (stays in buffer)
              </div>
            )}
          </div>
        )}

        {mode === 'expense' && expensePreview && expensePreview.splits.length > 0 && (
          <div className="preview-box">
            {expensePreview.splits.map(s => (
              <div key={s.envelopeId} className="preview-row">
                <span className="preview-dot" style={{ background: s.color }} />
                <span className="preview-name">{s.name}</span>
                <span className="preview-amount" style={{ color: 'var(--red)' }}>
                  −{formatMoneyFull(Math.abs(s.amount))}
                </span>
              </div>
            ))}
            {expensePreview.shortfall > 0 && (
              <div className="preview-unalloc" style={{ color: 'var(--red)' }}>
                Short by {formatMoneyFull(expensePreview.shortfall)}
              </div>
            )}
          </div>
        )}

        {error && <div className="error-msg">{error}</div>}

        <button
          className="btn-primary"
          onClick={handleApply}
          disabled={!parsed}
        >
          Apply
        </button>
      </div>
    </div>
  )
}
