# 日本千年紀 ― 美と知の旅

時をめぐり、美に出会い、人生を紡ぐ。

縄文から未来まで十の時代を旅し、25の体験を遊びながら「千年館」を育てるブラウザゲームです。会員登録・広告・外部への送信はありません。

> この作品は、文化を楽しむための遊びです。病気の診断・治療・予防を目的とせず、その効果をうたいません。

## はじめ方

```bash
npm install
npm run dev          # 開発
npm test             # 自動テスト
npm run build        # 公開用の一式を dist/ に書き出す
npm run build:single # 1つのHTMLにまとめた版を dist-single/ に書き出す
```

画面の検証には Playwright が必要です（`npm i -D playwright` の後、`npm run build && npm run e2e`、`node scripts/e2e-flow.mjs`）。
公開の手順は [docs/DEPLOY.md](docs/DEPLOY.md)、検証の結果は [docs/QA.md](docs/QA.md)、完成した範囲と今後の予定は [docs/ROADMAP.md](docs/ROADMAP.md) をご覧ください。

## 構成

| 場所 | 役目 |
|---|---|
| `src/modules/` | 独立した14のモジュールと、日替わりの `Daily` |
| `src/logic/` | 各レベルのルール。画面に依存せず、`init / apply / solved / next` の四つだけを持つ |
| `src/boards/` | 盤面（表示と操作） |
| `src/art/` | すべての挿絵（SVG） |
| `src/content/` | 文化解説・地域・暦・出典などのJSON |
| `src/locales/ja.json` | 画面の文字列（`scripts/make_locale.py` から生成） |
| `src/screens/` | 各画面 |

モジュール：JapanHistoryAtlas / RegionalCultureAtlas / JapaneseArtStyleRegistry / CulturalContentRegistry / LevelEngine / HintEngine / AdaptiveDifficultyEngine / NarrationEngine / AccessibilitySettings / MemoryAlbum / MuseumCurator / AssetLicenseRegistry / SaveAndRestore / LocalizationEngine

## 新しい体験を足すには

1. `src/logic/` にルールを書き、`src/logic/index.ts` に一行足す（既存のしくみは設定だけで再利用できます）
2. `src/boards/` に盤面を書き、`src/boards/index.tsx` に一行足す
3. `src/content/levels.json` に文章・三段階の手がかり・注釈（史実／学説／言い伝え／創作）・出典を書く
4. `src/art/scenes.tsx` の `ItemArt` に展示品の絵を足す
5. `npm test`：どの楽しみ方でも最後まで解けることが、自動で確かめられます

四・五段階目のヒント（実演と、一緒に確認）は `next()` から自動で作られます。

ふりがなは `{漢字|かんじ}` と書きます。同じ印が読み上げにも使われます。文字を足したら `npm run fonts` で書体を作り直してください（元のTTFは `@expo-google-fonts/biz-udpgothic` と `@expo-google-fonts/shippori-mincho` にあります。置き場所を `FONT_SRC` で指定します）。

## 権利

挿絵と音は、この作品のための新規制作です。書体は SIL Open Font License 1.1、地図は Svg-maps（CC BY 4.0）、React は MIT License です。一覧は作品内の「この作品について」にもあります。
