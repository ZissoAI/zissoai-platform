---
title: Changelog（更新履歴）
description: ZissoAI Handbook、ポリシー、およびシステム構成の主要な改訂履歴。
docId: changelog
draft: true
status: proposed
publicApproved: false
owner: editorial
documentType: changelog
reviewIntervalDays: 90
reviewedAt: null
relatedArticles: []
relatedDocuments:
  - getting-started/handbook-first
  - decisions
relatedProjects: []
dataClassification: public
---

## 概要

このページは ZissoAI Handbook および関連ポリシー・プラットフォーム基盤の主要な変更履歴を記録します。詳細な差分はすべて Git コミット履歴で確認できます。

## 2026-12-06（初期構築・提案段階）

- ZissoAI プラットフォームのコンテンツ基盤（テンプレート、20技術トピック、10実装分野、5プロジェクト定義、初期下書き記事、初期優先ハンドブック文書22件）を整備。
- 公開専用 Content Manifest 生成（`.cache/content-manifest.json`）およびスキーマ・参照整合性・下書き同期・鮮度警告を検査する `validate:content` を実装。
- すべての初期優先ハンドブック文書は、人間オーナーによる正式承認まで `status: proposed`・`publicApproved: false`・`draft: true` として安全に隔離。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：推奨周期90日 / 最終内容レビュー未実施（`reviewedAt: null`）
