---
title: Data Classification（情報分類と公開境界）
description: Public / Internal / Confidential / Restricted の4段階情報分類と、公開リポジトリおよびハンドブックへの掲載可否基準。
docId: security-privacy/data-classification
draft: true
status: proposed
publicApproved: false
owner: security
documentType: guideline
reviewIntervalDays: 90
reviewedAt: null
relatedArticles:
  - case-workout-timer
relatedDocuments:
  - security-privacy/security-principles
  - security-privacy/privacy-by-design
  - editorial/editorial-policy
relatedProjects:
  - sports-ai
dataClassification: public
---

## 概要

公開ハンドブックやオウンドメディアの誤公開を防ぐため、ZissoAI で扱うすべての情報を4段階に分類し、公開リポジトリおよび静的ビルドに含めてよい範囲を明確に定めます。

## 4段階の情報分類

| 分類 | 定義 | 公開リポジトリ・ビルドへの収録 |
| :--- | :--- | :--- |
| **Public** | 一般公開を意図した記事、承認済みハンドブック、OSS 設計知見 | 承認手順を経て公開可（`dataClassification: public`） |
| **Internal** | 進行中の運用メモ、未承認ドラフト、社内調整記録 | 公開ビルドへの出力禁止（下書きはビルド除外、運用記録は配信対象外） |
| **Confidential** | 契約・財務情報、未公開の顧客情報、個人情報 | **公開リポジトリへの保存自体を禁止** |
| **Restricted** | API キー、認証情報、秘密鍵、未修正の脆弱性詳細 | **公開リポジトリ・AIプロンプトへの投入を全面禁止** |

## 権利分離に関する注意

オープンソースで公開しているリポジトリであっても、ブランドロゴや商標（例：`NOTICE` で分離された公式ロゴ素材）はソースコードと権利区分が異なります。許諾のないブランド素材を公開コンテンツへ同梱しないでください。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：推奨周期90日 / 最終内容レビュー未実施（`reviewedAt: null`）
