---
title: PWA 設計・実装ガイドライン
description: アプリストアを介さず現場へ届けられるProgressive Web Apps（PWA）の採用基準、オフライン設計、OS制約の整理。
docId: engineering/web-development/pwa
draft: true
status: proposed
publicApproved: false
owner: engineering
documentType: guideline
reviewIntervalDays: 180
reviewedAt: null
relatedArticles:
  - case-workout-timer
relatedDocuments:
  - engineering/principles
  - security-privacy/privacy-by-design
relatedProjects:
  - sports-ai
dataClassification: public
---

## 概要

Progressive Web Apps（PWA）は、URL や QR コードから即座に起動でき、ホーム画面追加によってオフライン利用にも対応できる Web アプリケーションの設計手法です。地域スポーツや教育現場のように多様な端末（iOS / Android / タブレット / PC）が混在し、インストール障壁を下げたい場面で特に有効です。

## 採用が適する条件

- アプリストア審査・配布コストを避け、URL／QRコードで即時共有したい。
- サーバー側アカウントなしで端末内（`localStorage` / IndexedDB）中心に完結できる。
- オフライン環境でも基本機能を維持したい。

## 設計上の必須チェック項目

1. **Web App Manifest & Service Worker**: 必須アセットのキャッシュ対象と更新戦略を明確にし、静的整合性テストでアセット欠落を検知する。
2. **実時間ベースの状態復帰**: タイマーやセッション状態は `setInterval` 累積に依存せず実時刻差分で計算し、タブ切替やリロード後の復帰を安全に扱う。
3. **OS 省電力制約の明示**: iOS Safari / Android Chrome では完全バックグラウンド化・画面ロック時に Web Worker・音声再生・Wake Lock が停止される場合があるため、制約事項として利用者に正直に案内する。
4. **データ移行手段の提供**: `localStorage` 依存のデータは端末・ドメインを跨いで自動引き継ぎされないため、JSON エクスポート／インポートや URL 共有手段を用意する。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：最終内容レビュー未実施（`reviewedAt: null`）
