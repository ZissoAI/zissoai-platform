---
title: AI実装の原則（AI Implementation Principles）
description: ZissoAI独自のAI実装方法論における基本原則、適性判断、人間とAIの役割分担、検証基準。
docId: ai-implementation/principles
draft: true
status: proposed
publicApproved: false
owner: engineering
documentType: principle
reviewIntervalDays: 180
reviewedAt: null
relatedArticles:
  - ai-implementation-overview
relatedDocuments:
  - agentic-engineering/principles
  - agentic-engineering/human-ai-collaboration
  - editorial/case-study-guidelines
relatedProjects:
  - sports-ai
  - aibou
dataClassification: public
---

## 概要

本文書は、ZissoAI における AI 実装の基本原則を定めます。なお、本フレームワークおよび AI 実装成熟度に関する考え方は公的な外部標準ではなく、**ZissoAI の独自提案（暫定案）** です。

## 基本原則

1. **課題起点で技術を選ぶ**: AI を使うこと自体を目的にしない。決定論的なコードや標準 Web 技術で十分に解ける部分に無理に LLM を挟まない。
2. **人間と AI の責任境界を明示する**: 課題定義、倫理・プライバシー判断、権利確認、最終公開承認は人間が担う。
3. **データ境界に応じた実行環境選定**: クラウド AI とローカル AI（端末内推論）を、機密性・オフライン要件・運用コストで使い分ける。
4. **実測値・推定値・未計測を厳密に区別する**: 開発時間、トークン消費量、コスト、効果指標について、未計測の値を推測で埋めない。
5. **失敗と制約も記録する**: 現場制約・OS制限・うまくいかなかった試行を隠さず記録し、次の実装に活かす。

## 具体的な方法

- 実装前に「解決する課題」「対象ユーザー」「非機能要件」「データ分類」を簡潔に書き出す。
- 最小プロトタイプ（MVP）で動作と安全性を検証し、自動テストを整備する。
- 完了した検証知見は `editorial/case-study-guidelines` に沿って事例化し、再利用可能な原則をハンドブックへ還元する。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：最終内容レビュー未実施（`reviewedAt: null`）
