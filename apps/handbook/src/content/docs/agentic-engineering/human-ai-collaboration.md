---
title: Human-AI Collaboration（人間とAIの協働）
description: 設計・実装・編集・公開判断における人間とAIエージェントの責任分担とHuman-in-the-loopの運用基準。
docId: agentic-engineering/human-ai-collaboration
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
  - editorial/fact-checking
relatedProjects: []
dataClassification: public
---

## 概要

ZissoAI では、AIエージェントを自律的な意思決定者ではなく、明確な制約と検証ゲートのもとで協働する実務パートナーとして位置づけます。

## 責任分担の基準

| 領域 | 人間が担う責任 | AIエージェントが担う役割 |
| :--- | :--- | :--- |
| 課題設定・方針 | 目的・倫理・優先順位・ブランド方針の確定 | 論点整理、選択肢とトレードオフの比較 |
| 実装・執筆 | アーキテクチャ承認、権利・セキュリティ判断 | スキャフォールディング、実装、下書き作成、テスト記述 |
| 検証・公開 | 事実確認、公開承認（`published` / `active` 変更） | スキーマ検証、静的解析、E2E実行、独立監査 |

## Human-in-the-loop が必須な操作

- 記事の `status: published` 化、およびハンドブック文書の `publicApproved: true` / `status: active` 化
- 本番デプロイ、DNS・ドメイン設定、シークレット・権限設定の変更
- 外部ブランドロゴ・引用素材・人物情報の権利確認

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：推奨周期90日 / 最終内容レビュー未実施（`reviewedAt: null`）
