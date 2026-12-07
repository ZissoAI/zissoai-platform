---
id: seed-case-workout-pwa
title: "【検証用シード】地域スポーツクラブ品川マリンズ向けオフライン対応ワークアウトタイマーPWAのAI実装とモバイル390px表示耐性検証レポート"
description: "QA・E2E・Pagefind日本語検索検証用の合成ケーススタディ。品川マリンズ向けワークアウトタイマーPWA、AI実装、Astro連携、390pxモバイル耐性を検証します。"
slug: seed-case-workout-pwa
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
publishedAt: "2026-12-01T00:00:00.000Z"
updatedAt: "2026-12-05T00:00:00.000Z"
reviewedAt: "2026-12-05T00:00:00.000Z"
featured: true
cover: "/seed-media/story-94-sports-coach.jpg"
coverAlt: "体育館の練習現場でコーチと選手がコミュニケーションを取る様子（検証用シードプレースホルダー写真）"
imageCredit: "ZissoAI Verification Seed Placeholder (Synthetic)"
imageLicense: "Internal Verification Fixture Only"
language: ja
translationKey: seed-case-workout-pwa
projectIds:
  - sports-ai
handbookRefs:
  - engineering/web-development/pwa
  - agentic-engineering/principles
sources:
  - title: "Verification Fixture Synthetic Source (Non-Production)"
    url: "https://github.com/ZissoAI/shinagawa-marines-workout"
    verifiedAt: "2026-12-06"
aiAssistance:
  used: true
  description: "QA・E2E・日本語検索検証専用の合成フィクスチャ（本番ビルドには絶対に含めない）。"
reviewStatus: approved
evidenceLevel: primary-implementation
correctionHistory: []
dataClassification: public
---

> [!NOTE]
> これは `ZISSO_TEST_OVERLAY=1` 実行時のみ使用される **検証用合成シード記事（Verification Seed）** です。本番ビルドには含まれません。

## 概要（品川マリンズ・ワークアウト・PWA・AI実装）

地域スポーツクラブである **品川マリンズ** の練習現場で利用する **ワークアウト** タイマーを、オフライン動作可能な **PWA** として **AI実装** した構成を検証する合成ケーススタディです。開発と検証では **エージェント** を活用し、**Astro** ベースの公開 **ハンドブック** と相互参照します。

## モバイル 390px 折り返し耐性テスト用トークン

長い連続英字識別子（折り返し確認用）: `ZISSOAI_VERIFICATION_UNBROKEN_IDENTIFIER_TOKEN_FOR_MOBILE_390PX_OVERFLOW_STRESS_TEST_2026`

## 横幅の広い比較表（モバイル内部スクロール検証）

| 評価軸 | ネイティブアプリ | 標準Webアプリ | オフライン対応PWA（採用案） | ローカルAI併用拡張 | セキュリティ・データ分類 | 備考・検証区分 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 配布・導入障壁 | ストア審査・DL必須 | URL即時起動 | URL・QR即時起動＋ホーム画面追加 | 端末内モデルDL要 | Public / 端末内完結 | 検証用シードデータ |
| オフライン耐性 | 高い | 低い | Service Workerにより高耐性 | 完全オフライン可 | 外部送信ゼロ | 実測未計測（シード） |
| クロスプラットフォーム | OS別保守が必要 | 単一コードベース | iOS Safari / Android Chrome対応 | WebGPU / NPU依存 | CSP / Permissions-Policy | 390px表示検証対象 |

## 長行コードブロック（横スクロール封じ込め検証）

```typescript
export function verifyWorkoutTimerPwaOfflineSyncConfigurationForShinagawaMarines(
  sessionIdentifier: string,
  elapsedMillisecondsSinceLastHeartbeat: number,
): { readonly synchronized: boolean; readonly token: string; readonly elapsedMs: number } {
  return {
    synchronized: elapsedMillisecondsSinceLastHeartbeat >= 0,
    token: `ZISSOAI_VERIFICATION_CODE_BLOCK_LONG_TOKEN_${sessionIdentifier}_PWA_ASTRO_AGENT`,
    elapsedMs: elapsedMillisecondsSinceLastHeartbeat,
  };
}
```
