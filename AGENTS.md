# AGENTS.md — aichan-secretary

このリポジトリは、Anthropic Claude を Tool Use で動かす個人秘書の最小実装です。**触るときの作法** をここに書いておきます。

## 目的の制約

- **依存最小**：`@anthropic-ai/sdk` のみ。Web フレームワークやテストランナーを足さない
- **ビルドステップなし**：純 Node ESM。`tsc` も `vite` も使わない
- **3 ファイル構成**：`bin/secretary.mjs` / `lib/tools.mjs` / `lib/loop.mjs`。ファイル分割を増やさない
- **Tool Use ループは 1 ファイル**：`lib/loop.mjs` だけが Anthropic API を直接呼ぶ。他から SDK を import しない

これらは「読み手が 30 分で全体を読み切れる」を優先するための制約。提案を受けるときは、この制約と矛盾しないかをまず確認してから出してください。

## 触るときの順序

1. `bin/secretary.mjs` の `SYSTEM_PROMPT` を読む（秘書の人格はここで決まる）
2. `lib/tools.mjs` を読む（tool の追加 / 修正はここ）
3. `lib/loop.mjs` を読む（Anthropic API の呼び方の本体）

## tool を増やすときの作法

- `lib/tools.mjs` に **schema + handler** を 1 ペアで追加
- `TOOL_REGISTRY` に登録
- `bin/secretary.mjs` の task 分岐に新しいタスクを足す
- README の使い方表に 1 行追加

## コードスタイル

- インデント：スペース 2
- セミコロンなし
- シングルクォート
- コメントは日本語

## 法的・運用の前提

- **個人情報を含むデータをそのままログに残さない**（特に取引先名、本文）
- **API キーをコード / コミット / Slack に貼らない**（環境変数のみ）
- **使用料アラートを Anthropic コンソールで設定**（暴走防止）
- 詳細は [Anthropic Usage Policy](https://www.anthropic.com/legal/aup) に従う

## 拡張案（やってもいい）

- ローカル LLM（Ollama 経由 Claude 互換）対応
- CalDAV / Gmail API への直結
- Slack 投稿 tool

## 拡張案（やらない方がいい）

- フロントエンド UI（Web ダッシュボード）
- マルチユーザー対応
- 認証フロー（OAuth, etc.）

これらは別のリポジトリでやる。本リポは「100 行で動く秘書のレシピ」であることが価値。
