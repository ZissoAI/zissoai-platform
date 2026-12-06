---
name: accessibility-audit
description: >-
  Audits WCAG 2.1 AA accessibility across ZissoAI Media and Handbook in both light and dark modes across 390px–1920px viewports using semantic checks and Playwright axe-core tests.
  Use after UI, design token, layout, Starlight override, or MDX component changes, and before releases.
---

# Skill: accessibility-audit（アクセシビリティ監査）

## 目的

ZissoAI オウンドメディア（`apps/media`）および ZissoAI Handbook（`apps/handbook`）が、ライト／ダーク両モードおよび全画面幅（`390px`〜`1920px`）で WCAG 2.1 AA 相当のアクセシビリティ基準を満たすことを検証します（`MASTER_SPEC.md` Section 13, 18, 20.3, 28.5）。

## 使用条件

- `packages/design-tokens/**`、`packages/ui/**`、`apps/media/src/**`、`apps/handbook/src/**` の UI・スタイル変更後、またはリリース前品質検証時に使用します。

## 必要な入力

- 監査対象ページ・コンポーネント（または全サイト監査）
- 必要に応じて検証用オーバーレイ（`ZISSO_TEST_OVERLAY=1 CONTENT_FIXTURE_OVERLAY_DIR=tests/fixtures/verification-seed`）の利用有無

## 作業手順

1. **静的マークアップ・CSS 監査**:
   - セマンティックランドマーク（`<header>`, `<nav>`, `<main>`, `<article>`, `<aside>`, `<footer>`）および Skip Link の存在を確認する。
   - 各ページの `<h1>` が 1 つであり、見出し階層（`h1 -> h2 -> h3`）が飛んでいないことを確認する。
   - 画像の `alt` 属性、装飾 SVG の `aria-hidden="true"`、フォーム／ボタンのアクセシブル名を確認する。
   - `:focus-visible` の視認性および `@media (prefers-reduced-motion: reduce)` の適用を確認する。
2. **カラーコントラスト監査（ライト＆ダーク両モード）**:
   - `packages/design-tokens/tokens.css` および `starlight-bridge.css` の前景色／背景色の組み合わせが通常テキスト `>= 4.5:1`、大文字・UI 境界 `>= 3:1` を満たすことを確認する。
3. **ビルドと自動アクセシビリティ E2E 実行**:
   - 対象サイトをビルドし、Playwright + `@axe-core/playwright` スイート（`pnpm test:e2e`）を実行する。
   - 検証用オーバーレイを用いたテスト後は、必ず標準ビルド状態へ戻しオーバーレイ成果物を残さない。
4. **キーボード操作・レスポンシブ検証**:
   - キーボードのみ（`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`）でナビゲーション、モバイルメニュー、テーマ切替、検索、コードコピー操作が完結し、フォーカストラップやフォーカス消失が起きないことを確認する。
   - `390px`, `768px`, `1024px`, `1440px`, `1920px` で横スクロール崩れ（テーブル／コードブロックのコンテナ逸脱含む）がないことを確認する。
5. **結果分類と是正要求**: 違反項目を `CRITICAL` / `HIGH` / `MEDIUM` / `LOW` / `SUGGESTION` に分類し、WCAG 達成基準・該当要素・修正案を報告する。

## 参照すべき文書

- `MASTER_SPEC.md`（Section 13, 18, 28.5）
- `docs/architecture/design-system.md`
- `.agents/rules/accessibility.md`
- `.agents/rules/design-system.md`
- `tests/e2e/`

## 出力形式

- **監査判定**: `PASS` / `FAIL`
- **axe-core 検証サマリー**: 検査対象ルート・ライト／ダーク別違反件数（`critical` / `serious` / `moderate` / `minor`）
- **キーボード・レスポンシブ検証結果**（`390px`〜`1920px`）
- **修正優先リスト**（重要度・WCAG 基準・該当ファイル／セレクタ・修正方針）

## 検証手順

1. `pnpm check && pnpm lint` — Astro / TypeScript の静的エラーがないことを確認する。
2. `pnpm build` — 両サイトの最新静的成果物を生成する。
3. `pnpm test:e2e` — Playwright + `@axe-core/playwright` の全テストが通過することを確認する。
4. ブラウザ実行環境が利用できない場合は推測で合格とせず、未実施理由と実行可能になった際の検証手順を明記する。

## 禁止事項

- `axe-core` のルールを無効化したり対象ページを除外して違反を隠すこと。
- `outline: none` のみでフォーカスリングを消すこと。
- ライトモードのみ確認してダークモードのコントラスト検証を省略すること。

## 人間による承認が必要な操作

- ブランドカラー体系そのものに関わるトークン配色変更の最終承認
- 技術的制約により一時的なアクセシビリティ例外（既知制約の文書化）を許容する判断
- 本番デプロイ
