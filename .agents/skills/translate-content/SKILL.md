---
name: translate-content
description: >-
  Translates ZissoAI Media articles and Handbook documents between Japanese (ja) and English (en) using shared translationKey pairs while preventing empty or untranslated public pages.
  Use when creating or syncing bilingual ja <-> en content across apps/media or apps/handbook.
---

# Skill: translate-content（日英翻訳ワークフロー）

## 目的

ZissoAI オウンドメディアおよび ZissoAI Handbook のコンテンツを日本語（`ja`）と英語（`en`）の間で高品質かつ一貫性高く翻訳し、`translationKey` による正確な紐づけと未翻訳ページ非公開の原則を維持します（`MASTER_SPEC.md` Section 5.4, 6.2, 11, 20.3, 20.4）。

## 使用条件

- 既存または下書きの日本語記事・ハンドブック文書を英語化するとき、または英語原稿を日本語化するときに使用します。
- 翻訳元コンテンツの大幅改訂に合わせて対訳版を同期更新するときにも使用します。

## 必要な入力

- 翻訳元ファイルのパス（例：`apps/media/src/content/articles/<slug>.md` または `apps/handbook/src/content/docs/<section>/<doc>.md`）
- 翻訳方向（`ja -> en` または `en -> ja`）
- 技術用語・ブランド表記の指定（基本は ZissoAI、Astro、Starlight、Handbook-first、Agentic Engineering 等を統一維持）

## 作業手順

1. **原文の確定状態と公開境界を確認**: 原文が公開対象（`dataClassification: public`）であること、未確認事実や機密情報が含まれないことを確認する。
2. **翻訳先パスと識別子を設計**:
   - Media 記事: `language: en`（または `ja`）を設定し、原文と同一の `translationKey` を付与する。`id` と `slug` は `ID_REGEX`（`^[a-z0-9-]+$`）に適合させ、正規 URL（`/articles/<slug>/` vs `/en/articles/<slug>/`）が衝突しないように設計する。
   - Handbook 文書: `apps/handbook/src/content/docs/en/<docId>.md` へ配置し、原文と同一の `translationKey` を付与する。`apps/handbook/astro.config.mjs` は公開可能な `en/` 文書が存在する場合のみ英語ロケールを有効化する仕組みを維持する。
3. **ドラフト状態で翻訳執筆**:
   - 初期状態は必ず未公開（Media は `status: draft`, `publishedAt: null`, `reviewStatus: unreviewed`；Handbook は `draft: true`, `status: draft`, `publicApproved: false`）で作成する。
   - 機械的な直訳を避け、技術的正確性・ZissoAI の落ち着いた編集トーン・文化差に配慮した自然な表現に整える。
   - 数値区分（Measured / Estimated / Unmeasured）、限界・注意点、AI 利用開示（`aiAssistance`）、出典リンクを原文と完全に一致させる。
4. **内部リンク・メタデータの整合**:
   - `title`, `description`, `seoTitle`, `seoDescription`, `coverAlt` を対象言語へ翻訳する。
   - 内部リンク先に対訳版が存在する場合は対訳 URL へ、未翻訳の場合は原文 URL へリンクし、404 や空ページへのリンクを作らない。
5. **用語・意味の一致レビュー**: 原文との間で事実・数値・制約条件の意味ズレや欠落がないか対照検証する（必要に応じ `fact-check` / `review-content` を併用）。
6. **PR 提出**: 対照確認メモ（専門用語訳語表・未翻訳参照先の扱い）を添えて人間レビューへ提出する。

## 参照すべき文書

- `MASTER_SPEC.md`（Section 5.4, 6.2, 11.3, 15, 20.3, 20.4）
- `apps/handbook/astro.config.mjs`（`locales` 自動有効化ロジック）
- `packages/content-schema/src/index.ts`（`SUPPORTED_LANGUAGES`, `translationKey`）
- `docs/orchestration/interface-contracts.md`（Section 3）
- `.agents/rules/editorial-policy.md`
- `.agents/rules/content-governance.md`

## 出力形式

- 翻訳済みドラフトファイル（Media または Handbook 配下、`translationKey` 紐づけ済み）
- 翻訳サマリー：原文パス、訳文パス、主要用語対訳表、内部リンク調整内容、検証コマンド結果

## 検証手順

1. `pnpm generate:manifest` — 公開 Manifest 生成にエラーがないことを確認する。
2. `pnpm validate:content` — スキーマ・`language`・`translationKey`・`draft` 整合エラーがないことを確認する。
3. `pnpm check && pnpm lint && pnpm format:check` — 型・Lint・フォーマットを確認する。
4. `pnpm build && pnpm validate:links && pnpm validate:publication` — 空の英語ページや下書き訳文が本番出力へ漏洩しないことを確認する。

## 禁止事項

- 未翻訳のプレースホルダーや空の英語ページを公開すること。
- 原文にない事実・数値・成果を翻訳過程で付け足すこと。
- 翻訳版の初期状態を人間承認なしで `published` / `draft: false` にすること。
- `translationKey` を省略・不一致のまま別言語ページを作成すること。

## 人間による承認が必要な操作

- 翻訳版の公開承認（`status: published` / `publicApproved: true` / `draft: false`）
- ブランドメッセージ・法務文書（プライバシーポリシー・利用規約等）の公式対訳承認
- 英語ロケールの新規本番公開およびデプロイ
