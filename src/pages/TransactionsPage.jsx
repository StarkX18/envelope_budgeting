import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { formatDate } from '../lib/dates.js'
import { formatMoneyFull } from '../lib/money.js'

export default function TransactionsPage() {
  const { transactions, envelopes } = useApp()
  const [filter, setFilter] = useState('all')

  const filtered = transactions.filter(tx =>
    filter === 'all' ? true : tx.kind === filter
  )

  function getEnvelopeName(id) {
    return envelopes.find(e => e.id === id)?.name || id
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Transactions</h1>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{transactions.length} total</div>
      </div>

      <div className="filter-tabs">
        {['all', 'income', 'expense'].map(f => (
          <button
            key={f}
            className={`filter-tab${filter === f ? ' active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">No {filter === 'all' ? '' : filter} transactions yet.</div>
      ) : (
        <div className="tx-list">
          {filtered.map(tx => (
            <div key={tx.id} className="tx-row">
              <div className={`tx-icon tx-icon--${tx.kind}`}>
                {tx.kind === 'income' ? '↑' : '↓'}
              </div>
              <div className="tx-info">
                <div className="tx-desc">{tx.description}</div>
                <div className="tx-meta">
                  <span>{formatDate(tx.createdAt)}</span>
                  {tx.splits.map(s => (
                    <span key={s.envelopeId} className="tx-tag">
                      <span className="tx-tag-dot" style={{ background: s.color }} />
                      {s.name || getEnvelopeName(s.envelopeId)}
                    </span>
                  ))}
                </div>
              </div>
              <div className={`tx-amount tx-amount--${tx.kind}`}>
                {tx.kind === 'income' ? '+' : '−'}{formatMoneyFull(tx.amount)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
