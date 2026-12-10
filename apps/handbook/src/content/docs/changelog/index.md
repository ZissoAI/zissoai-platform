---
title: Changelog（更新履歴）
description: ZissoAI Handbook、ポリシー、およびシステム構成の主要な改訂履歴。
docId: changelog
draft: false
status: proposed
publicApproved: true
owner: editorial
documentType: changelog
reviewIntervalDays: 90
reviewedAt: "2026-12-09"
relatedArticles: []
relatedDocuments:
  - getting-started/handbook-first
  - decisions
relatedProjects: []
dataClassification: public
---

## 概要

このページは ZissoAI Handbook および関連ポリシー・プラットフォーム基盤の主要な変更履歴を記録します。詳細な差分はすべて Git コミット履歴で確認できます。

## 2026-12-10（モダン CSS 刷新・実践記事＆ガイドライン公開）

- 追加 JavaScript 0 バイト・Sass 不使用で 4 ステップのモダン CSS 刷新を実施（日本語組版・2 段階 `subgrid`・Scroll-Driven 読了バー・Cross-Document View Transitions・OKLCH/`color-mix()`・Container Queries・`:has()`）。
- Owned Media 記事「AIに丸投げせず、モダンCSSを一緒に学ぶ」（`learning-modern-css-with-ai`）および Open Handbook ガイドライン `engineering/web-development/modern-css` を公開昇格。

## 2026-12-09（Wave 2 公開・全初期ハンドブック公開・ライセンス整備）

- Owned Media の初期記事全 6 本（創刊マニフェスト、バドミントン・ワークアウトタイマー PWA 実装事例、Astro & Starlight 技術選定、AI 実装全体像、Handbook-first、Harness Engineering）を人物・現場エディトリアル画像（AI 生成イメージ・クレジット明記）付きで公開昇格。
- Open Handbook の残り 19 文書を公開承認（合計全 23 文書公開）し、常設左サイドバーと双方向リンクを完備。
- Cloudflare Configuration Rules により RUM 自動注入を停止し、両サイトで完全トラッカーゼロ・CSP 違反ゼロを達成。
- リポジトリのライセンス区分を整備（コード: MIT License / 記事・ハンドブック本文: CC BY 4.0 / 商標・第三者ロゴ除外）。

## 2026-12-07（カスタムドメイン本番稼働・Wave 1 公開）

- `https://zissoai.com`（Owned Media）および `https://handbook.zissoai.com`（Open Handbook）を Cloudflare Workers with Static Assets へデプロイ・公開。
- 創刊記事 `what-is-zissoai` および Mission / Vision / Values 文書を公開昇格。

## 2026-12-06（初期構築・提案段階）

- ZissoAI プラットフォームのコンテンツ基盤（テンプレート、20技術トピック、10実装分野、5プロジェクト定義、初期下書き記事、初期優先ハンドブック文書22件）を整備。
- 公開専用 Content Manifest 生成（`.cache/content-manifest.json`）およびスキーマ・参照整合性・下書き同期・鮮度警告を検査する `validate:content` を実装。
- すべての初期優先ハンドブック文書は、人間オーナーによる正式承認まで `status: proposed`・`publicApproved: false`・`draft: true` として安全に隔離。

## 文書の状態

- ステータス：`proposed`（公開承認済み提案案 / `publicApproved: true`）
- 最終内容レビュー日：`2026-12-09`