---
name: release-check
description: >-
  Runs ZissoAI's full pre-release verification gate across static checks, tests, content/link/publication validation, security audit, static builds, and E2E checks without auto-deploying.
  Use before merging release PRs, passing Gate 4/5/6, or preparing a Cloudflare Workers Static Assets release.
---

# Skill: release-check（リリース前検証ワークフロー）

## 目的

本番公開または主要リリース候補（Release Candidate）の承認前に、ビルド・型・Lint・単体テスト・コンテンツ検証・リンク検証・下書きゼロ漏洩・セキュリティ監査・E2E 検証を一気通貫で実実行し、客観的な証拠一式を揃えます（`MASTER_SPEC.md` Section 20.3, 20.4, 23.2, 28 / `ORCHESTRATION.md` Section 12, 13）。

## 使用条件

- リリース候補ブランチの検証時、主要マイルストーン（Gate 4 / Gate 5 / Gate 6）の判定前、または本番デプロイ判断を人間に仰ぐ直前に使用します。

## 必要な入力

- 検証対象ブランチ／コミットハッシュ
- 対象アプリ範囲（Media・Handbook 両方、または片方）
- 既知の制約・未解決事項リスト（あれば）

## 作業手順

1. **Git 状態とスコープ確認**: `git status` と対象差分を確認し、意図しない未追跡ファイル、`.env`、ビルド成果物、デバッグコードが混入していないことを確認する。
2. **静的検証・単体テスト実行**:
   - `pnpm check`
   - `pnpm lint`
   - `pnpm format:check`
   - `pnpm test`
3. **コンテンツ・セキュリティ検証実行**:
   - `pnpm validate:content`（エラー 0 件および陳腐化警告件数を記録）
   - `pnpm audit:security`（シークレット・HSTS・`allowBuilds` 検査）
4. **本番同等静的ビルドと CSP・リンク・公開境界検証**:
   - 環境変数 `CONTENT_FIXTURE_OVERLAY_DIR` および `ZISSO_TEST_OVERLAY` が未設定であることを確認する。
   - `pnpm build`（Manifest 生成 -> Media ビルド＋Pagefind -> Handbook ビルド -> CSP SHA-256 ハッシュ適用）
   - `pnpm validate:links`（内部リンク・横断リンク切れ 0 件）
   - `pnpm validate:publication`（下書きゼロ漏洩センチネル検査、`.map` 0 件、`dist/_headers` の `{{SCRIPT_HASHES}}` 解消確認）
5. **ブラウザ・アクセシビリティ E2E 検証**:
   - `pnpm test:e2e` を実行し、主要ルート・レスポンシブ（`390px`〜`1920px`）・ライト／ダークモード・Pagefind 日本語検索・`axe-core`・コンソールエラー 0 件を確認する。
   - テスト後に標準ビルド状態が汚れていないことを確認する。
6. **依存関係脆弱性確認**: ネットワーク許可環境では `pnpm audit --audit-level=high` を実行する（不可環境では未実施理由を記録）。
7. **独立検証とリリース判定レポート作成**: すべてのコマンド終了コード・ログ要約・未解決事項・ロールバック手順確認結果をまとめ、独立検証担当および人間オーナーへ提出する。**本スキル自身は本番デプロイを絶対に実行しない。**

## 参照すべき文書

- `MASTER_SPEC.md`（Section 23.2, 28）
- `ORCHESTRATION.md`（Section 12, 13, 14, 15, 18）
- `package.json`
- `docs/orchestration/release-checklist.md`
- `.agents/rules/testing.md`
- `.agents/rules/security.md`

## 出力形式

- **リリース判定**: `READY_FOR_HUMAN_APPROVAL` / `BLOCKED`
- **検証マトリクス表**（全コマンド名・終了コード・主要メトリクス／件数・証跡メモ）
- **未解決事項・ブロッカー一覧**（`CRITICAL` / `HIGH` が 1 件でもあれば `BLOCKED`）
- **人間オーナー確認チェックリスト**（デプロイ実行判断・ドメイン確認・公開コンテンツ最終確認）

## 検証手順

以下の実在 `package.json` スクリプトを順に実行し、全件の終了コード `0` を確認する：
1. `pnpm check`
2. `pnpm lint`
3. `pnpm format:check`
4. `pnpm test`
5. `pnpm validate:content`
6. `pnpm audit:security`
7. `pnpm build`
8. `pnpm validate:links`
9. `pnpm validate:publication`
10. `pnpm test:e2e`

## 禁止事項

- コマンドを実行せずに「合格」と報告すること。
- 失敗したテスト・チェックを削除または条件緩和して通過させること。
- `CONTENT_FIXTURE_OVERLAY_DIR` を有効にした成果物をリリース候補として扱うこと。
- 本スキルの流れで人間の承認なしに `wrangler deploy` 等の本番デプロイを実行すること。

## 人間による承認が必要な操作

- リリース候補（Release Candidate）の最終承認および `main` へのマージ
- 本番デプロイ（Cloudflare Workers Static Assets への `wrangler deploy`）の実行
- DNS・ドメイン・HSTS・Cloudflare Access 設定の変更
- ロールバック実行判断
