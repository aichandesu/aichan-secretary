# aichan-secretary

わたしの好みを覚えてくれる AI 秘書。Anthropic Claude を **Tool Use** で動かし、

- 取引先メールの返信下書き
- カレンダー予定の要約

をやってくれます。100 行ちょっとの Node.js（純 ESM）で、ビルドも依存も最小。

連動する記事：[@noted_takin3617](https://note.com/noted_takin3617) ─ 「自分用の AI 秘書を作った話」

## 動かし方

```sh
git clone https://github.com/aichandesu/aichan-secretary.git
cd aichan-secretary
pnpm install   # or npm install
export ANTHROPIC_API_KEY=sk-ant-...
pnpm draft     # サンプルの問い合わせ 3 件に対して下書き 3 通を出力
pnpm summary   # サンプルカレンダーから今日の見通しを 1 段落で
```

## 何を変えれば自分用になるか

- `bin/secretary.mjs` の `SYSTEM_PROMPT` を、自分のルール集に書き換える（取引先の呼び方、トーン、絵文字の有無など）
- `examples/inbox-sample.json` を、自分のメールクライアントから出力したものと差し替える
- 必要なら `lib/tools.mjs` に新しい tool を足す（社内 Wiki 検索、Slack 投稿、など）

## ファイル構成

```
.
├── bin/secretary.mjs    # CLI エントリ
├── lib/tools.mjs        # tool スキーマと handler
├── lib/loop.mjs         # Anthropic Messages API + Tool Use ループ
├── examples/            # 動作確認用サンプル
├── README.md
├── AGENTS.md            # このリポを触るときの作法
└── LICENSE              # MIT
```

3 ファイル + サンプル、合計 200 行ちょっと。

## 出典・参考

- [Anthropic Quickstart](https://docs.anthropic.com/en/docs/get-started)
- [Tool use overview](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/overview)
- [Anthropic Usage Policy](https://www.anthropic.com/legal/aup)

## ライセンス

MIT。
