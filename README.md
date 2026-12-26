# 日本千年紀 ― 千年の継ぎ処

こわれたものには、話がある。

**▶ あそぶ：https://stardatacraft.github.io/nihon-sennenki/**

割れた器を、自分の手で直して持ち主に返すブラウザゲームです。

- **今夜のお客さま**：「妻の茶碗」。かけらを合わせ、足りない一片をどうするか決め、漆で組む順を考え、継ぎ目をみがきます。選んだ直し方で、持ち主の返事と、翌日に届く手紙が変わります（話は創作です）
- **今日の器**：割れ方が毎日変わる器。直すと棚に並びます
- **旧館**：縄文から未来まで、十の時代をめぐる小さな遊び25

大きな文字、読み上げ、ふりがな、五段階のヒントを備えています。会員登録・広告・外部への送信はありません。記録は、遊んだ端末のブラウザの中だけに保存されます。

> 文化を楽しむための遊びです。病気の診断・治療・予防を目的とせず、その効果をうたいません。

## このリポジトリの中身

| 場所 | 内容 |
|---|---|
| 直下（`index.html`・`assets/` など） | GitHub Pages で配信している完成版 |
| [`source/`](source/) | 作品のソースコード（React + TypeScript + Vite） |
| [`source/docs/`](source/docs/) | 公開手順・検証結果・完成した範囲と今後の予定 |

## 更新のしかた

```bash
cd source
npm install
npm test
npm run build
cd ..
rm -rf assets && cp -r source/dist/. .
git add -A && git commit -m "更新" && git push
```

## 権利

挿絵と音は、この作品のための新規制作です。書体は SIL Open Font License 1.1（`fonts/` に許諾文）、地図は [Svg-maps](https://github.com/VictorCazanave/svg-maps)（CC BY 4.0）、React は MIT License です。
