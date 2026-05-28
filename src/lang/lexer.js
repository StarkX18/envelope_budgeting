const KEYWORDS = new Set(['on', 'if', 'elif', 'else', 'and', 'or', 'not'])

export function lex(source) {
  const lines = source.split('\n')
  const tokens = []
  const indentStack = [0]

  for (let ln = 0; ln < lines.length; ln++) {
    const raw = lines[ln]

    // Count leading spaces
    let i = 0
    while (i < raw.length && raw[i] === ' ') i++
    const indent = i
    const content = raw.slice(i)

    // Skip blank lines
    if (!content.trim()) continue

    // Comment-only lines (still emit so highlighter works; parser will skip)
    if (content.trim().startsWith('#')) {
      tokens.push({ type: 'COMMENT', value: content.trim(), line: ln + 1 })
      continue
    }

    // INDENT / DEDENT
    const top = indentStack[indentStack.length - 1]
    if (indent > top) {
      indentStack.push(indent)
      tokens.push({ type: 'INDENT', line: ln + 1 })
    } else if (indent < top) {
      while (indentStack.length > 1 && indentStack[indentStack.length - 1] > indent) {
        indentStack.pop()
        tokens.push({ type: 'DEDENT', line: ln + 1 })
      }
    }

    // Tokenize content
    let col = 0
    while (col < content.length) {
      const ch = content[col]
      if (ch === ' ' || ch === '\t') { col++; continue }

      // Inline comment
      if (ch === '#') {
        tokens.push({ type: 'COMMENT', value: content.slice(col), line: ln + 1 })
        break
      }

      // Number (int or float)
      if (/\d/.test(ch) || (ch === '.' && /\d/.test(content[col + 1] ?? ''))) {
        let num = ''
        while (col < content.length && (/\d/.test(content[col]) || content[col] === '.')) num += content[col++]
        tokens.push({ type: 'NUMBER', value: parseFloat(num), line: ln + 1 })
        continue
      }

      // Identifier / keyword
      if (/[a-zA-Z_]/.test(ch)) {
        let id = ''
        while (col < content.length && /[a-zA-Z0-9_]/.test(content[col])) id += content[col++]
        const lower = id.toLowerCase()
        tokens.push({ type: KEYWORDS.has(lower) ? lower.toUpperCase() : 'IDENT', value: id, line: ln + 1 })
        continue
      }

      // Two-char operators
      const two = content.slice(col, col + 2)
      if (['==', '!=', '<=', '>='].includes(two)) {
        tokens.push({ type: two, value: two, line: ln + 1 })
        col += 2
        continue
      }

      // Single-char
      if ('+-*/():.,%<>='.includes(ch)) {
        tokens.push({ type: ch, value: ch, line: ln + 1 })
        col++
        continue
      }

      throw new Error(`Unexpected character '${ch}' at line ${ln + 1}`)
    }

    tokens.push({ type: 'NEWLINE', line: ln + 1 })
  }

  while (indentStack.length > 1) {
    indentStack.pop()
    tokens.push({ type: 'DEDENT', line: lines.length })
  }
  tokens.push({ type: 'EOF', line: lines.length })
  return tokens
}
