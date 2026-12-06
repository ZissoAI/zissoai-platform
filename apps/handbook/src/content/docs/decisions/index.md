---
title: Architecture Decision Records（意思決定記録）
description: ZissoAIの重要な技術・プロダクト・ポリシー上の意思決定を記録するADR一覧と運用ガイド。
docId: decisions
draft: true
status: proposed
publicApproved: false
owner: engineering
documentType: decision
reviewIntervalDays: 180
reviewedAt: null
relatedArticles:
  - why-astro-and-starlight
relatedDocuments:
  - getting-started/handbook-first
  - engineering/technology-selection
relatedProjects: []
dataClassification: public
---

## 概要

重要なアーキテクチャ・プロダクト・ポリシー・デザイン上の判断は、結果だけでなく「なぜそう決めたのか」「何を捨てたのか」「いつ見直すのか」を含めて Decision Records（ADR 等）として記録します。

## 必須記載項目

新規 ADR は `templates/adr.md` を使用し、以下の6項目を必ず含めます。

1. **背景（Context）**
2. **選択肢（Options Considered）**
3. **採用案（Decision）**
4. **採用理由（Rationale）**
5. **欠点・トレードオフ（Drawbacks / Trade-offs）**
6. **見直し条件（Review Triggers）**

## 初期設計 ADR（リポジトリ内設計書 `docs/decisions/` より整理予定）

- `ADR-0001`: Monorepo と独立ビルド構成
- `ADR-0002`: Astro / Starlight と Tailwind CSS v4 の採用
- `ADR-0003`: Cloudflare Workers Static Assets 配信方針
- `ADR-0004`: Build-Time Public Content Manifest による双方向リンク
- `ADR-0005`: レガシー Workflows に代わる Agent Skills 運用
- `ADR-0006`: 下書き完全除外と公開境界の多層防御

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：最終内容レビュー未実施（`reviewedAt: null`）
