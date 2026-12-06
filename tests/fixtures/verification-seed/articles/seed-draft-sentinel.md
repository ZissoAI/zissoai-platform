---
id: seed-draft-sentinel
title: "【非公開センチネル】ZISSO_DRAFT_SENTINEL_DO_NOT_LEAK 下書き記事"
description: "ZISSO_DRAFT_SENTINEL_DO_NOT_LEAK — 下書き除外検証用の負例センチネル記事。本番ビルド・Manifest・検索インデックスに絶対に出力されてはならない。"
slug: seed-draft-sentinel
type: insight
topics:
  - ai-security
fields:
  - society
implementationLevel: society
authors:
  - zissoai-editorial
status: draft
publishedAt: null
updatedAt: null
reviewedAt: null
featured: false
language: ja
translationKey: seed-draft-sentinel
projectIds: []
handbookRefs: []
sources: []
aiAssistance:
  used: true
  description: "公開境界の負例テスト専用センチネル記事。"
reviewStatus: unreviewed
correctionHistory: []
dataClassification: public
---

この本文に含まれる `ZISSO_DRAFT_SENTINEL_DO_NOT_LEAK` は、下書き除外（ADR-0006）が正しく機能しているかを機械検査するためのセンチネルトークンです。この文字列が Content Manifest、HTML、JS、JSON、XML、または Pagefind 検索インデックスに出現した場合は重大な公開境界違反としてテストを失敗させます。
