function deadline(months) {
  const d = new Date()
  d.setMonth(d.getMonth() + months)
  return d.toISOString().split('T')[0]
}

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString()
}

export const MONTHLY_INCOME = 150000

export const initialEnvelopes = [
  {
    id: 'emergency',
    name: 'Emergency Fund',
    description: '6 months of living expenses',
    balance: 280000,
    target: 500000,
    deadline: deadline(18),
    priority: 1,
    color: '#10b981',
  },
  {
    id: 'monthly',
    name: 'Monthly Expenses',
    description: 'Rent, groceries, utilities, transport',
    balance: 48000,
    target: 60000,
    deadline: deadline(1),
    priority: 2,
    color: '#6366f1',
  },
  {
    id: 'retirement',
    name: 'Retirement / NPS',
    description: 'Long-term corpus building',
    balance: 420000,
    target: 5000000,
    deadline: deadline(240),
    priority: 3,
    color: '#8b5cf6',
  },
  {
    id: 'vacation',
    name: 'Europe Trip',
    description: 'Summer 2026',
    balance: 42000,
    target: 150000,
    deadline: deadline(8),
    priority: 4,
    color: '#f59e0b',
  },
  {
    id: 'wedding',
    name: 'Wedding Fund',
    description: 'Saving up for the big day',
    balance: 85000,
    target: 800000,
    deadline: deadline(30),
    priority: 5,
    color: '#ec4899',
  },
]

export const initialIncomeRules = [
  { id: 'rule-emergency', envelopeId: 'emergency', type: 'percentage', value: 10 },
  { id: 'rule-monthly', envelopeId: 'monthly', type: 'percentage', value: 40 },
  { id: 'rule-retirement', envelopeId: 'retirement', type: 'percentage', value: 20 },
  { id: 'rule-vacation', envelopeId: 'vacation', type: 'percentage', value: 10 },
  { id: 'rule-wedding', envelopeId: 'wedding', type: 'percentage', value: 15 },
]

export const initialTransactions = [
  {
    id: 'tx-1',
    kind: 'income',
    description: 'June salary credit',
    amount: 150000,
    createdAt: daysAgo(14),
    splits: [
      { envelopeId: 'emergency', amount: 15000, name: 'Emergency Fund', color: '#10b981' },
      { envelopeId: 'monthly', amount: 60000, name: 'Monthly Expenses', color: '#6366f1' },
      { envelopeId: 'retirement', amount: 30000, name: 'Retirement / NPS', color: '#8b5cf6' },
      { envelopeId: 'vacation', amount: 15000, name: 'Europe Trip', color: '#f59e0b' },
      { envelopeId: 'wedding', amount: 22500, name: 'Wedding Fund', color: '#ec4899' },
    ],
  },
  {
    id: 'tx-2',
    kind: 'expense',
    description: 'BigBasket monthly order',
    amount: 4800,
    createdAt: daysAgo(7),
    splits: [{ envelopeId: 'monthly', amount: -4800, name: 'Monthly Expenses', color: '#6366f1' }],
  },
  {
    id: 'tx-3',
    kind: 'expense',
    description: 'Zomato dinner',
    amount: 920,
    createdAt: daysAgo(2),
    splits: [{ envelopeId: 'monthly', amount: -920, name: 'Monthly Expenses', color: '#6366f1' }],
  },
  {
    id: 'tx-4',
    kind: 'expense',
    description: 'Ola cab, airport',
    amount: 680,
    createdAt: daysAgo(1),
    splits: [{ envelopeId: 'monthly', amount: -680, name: 'Monthly Expenses', color: '#6366f1' }],
  },
]
