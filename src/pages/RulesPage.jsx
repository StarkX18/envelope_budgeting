import { useMemo, useRef, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { parse, evaluate, highlight, slugify } from '../lang/index.js'
import { formatMoneyFull } from '../lib/money.js'

// ── Code editor: textarea + highlight overlay ──────────────────
function CodeEditor({ value, onChange }) {
  const taRef = useRef(null)
  const preRef = useRef(null)
  const html = useMemo(() => highlight(value) + '\n', [value])

  function syncScroll() {
    if (preRef.current && taRef.current) {
      preRef.current.scrollTop = taRef.current.scrollTop
      preRef.current.scrollLeft = taRef.current.scrollLeft
    }
  }

  return (
    <div className="code-editor">
      <pre
        ref={preRef}
        className="code-pre"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <textarea
        ref={taRef}
        className="code-textarea"
        value={value}
        onChange={e => onChange(e.target.value)}
        onScroll={syncScroll}
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
        autoComplete="off"
      />
    </div>
  )
}

// ── Preview panel ──────────────────────────────────────────────
function ScriptPreview({ draftScript, envelopes }) {
  const [testAmount, setTestAmount] = useState('150000')
  const [testEvent, setTestEvent]   = useState('income')
  const [result, setResult]         = useState(null)

  function runPreview() {
    try {
      const ast = parse(draftScript)
      const r = evaluate(ast, envelopes, testEvent, Number(testAmount) || 0)
      setResult(r)
    } catch (e) {
      setResult({ error: e.message })
    }
  }

  return (
    <div className="script-preview">
      <div className="sp-title">Preview</div>
      <div className="sp-controls">
        <div className="mode-toggle" style={{ width: 180 }}>
          <button className={testEvent === 'income' ? 'active active--income' : ''} onClick={() => setTestEvent('income')}>Income</button>
          <button className={testEvent === 'expense' ? 'active active--expense' : ''} onClick={() => setTestEvent('expense')}>Expense</button>
        </div>
        <div className="amount-field" style={{ flex: 1, padding: '8px 12px' }}>
          <span className="amount-prefix" style={{ fontSize: 16 }}>₹</span>
          <input
            className="amount-input"
            style={{ fontSize: 16 }}
            type="number"
            value={testAmount}
            onChange={e => setTestAmount(e.target.value)}
          />
        </div>
        <button className="btn-secondary" style={{ whiteSpace: 'nowrap' }} onClick={runPreview}>Run</button>
      </div>

      {result && (
        result.error
          ? <div className="error-msg">{result.error}</div>
          : <div className="preview-box">
              {result.splits.map((s, i) => (
                <div key={i} className="preview-row">
                  <span className="preview-dot" style={{ background: s.color }} />
                  <span className="preview-name">{s.name}</span>
                  <span className="preview-amount" style={{ color: s.amount > 0 ? 'var(--green)' : 'var(--red)' }}>
                    {s.amount > 0 ? '+' : '−'}{formatMoneyFull(Math.abs(s.amount))}
                  </span>
                </div>
              ))}
              {result.remaining > 0 && (
                <div className="preview-unalloc">Unallocated: {formatMoneyFull(result.remaining)}</div>
              )}
            </div>
      )}
    </div>
  )
}

// ── Main page ──────────────────────────────────────────────────
export default function RulesPage() {
  const {
    envelopes, incomeRules, ruleTotal, updateRule, movePriority,
    script, activateScript, deactivateScript, generateDefaultScript,
  } = useApp()

  const [tab, setTab]           = useState(script ? 'script' : 'visual')
  const [draftScript, setDraft] = useState(() => script || generateDefaultScript())
  const [parseError, setParseError] = useState('')
  const [saved, setSaved]       = useState(!!script)

  const sortedEnvelopes = [...envelopes].sort((a, b) => a.priority - b.priority)

  function handleScriptChange(src) {
    setDraft(src)
    setSaved(false)
    setParseError('')
  }

  function handleApply() {
    try {
      parse(draftScript)
      activateScript(draftScript)
      setSaved(true)
      setParseError('')
    } catch (e) {
      setParseError(e.message)
    }
  }

  function handleDisable() {
    deactivateScript()
    setSaved(false)
    setTab('visual')
  }

  function handleGenerate() {
    const s = generateDefaultScript()
    setDraft(s)
    setSaved(false)
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Rules</h1>
        <div className="filter-tabs" style={{ margin: 0 }}>
          <button className={`filter-tab${tab === 'visual' ? ' active' : ''}`} onClick={() => setTab('visual')}>Visual</button>
          <button className={`filter-tab${tab === 'script' ? ' active' : ''}`} onClick={() => setTab('script')}>
            Script {script && <span style={{ marginLeft: 5, color: 'var(--green)', fontSize: 10 }}>●</span>}
          </button>
        </div>
      </div>

      {tab === 'visual' && (
        <>
          {script && (
            <div className="error-msg" style={{ background: 'var(--primary-dim)', color: 'var(--primary)', marginBottom: 20 }}>
              Script mode is active — visual changes won't take effect. <button className="btn-ghost" style={{ display: 'inline', padding: '0 6px' }} onClick={handleDisable}>Disable script</button>
            </div>
          )}

          <div className="rules-section">
            <div className="rules-section-title">Income split</div>
            <div className="rules-section-sub">Percentage of each income that flows to each envelope.</div>
            {envelopes.map(env => {
              const rule = incomeRules.find(r => r.envelopeId === env.id)
              if (!rule) return null
              return (
                <div key={env.id} className="rule-row">
                  <span className="rule-dot" style={{ background: env.color }} />
                  <span className="rule-name">{env.name}</span>
                  <div className="rule-input-wrap">
                    <input className="rule-input" type="number" min="0" max="100" step="1"
                      value={rule.value} onChange={e => updateRule(rule.id, e.target.value)} />
                    <span className="rule-pct-label">%</span>
                  </div>
                </div>
              )
            })}
            <div className="rules-total-bar">
              <span style={{ color: ruleTotal > 100 ? 'var(--red)' : 'var(--text-muted)' }}>
                {ruleTotal}% allocated{ruleTotal > 100 ? ' — over 100%' : ruleTotal < 100 ? ` · ${100 - ruleTotal}% unallocated` : ' ✓'}
              </span>
            </div>
            <div className="rules-total-track">
              <div className={`rules-total-fill${ruleTotal > 100 ? ' rules-total-fill--over' : ''}`}
                style={{ width: `${Math.min(100, ruleTotal)}%` }} />
            </div>
          </div>

          <div className="rules-section">
            <div className="rules-section-title">Waterfall order</div>
            <div className="rules-section-sub">Priority order for auto expense depletion.</div>
            {sortedEnvelopes.map((env, idx) => (
              <div key={env.id} className="waterfall-row">
                <div className="waterfall-priority">{env.priority}</div>
                <span className="rule-dot" style={{ background: env.color }} />
                <span className="waterfall-name">{env.name}</span>
                <span className="waterfall-balance">{formatMoneyFull(env.balance)}</span>
                <div className="waterfall-controls">
                  <button className="waterfall-btn" onClick={() => movePriority(env.id, -1)} disabled={idx === 0}>↑</button>
                  <button className="waterfall-btn" onClick={() => movePriority(env.id, 1)} disabled={idx === sortedEnvelopes.length - 1}>↓</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'script' && (
        <div className="script-tab">
          <div className="script-ref">
            <div className="sp-title">Variables</div>
            <div className="script-ref-grid">
              {envelopes.map(env => (
                <div key={env.id} className="script-ref-row">
                  <span className="script-slug">{slugify(env.name)}</span>
                  <span className="script-ref-name">{env.name}</span>
                </div>
              ))}
            </div>
          </div>

          <CodeEditor value={draftScript} onChange={handleScriptChange} />

          {parseError && <div className="error-msg">{parseError}</div>}

          <div className="script-actions">
            <button className="btn-primary" onClick={handleApply}>
              {saved ? 'Script Active ✓' : 'Apply Script'}
            </button>
            <button className="btn-secondary" onClick={handleGenerate}>Generate from Rules</button>
            {script && <button className="btn-danger" onClick={handleDisable}>Disable</button>}
          </div>

          <ScriptPreview draftScript={draftScript} envelopes={envelopes} />
        </div>
      )}
    </div>
  )
}
