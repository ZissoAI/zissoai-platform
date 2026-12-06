---
name: create-case-study
description: >-
  Creates a ZissoAI AI Implementation Case Study following the 23-section standard format (MASTER_SPEC Section 7) with strict measured/estimated/unmeasured discipline.
  Use when authoring a new implementation case study under apps/media/src/content/articles/ with type: case-study.
---

# Skill: create-case-study（AI 実装事例制作ワークフロー）

## 目的

ZissoAI の中核コンテンツである AI 実装事例（`type: case-study`）を、`MASTER_SPEC.md` Section 7 の標準 23 セクション構成で制作します。実在する実装・検証事実のみに基づき、数値区分（実測値／推定値／未計測）と権利・ライセンス境界を厳格に保ちます。

## 使用条件

- 実プロジェクトやプロトタイプを対象に、AI を活用した実装事例記事を新規作成または大幅改訂するときに使用します。

## 必要な入力

- 対象プロジェクト名、関連 `projectIds`、対象リポジトリパスまたは一次仕様・テスト結果
- 解決した課題、人間と AI の役割分担、採用した技術構成、確認済みの成果・制約
- 商標・団体名・ロゴ・スクリーンショットの利用許諾状況

## 作業手順

1. **一次実装ソースの確認**: 対象リポジトリ（コード・README・テスト・設定ファイル等）を直接読み、実際に実装されている機能・技術スタック・制約事項のみを抽出する。確認できない領域は必ず「未確認」として記録する。
2. **商標・ロゴ・公開境界チェック**: 団体名・ロゴ・個人情報・未公開クライアント情報・未確認デモ URL が含まれないか確認する。権利確認のないロゴや外部商標画像は使用しない。
3. **テンプレートからのドラフト作成**: `templates/case-study.md` を複製し、`apps/media/src/content/articles/<slug>.md`（または `.mdx`）を `status: draft`、`publishedAt: null`、`type: case-study`、`evidenceLevel: primary-implementation`、`reviewStatus: unreviewed` で作成する。
4. **標準 23 セクションの執筆**: `MASTER_SPEC.md` Section 7 の全 23 セクションを漏れなく記述する。
   1. Executive Summary：概要
   2. Background：背景
   3. Problem：解決する課題
   4. Why AI：なぜ AI を利用したか
   5. Requirements：要件定義
   6. Human Role：人間が担った役割
   7. AI Role：AI が担った役割
   8. Tech Stack：技術構成
   9. Architecture：システム設計
   10. Development Process：開発工程
   11. Agent Workflow：AI エージェントの活用方法
   12. Design Decisions：技術選定理由
   13. Implementation：実装内容
   14. Testing：検証
   15. Results：確認された成果
   16. Cost：開発・運用コスト
   17. Limitations：限界・未解決課題
   18. Security：セキュリティ
   19. Social Impact：社会的意義
   20. Next Steps：今後の展望
   21. Repository / Demo：ソースコード・デモ
   22. Related Handbook：関連するハンドブック
   23. References：参考資料
5. **数値区分の厳格適用（Section 16 等）**: 実装時間、AI トークン消費量、削減時間、開発・運用費用などのすべての数値に **実測値（Measured）/ 推定値（Estimated）/ 未計測（Unmeasured）** と計測条件を明示する。ログ未保存の値は「未計測」のまま維持する。
6. **ハンドブックおよびプロジェクトとの相互連携**: 再現可能な技術原則や運用基準は記事内に重複詳述せず、`handbookRefs` および Section 22 で ZissoAI Handbook へリンクし、`projectIds` を設定する。
7. **ファクトチェックとレビュー**: `fact-check` および `review-content` スキルを実行し、未実装機能の混入、誇張表現、根拠のない ROI、壊れた参照がないか確認する。
8. **検証と PR 提出**: 自動検証を通過させた上で、未確認事項・権利確認事項を明記した Pull Request を作成し人間レビューを依頼する。

## 参照すべき文書

- `MASTER_SPEC.md`（Section 7, 7.1, 8, 12, 19）
- `templates/case-study.md`
- `packages/content-schema/src/index.ts`
- `.agents/rules/editorial-policy.md`
- `.agents/rules/content-governance.md`

## 出力形式

- `apps/media/src/content/articles/<slug>.md`（23 セクション完備、`status: draft`）
- 事実確認サマリー：一次確認元リポジトリ／文書、実測／推定／未計測の一覧、商標・ロゴ・外部公開確認事項、検証結果

## 検証手順

1. `pnpm generate:manifest` — Manifest 生成が成功し、下書き事例が公開 Manifest へ出力されないことを確認する。
2. `pnpm validate:content` — スキーマ・`projectIds`・`handbookRefs`・Taxonomy の妥当性を確認する。
3. `pnpm check && pnpm lint && pnpm format:check` — 静的解析・型チェックを通過する。
4. `pnpm build:media && pnpm validate:publication` — 下書き事例のゼロ漏洩を確認する。

## 禁止事項

- 実装されていない機能や未検証の現場成果を事実として記載すること。
- 実装時間・AI トークン消費量・削減時間・ROI・費用を根拠なく捏造または誇張すること。
- 許諾未確認の団体ロゴ・第三者商標・非公開 URL・クライアント機密情報を掲載すること。
- 初期状態を `status: published` にすること。

## 人間による承認が必要な操作

- 事例の公開承認（`status: published`、`publishedAt`、`reviewStatus: approved`）
- 関係者・協力団体・ロゴ・デモ URL の外部公開許諾の確定
- Pull Request のマージおよび本番デプロイ
