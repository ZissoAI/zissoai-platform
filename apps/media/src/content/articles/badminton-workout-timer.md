---
id: case-workout-timer
title: "地域スポーツへのAI実装：オフライン対応ワークアウトタイマー（PWA）開発事例"
description: "品川マリンズのトレーニング現場から生まれた課題を、依存ゼロのHTML/CSS/JSとPWA、Cloudflare Pages、AIコーディング支援によって実装・検証した一次事例記録。"
slug: badminton-workout-timer
type: case-study
topics:
  - ai-coding
  - web-development
  - pwa
  - sports-ai
fields:
  - sports
  - community
implementationLevel: society
authors:
  - zissoai-editorial
status: published
publishedAt: "2026-12-09T00:00:00.000Z"
updatedAt: "2026-12-09T00:00:00.000Z"
reviewedAt: "2026-12-09T00:00:00.000Z"
featured: true
cover: "/images/articles/badminton-workout-timer/cover.jpg"
coverAlt: "自然光が差し込む体育館のバドミントンコートで、ベンチに置いたタブレットを囲みながら指導者と選手たちが笑顔で練習メニューを確認する様子"
imageCredit: "ZissoAI Editorial（AI生成イメージ・品川マリンズ公式ロゴ不使用）"
imageLicense: "CC BY 4.0"
language: ja
translationKey: case-workout-timer
projectIds:
  - sports-ai
handbookRefs:
  - engineering/web-development/pwa
  - agentic-engineering/principles
  - security-privacy/data-classification
sources:
  - title: "SHINAGAWA MARINES — WORKOUT TIMER README（一次確認資料）"
    url: "https://github.com/ZissoAI/shinagawa-marines-workout"
    verifiedAt: "2026-12-06"
    notes: "機能・ファイル構成・CIテスト・Cloudflare Pages公開・ライセンス分離（NOTICE）を確認"
  - title: "SHINAGAWA MARINES WORKOUT TIMER 公開アプリ"
    url: "https://workout-timer.shinagawamarines.com/"
    verifiedAt: "2026-12-06"
    notes: "README記載の公開URL（本番トラフィックや利用継続率は未計測）"
aiAssistance:
  used: true
  description: "本記事の構成整理および初稿作成にAIを補助利用しました。リポジトリの一次資料で確認できた事実のみを記載し、未確認・未計測項目を明示したうえで人間オーナーが最終確認・公開承認しています。"
reviewStatus: approved
evidenceLevel: primary-implementation
methodology: "実リポジトリ（shinagawa-marines-workout）のREADME・モジュール構成・テスト定義に基づく一次実装記録"
correctionHistory: []
dataClassification: public
---

> [!NOTE]
> **権利・計測方針についての注記**: 品川マリンズ公式ロゴやブランド素材（`icons/marines-logo.png` 等）は `NOTICE` によりソースコードの MIT License と権利が分離されているため、本記事にはロゴ画像を一切同梱・掲載していません（カバー画像は体育館での練習風景をイメージした AI 生成ビジュアルです）。また、開発所要時間・AIトークン消費量・現場での定量効果は現時点で **未計測／未確認** として明記しています。

## 1. Executive Summary：概要

地域スポーツクラブ（品川マリンズ）のトレーニング現場で求められる「スマートフォンでの視認性」「片手操作性」「オフライン動作」「練習メニューの即時共有」を満たすため、ビルド不要・依存ライブラリゼロの純粋な HTML / CSS / JavaScript で構成された Progressive Web App（PWA）ワークアウトタイマーを開発した事例です。

アプリストア審査やインストール障壁を避けるため Web アプリ＋PWA を選択し、Cloudflare Pages で配信しています。単体テスト・静的整合性テスト・Playwright による PC／モバイル E2E テストを GitHub Actions CI で自動化する構成まで実装済みですが、開発時間・トークン消費量・現場での継続利用指標は未計測であり、今後の検証課題として位置づけています。

## 2. Background：背景

地域スポーツクラブの体育館・コート環境では、指導者・選手・保護者がそれぞれのスマートフォンやタブレットを持ち寄り、限られた練習時間の中でフットワークやノックなどのメニューを回します。

既存の汎用タイマーアプリには、広告表示、アカウント登録、アプリストアからの個別インストール、特定競技（フットワークや3分ノックなど）に合わせた種目プリセット設定の手間といった現場特有の摩擦が存在していました。

## 3. Problem：解決する課題

