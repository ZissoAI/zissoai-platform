---
name: update-internal-links
description: >-
  Maintains and repairs internal and cross-site bidirectional links (handbookRefs, relatedArticles, relatedDocuments, projectIds) between ZissoAI Media and ZissoAI Handbook using the public Content Manifest.
  Use after publishing/renaming/archiving articles, projects, or handbook docs, or when validate:links / validate:content reports broken or missing cross-references.
---

# Skill: update-internal-links（内部リンク・双方向参照更新ワークフロー）

## 目的

ZissoAI オウンドメディア（`apps/media`）と ZissoAI Handbook（`apps/handbook`）間の内部リンクおよびデータ駆動の双方向参照（`handbookRefs`, `relatedArticles`, `relatedDocuments`, `projectIds`）を最新かつ切れ目のない状態に保ち、重複記述の排除と知識回遊性を高めます（`MASTER_SPEC.md` Section 12, 20.4 / `ADR-0004`）。

## 使用条件

- 記事・実装事例・プロジェクト・ハンドブック文書の新規公開、スラッグ変更、`deprecated`/`archived` 移行、または `pnpm validate:content` / `pnpm validate:links` でリンク不整合が検出されたときに使用します。

## 必要な入力

- 対象となる変更済み・新規・廃止コンテンツの ID / スラッグ / `docId`
- （URL 変更や廃止がある場合）移行先 URL または後継文書 ID

## 作業手順

1. **公開 Content Manifest の再生成と現状診断**:
   - `pnpm generate:manifest` と `pnpm validate:content` を実行し、現在の公開済み記事・ハンドブック文書・プロジェクトの正規 ID・正規 URL、および参照切れエラーを把握する。
2. **双方向参照（Frontmatter / JSON）の整合**:
   - Media 記事（`handbookRefs`, `projectIds`）、Project（`relatedArticles`, `handbookRefs`）、Handbook 文書（`relatedArticles`, `relatedDocuments`, `relatedProjects`）の ID がすべて正規表現（`ID_REGEX` / `DOC_ID_REGEX`）と実在エントリに一致するよう更新する。
   - **公開境界の厳守**: 公開済みコンテンツから未公開 `draft` コンテンツへの壊れた公開リンクを張らない（下書き側からの参照は許容される場合でも、公開側の遷移先は必ず公開済み対象とする）。
3. **本文内インラインリンクの更新**:
   - サイト内リンクおよびサイト横断リンクが末尾スラッシュ規約（`trailingSlash: 'always'`、例：`/articles/<slug>/`, `/projects/<slug>/`, `/<docId>/`）に準拠していることを確認する。
   - Media と Handbook で同一の原則や手順が重複している箇所を見つけたら、原則・手順を Handbook に集約し、Media 側からは参照リンクへ置換する提案を行う。
   - 外部リンクに `target="_blank"` を付与する場合は `rel="noopener noreferrer"` を維持する。
4. **廃止・移動時のリダイレクト検討**:
   - 公開済み URL をやむを得ず変更・廃止する場合は、内部リンクを新 URL へ全面更新した上で、必要に応じ `apps/{media,handbook}/public/_redirects` への追記案を人間承認用に提示する。
5. **全体ビルドとリンク・公開境界検証**:
   - `pnpm generate:manifest`, `pnpm validate:content`, `pnpm build`, `pnpm validate:links`, `pnpm validate:publication` を実行し、リンク切れ 0 件と下書き非漏洩を確認する。

## 参照すべき文書

- `MASTER_SPEC.md`（Section 5.4, 12, 15.5, 20.4）
- `docs/decisions/ADR-0004-content-manifest-cross-site-linking.md`
- `docs/orchestration/interface-contracts.md`（Section 3）
- `scripts/generate-content-manifest.ts`, `scripts/validate-content.ts`, `scripts/validate-links.ts`
- `.agents/rules/content-governance.md`

## 出力形式

- 更新済みコンテンツファイル（Frontmatter / JSON / 本文リンク）
- 内部リンク更新サマリー：追加・修正・削除したリンク一覧、双方向参照ペア一覧、リダイレクト要否提案、検証コマンド結果

## 検証手順

1. `pnpm generate:manifest` — Manifest が正常生成されることを確認する。
2. `pnpm validate:content` — `handbookRefs` / `relatedArticles` / `relatedDocuments` / `projectIds` の参照エラーが 0 件であることを確認する。
3. `pnpm check && pnpm lint && pnpm format:check` — 構文・フォーマットを確認する。
4. `pnpm build && pnpm validate:links && pnpm validate:publication` — ビルド済み `dist/` 全体で内部・横断リンク切れ 0 件および下書きゼロ漏洩を確認する。

## 禁止事項

- 未公開 `draft` や存在しない将来の URL への公開リンクを張ること。
- 末尾スラッシュなしの不統一な内部パスを混在させること。
- 検証スクリプトを実行せずに「リンク切れなし」と報告すること。

## 人間による承認が必要な操作

- 公開済み URL の変更や `apps/{media,handbook}/public/_redirects` の恒久リダイレクト追加
- 公開済み記事・正式ハンドブック文書（`active`）に対する本文リンク改訂のマージ
- 本番デプロイ
