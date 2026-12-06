---
title: Handbook-firstとは
description: 知識を文書化し、Git差分で追跡し、人間とAIエージェントが共通の正本を参照するHandbook-firstの運用原則。
docId: getting-started/handbook-first
draft: true
status: proposed
publicApproved: false
owner: editorial
documentType: principle
reviewIntervalDays: 180
reviewedAt: null
relatedArticles:
  - handbook-first-ai-era
relatedDocuments:
  - getting-started/welcome
  - getting-started/contributing
  - decisions
relatedProjects: []
dataClassification: public
---

## 概要

Handbook-first とは、業務・設計・編集・セキュリティに関する原則や手順を、チャットや口頭ではなくハンドブックに正本として記録し、変更をすべて Git 差分で管理する運用原則です。

## 適用範囲

ZissoAI の公開可能な方針、技術標準、編集基準、AIエージェント運用ルール、意思決定記録（ADR）すべてに適用されます。機密情報や個人情報は公開ハンドブックに記載しません（詳細は `security-privacy/data-classification` を参照）。

## 基本原則

1. **繰り返し発生する質問はハンドブックへ書く**: 2回以上説明した判断基準や手順は文書化し、次からはURLで案内する。
2. **単一の正本（Single Source of Truth）**: 同じルールを複数ページに複製せず、正本ページへのリンクで参照する。
3. **更新日とレビュー日の分離**: 誤字修正などのファイル更新日とは別に、内容の妥当性を人間が確認した `reviewedAt` を管理し、定期レビュー対象を自動検出する。
4. **変更と正式承認の分離**: 下書き（`draft`）や未承認提案（`proposed` + `publicApproved: false`）は本番配信から除外し、人間オーナーの承認を経て公開する。
5. **人間とAIエージェントの共通参照**: 人間向けの原則と AI エージェントの参照ルールを分断しない。

## 避けるべき例

- 重要な技術選定理由をチャットログや個人メモだけに残し、ADR やハンドブックに反映しないこと。
- 古くなったルールを放置したまま別ページに新しいルールを書き足すこと。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：最終内容レビュー未実施（`reviewedAt: null`）
