---
id: harness-engineering
title: "Harness Engineeringとは何か：AIエージェントを安全かつ再現可能に動かす仕組みづくり"
description: "プロンプトの工夫だけに頼らず、AGENTS.md、Skills、型検証、公開境界チェック、自動テストによってAIエージェントの品質と安全性を担保する考え方を解説。"
slug: harness-engineering
type: insight
topics:
  - agentic-engineering
  - ai-agents
  - ai-coding
  - ai-security
fields:
  - business
  - science
implementationLevel: society
authors:
  - zissoai-editorial
status: published
publishedAt: "2026-12-09T00:00:00.000Z"
updatedAt: "2026-12-09T00:00:00.000Z"
reviewedAt: "2026-12-09T00:00:00.000Z"
featured: false
cover: "/images/articles/harness-engineering/cover.jpg"
coverAlt: "木製テーブルでノートとノートPCを広げ、チェックリストと検証フローを笑顔で突き合わせる2人のエンジニア"
imageCredit: "ZissoAI Editorial（AI生成イメージ）"
imageLicense: "CC BY 4.0"
language: ja
translationKey: harness-engineering
projectIds: []
handbookRefs:
  - agentic-engineering/principles
  - agentic-engineering/agents-md
  - agentic-engineering/agent-skills
sources: []
aiAssistance:
  used: true
  description: "本リポジトリのAgentic Engineering設計方針をもとにAIが初稿を作成し、人間オーナーが内容・表現を確認して公開承認しました。"
reviewStatus: approved
evidenceLevel: opinion
correctionHistory: []
dataClassification: public
---

## プロンプトだけでは再現性は保てない

AIエージェントの能力が高まっても、指示を毎回チャットで口頭入力するだけでは、ファイル構造の逸脱、未確認事実の混入、下書きデータの誤公開、既存機能の破壊といった問題を安定して防ぐことはできません。

**Harness Engineering** とは、AIエージェントの周囲に「明確なルール（`AGENTS.md` / Rules）」「再利用可能な手順（Skills）」「機械的な検証ゲート（スキーマ検証・リンク検証・公開境界チェック・自動テスト）」を整備し、誰がいつ実行しても一定の品質と安全境界を守れる開発環境を設計する取り組みです。

## ハーネスを構成する4つの柱

1. **文脈と権限の明文化（`AGENTS.md` / Rules）**: プロジェクト構造、禁止操作、情報分類、人間承認が必要な境界をリポジトリ内に明記する。
2. **手順のモジュール化（Agent Skills）**: 記事作成、事例作成、ハンドブック更新、鮮度監査などの反復手順を構造化されたスキルとして共有する。
3. **決定論的な検証スクリプト**: スキーマ検証（`validate:content`）、公開境界検証（`validate:publication`）、型チェック、テストを CI で必須化する。
4. **独立レビューと Human-in-the-loop**: 生成したエージェント自身だけで完了とせず、独立検証と人間による最終承認を組み合わせる。

## 関連ハンドブック

- `agentic-engineering/principles`
- `agentic-engineering/agents-md`
- `agentic-engineering/agent-skills`
