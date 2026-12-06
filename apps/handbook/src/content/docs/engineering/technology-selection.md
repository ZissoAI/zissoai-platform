---
title: 技術選定基準（Technology Selection）
description: フレームワーク・ライブラリ・ホスティング基盤を選定する際の評価軸とADR記録ルール。
docId: engineering/technology-selection
draft: true
status: proposed
publicApproved: false
owner: engineering
documentType: guideline
reviewIntervalDays: 180
reviewedAt: null
relatedArticles:
  - why-astro-and-starlight
relatedDocuments:
  - engineering/principles
  - decisions
relatedProjects: []
dataClassification: public
---

## 概要

新しいフレームワーク、外部ライブラリ、クラウドサービスを採用する際は、流行や一時的な話題性ではなく、長期保守性・セキュリティ・パフォーマンス・コストの観点から評価し、重要な判断は ADR として記録します。

## 評価軸

1. **課題との適合性**: 要件に対して過剰な複雑さを持ち込まないか（例：静的ドキュメントに大規模 SPA を使わない）。
2. **標準準拠とロックイン回避**: Web 標準、Markdown/MDX、標準 JSON などのポータブルな資産を維持できるか。
3. **依存関係とサプライチェーン安全性**: 依存パッケージ数、メンテナンス状況、ライセンス、脆弱性対応の健全性。
4. **ビルド再現性とテスト容易性**: ローカル・CI の双方で決定論的にビルド・検証できるか。

## 例外と記録

標準スタック外の技術を採用する場合は、必ず `decisions/` に ADR（背景・選択肢・採用案・採用理由・欠点・見直し条件）を作成して人間承認を受けます。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：最終内容レビュー未実施（`reviewedAt: null`）
