// Zero-dependency RFC 8259 strict JSON line & column syntax error scanner.
// MIT License (c) 2026 Leon — https://devkitpad.com/?utm_source=github.com

class LocatedError extends Error {
  constructor(code, pos) {
    super(code)
    this.code = code
    this.pos = pos
  }
}

function scan(src) {
  let i = 0
  const n = src.length
  const ws = () => {
    while (i < n) {
      const c = src.charCodeAt(i)
      if (c === 32 || c === 9 || c === 10 || c === 13) i++
      else break
    }
  }
  const fail = (code, at = i) => {
    throw new LocatedError(code, at)
  }
  const str = () => {
    i++
    while (i < n) {
      const c = src[i]
      if (c === '"') {
        i++
        return
      }
      if (c === '\\') {
        const e = src[i + 1]
        if (e === undefined) fail('unexpected_end', n)
        if (e === 'u') {
          if (!/^[0-9a-fA-F]{4}$/.test(src.slice(i + 2, i + 6))) fail('invalid_escape', i)
          i += 6
          continue
        }
        if (!'"\\/bfnrt'.includes(e)) fail('invalid_escape', i)
        i += 2
        continue
      }
      if (src.charCodeAt(i) < 0x20) fail('control_char', i)
      i++
    }
    fail('unexpected_end', n)
  }
  const num = () => {
    const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(src.slice(i, i + 400))
    if (!m || m[0] === '-' || m[0] === '') fail('invalid_number', i)
    const after = src[i + m[0].length]
    if (after && /[0-9.eE+-]/.test(after)) fail('invalid_number', i + m[0].length)
    i += m[0].length
  }
  const value = () => {
    ws()
    if (i >= n) fail('unexpected_end', n)
    const c = src[i]
    if (c === '{') return obj()
    if (c === '[') return arr()
    if (c === '"') return str()
    if (c === "'") fail('single_quote', i)
    if (c === '-' || (c >= '0' && c <= '9')) return num()
    for (const lit of ['true', 'false', 'null']) {
      if (src.startsWith(lit, i)) {
        i += lit.length
        return
      }
    }
    fail('unexpected_token', i)
  }
  const obj = () => {
    i++
    ws()
    if (src[i] === '}') {
      i++
      return
    }
    for (;;) {
      ws()
      if (i >= n) fail('unexpected_end', n)
      const c = src[i]
      if (c === '}') fail('trailing_comma', i)
      if (c === "'") fail('single_quote', i)
      if (c !== '"') {
        if (/[A-Za-z_$]/.test(c)) fail('unquoted_key', i)
        fail('not_string', i)
      }
      str()
      ws()
      if (src[i] !== ':') fail(i >= n ? 'unexpected_end' : 'missing_colon', i)
      i++
      value()
      ws()
      if (i >= n) fail('unexpected_end', n)
      if (src[i] === ',') {
        i++
        continue
      }
      if (src[i] === '}') {
        i++
        return
      }
      fail('missing_comma', i)
    }
  }
  const arr = () => {
    i++
    ws()
    if (src[i] === ']') {
      i++
      return
    }
    for (;;) {
      ws()
      if (src[i] === ']') fail('trailing_comma', i)
      value()
      ws()
      if (i >= n) fail('unexpected_end', n)
      if (src[i] === ',') {
        i++
        continue
      }
      if (src[i] === ']') {
        i++
        return
      }
      fail('missing_comma', i)
    }
  }
  ws()
  if (i >= n) fail('empty', 0)
  value()
  ws()
  if (i < n) fail('trailing_data', i)
}

export function locate(src, pos) {
  let line = 1
  let last = -1
  const end = Math.min(pos, src.length)
  for (let k = 0; k < end; k++) {
    if (src.charCodeAt(k) === 10) {
      line++
      last = k
    }
  }
  return { line, col: end - last }
}

export function findJsonError(src) {
  try {
    scan(src)
    return null
  } catch (e) {
    if (e instanceof LocatedError) {
      const { line, col } = locate(src, e.pos)
      return { code: e.code, pos: e.pos, line, col, ch: src[e.pos] ?? '' }
    }
    return { code: 'unexpected_token', pos: 0, line: 1, col: 1, ch: '' }
  }
}

export function parseJson(src) {
  if (!src.trim()) {
    return { ok: false, error: { code: 'empty', pos: 0, line: 1, col: 1, ch: '' } }
  }
  try {
    return { ok: true, value: JSON.parse(src) }
  } catch {
    return { ok: false, error: findJsonError(src) ?? { code: 'unexpected_token', pos: 0, line: 1, col: 1, ch: '' } }
  }
}

export async function measureNetworkRequests(fn) {
  const before = typeof performance !== 'undefined' ? performance.getEntriesByType('resource').length : 0
  await fn()
  const after = typeof performance !== 'undefined' ? performance.getEntriesByType('resource').length : 0
  return Math.max(0, after - before)
}
