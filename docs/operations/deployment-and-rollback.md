# デプロイ・バックアップ・ロールバックガイド

ZissoAI Owned Media（`apps/media`）および ZissoAI Handbook（`apps/handbook`）を **Cloudflare Workers with Static Assets**（`ADR-0003`）へ独立デプロイ・運用するための手順書です。`MASTER_SPEC.md` Section 23.4 の全 13 項目と、本番公開前に人間オペレーターが実施すべき作業チェックリストを網羅します。

> **セキュリティ境界（`MASTER_SPEC` 19.4）**: 本番デプロイ（`wrangler deploy`）は `.github/workflows/ci.yml` から意図的に除外されています。本番リリースおよび DNS 変更は、必ず人間オペレーターの明示的承認と実行によって行ってください。

## 1. Cloudflare Workers with Static Assets 設定一覧（`MASTER_SPEC` 23.4 全 13 項目）

| # | 項目 | Owned Media (`apps/media`) | Open Handbook (`apps/handbook`) |
| :--- | :--- | :--- | :--- |
| 1 | **プロジェクト名** | 本番: `zissoai-media`<br>Preview: `zissoai-media-preview` | 本番: `zissoai-handbook`<br>Preview: `zissoai-handbook-preview` |
| 2 | **ビルドコマンド** | `pnpm build:media` | `pnpm build:handbook` |
| 3 | **ビルド対象ディレクトリ** | Monorepo ルートで `pnpm install --frozen-lockfile` & ビルド実行（設定ファイル: `apps/media/wrangler.jsonc`） | Monorepo ルートで `pnpm install --frozen-lockfile` & ビルド実行（設定ファイル: `apps/handbook/wrangler.jsonc`） |
| 4 | **出力ディレクトリ** | `apps/media/dist`（`wrangler.jsonc` 内 `./dist`） | `apps/handbook/dist`（`wrangler.jsonc` 内 `./dist`） |
| 5 | **Node.js / pnpm バージョン** | Node.js `26`（`.nvmrc`、`engines.node >= 22.23.4`）、`pnpm@12.26.0` | 同左 |
| 6 | **環境変数** | `PUBLIC_MEDIA_URL` / `PUBLIC_HANDBOOK_URL`（省略時は暫定既定 URL を使用） | 同左 |
| 7 | **プレビューデプロイ** | `wrangler.jsonc` の `env.preview`（`workers_dev: true`） | `wrangler.jsonc` の `env.preview`（`workers_dev: true`） |
| 8 | **本番デプロイ** | `workers_dev: false`（人間オペレーターが承認後に実行） | `workers_dev: false`（人間オペレーターが承認後に実行） |
| 9 | **カスタムドメイン** | `zissoai.com`（暫定・所有者確認後に Dashboard で紐付け） | `handbook.zissoai.com`（暫定・所有者確認後に Dashboard で紐付け） |
| 10 | **リダイレクト** | `apps/media/public/_redirects` + `html_handling: "force-trailing-slash"` + `not_found_handling: "404-page"` | `apps/handbook/public/_redirects` + `html_handling: "force-trailing-slash"` + `not_found_handling: "404-page"` |
| 11 | **セキュリティヘッダー** | `apps/media/public/_headers` → `pnpm generate:csp` が SHA-256 を自動注入し `apps/media/dist/_headers` を出力 | `apps/handbook/public/_headers` → `pnpm generate:csp` が SHA-256 を自動注入し `apps/handbook/dist/_headers` を出力 |
| 12 | **キャッシュ** | `/_astro/*`・`/pagefind/*`: `public, max-age=31536000, immutable`（HTML はデプロイごとに再検証） | 同左 |
| 13 | **ロールバック** | Cloudflare Workers Versions / Deployments から直前バージョンへ即時ロールバック、または `git revert` 後に再デプロイ | 同左 |

### 1.1 Monorepo パス変更時の再ビルド方針

`packages/**`、`scripts/**`、`package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml`、`tsconfig*.json` のいずれかが変更された場合は、**両サイト（`zissoai-media` と `zissoai-handbook`）の両方を再ビルド**してください。`.github/workflows/ci.yml` では PR・`main` のすべてで両サイトをビルド・検証します。

### 1.2 プレビューと本番の環境変数・権限分離

- **環境変数**:
  - 本番: `PUBLIC_MEDIA_URL=https://zissoai.com`、`PUBLIC_HANDBOOK_URL=https://handbook.zissoai.com`（確定ドメインに合わせて設定）
  - プレビュー: プレビュー用 `*.workers.dev` URL を `PUBLIC_MEDIA_URL` / `PUBLIC_HANDBOOK_URL` に設定し、本番 URL への誤遷移を防止
  - **厳禁**: `ZISSO_TEST_OVERLAY` および `CONTENT_FIXTURE_OVERLAY_DIR` はプレビュー・本番のどちらのデプロイ環境にも設定しないこと
- **権限分離**:
  - プレビュー用 Cloudflare API トークンと本番用 API トークンを分離し、最小権限（対象 Worker スクリプトのみ）を付与します。

