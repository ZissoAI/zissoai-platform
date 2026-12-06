---
name: security-audit
description: >-
  Audits ZissoAI's security posture across CSP/HTTP headers, HSTS safety, secret leakage, draft publication boundaries, MDX trust boundaries, and npm/pnpm supply chain.
  Use before releases, after security/header/dependency changes, or during independent security reviews.
---

# Skill: security-audit（セキュリティ監査ワークフロー）

## 目的

静的サイト構成の攻撃対象領域を最小化し、セキュリティヘッダー、CSP、シークレット非混入、下書きゼロ漏洩、依存関係サプライチェーン、情報分類の順守を証拠付きで監査します（`MASTER_SPEC.md` Section 19, 20.3, 20.4 / `docs/architecture/security-model.md`）。

## 使用条件

- リリース前検証、CI/ヘッダー/Wrangler/依存関係変更後、または独立レビュー担当によるセキュリティ監査時に使用します。

## 必要な入力

- 監査対象範囲（リポジトリ全体、特定 PR 差分、またはビルド済み `apps/media/dist/` と `apps/handbook/dist/`）
- 必要に応じて最新の `pnpm audit` 実行可否（オフライン環境の場合は未実施と明記）

## 作業手順

1. **リポジトリ・シークレット・設定監査**:
   - `pnpm audit:security` を実行し、秘密情報パターン（API キー・トークン・秘密鍵・`.env`）、`_headers` の HSTS 誤設定、`pnpm-workspace.yaml` の `allowBuilds` 許可リストを確認する。
2. **ビルドと CSP ハッシュ検証**:
   - `pnpm build` を実行し、`scripts/generate-csp-headers.ts` が `apps/{media,handbook}/dist/_headers` の `{{SCRIPT_HASHES}}` をすべて具体的な `'sha256-...'` ハッシュへ置換していることを確認する。
   - `dist/_headers` に `script-src` の `'unsafe-inline'` や `'unsafe-eval'` が混入していないこと、および HSTS の `includeSubDomains` / `preload` が無断有効化されていないことを確認する。
3. **公開境界・下書きゼロ漏洩監査（ADR-0006）**:
   - `pnpm validate:publication` を実行し、下書き記事・未承認ハンドブック・センチネルトークン（`ZISSO_DRAFT_SENTINEL_DO_NOT_LEAK`）および `.map` ソースマップファイルが `dist/` と `.cache/content-manifest.json` に一切存在しないことを確認する。
   - `docs/orchestration/` 等の `Internal` 文書や `apps/media/public/` の未公開アセットが公開出力へ含まれていないことを確認する。
4. **MDX・外部リンク・プライバシー監査**:
   - 新規・変更された `.mdx` ファイルに危険な任意スクリプト実行や未審査入力がないか確認する。
   - 外部 `target="_blank"` リンクに `rel="noopener noreferrer"` が付与されているか確認する。
   - 無断の第三者トラッカー・外部フォント CDN・バックエンド未検証のフォーム送信がないか確認する。
5. **依存関係サプライチェーン監査**:
   - `pnpm-lock.yaml` の整合性および `pnpm-workspace.yaml` の `allowBuilds` 最小化を確認する。
   - ネットワーク利用可能な場合は `pnpm audit --audit-level=high` を実行する（オフライン等で実行できない場合は「未実施（オフライン環境）」と正直に記録する）。
6. **監査結果の分類と報告**: 検出項目を `CRITICAL` / `HIGH` / `MEDIUM` / `LOW` / `SUGGESTION` に分類し、再現手順・該当ファイル・修正案を報告する。

## 参照すべき文書

- `MASTER_SPEC.md`（Section 19, 23.2, 28.4）
- `docs/architecture/security-model.md`
- `docs/decisions/ADR-0006-draft-exclusion-and-publication-boundary.md`
- `.agents/rules/security.md`
- `scripts/audit-security.ts`, `scripts/generate-csp-headers.ts`, `scripts/validate-publication.ts`

## 出力形式

- **監査判定**: `PASS` / `PASS_WITH_WARNINGS` / `FAIL`
- **実行コマンドと結果表**（終了コード・主要出力・未実施理由）
- **検出事項一覧**（重要度・対象ファイル・根拠・推奨修正）
- **残存リスク・人間確認事項**

## 検証手順

1. `pnpm audit:security`
2. `pnpm build`
3. `pnpm validate:publication`
4. （ネットワーク許可環境時）`pnpm audit --audit-level=high`
5. すべての `CRITICAL` / `HIGH` 検出事項が解消された後、同一コマンドを再実行して合格を確認する。

## 禁止事項

- 監査を通すために CSP を緩和（`'unsafe-inline'` / `'unsafe-eval'` 追加）したり、検証スクリプトを弱体化すること。
- オフライン等で未実行の脆弱性スキャンを「合格」と虚偽報告すること。
- 検出した秘密情報の実値をログや公開レポート・ボードメッセージへそのまま貼り付けること（必ずマスク表記する）。

## 人間による承認が必要な操作

- HSTS `includeSubDomains` / `preload` の有効化または CSP ポリシーの例外許可
- `pnpm-workspace.yaml` の `allowBuilds` への新規パッケージ追加
- GitHub ブランチ保護・Cloudflare 権限・シークレット設定の変更
- 脆弱性対応に伴う緊急本番デプロイ
