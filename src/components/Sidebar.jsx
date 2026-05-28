import { NavLink } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { formatMoney } from '../lib/money.js'

const IconEnvelopes = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="16" rx="2"/>
    <path d="m2 10 10 5 10-5"/>
  </svg>
)

const IconTransactions = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6"/>
  </svg>
)

const IconRules = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
    <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
)

const IconPlus = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M12 5v14M5 12h14"/>
  </svg>
)

export default function Sidebar() {
  const { totalBalance, openSheet } = useApp()

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark">V</div>
        Vault
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/" end className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <IconEnvelopes /> Envelopes
        </NavLink>
        <NavLink to="/transactions" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <IconTransactions /> Transactions
        </NavLink>
        <NavLink to="/rules" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <IconRules /> Rules
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div>
          <div className="sidebar-balance-label">Total balance</div>
          <div className="sidebar-balance-amount">{formatMoney(totalBalance)}</div>
        </div>
        <button className="btn-primary" onClick={() => openSheet('expense')}>
          <IconPlus /> Add Transaction
        </button>
      </div>
    </aside>
  )
}