### 1.3 セキュリティヘッダーと HSTS

- `pnpm build:media` / `pnpm build:handbook` は末尾で `pnpm generate:csp`（`scripts/generate-csp-headers.ts`）を実行し、ビルド済み `dist/**/*.html` 内のインライン `<script>` から SHA-256 ダイジェストを自動生成して `dist/_headers` の `{{SCRIPT_HASHES}}` へ埋め込みます。
- `Strict-Transport-Security` の `includeSubDomains` / `preload` は意図的に未設定です。全サブドメインの HTTPS 運用が確定しドメイン所有者が明示承認するまで有効化しないでください。
- 将来 `wrangler.jsonc` にカスタム Worker `main` エントリポイントを追加する場合、Worker 経由のレスポンスには `_headers` が自動適用されないため、Worker コード側で明示的にヘッダーを付与する必要があります（`ADR-0003`）。

## 2. デプロイ手順（人間オペレーター実行）

### 事前検証（ローカルまたは CI）

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm lint
pnpm format:check
pnpm test
pnpm validate:content
pnpm build
pnpm validate:links
pnpm validate:publication
pnpm audit:security
```

### プレビューデプロイ

```bash
# Media プレビュー（apps/media/wrangler.jsonc の env.preview）
pnpm build:media
pnpm dlx wrangler deploy --config apps/media/wrangler.jsonc --env preview

# Handbook プレビュー（apps/handbook/wrangler.jsonc の env.preview）
pnpm build:handbook
pnpm dlx wrangler deploy --config apps/handbook/wrangler.jsonc --env preview
```

### 本番デプロイ（承認済みリリースのみ）

```bash
# Media 本番（zissoai-media）
pnpm build:media
pnpm dlx wrangler deploy --config apps/media/wrangler.jsonc

