# ハンドブック運用・更新ガイド

ZissoAI 公開ハンドブック（`apps/handbook`、Astro Starlight 0.43）を「生きた組織知識の基準点（Single Source of Truth）」として継続運用するための手順書です（`MASTER_SPEC.md` Section 11.5, 22 / `ADR-0004`, `ADR-0006` 準拠）。

## 1. Handbook-first の基本原則

- **再利用可能な知識はハンドブックへ集約する**: 記事執筆、プロダクト開発、研究、業務改善、インシデント対応で得られた原則・標準・判断基準は、チャットや単発記事に留めず `apps/handbook/src/content/docs/` へ記録します。
- **重複説明を避けリンクする**: 同じ原則を複数ページに重複記述せず、正規のハンドブック文書へリンクします。
- **テンプレートの活用**: 新規文書は [templates/handbook-doc.md](../../templates/handbook-doc.md) から作成し、概要・目的・適用範囲・基本原則・具体的な方法・良い例／避けるべき例・例外・レビュー情報を揃えます。未公開文書の本番公開昇格時は [templates/publication-promotion.md](../../templates/publication-promotion.md) と [.github/PULL_REQUEST_TEMPLATE/publish-promotion.md](../../.github/PULL_REQUEST_TEMPLATE/publish-promotion.md) を使用します。
- **12 ステップ更新ワークフロー（`MASTER_SPEC` Section 22 / `/update-handbook` スキル）**:
  1. 新しい知識または意思決定の発生
  2. 既存ハンドブックの調査
  3. 新規ページ追加か既存ページ更新かを判断
  4. 変更案の作成（初期状態は `draft`）
  5. 根拠（一次資料・ADR・実装）の確認
  6. 関連ページ・参照リンクの更新
  7. 重複や矛盾の検出
  8. 公開可能性（`dataClassification: public` / 機密情報なし）の確認
  9. Git 差分の生成と検証コマンド実行
  10. 人間によるレビュー
  11. 承認（正式方針 `active` は通常記事より厳格な承認が必要）
  12. 変更履歴・`reviewedAt` への反映

## 2. ライフサイクルステータスと公開制御（`ADR-0006`）

ハンドブック文書の公開可否は `@zissoai/shared-utils` の `isPublishableHandbookDoc` と Starlight の `draft` フラグ、および `pnpm validate:content` によって二重に強制されます。

| `status` | `publicApproved` | Starlight `draft` | 本番 `dist/` への出力 | 画面表示・用途 |
| :--- | :--- | :--- | :--- | :--- |
| `draft` | `false` | `true`（必須） | **非出力** | 執筆中・未公開下書き（AI 生成の初期状態） |
| `proposed` | `false` | `true`（必須） | **非出力** | 提案作成中・公開未承認 |
| `proposed` | `true` | `false`（必須） | **出力** | 公開承認済みの提案文書（「提案中 / Proposed」バナーを表示） |
| `active` | `true` | `false` | **出力** | 人間オーナーが正式承認した現行方針・ガイド |
| `deprecated` | `true` | `false` | **出力** | 非推奨（代替文書への案内を表示） |
| `archived` | `true` | `false` | **出力** | 履歴保存用（現行適用外である旨を明示） |

> **整合性ルール**: `status: draft` または `status: proposed`（`publicApproved: false`）の文書に `draft: false` を設定すると、`pnpm validate:content` がエラーで停止します。

## 3. `reviewedAt` と Git `lastUpdated` の違い

ハンドブックでは 2 種類の日付を明確に区別します。

| 項目 | 情報源 | 更新タイミング | 役割 |
| :--- | :--- | :--- | :--- |
| **Git `lastUpdated`** | Git コミット履歴（Starlight 標準機能） | 誤字修正、リンク修正、フォーマット変更を含むあらゆるコミットで更新 | ファイルの最終更新時刻を示す |
| **Frontmatter `reviewedAt`** | 文書 Frontmatter（`YYYY-MM-DD` または `null`） | オーナーまたはレビュアーが**内容の妥当性・最新性を実際に確認した日**のみ手動更新 | 内容が現行運用と一致していることの保証 |

**重要**: 誤字修正や Prettier 整形だけの PR では `reviewedAt` を更新しないでください。内容レビューを行わずに `reviewedAt` を進めると、陳腐化検知が無効になります。

## 4. 陳腐化（Stale Doc）棚卸しプロセス

各文書は Frontmatter に `reviewIntervalDays`（既定例: `180` 日）と `reviewedAt` を持ちます。

1. **自動チェック実行**:
   ```bash
   pnpm validate:content
   ```
   `reviewedAt` が未設定または `reviewIntervalDays` を超過した公開文書が検出されます。
2. **定期棚卸し（`/audit-stale-docs` スキル）**:
   - 四半期ごと、または主要リリース前に `/audit-stale-docs` を実行し、以下を点検します。
     - `reviewIntervalDays` を超過した文書
     - 実装・`package.json`・ADR と矛盾する手順やコマンド
     - 長期滞留している未承認 `draft` / `proposed` 文書
     - 破損した内部・外部参照
3. **対処**:
   - 内容が現行通り有効: 本文を確認したうえで `reviewedAt` をレビュー日に更新。
   - 内容が古い: 本文を修正し、`reviewedAt` を更新。
   - 役割を終えた: `status: deprecated`（後継ページへ誘導）または `status: archived` へ移行し、必要なら `apps/handbook/public/_redirects` でリダイレクトを維持。

## 5. オウンドメディアとの双方向リンク管理（`ADR-0004`）

Media（`apps/media`）と Handbook（`apps/handbook`）はビルド時生成の公開専用 Content Manifest（`.cache/content-manifest.json`）を通じて相互参照します。

- **Handbook 側 Frontmatter**:
  - `relatedArticles`: 関連する公開 Media 記事の `id` 配列
  - `relatedDocuments`: 関連する他ハンドブック文書の `docId` 配列（例: `engineering/web-development/pwa`）
  - `relatedProjects`: 関連するプロジェクトの `id` 配列
- **Media 側 Frontmatter**:
  - `handbookRefs`: 関連する公開ハンドブック文書の `docId` 配列
- **更新・検証手順**:
  1. 文書を追加・改名・アーカイブしたら `/update-internal-links` スキルで双方の参照を同期します。
  2. 以下のコマンドで Manifest 生成・ビルド・サイト横断リンクを検証します。
     ```bash
     pnpm generate:manifest
     pnpm validate:content
     pnpm build
     pnpm validate:links
     ```
  3. 公開済みハンドブック文書を移動・改名する場合は、既存引用や外部リンクを壊さないよう `apps/handbook/public/_redirects` に `301` ルールを追加します。
