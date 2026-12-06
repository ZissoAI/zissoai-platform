---
name: update-handbook
description: >-
  Executes ZissoAI's 12-step Handbook-first living documentation workflow (MASTER_SPEC Section 22) under apps/handbook/src/content/docs/.
  Use when capturing new engineering, editorial, security, or operational knowledge into ZissoAI Handbook, detecting contradictions/staleness, and preparing PR diffs.
---

# Skill: update-handbook（ハンドブック更新ワークフロー）

## 目的

記事制作・プロダクト開発・研究・業務改善・意思決定から得られた再利用可能な知識を、ZissoAI Handbook（`apps/handbook/src/content/docs/`）へ Living Documentation として体系的に反映します（`MASTER_SPEC.md` Section 11.5, 22 / `ADR-0005`）。

## 使用条件

- 新しい技術標準、運用手順、編集基準、意思決定、失敗からの学びをハンドブックへ新規追加または更新するときに使用します。
- 既存ハンドブック文書間の矛盾、古い手順、リンク切れ、未レビュー状態を修正するときにも使用します。

## 必要な入力

- 反映したい知識・変更内容とその根拠（実装 PR、ADR、事例記事、公式仕様、運用検証結果等）
- 対象セクション（`getting-started` 〜 `changelog` の 18 区分）および担当 `owner`
- 変更種別（通常の知識追加・修正か、正式方針 `active` の改定か）

## 作業手順（MASTER_SPEC Section 22 全 12 ステップ）

1. **新しい知識または意思決定の発生**: 変更の目的・適用範囲・根拠（一次情報・ADR・実装差分）を明確にする。
2. **既存ハンドブックの調査**: `apps/handbook/src/content/docs/` 全体および `apps/handbook/astro.config.mjs` の 18 セクション構造を検索し、関連文書を特定する。
3. **新規ページが必要か既存ページ更新かを判断**: 同一説明の重複を避け、既存ページへの追記・改訂で済む場合は更新を優先する。新規作成時のみ `templates/handbook-doc.md` を使用する。
4. **変更案を作成**: Starlight 拡張メタデータ（`docId`, `draft`, `status`, `publicApproved`, `owner`, `documentType`, `reviewIntervalDays`, `reviewedAt`, `relatedArticles`, `relatedDocuments`, `relatedProjects`, `dataClassification: public`）を正しく設定する。新規文書は必ず `draft: true`, `status: draft`, `publicApproved: false` とする。
5. **根拠を確認**: 技術仕様・コマンド名・設定値・参照 ADR が最新リポジトリ実態と一致することを確認する。
6. **関連ページを更新**: 影響を受ける他ページの `relatedDocuments` や説明文を同期更新し、同一内容のコピーを避けて参照リンクへ統一する。
7. **重複や矛盾を検出**: 変更対象および周辺文書を読み直し、方針の矛盾、古い手順、リンク切れ、未レビュー（`reviewedAt` 期限超過）を検出・記録する。
8. **公開可能性を確認**: `Public` 情報分類のみが含まれ、`Confidential` / `Restricted`（認証情報・契約情報・非公開経営判断等）が含まれないことを確認する。`!isPublishableHandbookDoc(doc)` の文書に必ず `draft: true` が設定されていることを確認する。
9. **Git 差分を生成**: 変更対象と影響範囲が明確な最小単位の Git 差分を作成し、必要に応じ `docs/decisions/`（ADR）と紐づける。
10. **人間によるレビュー**: Pull Request に変更根拠・検出した矛盾や陳腐化・ステータス変更の有無を明記してレビューを依頼する。**正式な方針（`status: active` やセキュリティ・ガバナンス方針）の変更では、通常の誤字・手順修正より厳格な承認手順（人間オーナー＋独立レビュー）を適用する。**
11. **承認**: 人間オーナーによる承認後、`status`（`proposed` + `publicApproved: true`、または正式承認済み `active`）、`draft: false`、`reviewedAt` を更新する。
12. **変更履歴へ反映**: 重要な方針変更や構成変更は `apps/handbook/src/content/docs/changelog/`（または対象文書の更新記録）へ反映し、追跡可能性を維持する。

## 参照すべき文書

- `MASTER_SPEC.md`（Section 9, 10, 11, 12, 22）
- `templates/handbook-doc.md`
- `apps/handbook/astro.config.mjs`
- `packages/content-schema/src/index.ts`（`handbookExtensionSchema`）
- `.agents/rules/starlight-development.md`
- `.agents/rules/content-governance.md`
- `docs/decisions/ADR-0006-draft-exclusion-and-publication-boundary.md`

## 出力形式

- 新規または更新された `apps/handbook/src/content/docs/<section>/<slug>.md`（または `.mdx`）
- 変更サマリー：新規／更新の判断理由、根拠一覧、検出した重複・矛盾・陳腐化項目、公開ステータス判定、検証コマンド結果

## 検証手順

1. `pnpm generate:manifest` — 公開対象のみが Manifest に反映されることを確認する。
2. `pnpm validate:content` — `handbookExtensionSchema`、`draft: true` 整合、相互参照、陳腐化警告を確認する。
3. `pnpm check && pnpm lint && pnpm format:check` — 型・Lint・フォーマットを確認する。
4. `pnpm build:handbook && pnpm validate:links && pnpm validate:publication` — ビルド成功・リンク整合・未公開文書のゼロ漏洩を確認する。

## 禁止事項

- 未承認の文書に `status: active` や `publicApproved: true`、`draft: false` を無断設定すること。
- サイドバーから隠すだけで未承認文書をビルド出力へ残すこと。
- 公開ハンドブックへ内部機密・個人情報・契約情報を記載すること。
- 同じ規定を複数ページに重複記述し、将来の矛盾を生むこと。

## 人間による承認が必要な操作

- `status: active`（正式方針）への昇格または既存 `active` 方針の実質的な変更（厳格承認）
- `status: proposed` 文書の `publicApproved: true` および `draft: false` への変更
- `deprecated` / `archived` への移行に伴う既存運用方針の廃止判断
- Pull Request のマージおよび本番デプロイ
