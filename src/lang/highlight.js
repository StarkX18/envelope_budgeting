const KW   = new Set(['on','if','elif','else','and','or','not'])
const SP   = new Set(['remaining','amount'])
const BLT  = new Set(['min','max','abs'])
const MTH  = new Set(['fill','drain'])
const ATR  = new Set(['balance','target'])

const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')

export function highlight(source) {
  return source.split('\n').map(highlightLine).join('\n')
}

function highlightLine(line) {
  let out = ''
  let i = 0
  let afterDot = false

  while (i < line.length) {
    const ch = line[i]

    if (ch === ' ' || ch === '\t') { out += ch; i++; continue }

    if (ch === '#') {
      out += `<span class="hl-comment">${esc(line.slice(i))}</span>`
      break
    }

    // Number
    const nm = line.slice(i).match(/^(\d+\.?\d*|\.\d+)/)
    if (nm) {
      out += `<span class="hl-num">${esc(nm[0])}</span>`
      i += nm[0].length; afterDot = false; continue
    }

    // Identifier
    const id = line.slice(i).match(/^[a-zA-Z_][a-zA-Z0-9_]*/)
    if (id) {
      const w = id[0]; const lo = w.toLowerCase()
      const after = line.slice(i + w.length).trimStart()
      let cls
      if (afterDot) {
        cls = MTH.has(lo) ? 'hl-method' : ATR.has(lo) ? 'hl-attr' : 'hl-attr'
      } else if (KW.has(lo))  { cls = 'hl-kw'  }
      else if (SP.has(lo))    { cls = 'hl-sp'   }
      else if (BLT.has(lo))   { cls = 'hl-blt'  }
      else if (after[0]==='('){ cls = 'hl-fn'   }
      else                    { cls = 'hl-ident' }
      out += `<span class="${cls}">${esc(w)}</span>`
      i += w.length; afterDot = false; continue
    }

    // Two-char ops
    const two = line.slice(i, i+2)
    if (['==','!=','<=','>='].includes(two)) {
      out += `<span class="hl-op">${esc(two)}</span>`; i += 2; afterDot = false; continue
    }

    // Single char
    if (ch === '.') {
      out += `<span class="hl-punct">.</span>`; afterDot = true; i++; continue
    }
    if ('+-*/<>%='.includes(ch)) out += `<span class="hl-op">${esc(ch)}</span>`
    else if ('():,'.includes(ch)) out += `<span class="hl-punct">${esc(ch)}</span>`
    else out += esc(ch)
    i++; afterDot = false
  }
  return out
}