# Handbook 本番（zissoai-handbook）
pnpm build:handbook
pnpm dlx wrangler deploy --config apps/handbook/wrangler.jsonc
```

> Cloudflare Workers Builds（Git 連携）を利用する場合は、2 つの独立した Workers プロジェクトを作成し、以下 Section 2.1 の設定値をそのまま入力してください。

### 2.1 Cloudflare Workers Builds（GitHub 連携・PR プレビュー）設定手順

Cloudflare Dashboard の **Compute (Workers) → Workers & Pages → Create → Import a repository** から `ZissoAI/zissoai-platform` を選択し、**Media 用**と **Handbook 用**の 2 つの Worker を作成します。

| 設定項目 | Owned Media (`zissoai-media`) | Open Handbook (`zissoai-handbook`) |
| :--- | :--- | :--- |
| **Project / Worker name** | `zissoai-media` | `zissoai-handbook` |
| **Git repository** | `ZissoAI/zissoai-platform` (`main`) | `ZissoAI/zissoai-platform` (`main`) |
| **Root directory** | `/`（空欄＝モノレポルート） | `/`（空欄＝モノレポルート） |
| **Build command** | `pnpm build:media` | `pnpm build:handbook` |
| **Deploy command（`Production` タブ）** | `npx wrangler deploy --config apps/media/wrangler.jsonc` | `npx wrangler deploy --config apps/handbook/wrangler.jsonc` |
| **Preview command（`Previews Base` タブ）** | `npx wrangler preview --config apps/media/wrangler.jsonc` | `npx wrangler preview --config apps/handbook/wrangler.jsonc` |
| **Watch paths（任意・無駄な再ビルド削減）** | `apps/media/*`, `packages/*`, `scripts/*`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` | `apps/handbook/*`, `packages/*`, `scripts/*`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` |
| **Preview URLs / Previews ブロック** | `wrangler.jsonc` で `"preview_urls": true` と `"previews": {}` を有効化済み | `wrangler.jsonc` で `"preview_urls": true` と `"previews": {}` を有効化済み |

> **Cloudflare Workers Previews 運用の注意点（実運用検証済み）**:
> - `npx wrangler preview`（Wrangler 4.x）は `wrangler.jsonc` 内の `"previews": {}` ブロック（空オブジェクト可）を必須とします。
> - `Settings → Builds → Previews Base` の変更は **変更後に新しく作成されたブランチの Preview にのみ継承** され、既存ブランチの Preview には自動反映されません。既存ブランチのコマンドを更新したい場合は、該当 Preview を一度削除するか個別設定を変更してください。
> - **トラッカーゼロ・CSP 違反ゼロ維持のための RUM 停止**: Cloudflare ゾーン側で `static.cloudflareinsights.com/beacon.min.js`（Real User Monitoring）が自動注入される場合は、対象ドメインの **Rules → Configuration Rules**（`All incoming requests`）で **Disable Real User Monitoring (RUM)** を有効化してデプロイします。

#### プレビュー先行公開（カスタムドメイン未接続時）の進め方

1. `wrangler.jsonc` は本番の `workers_dev: false` のまま **`preview_urls: true`** を有効化してあるため、本番ドメイン（`zissoai.com`）をまだ接続していない状態でも、`env.preview`（`zissoai-media-preview` / `zissoai-handbook-preview`、`workers_dev: true`）または PR の Preview URL（`<version>-zissoai-media.<account>.workers.dev`）で安全に動作・CSP・日本語検索を確認できます。
2. プレビュー環境で Media ↔ Handbook 間を相互遷移させたい場合は、各 Worker の **Build Variables** に発行されたプレビュー URL を `PUBLIC_MEDIA_URL` / `PUBLIC_HANDBOOK_URL` として設定してください。
3. 本番カスタムドメイン（`zissoai.com` / `handbook.zissoai.com`）は、初期記事・ハンドブックの承認と DNS 確認が完了したタイミングで各 Worker の **Settings → Domains & Routes** から追加します。

## 3. Cloudflare Pages フォールバック（DNS が外部管理の場合）

`ADR-0003` の通り、Workers のカスタムドメインは対象ドメインの DNS ゾーンが Cloudflare 上にあることを前提とします。`zissoai.com` の DNS を外部レジストラで継続管理する場合は、成果物の書き換えなしで **Cloudflare Pages** へフォールバックできます。

- **Media Pages プロジェクト**: ビルドコマンド `pnpm build:media`、出力ディレクトリ `apps/media/dist`
- **Handbook Pages プロジェクト**: ビルドコマンド `pnpm build:handbook`、出力ディレクトリ `apps/handbook/dist`
- `dist/_headers`、`dist/_redirects`、`404.html`、Pagefind 静的ファイルはそのまま Cloudflare Pages でも動作します。

## 4. バックアップおよびロールバック手順

### バックアップ

- **ソース・コンテンツ・設定**: Git リポジトリ（`main` ブランチ + リリースタグ）が一次バックアップです。主要リリースごとに注釈付き Git タグ（例: `v0.1.0`）を作成してください。
- **インフラ設定**: Cloudflare Dashboard 上の DNS ゾーンファイル（BIND エクスポート）およびカスタムドメイン・環境変数設定一覧（シークレット値自体は安全なパスワードマネージャ等で別管理）を定期的に控え、構成変更前にスナップショットを取ります。

### ロールバック

1. **即時切り戻し（推奨・数十秒以内）**:
   - Cloudflare Dashboard の対象 Worker（`zissoai-media` または `zissoai-handbook`）→ **Deployments / Versions** から直前の正常バージョンを選択してロールバックします。
   - CLI の場合は `pnpm dlx wrangler rollback --config apps/media/wrangler.jsonc`（Handbook は `apps/handbook/wrangler.jsonc`）を使用します。
2. **Git ベースの恒久修正**:
   - 問題のあるコミットを `git revert <commit-sha>` で取り消し、PR で CI 全 16 項目が合格した後に再デプロイします（`main` への Force Push は禁止）。
3. **ロールバック後確認**:
   - トップページ・記事詳細・ハンドブック詳細・`/search/`・`404`・レスポンスヘッダー（CSP）・コンソールエラーゼロを確認します。

## 5. 初回本番公開前の人間オペレーター必須チェックリスト

以下の項目は AI エージェントが代行できないため、初回本番公開前に人間オペレーターが完了させてください。

- [ ] **ドメイン所有権と DNS 構成の確認**: `zissoai.com` / `handbook.zissoai.com` の所有権を確認し、Cloudflare DNS 運用（Workers Static Assets）か外部 DNS（Cloudflare Pages フォールバック）かを決定する。
- [ ] **暫定設定の最終承認**: `packages/site-config/src/index.ts` の `domains`（`ownershipVerified`）、ブランドメッセージ、Value 定義、公式 SNS リンク（確認済みのみ）を確定する。
- [ ] **初期コンテンツの編集承認と公開昇格**: `apps/media/src/content/` の初期下書きをレビューし、公開対象のみ `status: published` + `publishedAt` を設定する。`apps/handbook/src/content/docs/` は公開対象に `publicApproved: true`（または `status: active`）と `draft: false` を設定する。
- [ ] **GitHub リポジトリ保護設定**: `main` ブランチ保護（PR 必須、レビュー必須、CI ステータスチェック必須、Force Push 禁止）と Private Vulnerability Reporting を有効化する。
- [ ] **セキュリティ連絡窓口の設定**: 正式なセキュリティ連絡先（または報告窓口）を用意し、[SECURITY.md](../../SECURITY.md) Section 6 を更新する。
- [ ] **Cloudflare プロジェクト・権限設定**: `zissoai-media` / `zissoai-handbook`（および各 `-preview`）を作成し、環境変数（`PUBLIC_MEDIA_URL`, `PUBLIC_HANDBOOK_URL`）と最小権限トークンを本番・プレビューで分離設定する。
- [ ] **HSTS・アクセス解析・AI クローラー方針の判断**: HSTS（`includeSubDomains` / `preload` の是非）、アクセス解析ツールの選定と同意設計、`robots.txt` の AI クローラー方針を判断・記録する。
- [ ] **既存サイトからの移行確認（該当する場合）**: 旧 URL が存在する場合は棚卸しを行い、`apps/media/public/_redirects` および `apps/handbook/public/_redirects` に `301` リダイレクトを登録する。
