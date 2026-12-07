# 公開昇格（Publication Promotion）チェック＆実行テンプレート

ZissoAI Owned Media（`apps/media`）および ZissoAI Handbook（`apps/handbook`）の未公開原稿（`draft` / 未承認 `proposed`）を、人間オーナーの承認のもと本番公開へ昇格させるための標準テンプレートです（`ADR-0006` / `MASTER_SPEC.md` Section 11.3, 21, 22 準拠）。

> **重要原則**: AI エージェントは独断で `draft` → `published` や `publicApproved: true` への昇格を行いません。必ず人間オーナーが一次情報・権利・表現を確認したうえで昇格 PR を承認・マージしてください。

---

## 1. Frontmatter 昇格チートシート（変更前 → 変更後）

### A. Owned Media 記事（`apps/media/src/content/articles/<slug>.md`）

```yaml
# 変更前（下書き）
status: draft
publishedAt: null
updatedAt: null
reviewedAt: null
reviewStatus: unreviewed

# 変更後（公開昇格）
status: published
publishedAt: "YYYY-MM-DDT00:00:00.000Z"   # 初回公開日（原則以後固定）
updatedAt: "YYYY-MM-DDT00:00:00.000Z"     # 更新日
reviewedAt: "YYYY-MM-DDT00:00:00.000Z"    # 人間レビュー実施日
reviewStatus: approved
featured: true                            # トップ Hero / 注目へ出す場合のみ true
cover: "/images/articles/<slug>/cover.webp" # 実在する最適化済みアイキャッチ（任意だが強く推奨）
coverAlt: "写真に写っている人物・場面の具体的な説明"
imageCredit: "撮影者またはクレジット表記"
imageLicense: "ライセンスまたは利用許諾区分"
```

### B. Open Handbook 文書（`apps/handbook/src/content/docs/<path>.md`）

| 昇格レベル | `status` | `publicApproved` | Starlight `draft` | `reviewedAt` | 画面表示 |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **公開提案として出す** | `proposed` | `true` | `false` | `"YYYY-MM-DD"` | 「提案中 / Proposed」バナー付きで公開 |
| **正式方針として確定する** | `active` | `true` | `false` | `"YYYY-MM-DD"` | 現行正式ガイドとして公開 |

```yaml
# 変更前（非公開）
status: proposed
publicApproved: false
draft: true
reviewedAt: null

# 変更後（公開承認済みの提案として出す例）
status: proposed          # 正式方針として確定するなら active
publicApproved: true
draft: false
reviewedAt: "YYYY-MM-DD"  # 内容妥当性を人間が確認した日
```

> **整合性制約**: `status: draft` または `publicApproved: false` のまま `draft: false` にすると `pnpm validate:content` がエラーで停止します。

---

## 2. 人間承認ゲート（昇格前必須チェックリスト）

### 2.1 コンテンツ・誠実性・人起点ストーリー
- [ ] **事実確認（ゼロ捏造）**: 引用・URL・コマンド・バージョン・仕様がすべて実在し、一次情報と一致している。
- [ ] **数値の厳格区分**: 実装時間・トークン量・費用・効果について「実測値 / 推定値 / 未計測」が明確に分かれており、根拠のない ROI や誇張がない。
- [ ] **AI 利用の透明性**: `aiAssistance.used` と `aiAssistance.description` に AI 補助範囲と人間確認内容が正確に記載されている。
- [ ] **人起点の物語（Media）**: 技術機能の一覧だけでなく、現場の課題・人の判断・迷い・限界・読者の次の一歩が伝わる構成になっている。
- [ ] **取材・関係者の確認（該当記事）**: インタビュー対象者・関連団体・チームから本文および公開日時の確認・許諾を得ている。

### 2.2 写真・メディア・著作権・商標・プライバシー
- [ ] **データ分類確認**: `dataClassification: public` であり、個人情報（PII）・非公開契約情報・社内機密・シークレットが一切含まれていない。
- [ ] **画像最適化 & 配置**: 写真は横幅 `1200〜1600px` 程度（WebP / 圧縮 JPEG、目安 `100〜250 KB`）へ最適化し、`coverAlt` に意味のある代替テキストを設定した。
- [ ] **EXIF / 位置情報削除**: 写真ファイルから GPS 位置情報・撮影機材等の不要な EXIF メタデータを削除済み。
- [ ] **商標・ロゴ確認**: 第三者ロゴ・商標（特に `workout-timer/NOTICE` に定める品川マリンズのブランドロゴ等）を無許諾で同梱・掲載していない。

