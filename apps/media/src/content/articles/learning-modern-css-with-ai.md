---
id: learning-modern-css-with-ai
title: "AIに丸投げせず、モダンCSSを一緒に学ぶ——実稼働メディアを壊さず刷新する4ステップの二人三脚ワークフロー"
description: "従来のCSS記法は書ける開発者が、AIを丸投げ先ではなくペアプロ相棒にして、Sassなし・追加JSゼロで日本語組版・subgrid・View Transitions・OKLCH・Container Queriesを1技法ずつ学びながら実稼働サイトを磨いた実践記録。"
slug: learning-modern-css-with-ai
type: experiment
topics:
  - web-development
  - ai-coding
  - agentic-engineering
  - open-source
fields:
  - business
  - education
  - society
implementationLevel: life
authors:
  - zissoai-editorial
status: published
publishedAt: "2026-12-10T00:00:00.000Z"
updatedAt: "2026-12-10T00:00:00.000Z"
reviewedAt: "2026-12-10T00:00:00.000Z"
featured: true
cover: "/images/articles/learning-modern-css-with-ai/cover.jpg"
coverAlt: "自然光の差し込むワークスペースの木製テーブルで、ノートにレイアウト図を描きながら開発者同士が対話して設計を詰める様子"
imageCredit: "ZissoAI Editorial（AI生成イメージ）"
imageLicense: "CC BY 4.0"
language: ja
translationKey: learning-modern-css-with-ai
projectIds: []
handbookRefs:
  - engineering/web-development/modern-css
  - agentic-engineering/human-ai-collaboration
  - engineering/principles
sources:
  - title: "ZissoAI Platform Public Repository（モダンCSSハンズオン全4コミット）"
    url: "https://github.com/ZissoAI/zissoai-platform"
    verifiedAt: "2026-12-10"
    notes: "Lesson 1 (1be80ec) / Lesson 2 (f3b409b) / Lesson 3 (da0f4d3) / Lesson 4 (89730d9) の実コード差分および Playwright 30件・axe-core WCAG 2.2 AA 通過を確認"
aiAssistance:
  used: true
  description: "ハンズオン4ステップの実装・検証ログと実コミット履歴をもとにAIが初稿を作成し、体験実感・事実関係・表現を人間オーナーが確認・公開承認しました。"
reviewStatus: approved
evidenceLevel: primary-implementation
methodology: "実稼働中の ZissoAI Owned Media / Open Handbook リポジトリ上で、AIとのペアプログラミング形式で1レッスンずつモダンCSSを実装し、DevTools目視確認と自動テストハーネス（型検査・リンク検証・Playwright 30件・axe-core WCAG 2.2 AA）を通過させた一次実践記録"
correctionHistory: []
dataClassification: public
---

## 「AIに一括で書かせる」と、人間が判断できなくなる

生成AIに「モダンでおしゃれなCSSに書き換えて」と頼めば、数秒で何百行ものスタイルシートが返ってきます。見た目もそれなりに整うかもしれません。

けれど、**昔ながらの CSS（Flexbox や `@media`、Hex カラー指定など）は書けるものの、ここ数年で標準化されたモダン CSS はまだ体系的に触れていない**——そんな開発者が AI にデザイン刷新を丸投げすると、あとから困る場面が必ず訪れます。

- なぜこの `subgrid` が効かないのか、コードを見ても直せない
- ダークモードの色調整をどこから触れば壊れないのか判断できない
- 微妙な余白やアニメーションの違和感を、自分の言葉でレビューできない

AI時代の実装において本当に重要なのは、すべてを自動生成させることではなく、**人間側が「なぜこの設計を選ぶのか」「どこに落とし穴があるのか」を腹落ちさせたうえで判断できる状態をつくること**です。

そこで今回は、実際に本番稼働している ZissoAI プラットフォーム（Astro + Starlight）をそのまま教材・実験場にし、**Sass/SCSS を使わず、追加 JavaScript も 0 バイトのまま、AI と二人三脚でモダン CSS を 4 ステップに分けて学び・実装し・毎回テストを通す**ワークフローを試しました。

---

## なぜ「1技法ずつ × DevTools確認 × 自動テスト」にしたのか

この実験で最初に決めたルールはシンプルです。

1. **1レッスンにつき 1〜2 技法だけ**に絞り、AI に「なぜこの指定が必要か」「代替案や罠は何か」を解説させながら最小差分で入れる。
2. コードを入れたら、必ずローカル開発サーバー（`localhost:4321`）と **ブラウザの DevTools** でプロパティを ON/OFF したり数値を書き換えたりして、自分の目で変化を体感する。
3. 各ステップの終わりに、リポジトリの検証ハーネス（`pnpm check` / `lint` / `format:check` / `build` / `validate:links` / `audit:security` / **Playwright E2E + `axe-core` WCAG 2.2 AA 全 30 件**）を必ずすべて通してからコミットする。

