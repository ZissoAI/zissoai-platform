---
id: handbook-first-ai-era
title: "Handbook-firstとAI時代の組織運営：人間とAIが同じ知識基盤を参照する設計"
description: "暗黙知をチャットや口頭に閉じ込めず、Git管理されたLiving Documentationとして整備するHandbook-firstの思想とAIエージェント時代の意義を解説。"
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
status: published
publishedAt: "2026-12-09T00:00:00.000Z"
updatedAt: "2026-12-09T00:00:00.000Z"
reviewedAt: "2026-12-09T00:00:00.000Z"
featured: false
cover: "/images/articles/handbook-first-ai-era/cover.jpg"
coverAlt: "柔らかな窓光の差し込む部屋で、付箋が整理されたボードを見ながら2人のメンバーが丁寧に振り返りと文書整理を行う様子"
imageCredit: "ZissoAI Editorial（AI生成イメージ）"
imageLicense: "CC BY 4.0"
language: ja
translationKey: handbook-first-ai-era
projectIds: []
handbookRefs:
  - getting-started/handbook-first
  - getting-started/contributing
sources: []
aiAssistance:
  used: true
  description: "Handbook-firstの運用設計に基づきAIが初稿を作成し、人間オーナーが内容・表現を確認して公開承認しました。"
reviewStatus: approved
evidenceLevel: opinion
correctionHistory: []
dataClassification: public
---

## なぜAI時代ほど「文書化」が重要になるのか

AIエージェントがコードや記事・調査の下書きを高速に生成できるようになるほど、「どの判断基準に従うべきか」「何を公開してよく、何を公開してはいけないか」という組織の原則が明文化されていない環境では、品質のばらつきや意図しない情報漏洩のリスクが高まります。

**Handbook-first** は、繰り返し発生する疑問、意思決定（ADR）、技術標準、編集方針をまずハンドブックへ記録し、変更を Git 差分で追跡する運用思想です。

## 人間とAIエージェントの共通参照点

- 同じ説明を複数ページに重複して書かず、単一の正本（Single Source of Truth）へリンクする。
- 文書の「更新日」と「内容のレビュー日（`reviewedAt`）」を区別し、古くなった文書を自動検出して人間が見直す。
- 下書き・提案中・承認済み（`draft` / `proposed` / `active`）のライフサイクルを明確にし、未承認の文書が本番公開されない仕組みをビルドと CI で保証する。

## 関連ハンドブック

具体的な運用手順と貢献ルールは `getting-started/handbook-first` および `getting-started/contributing` で定義しています。
