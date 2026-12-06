---
name: audit-stale-docs
description: >-
  Audits ZissoAI Handbook documents and repository docs for review-interval staleness (reviewIntervalDays/reviewedAt), outdated commands or procedures, contradictions, unreviewed drafts, and broken references.
  Use on periodic documentation health checks or before major releases.
---

# Skill: audit-stale-docs（古い文書の棚卸しワークフロー）

## 目的

ZissoAI Handbook（`apps/handbook/src/content/docs/`）および関連ドキュメントを定期的に棚卸しし、レビュー期限切れ（陳腐化）・古い手順・文書間の矛盾・長期滞留ドラフト・リンク切れを検出して Living Documentation の鮮度を維持します（`MASTER_SPEC.md` Section 11.3, 11.5, 20.4, 22）。

## 使用条件

- 定期的なハンドブック棚卸し（月次／四半期）、大きなアーキテクチャ・技術スタック変更後、または `pnpm validate:content` で陳腐化警告が報告されたときに使用します。

## 必要な入力

- 棚卸し対象範囲（Handbook 全体、特定セクション、または `docs/` 含む全体）
- 基準日（当日日付 `YYYY-MM-DD`）

## 作業手順

1. **自動陳腐化・整合性スキャン実行**:
   - `pnpm validate:content` を実行し、`@zissoai/shared-utils` の `isHandbookDocStale` に基づくレビュー期限超過（`reviewedAt` が `null` または `reviewIntervalDays` 超過）および壊れた参照を抽出する。
2. **ステータス棚卸し分類**: 全 Handbook 文書を以下のカテゴリへ分類する。
   - **期限超過（Stale）**: `active` / `proposed` のまま `reviewedAt` 未設定または `reviewIntervalDays` 超過
   - **長期滞留ドラフト**: 長期間 `status: draft` のまま更新されていない文書
   - **廃止候補（Deprecated / Archived 候補）**: 現行アーキテクチャや運用と乖離し置き換え済みの文書
3. **実態照合による古い手順・矛盾の検出**:
   - 文書内に記載されたコマンド名が現行 `package.json` と一致するか確認する。
   - 記載されたディレクトリ構成・設定値・技術バージョン（Astro 7 / Starlight 0.43 / Tailwind v4 / Cloudflare Workers Static Assets 等）が最新コードおよび承認済み ADR と矛盾していないか照合する。
   - 同一トピックを複数ページで重複記述し、片方だけが古くなっていないか検出する。
4. **リンク切れ検出**: ビルド可能な状態で `pnpm build:handbook && pnpm validate:links` を実行し、内部・横断リンク切れを洗い出す。
5. **是正アクションプラン作成**: 各対象文書に対し「最新化して `reviewedAt` 更新」「他文書へ統合」「`deprecated` へ移行し後継文書へ誘導」「不要ドラフトの整理」の優先度付き提案を作成し、必要に応じ `update-handbook` スキルで PR を起票する。

## 参照すべき文書

- `MASTER_SPEC.md`（Section 11.3, 11.5, 20.4, 22）
- `packages/shared-utils/src/index.ts`（`isHandbookDocStale`）
- `scripts/validate-content.ts`
- `apps/handbook/src/content/docs/`
- `.agents/rules/content-governance.md`
- `.agents/rules/starlight-development.md`

## 出力形式

- **棚卸しサマリー**（総文書数、公開中、期限超過件数、矛盾検出件数、長期ドラフト件数、リンク切れ件数）
- **要対応文書テーブル**（`docId`、`owner`、`status`、`reviewedAt`、`reviewIntervalDays`、検出課題、推奨アクション、優先度）
- **自動検証コマンド結果**（`pnpm validate:content` / `pnpm validate:links`）

## 検証手順

1. `pnpm validate:content` — 全陳腐化警告・参照エラーを実測で取得する。
2. `pnpm build:handbook && pnpm validate:links` — ハンドブック内のリンク切れを実測で確認する。
3. 修正 PR を作成した場合は `pnpm check && pnpm lint && pnpm validate:publication` まで通過させる。

## 禁止事項

- 内容を確認せずに `reviewedAt` の日付だけを機械的に更新すること（形式的なレビュー偽装）。
- 人間の承認なしに `active` 文書を無断削除したり、正式方針を勝手に書き換えること。
- 期限切れ文書を放置して「問題なし」と報告すること。

## 人間による承認が必要な操作

- 内容レビュー完了に伴う `reviewedAt` の正式更新（特に `status: active` 文書）
- 既存文書の `deprecated` / `archived` 移行または削除
- 矛盾解消に伴う正式方針（`active`）の変更承認
- Pull Request のマージおよび本番デプロイ
