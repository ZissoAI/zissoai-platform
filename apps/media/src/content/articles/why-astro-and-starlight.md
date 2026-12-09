---
id: why-astro-and-starlight
title: "なぜZissoAIはAstroとStarlightを採用するのか"
description: "Owned MediaにAstro、Open HandbookにAstro Starlightを採用した技術選定の背景、静的ファーストのパフォーマンス、公開境界の安全設計、トレードオフを整理した設計記録。"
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
status: published
publishedAt: "2026-12-09T00:00:00.000Z"
updatedAt: "2026-12-09T00:00:00.000Z"
reviewedAt: "2026-12-09T00:00:00.000Z"
featured: true
cover: "/images/articles/why-astro-and-starlight/cover.jpg"
coverAlt: "明るいワークスペースのデスクでノートPCを開き、Webアーキテクチャと設計方針を笑顔で議論する2人のエンジニア"
imageCredit: "ZissoAI Editorial（AI生成イメージ）"
imageLicense: "CC BY 4.0"
language: ja
translationKey: why-astro-and-starlight
projectIds: []
handbookRefs:
  - engineering/technology-selection
  - decisions
sources:
  - title: "ZissoAI Platform Public Repository（ADR-0001〜ADR-0006）"
    url: "https://github.com/ZissoAI/zissoai-platform"
    verifiedAt: "2026-12-09"
    notes: "Astro 7 / Starlight 0.43 / Cloudflare Workers Static Assets 構成と自動検証ゲートを確認"
aiAssistance:
  used: true
  description: "本プラットフォームのアーキテクチャ設計（ADR-0001〜ADR-0006）とビルド確認結果をもとにAIが初稿を作成し、人間オーナーが最終確認・公開承認しました。"
reviewStatus: approved
evidenceLevel: primary-implementation
correctionHistory: []
dataClassification: public
---

## コンテンツ中心のプラットフォームに求められる条件

ZissoAIは、長文の実装事例や技術考察を届ける **Owned Media** と、体系的な知識を継続更新する **Open Handbook** の2サイトで構成されています。いずれも最優先すべきは「読みやすさ」「表示速度」「検索性」「長期保守性」「下書き非公開の確実性」です。

## Astro と Starlight を採用した理由

1. **静的生成（Static-First）と最小 JavaScript**: React などの重い SPA ランタイムを送らず、HTML と CSS を主役に設計できます。Owned Media では外部トラッカーを一切読み込まず、ホバー時の先読み（Astro prefetch・約 2.4 KB）やテーマ切替など最小限のスクリプトのみを自前オリジンから配信しています。
2. **型安全な Content Collections**: Zod スキーマによって、記事のカテゴリー・トピック・出典・公開ステータスをビルド前に機械検証できます。
3. **Starlight の標準ドキュメント機能**: サイドバー、目次、Pagefind による静的全文検索、ダークモード、多言語拡張の基盤を独自実装なしで維持できます。
4. **Monorepo による独立ビルドと共通パッケージ共有**: デザイントークン、UI コンポーネント、コンテンツスキーマを共有しつつ、Media と Handbook を独立した静的サイトとして安全にビルド・配信できます。

## 計測方針と透明性

ローカル本番ビルドのラボ環境（Lighthouse モバイルシミュレーション）では高いパフォーマンスとアクセシビリティを確認していますが、ZissoAI ではプライバシー優先のトラッカーゼロ方針を採用しているため、実ユーザー端末からの継続的なフィールド計測（RUM）はあえて収集していません。

## トレードオフと見直し条件

- 動的ユーザー投稿やリアルタイム認証機能が必要になった場合は、静的配信の枠外で独立したバックエンド設計を検討する必要があります。
- 記事数・文書数が数千件規模へ増えた場合は、ビルド時間や検索インデックス戦略の計測に基づき構成を見直します。
