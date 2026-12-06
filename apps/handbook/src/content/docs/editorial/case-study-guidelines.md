---
title: Case Study 作成ガイドライン
description: AI実装事例（Case Study）記事の23標準セクション構成と実測値・推定値・未計測の厳格な区分ルール。
docId: editorial/case-study-guidelines
draft: true
status: proposed
publicApproved: false
owner: editorial
documentType: guideline
reviewIntervalDays: 180
reviewedAt: null
relatedArticles:
  - case-workout-timer
relatedDocuments:
  - editorial/editorial-policy
  - editorial/fact-checking
  - ai-implementation/principles
relatedProjects:
  - sports-ai
dataClassification: public
---

## 概要

Case Study は ZissoAI Owned Media の中核コンテンツであり、「AI によって実際に何が実現され、どこに限界があるのか」を再現可能な形式で記録します。

## 具体的な方法

1. **標準テンプレートの使用**: 必ず `templates/case-study.md` を起点とし、Executive Summary から References までの 23 セクション構成を基本とする。
2. **数値区分の厳格化**: 実装時間、AIトークン消費量、削減時間、開発・運用費用はすべて以下の3区分を明記する。
   - **実測値（Measured）**: ログや請求書等で直接確認された値
   - **推定値（Estimated）**: 算出前提を明示した推定（根拠のないROI推計は禁止）
   - **未計測（Unmeasured）**: 記録がない場合は無理に推測せず「未計測」と明記する
3. **確認済み事実のみ記載**: リポジトリや実際の動作を確認できない機能・成果は「未確認」として扱う。
4. **ハンドブックとの相互連携**: 再現に必要な原則・標準は本文に重複させず、`handbookRefs` で該当ハンドブック文書を参照する。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：最終内容レビュー未実施（`reviewedAt: null`）
