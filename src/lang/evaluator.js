export function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
}

export function evaluate(ast, envelopes, event, amount) {
  const handler = ast.handlers.find(h => h.event === event)
  if (!handler) return { splits: [], warnings: [`No 'on ${event}' block defined`] }

  const splits = []
  const balances = Object.fromEntries(envelopes.map(e => [e.id, e.balance]))
  let allocated = 0

  function makeEnv(env) {
    return {
      get balance() { return balances[env.id] },
      get target()  { return env.target },
      fill(n) {
        n = Math.max(0, Math.round(n))
        if (!n) return
        splits.push({ envelopeId: env.id, amount: n, name: env.name, color: env.color })
        balances[env.id] += n
        allocated += n
      },
      drain(n) {
        const avail = balances[env.id]
        n = Math.max(0, Math.min(Math.round(n), avail))
        if (!n) return
        splits.push({ envelopeId: env.id, amount: -n, name: env.name, color: env.color })
        balances[env.id] -= n
        allocated += n
      },
    }
  }

  const scope = {
    amount,
    get remaining() { return Math.max(0, amount - allocated) },
    min: (...a) => Math.min(...a),
    max: (...a) => Math.max(...a),
    abs: Math.abs,
  }
  for (const env of envelopes) scope[slugify(env.name)] = makeEnv(env)

  try {
    execBlock(handler.body, scope)
  } catch (e) {
    return { splits, error: e.message }
  }

  return { splits, remaining: Math.max(0, amount - allocated) }
}

function execBlock(stmts, scope) {
  for (const s of stmts) execStmt(s, scope)
}

function execStmt(stmt, scope) {
  if (stmt.type === 'If') {
    if (truthy(evalExpr(stmt.cond, scope))) { execBlock(stmt.body, scope); return }
    for (const el of stmt.elifs) {
      if (truthy(evalExpr(el.cond, scope))) { execBlock(el.body, scope); return }
    }
    if (stmt.elseBody) execBlock(stmt.elseBody, scope)
  } else if (stmt.type === 'ExprStmt') {
    evalExpr(stmt.expr, scope)
  }
}

function truthy(v) { return v !== false && v !== 0 && v !== null && v !== undefined }

export function evalExpr(node, scope) {
  switch (node.type) {
    case 'Literal': return node.value

    case 'Ident': {
      if (!(node.name in scope)) throw new Error(`Undefined: '${node.name}'`)
      return scope[node.name]
    }

    case 'Attr': {
      const obj = evalExpr(node.object, scope)
      if (obj == null || typeof obj !== 'object') throw new Error(`Cannot read .${node.attr}`)
      const v = obj[node.attr]
      if (v === undefined) throw new Error(`Unknown attribute '${node.attr}'`)
      return v
    }

    case 'MethodCall': {
      const obj = evalExpr(node.object, scope)
      if (obj == null) throw new Error(`Cannot call .${node.method}() — object is null`)
      const m = obj[node.method]
      if (typeof m !== 'function') throw new Error(`.${node.method} is not a method`)
      return m.call(obj, ...node.args.map(a => evalExpr(a, scope)))
    }

    case 'Call': {
      const fn = scope[node.callee.name]
      if (typeof fn !== 'function') throw new Error(`'${node.callee.name}' is not callable`)
      return fn(...node.args.map(a => evalExpr(a, scope)))
    }

    case 'BinaryOp': {
      const l = evalExpr(node.left, scope)
      const r = evalExpr(node.right, scope)
      switch (node.op) {
        case '+':  return l + r
        case '-':  return l - r
        case '*':  return l * r
        case '/':  if (!r) throw new Error('Division by zero'); return l / r
        case '==': return l === r
        case '!=': return l !== r
        case '<':  return l < r
        case '>':  return l > r
        case '<=': return l <= r
        case '>=': return l >= r
        default: throw new Error(`Unknown operator: ${node.op}`)
      }
    }

    case 'Unary':
      return node.op === '-' ? -evalExpr(node.operand, scope) : evalExpr(node.operand, scope)

    default:
      throw new Error(`Unknown AST node: ${node.type}`)
  }
}
