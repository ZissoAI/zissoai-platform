---
title: ファクトチェック手順（Fact Checking）
description: 記事およびハンドブック文書の公開前に実施する一次情報照合、数値検証、権利・公開境界チェックの標準手順。
docId: editorial/fact-checking
draft: true
status: proposed
publicApproved: false
owner: editorial
documentType: process
reviewIntervalDays: 180
reviewedAt: null
relatedArticles: []
relatedDocuments:
  - editorial/editorial-policy
  - editorial/case-study-guidelines
  - security-privacy/data-classification
relatedProjects: []
dataClassification: public
---

## 概要

すべての記事およびハンドブック文書は、`status: draft` または未承認の `proposed` 状態から公開へ移行する前に、人間によるファクトチェックを通過しなければなりません。

## 確認チェックリスト

1. **出典・URL確認**: 記載したすべての外部 URL・リポジトリ・仕様書が実在し、記述内容と一致しているか。
2. **数値・成果の根拠確認**: 時間・コスト・トークン・利用数などが「実測値／推定値／未計測」に正しく分類されているか。
3. **コード・機能の事実確認**: 実装事例に記載した機能・テスト・インフラが実リポジトリおよび実際の構成と一致しているか。
4. **著作権・商標・個人情報確認**: 許諾のないロゴ・画像・個人名・機密情報が含まれていないか。
5. **機械検証の通過**: `pnpm validate:content` および `pnpm validate:publication` にエラーがないか。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：最終内容レビュー未実施（`reviewedAt: null`）
