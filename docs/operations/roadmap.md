# リリース範囲と将来拡張ロードマップ

`MASTER_SPEC.md` Section 30（過剰設計の回避と初期構築・将来拡張の明確な分離）および [implementation-plan.md](../architecture/implementation-plan.md) に基づき、**初期 Release Candidate（RC）で完了済みの範囲**と、**意図的に後続フェーズへ先送りした将来拡張**を明確に区別します。

## 1. 初期 Release Candidate（RC）完了範囲（Phases 0–9）

以下は本リポジトリで設計・実装・検証基盤が整備された範囲です。

- **独立 2 サイト構成（Monorepo）**: `apps/media`（Astro 7）と `apps/handbook`（Astro Starlight 0.43）の独立ビルド・独立デプロイ構成と 5 つの Zero-build 共有パッケージ（`site-config`, `design-tokens`, `ui`, `content-schema`, `shared-utils`）。
- **デザインシステム & アクセシビリティ**: `--zisso-*` トークン、Tailwind CSS v4、ライト／ダーク両モード、`390px`〜`1920px` レスポンシブ対応、WCAG 2.2 AA / `prefers-reduced-motion` 基準。
- **コンテンツ基盤と公開境界（`ADR-0004`, `ADR-0006`）**: Astro Content Layer API + Zod スキーマ、公開専用 Content Manifest（`.cache/content-manifest.json`）による Media ↔ Handbook 双方向リンク、下書きゼロ漏洩センチネル検証（`pnpm validate:publication`）、検証専用オーバーレイ（`ZISSO_TEST_OVERLAY=1`）。
- **検索・SEO 基盤**: 両サイトの Pagefind 静的全文検索（日本語対応）とサイト横断検索リンク、canonical URL（`trailingSlash: 'always'`）、Sitemap、RSS、`robots.txt`、`llms.txt`。
- **セキュリティ・CI/CD・ホスティング（`ADR-0003`）**: 自動 SHA-256 CSP ヘッダー生成（`pnpm generate:csp`）、ソースマップ無効化、シークレット・ヘッダー監査（`pnpm audit:security`）、16 検証項目の GitHub Actions CI（`.github/workflows/ci.yml`）、Cloudflare Workers Static Assets 設定（`wrangler.jsonc` / `_headers` / `_redirects`）。
- **AI 運営基盤（`ADR-0005`）**: `AGENTS.md`、11 本のスコープ付き `.agents/rules/*.md`、16 本の正規 `.agents/skills/*/SKILL.md`、5 種の執筆テンプレート（`templates/`）、および運用ドキュメント（`docs/operations/`）。

## 2. 将来拡張ロードマップ（Post-RC / 運営者承認後に順次着手）

以下の機能は初期 RC のスコープ外として明示的に保留しています。導入時は必要な ADR の作成と人間オーナー承認を経てください。

| 領域 | 現状（RC） | 将来拡張の内容 | 着手条件・前提 |
| :--- | :--- | :--- | :--- |
| **英語対応（`/en/` 翻訳）** | スキーマ（`language`, `translationKey`）と `/translate-content` スキルを整備済み。空の英語ページは生成しない。 | 英語記事・英語ハンドブック文書を `/en/` 配下へ段階公開し、`hreflang` と言語切替を接続。 | 日本語一次コンテンツの公開承認と翻訳品質レビュー体制の確立 |
| **サイト横断グローバル検索統合** | Media・Handbook それぞれで独立 Pagefind 検索を実行し、相互検索リンクで誘導。 | クロスオリジン CORS 設計または統合インデックス配信により、単一 UI で両サイトの結果をマージ表示。 | 本番ドメイン確定と両サイトのコンテンツ量増加後のニーズ検証 |
| **ニュースレター／コミュニティ実バックエンド** | 架空フォームを置かず、誠実な「準備中 / Roadmap」案内のみ表示。 | 実稼働するニュースレター配信基盤・コミュニティ参加導線・プライバシーポリシーを整備して統合。 | サービス選定、費用承認、個人情報保護・同意設計の完了 |
| **プライバシー配慮型アクセス解析** | `SITE_CONFIG.analytics` は `{ enabled: false, provider: null }` で無効化。外部トラッカーゼロ。 | Cloudflare Web Analytics やセルフホスト型など、個人追跡を行わない解析基盤を導入（`MASTER_SPEC` Section 24）。 | 運営者によるプロバイダ選定、データ収集範囲・同意方針・CSP 変更承認 |
| **サブドメイン拡張** | `zissoai.com` と `handbook.zissoai.com` の 2 サイトのみ。 | `lab.zissoai.com`、`orbit.zissoai.com`、`aibou.zissoai.com`、`long2short.zissoai.com`、`academy.zissoai.com`（および必要に応じ `community`・`status`）を独立アプリとして展開。 | 各プロダクト・取り組みの公開準備完了とドメイン／DNS 設計承認 |
| **ページ単位の静的 `.md` ミラー** | `llms.txt` と構造化データを提供。 | AI エージェントや引用向けに、公開済み記事・ハンドブックごとのクリーンな静的 `.md` エンドポイントを自動生成。 | 下書きゼロ漏洩センチネル検証への `.md` 走査組み込みと需要確認 |
| **任意の React / Mermaid インタラクティブ Islands** | Pure Astro + 最小限の Vanilla JS で構成（React 不使用）。 | 高度な図解（Mermaid）やインタラクティブ体験（React / グラフ等）が記事単位でバンドルコストに見合う場合のみ局所導入。 | パフォーマンス予算（Core Web Vitals）と CSP 要件を満たす検証 |
| **認証付き下書きプレビュー環境** | 公開ビルドでは下書きを完全除外（`ADR-0006`）。 | Cloudflare Access 等で保護された認証必須ステージング環境に限り、別環境フラグで下書きレビュー用プレビューを構築。 | 本番 CI への混入を技術的に遮断できる認証・環境分離設計 |
| **外部リンク定期巡回 & 大規模ビルドベンチマーク運用** | `.github/workflows/external-links.yml`（週次・3 回指数バックオフ再試行）および `scripts/generate-scale-fixtures.ts`（1,000 記事 / 5,000 文書ベンチマーク）を RC に実装済み。 | 本番リポジトリ接続後の定期アラート運用、および実コンテンツ増加に合わせた継続的な Pagefind サイズ・フルビルド時間トレンド監視。 | GitHub リポジトリ接続および公開コンテンツ増加に伴う運用フェーズ移行後 |
