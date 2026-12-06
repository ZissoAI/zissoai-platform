---
title: "【検証用シード】PWA ガイドライン（品川マリンズ・ワークアウト事例連携）"
description: "QA・E2E・Pagefind検証用の承認済み合成ハンドブック文書。PWA、ワークアウト、品川マリンズ、Astro、ハンドブックを検証します。"
docId: engineering/web-development/pwa
draft: false
status: active
publicApproved: true
owner: engineering
documentType: guideline
reviewIntervalDays: 180
reviewedAt: "2026-12-01"
relatedArticles:
  - seed-case-workout-pwa
relatedDocuments:
  - agentic-engineering/principles
  - security-privacy/data-classification
relatedProjects:
  - sports-ai
dataClassification: public
---

:::note
これは `ZISSO_TEST_OVERLAY=1` 実行時のみ使用される **検証用合成ハンドブック文書（Verification Seed）** です。
:::

## PWA とワークアウト事例の検証

**品川マリンズ** の **ワークアウト** タイマーのような現場アプリでは、**PWA** と Service Worker によるオフライン対応、および **Astro** 公開 **ハンドブック** への設計知識還元が有効です。**AI実装** の再現手順をここに記録します。

長い識別子折り返し確認: `ZISSOAI_HANDBOOK_VERIFICATION_LONG_UNBROKEN_TOKEN_FOR_390PX_LAYOUT_CHECK`

| 確認項目 | 対象環境 | 期待挙動 | 備考（検証シード） |
| :--- | :--- | :--- | :--- |
| Service Worker キャッシュ | iOS Safari / Android Chrome | オフライン起動・復帰 | 合成検証データ |
| 双方向リンク解決 | Content Manifest | `seed-case-workout-pwa` を自動表示 | 合成検証データ |

```json
{
  "manifest": "content-manifest.json",
  "docId": "engineering/web-development/pwa",
  "longVerificationToken": "ZISSOAI_PWA_HANDBOOK_CODE_BLOCK_HORIZONTAL_SCROLL_CONTAINMENT_TEST"
}
```
