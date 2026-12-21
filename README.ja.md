# devkitpad-json-scanner（日本語版）

> 外部依存ゼロの **RFC 8259 厳格 JSON 行番号・列番号エラー診断スキャナー** ＋ **Resource Timing API による通信ゼロ実測スニペット**（[DevKitPad JSON整形・検証ツール](https://devkitpad.com/ja?utm_source=github.com) のコア解析モジュール）。

[English README](./README.md) · [ブラウザで今すぐ試す（完全ローカル・サーバー送信なし）](https://devkitpad.com/ja?utm_source=github.com)

## 特徴

- 正常な JSON はネイティブ `JSON.parse()` で高速処理し、構文エラー発生時だけ厳格スキャナー（`scanner.mjs`）が走ります。
- 「Unexpected token」のような曖昧なエラーではなく、**正確な行番号（`line`）・列番号（`col`）・原因コード**（末尾カンマ `trailing_comma`、シングルクォート `single_quote`、引用符なしキー `unquoted_key` 等）を返します。
- 外部通信・サーバー送信は一切不要で、Node.js 18+ およびモダンブラウザ（Web Worker 含む）でそのまま動作します。

## 使い方（Node.js / ブラウザ ESM）

```js
import { parseJson } from './scanner.mjs'

const broken = '{\n  "service": "billing-api",\n  "rpm": 1200,\n}'
const res = parseJson(broken)

if (!res.ok) {
  console.log(res.error)
  // { code: 'trailing_comma', pos: 45, line: 4, col: 1, ch: '}' }
}
```

## 処理中の外部通信が 0 件であることを実測するスニペット

```js
export async function measureNetworkRequests(fn) {
  const before = performance.getEntriesByType('resource').length
  await fn()
  const after = performance.getEntriesByType('resource').length
  return Math.max(0, after - before) // 常に 0 件
}
```

## オンラインで使う（完全無料・登録不要・ブラウザ完結）

- 日本語版：[JSON整形・フォーマット＆検証ツール（DevKitPad）](https://devkitpad.com/ja?utm_source=github.com)
- 英語版：[DevKitPad JSON Formatter & Validator](https://devkitpad.com/?utm_source=github.com)

## ライセンス

MIT © 2026 Leon
