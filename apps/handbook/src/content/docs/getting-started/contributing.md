---
title: ハンドブックへの貢献方法
description: ZissoAI Handbookの文書作成・改訂・レビュー・公開承認までの標準プロセス。
docId: getting-started/contributing
draft: true
status: proposed
publicApproved: false
owner: editorial
documentType: process
reviewIntervalDays: 180
reviewedAt: null
relatedArticles: []
relatedDocuments:
  - getting-started/handbook-first
  - editorial/fact-checking
  - security-privacy/data-classification
relatedProjects: []
dataClassification: public
---

## 概要

ZissoAI Handbook は Git リポジトリで管理されており、すべての追加・改訂は Pull Request と自動検証、そして人間オーナーによるレビューを通じて反映されます。

## 具体的な方法

1. **テンプレートを利用する**: 新規文書は `templates/handbook-doc.md`、意思決定記録は `templates/adr.md` を基に作成する。
2. **公開境界を守る**: 未承認文書は必ず `draft: true`、`status: draft` または `status: proposed`（`publicApproved: false`）に設定する。機密情報・個人情報・未確認の権利素材は記載しない。
3. **自動検証を実行する**:
   - `pnpm validate:content`: Frontmatter スキーマ、参照整合性、`draft: true` 同期、鮮度警告を確認する。
   - `pnpm check` / `pnpm build`: Astro / Starlight の型チェックと静的ビルドを確認する。
4. **人間レビューと承認**: 内容の正確性・公開妥当性を人間が確認し、承認時に `publicApproved: true`（または `status: active`）、`draft: false`、`reviewedAt` を更新する。

## 避けるべき例

- 未承認の提案文書から `draft: true` を外して本番ビルドへ混入させること。
- AI が生成した下書きを人間の事実確認なしに `status: active` へ変更すること。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：最終内容レビュー未実施（`reviewedAt: null`）