- **導入障壁の高さ**: ネイティブアプリでは OS ごとのストア配布・審査・更新が必要になり、体験参加者や保護者へ即座に同じメニューを渡しにくい。
- **体育館・コートでの操作性と視認性**: 離れた位置から残り時間と種目を確認したい場面（大画面表示）と、手元で片手操作したい場面の両立が必要。
- **通信環境と画面スリープ**: 体育館など通信が不安定な環境での動作、タブ切替やリロード後のセッション復帰、計測中の画面スリープ対策が求められる。
- **練習メニュー共有の手間**: コーチが作成したカスタムメニューを、サーバーやアカウント不要でその場の選手・保護者へ共有したい。

## 4. Why AI：なぜAIを利用したか

地域スポーツクラブの現場ニーズに合わせた専用ツールは、従来の受託開発やフルタイム開発体制ではコスト面から実現しにくい領域です。AIコーディング支援を活用することで、タイマー計算の純粋ロジック分離、オフラインQR生成、Service Worker 設計、単体・E2E自動テストの整備までを小さな体制で反復的に実装できるか検証する目的でAIを活用しました。

（※具体的な作業時間短縮やトークン使用量の定量比較は現時点で未計測です。）

## 5. Requirements：要件定義

リポジトリの仕様から確認された要件は以下の通りです。

- **4つのタイマーモード**: インターバル（HIIT）、EMOM、AMRAP（ワンタップで `+1 ラウンド達成！` カウント）、ストップウォッチ（ラップ・区間スプリット履歴）。
- **現場向けプリセットと視覚表現**: `マリンズ フットワーク`（チャイナステップ・6点フットワーク・前衛ランジ等）、`マリンズ ノック 3分`、タバタ式・HIIT・サーキット・ストレッチ、および16種類の種目データとオリジナル SVG イラスト編集機能。
- **オフライン動作とデータ保持**: Service Worker（`sw.js`）によるオフライン起動、`localStorage` へのカスタムメニューおよび実行中セッションの自動保存・復帰（6時間経過・終了済みセッションは自動破棄）。
- **音・通知・スリープ対策**: Web Worker 併用による時刻ベース計測、Wake Lock API、Web Audio 効果音、日本語音声ガイド、バイブレーション、OS通知の個別 ON/OFF。
- **メニュー共有とバックアップ**: オフライン生成の QR コード、共有 URL（`?m=...`）、カスタムプリセットの JSON 書き出し／読み込み。
- **表示・操作性**: スマホ向け下部固定ナビ（`タイマー` / `種目` / `プリセット` / `設定`）、コートの端から見える「大画面モード」（`F` / `G` キー、iPhone Safari フル画面対応）、ダーク／ライトテーマ切替。

## 6. Human Role：人間が担った役割

- 地域スポーツ現場の実際の練習進行・端末環境（iOS Safari / Android Chrome）に基づく課題設定と要件判断。
- ネイティブアプリではなく依存ゼロ Web/PWA とする技術方針とセキュリティ・プライバシー方針（アカウント不要・端末内 `localStorage` 完結）の決定。
- 品川マリンズ公式ロゴ素材の権利を MIT ソースコードから分離するライセンス判断（`LICENSE` / `NOTICE`）。
- 実装コード・テスト結果・実機制約の最終確認および公開判断。

## 7. AI Role：AIが担った役割

- 機能単位でのモジュール設計案の整理と実装補助（タイマー計算、QR生成、UI制御、音声・Wake Lock、テストコード作成等）。
- 静的整合性チェックや Playwright E2E テストなどの検証自動化コードの作成補助。
- ※AI が生成したコード比率やセッション回数・プロンプト履歴の定量記録は **未計測** です。

## 8. Tech Stack：技術構成

- **フロントエンド**: 純粋な HTML / CSS / JavaScript（ビルド不要・外部ランタイム依存ライブラリゼロ）
- **Web API**: Service Worker（`sw.js`）、Web Worker（`timer-worker.js`）、Web App Manifest（`manifest.webmanifest`）、Wake Lock API、Web Audio API、Speech Synthesis（日本語音声ガイド）、Vibration API、`localStorage`
- **配信・ホスティング**: Cloudflare Pages（`main` ブランチ連携、ビルドコマンド不要・出力ディレクトリ `/`、`_headers` による CSP / Permissions-Policy 設定）
- **テスト・CI**: GitHub Actions（`.github/workflows/ci.yml`）、単体テスト（`tests/timer-engine.test.js`）、静的整合性テスト（`tests/static-integrity.test.js`）、Playwright E2E（`tests/e2e.spec.mjs`）

## 9. Architecture：システム設計

将来の React / TypeScript / Vite 移行も見据え、責務ごとにモジュールを分離しています。

