import { Routes, Route } from 'react-router-dom'
import { useApp } from './context/AppContext.jsx'
import Sidebar from './components/Sidebar.jsx'
import AddTransactionSheet from './components/AddTransactionSheet.jsx'
import EnvelopesPage from './pages/EnvelopesPage.jsx'
import EnvelopeDetail from './pages/EnvelopeDetail.jsx'
import TransactionsPage from './pages/TransactionsPage.jsx'
import RulesPage from './pages/RulesPage.jsx'

function AppShell() {
  const { sheetState } = useApp()

  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        <Routes>
          <Route path="/" element={<EnvelopesPage />} />
          <Route path="/envelopes/:id" element={<EnvelopeDetail />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/rules" element={<RulesPage />} />
        </Routes>
      </main>
      {sheetState && <AddTransactionSheet />}
    </div>
  )
}

export default function App() {
  return <AppShell />
}
