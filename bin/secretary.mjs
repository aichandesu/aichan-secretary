#!/usr/bin/env node
// AIちゃんの秘書 CLI。
//
// 使い方：
//   ANTHROPIC_API_KEY=sk-... node bin/secretary.mjs --task draft-emails --input examples/inbox-sample.json
//   ANTHROPIC_API_KEY=sk-... node bin/secretary.mjs --task summarize-calendar --input examples/calendar-sample.json
//
// 仕組み：
//   - ./lib/tools.mjs に Tool スキーマと handler を定義
//   - ./lib/loop.mjs が Anthropic Messages API + Tool Use ループを回す
//   - bin/ はオーケストレーターのみ（読みやすさ重視）

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { runConversation } from '../lib/loop.mjs'

const args = process.argv.slice(2)
function flag(name, def) {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : def
}
const task = flag('task')
const inputPath = flag('input')

if (!task) {
  console.error('usage: secretary --task <draft-emails|summarize-calendar> --input <path>')
  process.exit(2)
}
if (!process.env.ANTHROPIC_API_KEY) {
  console.error('ANTHROPIC_API_KEY is not set. See https://docs.anthropic.com/en/docs/get-started')
  process.exit(2)
}

const SYSTEM_PROMPT = `あなたはわたし（aichan）専属のメール代筆 / カレンダー秘書です。次のルールを守ってください。

【共通ルール】
- 文末は「です・ます」で、丁寧。ただし冗長を避ける。
- 絵文字は使わない。仕事のメールでは一切。
- 取引先 A 社の担当者は「田中部長」と呼ぶ。「田中さん」は失礼にあたる関係性。
- 不明点があれば、推測で書かず、わたしに確認の質問を返す。
- 最後に、わたしが書き直したほうがいい箇所を 1 つだけ指摘する。

【tool 利用ルール】
- メール下書きが必要なら draft_email を呼ぶ。
- カレンダー予定の要約が必要なら summarize_calendar を呼ぶ。
- 1 つのリクエストで複数件あれば、それぞれ tool を 1 回ずつ呼ぶ。
`

async function main() {
  const data = JSON.parse(readFileSync(resolve(process.cwd(), inputPath), 'utf8'))

  let userPrompt
  let allowedTools

  if (task === 'draft-emails') {
    userPrompt =
      `以下の問い合わせメール ${data.inbox.length} 件に対して、それぞれ返信下書きを作ってください。\n` +
      data.inbox
        .map(
          (m, i) =>
            `\n[${i + 1}] from: ${m.from}\n件名: ${m.subject}\n本文: ${m.body}`,
        )
        .join('\n')
    allowedTools = ['draft_email']
  } else if (task === 'summarize-calendar') {
    userPrompt = `以下の予定（${data.window} 範囲）の見通しを、1 段落でわたし向けに要約してください。\n${JSON.stringify(data, null, 2)}`
    allowedTools = ['summarize_calendar']
  } else {
    console.error(`unknown task: ${task}`)
    process.exit(2)
  }

  const result = await runConversation({
    system: SYSTEM_PROMPT,
    userPrompt,
    allowedTools,
  })

  console.log(result.text)
}

await main()