- `timer-engine.js`: 純粋なタイマー計算・タイムライン生成・共有コーデック
- `timer-worker.js`: バックグラウンド計測用 Web Worker
- `qr.js`: 依存ゼロ・オフライン対応 QR コード生成エンジン
- `exercises.js`: 16種類の種目データと SVG イラストライブラリ
- `audio.js`: 効果音・日本語音声ガイド・バイブレーション・通知・Wake Lock 制御
- `app.js`: UI 制御・4モード管理・プリセット・共有・大画面モード
- `sw.js` / `manifest.webmanifest` / `_headers`: オフラインキャッシュ（リダイレクト安全設計）、PWA メタデータ、HTTP セキュリティヘッダー

サーバー側データベースやユーザー認証を持たず、すべてのカスタムメニュー・実行中状態は端末の `localStorage` に保存されます。

## 10. Development Process：開発工程

1. 現場要件（4モード、フットワーク／ノックプリセット、スマホ片手操作・大画面モード）の整理。
2. ビルド不要・依存ゼロのモジュール分割設計と時刻ベース計測ロジックの実装。
3. オフライン QR 共有、JSON バックアップ、Service Worker、セキュリティヘッダー（`_headers`）の組み込み。
4. 単体テスト・静的整合性テスト・Playwright E2E（PC 1280×900 & コンパクト Android 360×780）の GitHub Actions CI 構築。
5. Cloudflare Pages へのデプロイとカスタムドメイン公開（`https://workout-timer.shinagawamarines.com/`）。

## 11. Agent Workflow：AIエージェントの活用方法

- タイマー計算（`timer-engine.js`）のような状態遷移のバグが起きやすい領域を純粋関数モジュールとして分離し、自動テストで挙動を固定したうえで UI や PWA 機能を反復改修するアプローチを採用しています。
- 静的整合性チェックで `manifest.webmanifest` / `sw.js` のアセット存在、CSP ヘッダー、ローカルパス混入を自動検知する仕組みを CI に組み込むことで、AI 支援開発における回帰リスクを低減しています。

## 12. Design Decisions：技術選定理由

### ネイティブアプリではなく Web アプリ（PWA）を採用した理由

- **アプリストアを介さない配布**: URL や QR コードを開くだけで即時利用でき、iOS / Android のストア審査・維持費・アップデート待ちを回避できます。
- **導入障壁の低減**: iOS Safari の「ホーム画面に追加」や Android Chrome の「アプリをインストール」でホーム画面から起動でき、一度読み込めばオフラインでも動作します。
- **スマートフォン・タブレット両対応**: レスポンシブ CSS と下部固定ナビ、大画面モードにより単一コードベースで複数端末サイズに対応できます。

### ビルド不要・依存ゼロ構成と Cloudflare Pages 配信

- 依存ライブラリを持たないことでサプライチェーンリスクと保守コストを最小化しています。
- Cloudflare Pages はビルドコマンド不要・出力ディレクトリ `/` のまま静的配信でき、`_headers` で CSP や Permissions-Policy を宣言的に管理できるため採用されました。

## 13. Implementation：実装内容

確認済みの主要実装ポイントは以下の通りです。

- **時刻ベース計測と自動復帰**: `setInterval` の累積誤差を避けるため実時間差分で進行を計算し、タブ切替・スリープ復帰時に現在区間へ自動同期しつつ、復帰時の音声連続発火を防止しています。計測中・一時停止中のセッションは `localStorage` に保存され、意図しないリロード後も実時刻差分で復帰します（6時間経過または終了済みは自動破棄）。
- **オフライン完結のメニュー共有**: 外部 QR 生成 API を呼ばず、自前の `qr.js` で端末内生成した QR コードと `?m=...` URL により、通信が不安定な体育館内でもコーチから選手・保護者へ練習メニューを即共有できます。

## 14. Testing：検証

GitHub Actions（`.github/workflows/ci.yml`）にて、`main` への push および Pull Request 作成時に以下の3層が自動実行される設計が確認されています。

- **単体テスト（`tests/timer-engine.test.js`）**: 4モードのタイムライン生成、3-2-1 カウントダウン、一時停止／再開、バックグラウンド復帰時の連続発火防止、URL 共有コーデック、JSON バックアップ、オフライン QR 生成。
- **静的整合性テスト（`tests/static-integrity.test.js`）**: `manifest.webmanifest` / `sw.js` のアセット存在確認、CSP ヘッダー確認、ローカルパス混入チェック。
- **ブラウザ E2E テスト（`tests/e2e.spec.mjs`）**: Playwright により PC（1280×900）およびコンパクト Android（360×780）でコンソールエラー、横はみ出し、全モード切替、イラスト選択、QR 共有、大画面モードを検証。

※体育館での複数実機による長期運用検証・ユーザーアンケート結果は現時点で **未確認** であり、今後のフィールド検証項目です。

## 15. Results：確認された成果

