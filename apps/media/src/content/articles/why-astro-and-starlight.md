---
id: why-astro-and-starlight
title: "なぜZissoAIはAstroとStarlightを採用するのか"
description: "Owned MediaにAstro、Open HandbookにAstro Starlightを採用した技術選定の背景、パフォーマンス、公開境界の安全設計、トレードオフを整理した下書き。"
slug: why-astro-and-starlight
type: insight
topics:
  - web-development
  - ai-infrastructure
  - open-source
fields:
  - business
  - society
implementationLevel: society
authors:
  - zissoai-editorial
status: draft
publishedAt: null
updatedAt: null
reviewedAt: null
featured: false
language: ja
translationKey: why-astro-and-starlight
projectIds: []
handbookRefs:
  - engineering/technology-selection
  - decisions
sources: []
aiAssistance:
  used: true
  description: "本プラットフォームのアーキテクチャ設計（ADR-0001〜ADR-0006）に基づきAIが初稿を作成。公開前に実ビルド計測値を追記・確認予定。"
reviewStatus: unreviewed
evidenceLevel: primary-implementation
correctionHistory: []
dataClassification: public
---

> [!NOTE]
> **下書き（Draft）**: 本記事は技術選定の設計意図をまとめた下書きです。Core Web Vitals やバンドルサイズなどの実測値は、本番稼働後に確認できた数値のみ追記します。

## コンテンツ中心のプラットフォームに求められる条件

ZissoAIは、長文の実装事例や技術考察を届ける **Owned Media** と、体系的な知識を継続更新する **Open Handbook** の2サイトで構成されています。いずれも最優先すべきは「読みやすさ」「表示速度」「検索性」「長期保守性」「下書き非公開の確実性」です。

## Astro と Starlight を採用した理由

1. **静的生成（Static-First）と最小 JavaScript**: 記事や文書ページに不要なクライアントランタイムを送らず、検索やテーマ切替など必要な箇所にのみ最小限のスクリプトを配置できます。
2. **型安全な Content Collections**: Zod スキーマによって、記事のカテゴリー・トピック・出典・公開ステータスをビルド前に機械検証できます。
3. **Starlight の標準ドキュメント機能**: サイドバー、目次、Pagefind による静的全文検索、ダークモード、多言語拡張の基盤を独自実装なしで維持できます。
4. **Monorepo による独立ビルドと共通パッケージ共有**: デザイントークン、UI コンポーネント、コンテンツスキーマを共有しつつ、Media と Handbook を独立した静的サイトとして安全にビルド・配信できます。

## トレードオフと見直し条件

- 動的ユーザー投稿やリアルタイム認証機能が必要になった場合は、静的配信の枠外で独立したバックエンド設計を検討する必要があります。
- 記事数・文書数が数千件規模へ増えた場合は、ビルド時間や検索インデックス戦略の計測に基づき構成を見直します。
