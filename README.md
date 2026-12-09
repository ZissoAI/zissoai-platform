# ZissoAI Platform

**ZissoAI** の公式オウンドメディア（`apps/media` · https://zissoai.com）と公開ハンドブック（`apps/handbook` · https://handbook.zissoai.com）を一体運用するための pnpm Workspaces Monorepo です。

> **公開運用と承認境界**: 本番サイト（`zissoai.com` / `handbook.zissoai.com`）は Cloudflare Workers with Static Assets 上で稼働しています。未承認の下書きコンテンツ（`status: draft` / `publicApproved: false`）はビルド時に物理的に除外され、人間オーナーのレビュー・承認を経て公開昇格されます（[deployment-and-rollback.md](docs/operations/deployment-and-rollback.md) / [publication-promotion.md](templates/publication-promotion.md)）。

## プロジェクト概要

- **Owned Media (`apps/media`)**: Astro 7 製の静的サイト（開発ポート `4321`）。技術解説（Insights）、AI 実装事例（Case Study）、研究・検証（Research）、プロダクト（Projects）、インタビュー、Pagefind 全文検索、RSS、Sitemap、`llms.txt` を提供します。
- **Open Handbook (`apps/handbook`)**: Astro Starlight 0.43 製の公開ハンドブック（開発ポート `4322`）。設計・編集・セキュリティ・AI 運用の原則と手順を体系化し、Starlight 標準の Pagefind 検索を備えます。
- **独立ビルド & 双方向連携 (`ADR-0001`, `ADR-0004`)**: 両サイトは互いの `src/` を直接 import せず、共有パッケージ（`packages/*`）とビルド時生成の公開専用 Content Manifest（`.cache/content-manifest.json`）を介して双方向にリンクします。
- **ホスティング (`ADR-0003`)**: 両サイトとも `output: 'static'`・`trailingSlash: 'always'`・`build.format: 'directory'`・`vite.build.sourcemap: false` で出力し、Cloudflare Workers with Static Assets（`wrangler.jsonc` / `_headers` / `_redirects`）へ独立デプロイ可能です。

## 前提条件

- **Node.js**: `>= 22.23.4` LTS（`.nvmrc` は Node `26` を指定）
- **pnpm**: `12.26.0`（`package.json` の `packageManager` で固定。`engines.pnpm >= 10.0.0`）

```bash
pnpm install --frozen-lockfile
```

## クイックスタート（`package.json` スクリプト一覧）

すべてのコマンドはリポジトリルートから実行できます。

| コマンド | 用途 |
| :--- | :--- |
| `pnpm dev` | Media（`4321`）と Handbook（`4322`）を並列起動 |
| `pnpm dev:media` | Content Manifest 生成後に Media 開発サーバー起動（`http://localhost:4321`） |
| `pnpm dev:handbook` | Content Manifest 生成後に Handbook 開発サーバー起動（`http://localhost:4322`） |
| `pnpm generate:manifest` | 公開可能コンテンツのみの `.cache/content-manifest.json` を生成 |
| `pnpm generate:csp` | `apps/*/dist/**/*.html` のインライン `<script>` から SHA-256 を抽出し `dist/_headers` へ適用 |
| `pnpm build` | Manifest 生成 → Media / Handbook 静的ビルド + Pagefind → CSP ヘッダー生成 |
| `pnpm build:media` | Manifest 生成 → Media 静的ビルド + Pagefind → CSP ヘッダー生成 |
| `pnpm build:handbook` | Manifest 生成 → Handbook 静的ビルド + Pagefind → CSP ヘッダー生成 |
| `pnpm check` | Manifest 生成 + Media / Handbook `astro check` + `packages/*` TypeScript 型チェック |
| `pnpm lint` | ESLint 実行 |
| `pnpm format:check` | Prettier フォーマット検査（`ts, mts, mjs, js, json, astro, css`） |
| `pnpm test` | Vitest 単体テスト実行 |
| `pnpm test:e2e` | Playwright E2E + Pagefind 検索 + axe-core アクセシビリティ検証 |
| `pnpm validate:content` | Frontmatter・Zod スキーマ・Taxonomy・`draft` 整合性・レビュー期限の検証 |
| `pnpm validate:links` | `apps/*/dist/` 内の内部リンク・サイト横断リンク検証 |
| `pnpm validate:publication` | 下書きゼロ漏洩センチネル検証・ソースマップ不在検証・オーバーレイガード検証 |
| `pnpm audit:security` | シークレット・セキュリティヘッダー・HSTS・`pnpm-workspace.yaml` 監査 |

## リポジトリ構成

