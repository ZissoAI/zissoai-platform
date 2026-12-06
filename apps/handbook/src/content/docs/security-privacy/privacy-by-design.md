---
title: Privacy by Design（プライバシー設計原則）
description: データ最小化、端末内完結処理（ローカルAI・localStorage）、不要なトラッキング排除に関するプライバシー設計基準。
docId: security-privacy/privacy-by-design
draft: true
status: proposed
publicApproved: false
owner: security
documentType: principle
reviewIntervalDays: 90
reviewedAt: null
relatedArticles: []
relatedDocuments:
  - security-privacy/security-principles
  - security-privacy/data-classification
  - engineering/web-development/pwa
relatedProjects:
  - aibou
  - sports-ai
dataClassification: public
---

## 概要

Privacy by Design とは、製品やサービスの企画・設計段階から個人情報保護とデータ最小化を組み込み、利用者が意図しないデータ収集や外部送信を構造的に避ける原則です。

## 基本原則

1. **データ最小化と収集しない選択**: 機能実現にアカウント登録やサーバー保存が不要であれば、端末内保存（`localStorage` 等）で完結させ、サーバーへ個人データを送信しない。
2. **ローカル処理の優先検討**: 個人の知識・記憶・行動履歴を扱うパーソナル AI（例：`AIbou` 構想）では、ローカル LLM や端末内インデックスを優先的に検討する。
3. **不要なサードパーティトラッキングの排除**: 明確な目的と同意・開示のない解析タグや広告トラッカーを組み込まない。
4. **データの管理権を利用者へ返す**: 端末内データのエクスポート（JSON バックアップ等）や削除を利用者自身の操作で行える設計を標準とする。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：推奨周期90日 / 最終内容レビュー未実施（`reviewedAt: null`）
