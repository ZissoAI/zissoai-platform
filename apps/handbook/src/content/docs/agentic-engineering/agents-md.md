---
title: AGENTS.md 運用ガイドライン
description: リポジトリ内のAIエージェント向け共通指示書（AGENTS.md）の設計原則と保守ルール。
docId: agentic-engineering/agents-md
draft: true
status: proposed
publicApproved: false
owner: engineering
documentType: guideline
reviewIntervalDays: 90
reviewedAt: null
relatedArticles:
  - harness-engineering
relatedDocuments:
  - agentic-engineering/principles
  - agentic-engineering/agent-skills
relatedProjects: []
dataClassification: public
---

## 概要

`AGENTS.md` は、リポジトリに参加するすべての AI エージェント（および人間開発者）が最初に参照する共通コンテキスト兼ガードレールです。

## 基本原則

- **簡潔かつ実効的に保つ**: 長大な解説はハンドブックへ委譲し、`AGENTS.md` にはプロジェクト構造、主要コマンド、禁止事項、参照先リンクを凝縮する。
- **検証コマンドを明記する**: `pnpm validate:content`、`pnpm check`、`pnpm lint`、`pnpm test`、`pnpm build` など、完了前に必ず実行すべきコマンドを具体的に記載する。
- **公開境界と禁止操作を先頭に置く**: 下書きの無断公開禁止、シークレットのコミット禁止、未確認事実の捏造禁止を明確に記す。

## 避けるべき例

- 現在のリポジトリ構成や `package.json` のスクリプトと乖離したコマンドを放置すること。
- 機密情報や個人アカウント情報を `AGENTS.md` に直接記載すること。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：推奨周期90日 / 最終内容レビュー未実施（`reviewedAt: null`）