```text
zissoai-platform/
├── apps/
│   ├── media/                 # Owned Media (Astro 7, port 4321, wrangler.jsonc)
│   └── handbook/              # Open Handbook (Astro Starlight 0.43, port 4322, wrangler.jsonc)
├── packages/                  # Zero-build 共有ワークスペースパッケージ
│   ├── site-config/           # ドメイン・ナビゲーション・ブランド設定・URL 解決
│   ├── design-tokens/         # --zisso-* CSS 変数・Tailwind v4 @theme・Starlight ブリッジ
│   ├── ui/                    # 共有 Pure Astro UI コンポーネント
│   ├── content-schema/        # 共有 Zod スキーマ・列挙型・ID/URL 契約
│   └── shared-utils/          # 公開判定・読了時間・日付・Manifest 読込・陳腐化判定
├── scripts/                   # Manifest 生成・CSP 生成・コンテンツ/リンク/公開/セキュリティ検証
├── templates/                 # 執筆テンプレート (article, case-study, handbook-doc, project, adr)
├── tests/                     # unit (Vitest), fixtures/verification-seed (検証専用オーバーレイ)
├── docs/
│   ├── architecture/          # 設計仕様・情報設計・デザインシステム・セキュリティモデル
│   ├── decisions/             # Architecture Decision Records (ADR-0001〜ADR-0006)
│   ├── operations/            # 編集・ハンドブック・AI 運用・デプロイ・ロードマップ資料
│   └── orchestration/         # 開発工程記録（Internal・dist/ 非出力）
├── .agents/
│   ├── rules/                 # 11 本のスコープ付き Antigravity Rules
│   └── skills/                # 16 本の正規 Antigravity Skills（/<name> スラッシュコマンド対応）
├── .github/workflows/ci.yml   # GitHub Actions CI（16 検証項目）
├── AGENTS.md                  # AI エージェント向けルート指示書
├── CONTRIBUTING.md            # コントリビューション・Git・検証ガイド
└── SECURITY.md                # セキュリティ方針・データ分類・脆弱性報告
```

## 検証用フィクスチャオーバーレイ（`ZISSO_TEST_OVERLAY=1`）

本リポジトリの初期コンテンツは人間の編集承認前であるため、Media は `status: draft`、Handbook は `draft: true` / `publicApproved: false` として格納されており、通常の本番ビルドには出力されません（`ADR-0006`）。

E2E テスト、サイト横断リンク、10 キーワード日本語 Pagefind 検索、レイアウト崩れ検証を行う際は、検証専用の合成フィクスチャ（`tests/fixtures/verification-seed`）を以下の環境変数セットで明示的に有効化します。

```bash
ZISSO_TEST_OVERLAY=1 CONTENT_FIXTURE_OVERLAY_DIR=tests/fixtures/verification-seed pnpm build
```

> **重要**: `CONTENT_FIXTURE_OVERLAY_DIR` を `ZISSO_TEST_OVERLAY=1` なしで設定すると、`scripts/generate-content-manifest.ts`・各アプリ・`scripts/validate-publication.ts` がエラーで停止します。**本番ビルドや Cloudflare デプロイ環境ではこれらの環境変数を絶対に設定しないでください。**

## ドキュメント案内

### 基本ガイド

- [CONTRIBUTING.md](CONTRIBUTING.md) — Git 運用、コンテンツ作成フロー、ローカル検証チェックリスト、ゼロ捏造基準
- [SECURITY.md](SECURITY.md) — データ分類、CSP / HSTS 方針、AI 安全境界、脆弱性報告手順
- [AGENTS.md](AGENTS.md) — AI エージェント向けルート指示書と Source of Truth 優先順位

### 運用ドキュメント（`docs/operations/`）

- [editorial-guide.md](docs/operations/editorial-guide.md) — 記事・23 セクション実装事例（Case Study）の執筆・承認・訂正ガイド
- [handbook-guide.md](docs/operations/handbook-guide.md) — Handbook-first 運用、公開ステータス管理、`reviewedAt` と陳腐化棚卸し、双方向リンク
- [ai-operations-guide.md](docs/operations/ai-operations-guide.md) — `AGENTS.md`・11 Rules・16 Skills による人間と AI の協働、独立検証、人間承認必須操作
- [deployment-and-rollback.md](docs/operations/deployment-and-rollback.md) — Cloudflare Workers Static Assets デプロイ、Pages フォールバック、ロールバック、本番公開前チェックリスト
- [roadmap.md](docs/operations/roadmap.md) — 初期 RC 完了範囲と将来拡張ロードマップの明確な分離

### 設計仕様・意思決定（`docs/architecture/`, `docs/decisions/`）

- [architecture.md](docs/architecture/architecture.md) / [implementation-plan.md](docs/architecture/implementation-plan.md) / [information-architecture.md](docs/architecture/information-architecture.md)
- [design-system.md](docs/architecture/design-system.md) / [security-model.md](docs/architecture/security-model.md) / [acceptance-criteria.md](docs/architecture/acceptance-criteria.md)
- ADRs: [ADR-0001](docs/decisions/ADR-0001-monorepo-and-independent-builds.md) · [ADR-0002](docs/decisions/ADR-0002-astro-starlight-and-tailwind-v4.md) · [ADR-0003](docs/decisions/ADR-0003-cloudflare-workers-static-assets.md) · [ADR-0004](docs/decisions/ADR-0004-content-manifest-cross-site-linking.md) · [ADR-0005](docs/decisions/ADR-0005-antigravity-skills-over-legacy-workflows.md) · [ADR-0006](docs/decisions/ADR-0006-draft-exclusion-and-publication-boundary.md)

## ライセンス（License）

本リポジトリは、ソースコードと記事・ハンドブック本文で権利区分を明示しています。

- **プラットフォーム・ソースコード**（`apps/*/src/`, `packages/`, `scripts/`, 設定ファイル等）: [MIT License](LICENSE)
- **公開記事・ハンドブック本文・エディトリアル資料**（`apps/media/src/content/`, `apps/handbook/src/content/docs/`, `docs/`, `templates/`）: **Creative Commons Attribution 4.0 International（CC BY 4.0）** — 出典として `ZissoAI` および該当ページ URL を明記していただければ、引用・共有・翻案が可能です。
- **除外対象（商標・ロゴ・第三者素材）**: `ZissoAI` の名称・ブランドロゴ、および外部プロジェクトに由来する第三者の商標・ロゴ素材は上記ライセンスの対象外です。
