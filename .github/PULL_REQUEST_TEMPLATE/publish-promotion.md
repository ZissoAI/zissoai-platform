## 公開昇格対象（Promotion Targets）

> 参照チェックシート: `templates/publication-promotion.md`（`ADR-0006` 公開境界ルール準拠）

### Owned Media 記事（`draft` → `published`）
- [ ] 対象なし
- [ ] `apps/media/src/content/articles/<slug>.md`（`publishedAt`・`reviewedAt`・`reviewStatus: approved` 設定済み）

### Open Handbook 文書（`publicApproved: true`, `draft: false` / `status: active`）
- [ ] 対象なし
- [ ] `apps/handbook/src/content/docs/<path>.md`（`status: proposed` または `active`・`reviewedAt` 設定済み）

---

## 1. 人間編集者・オーナー確認（必須）

- [ ] **一次情報・事実確認**: 引用・URL・コマンド・仕様・バージョンが実在し正確である
- [ ] **数値の誠実区分**: 時間・費用・トークン・効果は「実測値 / 推定値 / 未計測」に厳密分類し、根拠のない誇張・ROI がない
- [ ] **取材・関係者の許諾**: インタビュー記事や団体言及がある場合、対象者の事前確認・掲載許諾を得ている
- [ ] **AI 利用開示**: `aiAssistance`（または記事内開示）に AI 補助範囲と人間確認内容が正確に記載されている
- [ ] **データ分類**: すべての公開対象が `dataClassification: public` であり、機密・PII・シークレットを含まない

## 2. 写真・商標・権利チェック（該当する場合）

- [ ] アイキャッチ・本文画像は横幅 `1200〜1600px` 程度へ最適化済みで、`coverAlt` が具体的に設定されている
- [ ] 写真ファイルから EXIF（GPS 位置情報等）を削除済み
- [ ] 肖像権・著作権・ライセンス表記（`imageCredit` / `imageLicense`）を確認済み
- [ ] 第三者の商標・ロゴ（例: `workout-timer/NOTICE` 対象の品川マリンズロゴ等）を無許諾で同梱していない

## 3. リンク整合性・自動検証・プレビュー実機確認

- [ ] Media の `handbookRefs` と Handbook の `relatedArticles` / `relatedDocuments` に未公開・破損参照がない
- [ ] GitHub Actions CI（`Static Checks, Unit Tests & Security Audit` + `Build, Publication Boundary, Pagefind, E2E & Accessibility`）がすべて **PASS**
- [ ] Cloudflare Workers の **PR Preview URL** で以下を目視確認した：
  - [ ] PC（1440px）＆ モバイル（390px）でレイアウト崩れ・水平スクロールなし
  - [ ] ライトモード ＆ ダークモード双方の視認性・コントラスト確認
  - [ ] DevTools Console にエラー・CSP 違反・画像 404 が **0 件**
  - [ ] `/search/`（日本語 Pagefind 検索）と Media ↔ Handbook リンク遷移が正常動作

## 4. 人間オーナー最終承認サイン

- **承認者**: `@ZissoAI`
- **承認日**: `YYYY-MM-DD`
- **備考 / 次回見直し予定**:
