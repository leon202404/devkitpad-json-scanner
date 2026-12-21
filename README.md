# devkitpad-json-scanner

> Zero-dependency **RFC 8259 JSON line-and-column syntax error scanner** + **Resource Timing API zero-upload verification helper** — extracted from [DevKitPad JSON Formatter & Validator](https://devkitpad.com/?utm_source=github.com).

[日本語版 README (README.ja.md)](./README.ja.md) · [Live Browser Tool (Zero Upload)](https://devkitpad.com/?utm_source=github.com)

## Why this exists

Native `JSON.parse()` is fast, but when syntax fails, browsers often return generic messages like `Unexpected token }` without clear diagnostics or human-readable error codes. This ~180-line strict RFC 8259 scanner runs **only on parse failure** to report:

- Exact `line`, `col`, byte offset `pos`, and offending character `ch`
- Actionable error codes: `trailing_comma`, `single_quote`, `unquoted_key`, `invalid_escape`, `invalid_number`, `control_char`, `missing_colon`, `missing_comma`, `trailing_data`
- Zero external dependencies, zero network requests — works identically in Node.js 18+ and browsers

## Quick Start (Node.js / Browser ESM)

```js
import { parseJson } from './scanner.mjs'

const bad = '{\n  "service": "billing-api",\n  "rpm": 1200,\n}'
const res = parseJson(bad)

if (!res.ok) {
  console.log(res.error)
  // { code: 'trailing_comma', pos: 45, line: 4, col: 1, ch: '}' }
}
```

## RFC 8259 Error Code Reference

| Error code | Invalid example | Valid JSON | Cause |
| :--- | :--- | :--- | :--- |
| `trailing_comma` | `{"a": 1,}` | `{"a": 1}` | Trailing comma before `}` or `]` |
| `single_quote` | `{'a': 1}` | `{"a": 1}` | Strings and keys require double quotes |
| `unquoted_key` | `{a: 1}` | `{"a": 1}` | Object keys must be double-quoted strings |
| `invalid_number` | `{"zip": 01234}` | `{"zip": "01234"}` | Leading zero or malformed exponent |
| `control_char` | `{"t": "a\nb"}` | `{"t": "a\\nb"}` | Raw control char inside string |
| `missing_comma` | `{"a": 1 "b": 2}` | `{"a": 1, "b": 2}` | Missing separator between items |
| `trailing_data` | `{"a": 1}{"b": 2}` | `[{"a": 1}, {"b": 2}]` | Extra data after root value |

## Verify Zero Outbound Requests (`Resource Timing API`)

This is the exact pattern used in DevKitPad's live statusline to prove `0 requests` during every JSON formatting/validation run:

```js
export async function measureNetworkRequests(fn) {
  const before = performance.getEntriesByType('resource').length
  await fn()
  const after = performance.getEntriesByType('resource').length
  return Math.max(0, after - before) // Expect: 0
}
```

## Try Online (100% Browser-Local, Zero Upload)

- English: [DevKitPad JSON Formatter & Validator](https://devkitpad.com/?utm_source=github.com)
- 日本語: [JSON整形・フォーマット＆検証ツール](https://devkitpad.com/ja?utm_source=github.com)
- Deutsch: [JSON Formatter & Validator Online](https://devkitpad.com/de?utm_source=github.com)
- Português (BR): [JSON Formatter Online Grátis](https://devkitpad.com/pt-BR?utm_source=github.com)
- Español: [JSON Formatter Online Gratis](https://devkitpad.com/es?utm_source=github.com)
- 한국어: [JSON Viewer & Pretty 무료 포맷터](https://devkitpad.com/ko?utm_source=github.com)
- Français: [JSON Formatter en Ligne Gratuit](https://devkitpad.com/fr?utm_source=github.com)
- 繁體中文: [免費 JSON 格式化與驗證工具](https://devkitpad.com/zh-TW?utm_source=github.com)

## License

MIT © 2026 Leon