- **確認済み事実**: 依存ゼロの純粋 HTML/CSS/JS による4モード対応 PWA ワークアウトタイマーが実装され、GitHub リポジトリ公開、3層の自動テスト CI 整備、Cloudflare Pages での公開 URL 稼働構成まで到達していること。
- **未確認・未計測事項**: 本番環境での利用者数、継続率、練習進行の所要時間削減効果、指導者・選手の定性評価は現時点で **未計測／未確認** です。

## 16. Cost：開発・運用コスト

| 指標 | 値 | 区分（実測値 / 推定値 / 未計測） | 備考・計測条件 |
| :--- | :--- | :--- | :--- |
| 実装時間 | 未計測 | 未計測 | 公開前に確認可能な実測ログがある場合のみ追記予定 |
| AIトークン消費量 | 未計測 | 未計測 | 開発時のトークン利用履歴は未集計 |
| 削減時間 | 未計測 | 未計測 | 根拠のない推定ROIは記載しない |
| 開発・運用費用 | 未計測 | 未計測 | Cloudflare Pages で配信中。詳細な課金・ドメイン費用実績は未集計 |

## 17. Limitations：限界・未解決課題

- **バックグラウンド動作の OS 制約**: iOS / Android の省電力制御により、アプリを完全に背面化・画面ロックした状態では Web Worker・音声再生・Wake Lock が OS 側で一時停止される場合があります。確実な音声・画面維持には画面を前面表示したままの利用が推奨されています。
- **オフライン対応の実範囲**: 初回アクセスによる Service Worker キャッシュ完了後にオフライン動作が可能であり、初回読み込み自体には通信が必要です。
- **端末・ドメイン間のデータ保存制約**: カスタムメニューと設定は端末の `localStorage` に保存されるため、別端末や別ドメイン移行時は自動引き継ぎされません（JSON バックアップ／読み込みで手動移行が必要）。
- **現場定量データの不足**: 実際のトレーニング現場での継続利用指標やフィードバック集計は今後実施が必要です。

## 18. Security：セキュリティ

- **データ最小化・サーバー送信ゼロ**: アカウント登録・ログイン・外部サーバー送信を行わず、ユーザーデータを端末内 `localStorage` に限定しています。
- **HTTP セキュリティヘッダー**: `_headers` にて CSP（Content-Security-Policy）および Permissions-Policy を設定し、静的整合性テストで検証しています。
- **依存関係ゼロ**: 外部 npm ランタイム依存を持たないことで、サードパーティ起因のサプライチェーンリスクを低減しています。
- **ブランド権利の分離**: ソースコードは MIT License で公開しつつ、`icons/` 内の品川マリンズ公式ロゴ・ブランド素材の権利は `NOTICE` により分離されており、フォーク・再配布時には独自アイコンへの差し替えが求められます。

## 19. Social Impact：社会的意義

地域スポーツクラブや学校部活動のように予算・IT人材が限られた現場でも、Web 標準と PWA、AI コーディング支援を組み合わせることで「現場の言葉とメニューに合った専用ツール」を低障壁で届けられる可能性を示しています。

また、依存ゼロ PWA・時刻ベース計測・オフライン QR 共有・JSON バックアップ・自動テスト CI という設計パターンは、バドミントン以外の競技、教育現場の授業タイマー、地域イベント運営など他分野へも再利用可能です。

## 20. Next Steps：今後の展望

- 実際の体育館・練習現場での実機検証および指導者・選手からのフィードバック収集（未実施）。
- 開発・検証ノウハウの ZissoAI Handbook（PWA ガイドライン等）への還元と継続的な更新。
- 機能拡張の必要性が高まった場合における TypeScript / Vite 構成への段階的移行検討（現時点では未確定）。

## 21. Repository / Demo：ソースコード・デモ

- **GitHub リポジトリ**: https://github.com/ZissoAI/shinagawa-marines-workout
- **公開アプリ（Cloudflare Pages）**: https://workout-timer.shinagawamarines.com/
- **ライセンス**: ソースコードは MIT License。`icons/` 内の品川マリンズ公式ロゴ・ブランド素材は `NOTICE` により権利が分離されており、本記事および ZissoAI プラットフォーム内にはロゴ素材を同梱していません。

## 22. Related Handbook：関連するハンドブック

- `engineering/web-development/pwa` — PWA の採用基準・オフライン設計・配布戦略
- `agentic-engineering/principles` — AI エージェントと自動テストを組み合わせた開発原則
- `security-privacy/data-classification` — 公開情報・端末内データ・権利分離の取り扱い基準

## 23. References：参考資料

- SHINAGAWA MARINES — WORKOUT TIMER リポジトリ README（https://github.com/ZissoAI/shinagawa-marines-workout、2026-12-06 確認）
- 公開アプリ（https://workout-timer.shinagawamarines.com/、2026-12-06 確認）
