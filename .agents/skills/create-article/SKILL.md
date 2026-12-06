---
name: create-article
description: >-
  Executes ZissoAI's 20-step AI-assisted article production workflow (MASTER_SPEC Section 21).
  Use when drafting, structuring, sourcing, and validating a new Owned Media article under apps/media/src/content/articles/ in draft-first mode.
---

# Skill: create-article（記事制作ワークフロー）

## 目的

ZissoAI オウンドメディア（`apps/media`）向けに、一次情報に基づき独自価値の高い記事を `draft` 状態で安全かつ再現性高く制作し、検証・プレビュー・人間承認を経て公開可能な品質に仕上げます（`MASTER_SPEC.md` Section 21 / `ADR-0005`）。

## 使用条件

- オウンドメディアに新しい記事（`news`, `insight`, `tutorial`, `research`, `experiment`, `interview`, `opinion`, `review`, `announcement`）を追加するときに使用します。
- 実装事例記事（`type: case-study`）を制作する場合は、本スキルではなく `create-case-study` スキルを使用してください。

## 必要な入力

- 記事テーマ・解決したい問い・想定読者
- 想定する `type`（`CONTENT_TYPES`）、`topics`（1〜5 件）、`fields`（1〜3 件）、`implementationLevel`（`life | society | humanity`）
- 参照する一次資料（公式仕様・論文・実測ログ・リポジトリ等）および関連する `projectIds` / `handbookRefs`（判明している範囲）

## 作業手順（MASTER_SPEC Section 21 全 20 ステップ）

1. **テーマの決定**: ZissoAI の目的「AI実装で人と社会を前進させる」に沿うテーマと独自価値を定義する。
2. **重複記事の調査**: `apps/media/src/content/articles/` と `apps/handbook/src/content/docs/` を検索し、既存記事やハンドブック文書との重複・役割分担を確認する。
3. **一次情報の収集**: 公式ドキュメント、論文、一次実装リポジトリ等から事実を収集する（必要に応じ `research-topic` スキルを併用）。
4. **情報源の信頼性評価**: 一次情報・二次情報・未確認事項を区別し、URL・著者・公開日・確認日を `sources` 用に記録する。
5. **記事の構成案**: リード文、背景、本論、限界と注意点、まとめ、参考資料、AI 利用開示の構成案を作成する。
6. **ZissoAI の編集方針の確認**: `.agents/rules/editorial-policy.md` および `.agents/rules/content-governance.md` に照らし、煽り表現・未検証断定・情報分類違反がないか確認する。
7. **記事の執筆**: `templates/article.md` をベースに `apps/media/src/content/articles/<slug>.md`（または `.mdx`）を作成する。初期状態は必ず `status: draft`、`publishedAt: null`、`reviewStatus: unreviewed`、`authors: [zissoai-editorial]`、`dataClassification: public` とする。
8. **出典の検証**: 本文中のすべての主張と数値が `sources` に裏付けられているか確認し、一次情報が取れない点は推測で補完せず「未確認事項」と明記する（`fact-check` スキル併用）。
9. **技術的な検証**: コード例・コマンド・設定手順が含まれる場合、対象仕様や実環境と整合しているか検証する。
10. **図解の作成**: 理解を助ける図表・Mermaid 図・最適化画像を準備する（下書き画像は `apps/media/public/` ではなく `apps/media/src/assets/` に配置する）。
11. **SEO メタデータの作成**: 明確な `title`、`description`、英語小文字 kebab-case の `slug`、`translationKey`、必要に応じて `seoTitle` / `seoDescription` を設定する。
12. **関連するハンドブックの検索**: 原則・手順の重複記述を避け、対応する `apps/handbook/src/content/docs/` の `docId` を特定して `handbookRefs` に設定する。
13. **関連記事の検索**: 公開済みの関連メディア記事および関連プロジェクト（`projectIds`）を特定する。
14. **内部リンクの挿入**: 末尾スラッシュ付きの正規パス（`/articles/<slug>/` 等）で内部リンクを挿入する（必要に応じ `update-internal-links` スキルを併用）。
15. **AI によるレビュー**: `review-content` スキルを用いて編集品質・技術正確性・E-E-A-T・AI 利用開示を自己点検し、未解決事項を洗い出す。
16. **Frontmatter の検証**: `articleFrontmatterSchema` 適合性、登録済み `topics` / `fields` / `authors`、`aiAssistance` 開示を検証する。
17. **プレビュー生成**: 開発サーバーまたは静的ビルドで表示・レイアウト・公開境界を確認する。
18. **人間による承認**: Pull Request を作成し、未確認事項リスト・出典一覧・差分を添えて人間編集者のレビューと公開承認を依頼する。
19. **公開**: 人間の明示的承認後のみ、`status: published`、`publishedAt`、`reviewStatus: approved` へ更新しマージする。
20. **公開後の更新管理**: 訂正や情報更新が生じた場合は `updatedAt` および `correctionHistory` に透明性をもって記録し、再利用可能な知見は `update-handbook` でハンドブックへ還元する。

## 参照すべき文書

- `MASTER_SPEC.md`（Section 5, 6, 15, 19, 21）
- `templates/article.md`
- `packages/content-schema/src/index.ts`（`articleFrontmatterSchema`）
- `.agents/rules/editorial-policy.md`
- `.agents/rules/content-governance.md`
- `docs/decisions/ADR-0006-draft-exclusion-and-publication-boundary.md`

## 出力形式

- `apps/media/src/content/articles/<slug>.md`（または `.mdx`、`status: draft`）
- 作業サマリー：対象ファイルパス、設定した Taxonomy・`handbookRefs`、確認済み出典一覧、**未確認事項一覧**、検証コマンド結果

## 検証手順

1. `pnpm generate:manifest` — 公開専用 Manifest がエラーなく生成され、下書き記事が含まれないことを確認する。
2. `pnpm validate:content` — Frontmatter スキーマ・Taxonomy 参照・ID 規則にエラーがないことを確認する。
3. `pnpm check && pnpm lint && pnpm format:check` — 型・Lint・フォーマットの整合性を確認する。
4. `pnpm build:media && pnpm validate:publication` — 下書き記事が本番成果物（HTML/RSS/Sitemap/Pagefind/Manifest）へ一切漏洩しないことを確認する。

## 禁止事項

- 初期状態を `status: published` として記事を作成すること。
- 出典、URL、著者名、公開日、論文名、実測値、未確認事実を捏造すること。
- 一次情報が取得できない事項を推測で断定すること。
- 下書き用の未公開画像を `apps/media/public/` に配置すること。
- 秘密情報・個人情報・`Confidential`/`Restricted` 情報を記事や下書きに含めること。

## 人間による承認が必要な操作

- `status: draft` / `review` から `status: published` への公開昇格および `publishedAt` の確定
- `reviewStatus: approved` の付与および Pull Request のマージ
- 外部商標・ロゴ・著作物画像の利用許諾判断
- 本番デプロイ実行
