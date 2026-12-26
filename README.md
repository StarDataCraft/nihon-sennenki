# 日本千年紀 ― 美と知の旅

時をめぐり、美に出会い、人生を紡ぐ。

**▶ あそぶ：https://stardatacraft.github.io/nihon-sennenki/**

縄文から未来まで十の時代を旅し、25の体験を遊びながら、自分だけの文化博物館「千年館」を育てるブラウザゲームです。大きな文字、読み上げ、ふりがな、五段階のヒントを備えています。会員登録・広告・外部への送信はありません。記録は、遊んだ端末のブラウザの中だけに保存されます。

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
