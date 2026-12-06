---
title: Engineering Principles（エンジニアリング原則）
description: ZissoAIのソフトウェア設計・実装・保守・検証における中核的なエンジニアリング原則。
docId: engineering/principles
draft: true
status: proposed
publicApproved: false
owner: engineering
documentType: principle
reviewIntervalDays: 180
reviewedAt: null
relatedArticles:
  - why-astro-and-starlight
relatedDocuments:
  - engineering/technology-selection
  - engineering/web-development/pwa
  - security-privacy/security-principles
relatedProjects:
  - sports-ai
dataClassification: public
---

## 概要

ZissoAI のソフトウェア開発は、「シンプルさ」「Web標準の尊重」「型安全と自動検証」「アクセシビリティとセキュリティの標準装備」を基本原則とします。

## 基本原則

1. **Static-First & 最小依存**: 不要なクライアント JS や過剰な外部依存を避け、静的に配信・検証できる構成を優先する。
2. **単一情報源と型契約**: コンテンツスキーマ、公開判定関数、デザイントークンを共有パッケージで一元管理し、不整合をコンパイル・CI 段階で排除する。
3. **アクセシビリティとレスポンシブ標準**: 390px 以上のモバイル表示で横スクロール（表・コード内部スクロール除く）を起こさず、キーボード操作とコントラスト比（WCAG AA 以上）を満たす。
4. **本番ソースマップ無効と安全境界**: ビルド成果物に下書き・内部記録・ソースマップが混入しないことを自動スクリプトで検証する。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：最終内容レビュー未実施（`reviewedAt: null`）
