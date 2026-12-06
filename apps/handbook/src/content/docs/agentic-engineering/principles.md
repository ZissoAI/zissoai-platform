---
title: Agentic Engineering 原則
description: AIエージェントを安全・再現可能・検証可能な形でソフトウェア開発と運用へ組み込むための基本原則。
docId: agentic-engineering/principles
draft: true
status: proposed
publicApproved: false
owner: engineering
documentType: principle
reviewIntervalDays: 90
reviewedAt: null
relatedArticles:
  - harness-engineering
  - case-workout-timer
relatedDocuments:
  - agentic-engineering/human-ai-collaboration
  - agentic-engineering/agents-md
  - agentic-engineering/agent-skills
  - security-privacy/security-principles
relatedProjects:
  - sports-ai
dataClassification: public
---

## 概要

Agentic Engineering とは、AIエージェントの能力を場当たり的なプロンプト任せにせず、仕様・ルール・スキル・自動テスト・独立レビューから成るハーネス（Harness）によって統治する開発工学です。

## 基本原則

1. **Spec-driven & Test-driven**: 実装前に仕様とインターフェース契約を固定し、自動テスト・スキーマ検証で挙動を保証する。
2. **最小権限と所有境界**: エージェントごとに編集可能なファイル範囲と実行権限を明示し、意図しない領域の破壊を防ぐ。
3. **決定論的ゲート**: 生成された成果物は型チェック、Lint、単体テスト、公開境界チェック（`validate:publication`）を通過しない限り採用しない。
4. **独立検証と人間承認**: 実装担当エージェントだけで最終合格を出さず、独立レビューと人間オーナーの承認を必須とする。
5. **捏造の禁止**: 未実行コマンドの結果、未計測の数値、未確認のURL・実績を一切出力しない。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：推奨周期90日 / 最終内容レビュー未実施（`reviewedAt: null`）
