import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import EnvelopeCard from '../components/EnvelopeCard.jsx'
import { formatMoney, formatMoneyFull, parseMoney } from '../lib/money.js'

const IconPlus = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M12 5v14M5 12h14"/>
  </svg>
)

function AddEnvelopeModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: '', description: '', target: '', balance: '', deadline: '' })
  const [error, setError] = useState('')

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); setError('') }

  function handleSubmit(e) {
    e.preventDefault()
    const result = onAdd(form)
    if (result.error) { setError(result.error); return }
    onClose()
  }

  return (
    <div className="modal-center-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">New Envelope</span>
          <button className="sheet-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="field">
            <label className="field-label">Name</label>
            <input className="field-input" placeholder="e.g. Home Down Payment" value={form.name} onChange={e => set('name', e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label">Description</label>
            <input className="field-input" placeholder="What is this for?" value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div className="form-row">
            <div className="field">
              <label className="field-label">Target (₹)</label>
              <input className="field-input" type="number" placeholder="500000" value={form.target} onChange={e => set('target', e.target.value)} />
            </div>
            <div className="field">
              <label className="field-label">Starting balance</label>
              <input className="field-input" type="number" placeholder="0" value={form.balance} onChange={e => set('balance', e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label className="field-label">Deadline</label>
            <input className="field-input" type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} />
          </div>
          {error && <div className="error-msg">{error}</div>}
          <button type="submit" className="btn-primary" style={{ marginTop: 4 }}>Create Envelope</button>
        </form>
      </div>
    </div>
  )
}

export default function EnvelopesPage() {
  const { envelopes, totalBalance, openSheet, addEnvelope } = useApp()
  const [showAdd, setShowAdd] = useState(false)

  const totalTarget = envelopes.reduce((s, e) => s + (e.target || 0), 0)
  const fullyFunded = envelopes.filter(e => e.balance >= e.target && e.target > 0).length

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Envelopes</h1>
        <div className="page-actions">
          <button className="btn-secondary" onClick={() => openSheet('income')}>Add Income</button>
          <button className="btn-secondary" onClick={() => openSheet('expense')}>Log Expense</button>
          <button className="btn-primary" onClick={() => setShowAdd(true)}>
            <IconPlus style={{ width: 14, height: 14 }} /> New
          </button>
        </div>
      </div>

      <div className="summary-line">
        <span className="summary-main">{formatMoneyFull(totalBalance)}</span>
        <span className="summary-sep">·</span>
        <span className="summary-sub">{totalTarget > 0 ? `${Math.round((totalBalance / totalTarget) * 100)}% of ${formatMoney(totalTarget)} target` : `${envelopes.length} envelopes`}</span>
        {fullyFunded > 0 && <><span className="summary-sep">·</span><span className="summary-ok">{fullyFunded} funded</span></>}
      </div>

      <div className="envelopes-grid">
        {envelopes.map(env => <EnvelopeCard key={env.id} envelope={env} />)}
        <div className="envelope-card-new" onClick={() => setShowAdd(true)} role="button" tabIndex={0}>
          <IconPlus /> New envelope
        </div>
      </div>

      {showAdd && (
        <AddEnvelopeModal onClose={() => setShowAdd(false)} onAdd={addEnvelope} />
      )}
    </div>
  )
}
