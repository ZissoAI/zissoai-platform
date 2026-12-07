---
id: seed-experiment-ai-dev-comparison
title: "【検証用シード】AIを使った開発は、実際に何を変えたのか——計測可能な範囲での比較実験"
description: "「10倍速くなる」といった曖昧な表現を避け、設計・実装・テスト・レビューの各工程で時間や作業内容がどう変わったのかを計測可能な範囲で比較する検証用シード記事です。"
slug: seed-experiment-ai-dev-comparison
type: experiment
topics:
  - ai-coding
  - agentic-engineering
  - web-development
fields:
  - business
  - personal
implementationLevel: life
authors:
  - zissoai-editorial
status: published
publishedAt: "2026-12-06T05:00:00.000Z"
updatedAt: "2026-12-06T05:00:00.000Z"
reviewedAt: "2026-12-06T05:00:00.000Z"
featured: true
cover: "/seed-media/story-95-dev-comparison.jpg"
coverAlt: "明るいスタジオテーブルで2人のエンジニアがノートPCと手書きのチェックリスト・ストップウォッチを並べ、開発工程を比較しながら談笑する様子（検証用AI生成プレースホルダー写真）"
imageCredit: "ZissoAI Verification Seed Placeholder (Synthetic)"
imageLicense: "Internal Verification Fixture Only"
language: ja
translationKey: seed-experiment-ai-dev-comparison
projectIds:
  - orbit
handbookRefs:
  - agentic-engineering/principles
sources:
  - title: "Verification Fixture Synthetic Story #95 (Non-Production)"
    verifiedAt: "2026-12-07"
aiAssistance:
  used: true
  description: "ビジュアル・編集構成検証用の合成シード記事（参考企画 #95）。実測ベンチマーク値は未計測のため記載していません。本番ビルド非出力。"
reviewStatus: approved
evidenceLevel: experiment
correctionHistory: []
dataClassification: public
---

> **検証用シード（合成プレースホルダー）**: 参考企画 #95 の検証用データです。架空の短縮率やROIは記載せず、計測設計の枠組みを示します。本番ビルドには含まれません。

## なぜ「速くなった気がする」を分解するのか

AIコーディング支援を使うと、コードが画面に並ぶスピードに高揚感を覚えやすくなります。しかし、本当に問うべきは**「要件整理・実装・検証・保守の合計で何が変わったか」**です。

## 計測対象とする4つの観点（計測枠組み）

| 工程 | 観察ポイント | 注意すべき落とし穴 |
| :--- | :--- | :--- |
| **要件・設計** | 仕様の曖昧さを言語化する時間 | 設計を省くと手戻りが増える |
| **初回実装** | 定型コード・テスト雛形の立ち上がり時間 | 動いても意図とズレた抽象化が混ざる |
| **検証・デバッグ** | 自動テストと人間レビューに要した時間 | 生成量が増えるほどレビュー負荷も増える |
| **引き継ぎ・保守** | 第三者がコードと意図を理解するまでの時間 | 根拠のないコードは負債化しやすい |

## わかったこと：人間の役割は「書く」から「問い、確かめる」へ

AIは初速を引き上げる強力な相棒になりますが、最終的な品質と利用者への責任は人間側に残ります。ZissoAIでは、今後の実測実験でも**「うまく短縮できた工程」と「かえって慎重な確認が必要になった工程」**の両方を正直に公開していきます。
