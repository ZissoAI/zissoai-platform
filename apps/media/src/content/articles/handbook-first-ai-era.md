---
id: handbook-first-ai-era
title: "Handbook-firstとAI時代の組織運営：人間とAIが同じ知識基盤を参照する設計"
description: "暗黙知をチャットや口頭に閉じ込めず、Git管理されたLiving Documentationとして整備するHandbook-firstの思想とAIエージェント時代の意義を整理した下書き。"
slug: handbook-first-ai-era
type: insight
topics:
  - agentic-engineering
  - open-source
  - ai-agents
fields:
  - business
  - community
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
translationKey: handbook-first-ai-era
projectIds: []
handbookRefs:
  - getting-started/handbook-first
sources: []
aiAssistance:
  used: true
  description: "Handbook-firstの運用設計に基づきAIが初稿を作成。公開前に編集者レビューおよび実運用知見の追記を行う。"
reviewStatus: unreviewed
evidenceLevel: opinion
correctionHistory: []
dataClassification: public
---

> [!NOTE]
> **下書き（Draft）**: 本記事は運用思想の初稿です。実運用で得られた改善点を確認したうえで公開判断を行います。

## なぜAI時代ほど「文書化」が重要になるのか

AIエージェントがコードや記事・調査の下書きを高速に生成できるようになるほど、「どの判断基準に従うべきか」「何を公開してよく、何を公開してはいけないか」という組織の原則が明文化されていない環境では、品質のばらつきや意図しない情報漏洩のリスクが高まります。

**Handbook-first** は、繰り返し発生する疑問、意思決定（ADR）、技術標準、編集方針をまずハンドブックへ記録し、変更を Git 差分で追跡する運用思想です。

## 人間とAIエージェントの共通参照点

- 同じ説明を複数ページに重複して書かず、単一の正本（Single Source of Truth）へリンクする。
- 文書の「更新日」と「内容のレビュー日（`reviewedAt`）」を区別し、古くなった文書を自動検出して人間が見直す。
- 下書き・提案中・承認済み（`draft` / `proposed` / `active`）のライフサイクルを明確にし、未承認の文書が本番公開されない仕組みをビルドと CI で保証する。

## 関連ハンドブック

具体的な運用手順と貢献ルールは `getting-started/handbook-first` および `getting-started/contributing` で定義しています。
