---
title: Agent Skills 設計ガイドライン
description: 反復的な編集・検証・運用手順を再利用可能なAgent Skills（SKILL.md）として構造化するための設計基準。
docId: agentic-engineering/agent-skills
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
  - agentic-engineering/agents-md
relatedProjects: []
dataClassification: public
---

## 概要

Agent Skills は、記事作成、実装事例（Case Study）作成、ハンドブック更新、ファクトチェック、鮮度監査などの定型作業を、再現可能な手順書（`SKILL.md`）としてモジュール化する仕組みです。

## 具体的な方法

- **単一責務で設計する**: 1つのスキルに1つの明確な目的と完了条件を持たせる。
- **必須チェックを埋め込む**: テンプレート参照、スキーマ検証、出典確認、下書きステータス維持などのガードレールをステップとして組み込む。
- **機密・破壊的操作を自動化しない**: 本番デプロイや公開ステータス確定など人間承認が必要な操作は、常に明示的な確認ステップで停止させる。

## 良い例

- `create-case-study` スキルで `templates/case-study.md` の23セクションと実測／推定／未計測の区別を強制し、`status: draft` で出力する。
- `audit-stale-docs` スキルで `pnpm validate:content` の鮮度警告を集計し、人間レビュー用の更新候補一覧を作成する。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：推奨周期90日 / 最終内容レビュー未実施（`reviewedAt: null`）
