import { useNavigate } from 'react-router-dom'
import { deadlineStatus, formatDeadline } from '../lib/dates.js'
import { formatMoneyFull } from '../lib/money.js'

const STATUS_LABELS = {
  funded:     'Funded',
  ahead:      'Ahead',
  'on-track': 'On track',
  behind:     'Behind',
  'no-goal':  null,
}

export default function EnvelopeCard({ envelope }) {
  const navigate = useNavigate()
  const { id, name, balance, target, deadline, color } = envelope
  const pct = target > 0 ? Math.min(100, (balance / target) * 100) : 0
  const status = deadlineStatus(envelope)
  const deadlineLabel = formatDeadline(deadline)
  const label = STATUS_LABELS[status]

  return (
    <div
      className="envelope-card"
      style={{ '--env-color': color }}
      onClick={() => navigate(`/envelopes/${id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && navigate(`/envelopes/${id}`)}
    >
      <div className="card-accent" />
      <div className="card-body">
        <div className="card-top">
          <span className="card-name">{name}</span>
          <span className="card-balance-inline">{formatMoneyFull(balance)}</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="card-meta">
          {target > 0 && <span>{Math.round(pct)}% of {formatMoneyFull(target)}</span>}
          {deadlineLabel && <span>{deadlineLabel}</span>}
        </div>
      </div>
      <div className="card-side">
        {label && <span className={`status-pill status-pill--${status}`}>{label}</span>}
      </div>
    </div>
  )
}
