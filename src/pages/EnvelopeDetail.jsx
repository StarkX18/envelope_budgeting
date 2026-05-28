import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { deadlineStatus, formatDate, formatDeadline } from '../lib/dates.js'
import { formatMoney, formatMoneyFull } from '../lib/money.js'

const IconArrowLeft = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5M12 5l-7 7 7 7"/>
  </svg>
)

const STATUS_LABELS = {
  funded:     'Fully Funded',
  ahead:      'Ahead of Schedule',
  'on-track': 'On Track',
  behind:     'Behind',
  'no-goal':  'No Goal Set',
}

export default function EnvelopeDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { envelopes, transactions, openSheet, deleteEnvelope } = useApp()

  const envelope = envelopes.find(e => e.id === id)
  if (!envelope) {
    return (
      <div className="page">
        <a className="back-link" onClick={() => navigate('/')}><IconArrowLeft /> Envelopes</a>
        <p style={{ color: 'var(--text-muted)' }}>Envelope not found.</p>
      </div>
    )
  }

  const { name, description, balance, target, deadline, color, priority } = envelope
  const pct = target > 0 ? Math.min(100, (balance / target) * 100) : 0
  const status = deadlineStatus(envelope)

  const envTxs = transactions.filter(tx =>
    tx.splits.some(s => s.envelopeId === id)
  )

  function handleDelete() {
    if (window.confirm(`Delete "${name}"? This can't be undone.`)) {
      deleteEnvelope(id)
      navigate('/')
    }
  }

  return (
    <div className="page">
      <button className="back-link" onClick={() => navigate('/')}>
        <IconArrowLeft /> Envelopes
      </button>

      <div className="detail-hero" style={{ '--env-color': color }}>
        <div className="detail-env-name">
          <span className="detail-color-dot" style={{ background: color }} />
          <h1 className="detail-name">{name}</h1>
        </div>
        {description && <p className="detail-desc">{description}</p>}

        <div className="detail-balance">{formatMoneyFull(balance)}</div>

        <div className="detail-progress-track">
          <div className="detail-progress-fill" style={{ width: `${pct}%`, background: color }} />
        </div>

        <div className="detail-stats">
          <div className="detail-stat">
            <span className="detail-stat-label">Target</span>
            <span className="detail-stat-value">{target > 0 ? formatMoneyFull(target) : '—'}</span>
          </div>
          <div className="detail-stat">
            <span className="detail-stat-label">Progress</span>
            <span className="detail-stat-value">{target > 0 ? `${Math.round(pct)}%` : '—'}</span>
          </div>
          <div className="detail-stat">
            <span className="detail-stat-label">Deadline</span>
            <span className="detail-stat-value">{deadline ? formatDeadline(deadline) : '—'}</span>
          </div>
          <div className="detail-stat">
            <span className="detail-stat-label">Status</span>
            <span className={`status-pill status-pill--${status}`} style={{ alignSelf: 'flex-start' }}>
              {STATUS_LABELS[status]}
            </span>
          </div>
          <div className="detail-stat">
            <span className="detail-stat-label">Waterfall priority</span>
            <span className="detail-stat-value">#{priority}</span>
          </div>
        </div>

        <div className="detail-actions">
          <button className="btn-primary" onClick={() => openSheet('income', id)}>
            Add Money
          </button>
          <button className="btn-secondary" onClick={() => openSheet('expense', id)}>
            Log Expense
          </button>
          <button className="btn-danger" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      <div className="section-heading">
        Transaction history ({envTxs.length})
      </div>

      {envTxs.length === 0 ? (
        <div className="empty-state">No transactions for this envelope yet.</div>
      ) : (
        <div className="tx-list">
          {envTxs.map(tx => {
            const split = tx.splits.find(s => s.envelopeId === id)
            return (
              <div key={tx.id} className="tx-row">
                <div className={`tx-icon tx-icon--${tx.kind}`}>
                  {tx.kind === 'income' ? '↑' : '↓'}
                </div>
                <div className="tx-info">
                  <div className="tx-desc">{tx.description}</div>
                  <div className="tx-meta">{formatDate(tx.createdAt)}</div>
                </div>
                <div className={`tx-amount tx-amount--${tx.kind}`}>
                  {split?.amount > 0 ? '+' : '−'}{formatMoneyFull(Math.abs(split?.amount || 0))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
