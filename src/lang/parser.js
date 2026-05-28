import { lex } from './lexer.js'

export function parse(source) {
  const tokens = lex(source).filter(t => t.type !== 'COMMENT')
  let pos = 0

  const peek = () => tokens[pos]
  const consume = () => tokens[pos++]

  function expect(type) {
    const t = tokens[pos]
    if (!t || t.type !== type)
      throw new Error(`Expected ${type}, got ${t?.type ?? 'EOF'} at line ${t?.line}`)
    return tokens[pos++]
  }

  function skipNewlines() {
    while (peek()?.type === 'NEWLINE') consume()
  }

  // ── Expressions ────────────────────────────────────────────────
  function parseExpr() { return parseComparison() }

  function parseComparison() {
    let left = parseAddition()
    if (['==','!=','<','>','<=','>='].includes(peek()?.type)) {
      const op = consume().type
      return { type: 'BinaryOp', op, left, right: parseAddition() }
    }
    return left
  }

  function parseAddition() {
    let left = parseMultiplication()
    while (peek()?.type === '+' || peek()?.type === '-') {
      const op = consume().type
      left = { type: 'BinaryOp', op, left, right: parseMultiplication() }
    }
    return left
  }

  function parseMultiplication() {
    let left = parseUnary()
    while (peek()?.type === '*' || peek()?.type === '/') {
      const op = consume().type
      left = { type: 'BinaryOp', op, left, right: parseUnary() }
    }
    return left
  }

  function parseUnary() {
    if (peek()?.type === '-') { consume(); return { type: 'Unary', op: '-', operand: parsePrimary() } }
    return parsePrimary()
  }

  function parseArgs() {
    const args = []
    if (peek()?.type === ')') return args
    args.push(parseExpr())
    while (peek()?.type === ',') { consume(); args.push(parseExpr()) }
    return args
  }

  function parsePrimary() {
    const t = peek()

    if (t?.type === '(') {
      consume(); const e = parseExpr(); expect(')'); return e
    }

    if (t?.type === 'NUMBER') {
      consume(); return { type: 'Literal', value: t.value }
    }

    if (t?.type === 'IDENT') {
      let node = { type: 'Ident', name: consume().value }

      while (peek()?.type === '(' || peek()?.type === '.') {
        if (peek()?.type === '(') {
          consume()
          const args = parseArgs()
          expect(')')
          node = { type: 'Call', callee: node, args }
        } else {
          consume() // '.'
          const attr = expect('IDENT').value
          if (peek()?.type === '(') {
            consume()
            const args = parseArgs()
            expect(')')
            node = { type: 'MethodCall', object: node, method: attr, args }
          } else {
            node = { type: 'Attr', object: node, attr }
          }
        }
      }
      return node
    }

    throw new Error(`Expected expression, got ${t?.type} at line ${t?.line}`)
  }

  // ── Statements ─────────────────────────────────────────────────
  function parseBlock() {
    const stmts = []
    while (peek()?.type !== 'DEDENT' && peek()?.type !== 'EOF') {
      if (peek()?.type === 'NEWLINE') { consume(); continue }
      stmts.push(parseStmt())
    }
    return stmts
  }

  function parseStmt() {
    if (peek()?.type === 'IF') {
      consume()
      const cond = parseExpr()
      expect(':'); expect('NEWLINE'); expect('INDENT')
      const body = parseBlock()
      expect('DEDENT')

      const elifs = []
      while (peek()?.type === 'ELIF') {
        consume()
        const ec = parseExpr()
        expect(':'); expect('NEWLINE'); expect('INDENT')
        const eb = parseBlock()
        expect('DEDENT')
        elifs.push({ cond: ec, body: eb })
      }

      let elseBody = null
      if (peek()?.type === 'ELSE') {
        consume()
        expect(':'); expect('NEWLINE'); expect('INDENT')
        elseBody = parseBlock()
        expect('DEDENT')
      }

      return { type: 'If', cond, body, elifs, elseBody }
    }

    const expr = parseExpr()
    if (peek()?.type === 'NEWLINE') consume()
    return { type: 'ExprStmt', expr }
  }

  // ── Handlers & program ─────────────────────────────────────────
  function parseHandler() {
    expect('ON')
    const event = expect('IDENT').value
    expect('('); const param = expect('IDENT').value; expect(')')
    expect(':'); expect('NEWLINE'); expect('INDENT')
    const body = parseBlock()
    expect('DEDENT')
    return { type: 'Handler', event, param, body }
  }

  skipNewlines()
  const handlers = []
  while (peek()?.type !== 'EOF') {
    if (peek()?.type === 'ON') handlers.push(parseHandler())
    else if (peek()?.type === 'NEWLINE') consume()
    else throw new Error(`Expected 'on' handler at line ${peek()?.line}`)
    skipNewlines()
  }
  return { type: 'Program', handlers }
}