### 2.3 双方向リンク・サイト横断整合性（`ADR-0004`）
- [ ] **Handbook 参照先**: Media 記事の `handbookRefs` に指定したハンドブック文書が同時または先行して公開状態になる（未公開だと警告対象）。
- [ ] **Media 参照先**: Handbook 文書の `relatedArticles` / `relatedDocuments` / `relatedProjects` に壊れた参照がない。
- [ ] **タクソノミ**: `topics` / `fields` / `authors` がすべて登録済み ID と一致している。

---

## 3. 初期コンテンツ棚卸しシート（初回公開の選定用）

現在リポジトリ内に執筆済みの未公開原稿一覧です。初回公開（Wave 1）で昇格するファイルにチェックを入れて進めてください。

### 3.1 Owned Media 初期記事（`apps/media/src/content/articles/` — 全 6 本）
- [ ] `apps/media/src/content/articles/what-is-zissoai.md`（ZissoAI 紹介）
- [ ] `apps/media/src/content/articles/badminton-workout-timer.md`（実装事例：ワークアウトタイマー PWA ※ロゴ非同梱・実測/未計測区分を再確認）
- [ ] `apps/media/src/content/articles/ai-implementation-overview.md`（AI 実装の考え方）
- [ ] `apps/media/src/content/articles/handbook-first-ai-era.md`（AI 時代の Handbook-first）
- [ ] `apps/media/src/content/articles/harness-engineering.md`（AI ハーネス設計）
- [ ] `apps/media/src/content/articles/why-astro-and-starlight.md`（技術選定：Astro & Starlight）

### 3.2 Open Handbook 初期文書（`apps/handbook/src/content/docs/` — 未公開 22 本）

**第 1 優先（Media 記事やフッターから直接参照される基盤文書）**
- [ ] `apps/handbook/src/content/docs/getting-started/welcome.md`
- [ ] `apps/handbook/src/content/docs/getting-started/handbook-first.md`
- [ ] `apps/handbook/src/content/docs/getting-started/contributing.md`
- [ ] `apps/handbook/src/content/docs/company/mission.md`
- [ ] `apps/handbook/src/content/docs/company/vision.md`
- [ ] `apps/handbook/src/content/docs/company/values.md`
- [ ] `apps/handbook/src/content/docs/ai-implementation/principles.md`
- [ ] `apps/handbook/src/content/docs/agentic-engineering/principles.md`
- [ ] `apps/handbook/src/content/docs/editorial/editorial-policy.md`
- [ ] `apps/handbook/src/content/docs/editorial/case-study-guidelines.md`
- [ ] `apps/handbook/src/content/docs/security-privacy/security-principles.md`
- [ ] `apps/handbook/src/content/docs/engineering/principles.md`

**第 2 優先（専門ガイド・詳細標準）**
- [ ] `apps/handbook/src/content/docs/agentic-engineering/agents-md.md`
- [ ] `apps/handbook/src/content/docs/agentic-engineering/agent-skills.md`
- [ ] `apps/handbook/src/content/docs/agentic-engineering/human-ai-collaboration.md`
- [ ] `apps/handbook/src/content/docs/editorial/fact-checking.md`
- [ ] `apps/handbook/src/content/docs/engineering/technology-selection.md`
- [ ] `apps/handbook/src/content/docs/engineering/web-development/pwa.md`
- [ ] `apps/handbook/src/content/docs/security-privacy/data-classification.md`
- [ ] `apps/handbook/src/content/docs/security-privacy/privacy-by-design.md`
- [ ] `apps/handbook/src/content/docs/decisions/index.md`
- [ ] `apps/handbook/src/content/docs/changelog/index.md`

---

## 4. 昇格 PR 作成と検証コマンド

```bash
# 1. 昇格用ブランチを作成
git checkout -b publish/initial-wave-1

# 2. 対象ファイルの Frontmatter・本文・アイキャッチを編集後、ローカル検証を実行
pnpm validate:content
pnpm check
pnpm lint
pnpm format:check
pnpm build
pnpm validate:links
pnpm validate:publication
pnpm audit:security

# 3. コミット & push して公開昇格 PR を作成
git add -A
git commit -m "content(publish): promote initial approved articles and handbook docs"
git push -u origin publish/initial-wave-1
```

PR 作成時は専用テンプレート（`?template=publish-promotion.md`）を利用し、以下を確認してから `main` へマージしてください。
- GitHub Actions CI の 2 ジョブが緑（PASS）
- Cloudflare Workers Builds が発行した **PR Preview URL** で実機表示（PC / スマホ・ライト / ダーク・検索・リンク遷移・CSP エラー 0）を目視確認
- マージ後、本番 URL で表示と `rss.xml` / `sitemap-index.xml` / `llms.txt` の反映を確認