「壊したらどうしよう」という心理的ブレーキを外してくれるのは、AI の言葉ではなく **決定論的な自動テストハーネス** です。5 画面幅（390px〜1920px）の横はみ出しやライト／ダーク双方のコントラスト不足を機械が即座に検知してくれるため、人間は安心して新しい CSS 記法を実験できました。

---

## 4 ステップで実装・検証したモダン CSS の記録

### Lesson 1：日本語エディトリアル組版（`@layer`）と 2 段階 `subgrid`（コミット `1be80ec`）

最初のステップでは、記事サイトで最も見た目への効果が大きく、かつ基本の考え方を確認しやすい **日本語組版** と **CSS Grid Level 2 の `subgrid`** に取り組みました。

- **変更対象**: `apps/media/src/styles/global.css`、`packages/ui/src/ArticleCard.astro`
- **導入した技法**:
  - `@layer base`（Cascade Layers）に低詳細度のデフォルト組版を集約
  - 見出し（`h1`〜`h4`）に `text-wrap: balance`、`word-break: auto-phrase`、`line-break: strict`、`font-feature-settings: 'palt' 1`、`hanging-punctuation: first allow-end`
  - 本文段落（`p`）には `text-wrap: pretty` のみ入れ、長文で文字幅が不均一になって読みにくくなる `'palt'` はあえて外す設計判断
  - 並列カード一覧（`ArticleCard.astro`）に **2 段階ネストの `grid-template-rows: subgrid`** と **Native CSS Nesting（`& > ...`）** を適用し、タイトル行数が違っても隣カード同士で「写真・タイトル・説明文・フッター」の横ラインを一直線に揃える

DevTools で `.zisso-card-grid` の `grid` バッジを ON にすると、3 枚のカードが同じ 4 本の横ラインを貫通して共有している様子が視覚化され、従来の Flexbox との違いが一瞬で理解できました。また、Sass を使わなくても標準の CSS Nesting だけで約 40 行の重複セレクタを削減できることも実コードで確認できました。

---

### Lesson 2：JS ゼロの Scroll-Driven 読了バーと Cross-Document View Transitions（コミット `f3b409b`）

第 2 ステップでは、「昔は JavaScript を書くのが当たり前だった動き」を **追加 JS 0 バイト** で実装しました。

- **変更対象**: `apps/media/src/layouts/ArticleLayout.astro`、`apps/media/src/styles/global.css`、`packages/ui/src/ArticleCard.astro`、記事一覧・トップページ各テンプレート
- **導入した技法**:
  - **Scroll-Driven Animations**: `@supports (animation-timeline: scroll())` と `@media (prefers-reduced-motion: no-preference)` の内側で `animation-timeline: scroll(root block)` を使い、`width` ではなく GPU 合成の `transform: scaleX(0 → 1)` で記事の読了プログレスバーを描画
  - **Cross-Document View Transitions**: `@view-transition { navigation: auto; }` を宣言し、一覧カードのカバー画像と記事詳細 Hero 画像に同一の `view-transition-name: article-cover-<slug>` を付与

ここで得た重要な実務知見が 2 つあります。

1. **ビルド最適化（LightningCSS）による `animation-timeline` 結合トラップ**: `animation` ショートハンドと `animation-timeline: scroll(root block)` を同じルールに並べたところ、Tailwind v4 / LightningCSS が `animation: linear both ... scroll(root)` というブラウザ非対応のショートハンドへ結合してしまい、プログレスバーが動かない現象に遭遇しました。`animation-*` をロングハンドに分け、`animation-timeline` を別ルールへ分離することで解決しました。
2. **重複 `view-transition-name` による遷移キャンセル**: トップページ（`/`）のように同じ記事が Hero と最新記事一覧の両方に登場するページで、うっかり同じ名前を 2 箇所へ出力すると、ブラウザは View Transition 全体を静かに中止してしまいます。初回出現の 1 枚だけに名前を割り当てる `Set` ガードを設け、ビルド済み全 HTML で重複 0 件を検証しました。

---

### Lesson 3：OKLCH と `color-mix()` によるカラー＆シャドウ刷新（コミット `da0f4d3`）

第 3 ステップでは、Media と Handbook の両サイトが共有するデザイントークン（`packages/design-tokens/src/tokens.css`）を、従来の Hex 手書き管理から **OKLCH（知覚均等色空間）＋ `color-mix()`** へ刷新しました。

- **導入した技法**:
  - ブランド・アクセント・ニュートラルの 3 つの色相シード（`--zisso-hue-brand: 258` 等）を定義
  - ホバー色・淡背景（`*-subtle`）・枠線をすべて `color-mix(in oklch, ...)` で基準色から派生
  - 影（`--zisso-shadow-sm / md`）も純黒ではなく、ブランド色相をわずかに含んだ 2 層 OKLCH シャドウへ統一

DevTools で `:root` の `--zisso-hue-brand` の数値だけを書き換えると、ボタン・リンク・ホバー・淡背景ピル・ダークモードまでサイト全体が破綻せず一斉に調和する様子を体感できました。また、配色刷新直後に Playwright + `axe-core` を走らせ、**ライト／ダーク双方で Media・Handbook ともに WCAG 2.2 AA コントラスト違反 0 件** であることを機械確認しました。

---

### Lesson 4：Container Queries（`@container`）と `:has()`——仕様上の衝突に気づいた回（コミット `89730d9`）

最終ステップでは、コンポーネント設計の切り札である **Container Queries（`@container` / `cqi`）** と親セレクタ **`:has()`** に取り組みました。

- **変更対象**: `packages/ui/src/ProjectCard.astro`、`packages/ui/src/ArticleCard.astro`、`apps/media/src/styles/global.css`
- **導入した技法**:
  - `ProjectCard` に `container: project-card / inline-size` を設定し、`/projects/` の広い 2 列グリッドでは横並び 2 カラム＋ `cqi` 拡大見出し、トップページの狭い 3 列グリッドではコンパクト縦積みへと、**同じ 1440px 画面内でも箱幅に応じて自律適応** させる
  - `ArticleCard` の `subgrid` 分岐から補助クラス依存を減らし、純粋な CSS の `&:has(> .zisso-article-card__media)` で DOM 構造を直接判定
  - `.zisso-card-grid:has(> .zisso-article-card:hover) > .zisso-article-card:not(:hover)` により、ホバー可能な環境限定で兄弟カードを 12% だけ静かに引き、視線を自然に集中させるスポットライト演出を追加

この回で最も価値があった気づきは、**「`container-type: inline-size` と `grid-template-rows: subgrid` は同一要素に同居させると仕様上衝突し、`subgrid` が無効化される」** という制約でした。AI に無造作に書かせると見落としやすいこの仕様境界を事前に確認できたからこそ、`subgrid` を担う `ArticleCard` ではなく独立カードである `ProjectCard` へ `@container` を適用する、破綻のない設計判断ができました。

---

## 確認できた事実と、未計測・限界の整理

| 項目 | 結果・状況 | 区分 |
| :--- | :--- | :--- |
| 4 レッスンの実装コミット | `1be80ec` / `f3b409b` / `da0f4d3` / `89730d9`（Sass/SCSS 不使用） | 確認済み事実 |
| 追加クライアント JavaScript | 0 バイト（すべて標準 CSS と既存マークアップ最小差分） | 確認済み事実 |
| 自動テスト通過状況 | 各ステップ完了時に `format:check` / `check` / `lint` / `build` / `validate:links` / `audit:security` / Playwright E2E + `axe-core` WCAG 2.2 AA 全 30 件 PASS | 確認済み事実 |
| 学習時間・作業短縮効果 | 未計測（従来手法との比較実験は未実施） | 未計測 |
| 本番アクセス・読了率・離脱率の変化 | 未計測（ZissoAI はトラッカーゼロ方針のため行動計測を行っていない） | 未計測 |

---

## GitHub の履歴に「学びの過程」を残すことの価値

公開リポジトリのコミット履歴やブランチ名に `lesson` という言葉を残すと、「未熟に見えるのではないか」「プロっぽくないのでは」とためらう見方もあるかもしれません。

しかし、AI が一瞬で綺麗なコードを生成できる時代だからこそ、**「わからない技術をブラックボックスのまま放置せず、1 つずつ仕様を理解し、落とし穴を確認し、自動テストを通しながら着実に本番へ積み上げていく姿勢」** が履歴から透明に見えることは、むしろ開発チームやプロダクトへの信頼につながると感じています。

今回の 4 ステップで得た設計基準と「避けるべき例（仕様衝突やフォールバック漏れ）」は、再現可能なガイドとして ZissoAI Handbook にも整理しました。

## 関連ハンドブック

- `engineering/web-development/modern-css` — モダン CSS 設計・運用ガイドライン（本実践から抽出した標準ルールとアンチパターン）
- `agentic-engineering/human-ai-collaboration` — 人間が判断軸を持ち続けるための AI 協働モデル
- `engineering/principles` — 静的ファースト・検証可能性を重視する設計原則
