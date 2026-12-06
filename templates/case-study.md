---
id: case-replace-with-id
title: "AI実装事例タイトル（公開前に確定）"
description: "解決した課題、採用した技術構成、検証結果の要点を記載します。"
slug: replace-with-case-study-slug
type: case-study
topics:
  - ai-coding
  - web-development
fields:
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
translationKey: case-replace-with-id
projectIds: []
handbookRefs: []
sources: []
aiAssistance:
  used: true
  description: "公開前にAIの利用範囲および事実確認内容を具体的に記載してください。"
reviewStatus: unreviewed
evidenceLevel: primary-implementation
methodology: "実リポジトリ・実装成果物・テスト結果に基づく一次実装記録"
correctionHistory: []
dataClassification: public
---

> [!NOTE]
> **数値記載ルール（MASTER_SPEC Section 7）**: 実装時間、AIトークン消費量、削減時間、開発費用などの数値は必ず **実測値（Measured） / 推定値（Estimated） / 未計測（Unmeasured）** を明示してください。成果の誇張、根拠のないROI、未確認機能の記載は禁止です。

## 1. Executive Summary：概要

何を、誰のために、どのように実装し、何が確認されたかを3〜5行で要約します。

## 2. Background：背景

対象領域の現状、現場の環境、プロジェクト開始に至った経緯を記載します。

## 3. Problem：解決する課題

既存のツールや運用では解決できなかった具体的な課題を列挙します。

## 4. Why AI：なぜAIを利用したか

AI（コーディングエージェント・生成モデル等）を採用した理由と、従来手法との違いを説明します。

## 5. Requirements：要件定義

- 機能要件
- 非機能要件（オフライン対応、レスポンシブ、パフォーマンス、セキュリティ等）
- 制約条件

## 6. Human Role：人間が担った役割

課題設定、要件判断、現場知見の提供、セキュリティ確認、最終レビューなど、人間が責任を持った領域を明記します。

## 7. AI Role：AIが担った役割

設計案の比較、コード実装、テスト作成、リファクタリング補助など、AIが担当した領域と限界を明記します。

## 8. Tech Stack：技術構成

実際に採用・確認済みの言語、フレームワーク、ライブラリ、インフラを記載します。

## 9. Architecture：システム設計

モジュール構成、データフロー、状態管理、クライアント／サーバー境界を説明します。

## 10. Development Process：開発工程

設計から実装・テスト・公開までの工程を時系列で整理します。

## 11. Agent Workflow：AIエージェントの活用方法

プロンプト設計、コンテキスト管理、人間によるレビュー手順、テスト駆動の検証サイクルを記載します。

## 12. Design Decisions：技術選定理由

主要な設計判断（例：ネイティブアプリではなくWeb/PWAを選んだ理由など）とトレードオフを記録します。

## 13. Implementation：実装内容

確認済みの実装モジュールと中核ロジックを解説します（未実装機能は記載しないでください）。

## 14. Testing：検証

単体テスト、静的整合性チェック、E2Eテスト、実機・現場での検証内容を記録します。

## 15. Results：確認された成果

実際に確認できた事実のみを記載します。未確認の定性・定量効果は「未確認」と明記します。

## 16. Cost：開発・運用コスト

| 指標 | 値 | 区分（実測値 / 推定値 / 未計測） | 備考・計測条件 |
| :--- | :--- | :--- | :--- |
| 実装時間 | 未計測 | 未計測 | 公開前に確認可能な場合のみ実測値を追記 |
| AIトークン消費量 | 未計測 | 未計測 | ログ未保存の場合は未計測のまま維持 |
| 削減時間 | 未計測 | 未計測 | 根拠のない推計は記載しない |
| 開発・運用費用 | 未計測 | 未計測 | 外部サービスの無料枠・課金実績は実測のみ記載 |

## 17. Limitations：限界・未解決課題

OS・ブラウザ制約、運用上の制限、現時点で未解決の課題を正直に記載します。

## 18. Security：セキュリティ

データ保存先、個人情報有無、CSP・セキュリティヘッダー、権限・ライセンス分離などの対策を記載します。

## 19. Social Impact：社会的意義

地域・教育・スポーツ・生活・社会への実装としての意義と、他分野への再利用可能性を整理します。

## 20. Next Steps：今後の展望

次の改善候補や検証計画を記載します（確定済みと未確定の計画を区別すること）。

## 21. Repository / Demo：ソースコード・デモ

- リポジトリ URL（公開・確認済みのみ記載）
- デモ URL（公開・確認済みのみ記載）
- ライセンス・権利表記の注意点

## 22. Related Handbook：関連するハンドブック

本事例の再現や判断基準の根拠となる ZissoAI Handbook の関連文書を列挙します。

## 23. References：参考資料

確認済みの一次資料、公式仕様、関連リポジトリへの参照を記載します。
