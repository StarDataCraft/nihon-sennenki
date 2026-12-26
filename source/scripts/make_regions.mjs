// 都道府県の形（@svg-maps/japan, CC BY 4.0）と、地域文化の初期収録データを結合する
import fs from 'fs';
const src = fs.readFileSync(process.argv[2], 'utf8').replace('export default ', 'export default ');
fs.writeFileSync('/tmp/jpmap.mjs', src); const map = (await import('/tmp/jpmap.mjs')).default;
const R = { hokkaido: '北海道', tohoku: '東北', kanto: '関東', chubu: '中部', hokuriku: '北陸', kansai: '関西', chugoku: '中国', shikoku: '四国', kyushu: '九州', okinawa: '沖縄' };
const P = `hokkaido|北海道|hokkaido|アイヌ文化と、北の大地の暮らし|アイヌは独自の言語と文化をもつ先住民族です。衣服の{文様|もんよう}は、着る人のために考えられ、家ごとに受け継がれてきました。意味や由来には、分かっていないことも多くあります。|ainu
aomori|青森県|tohoku|こぎん刺しと津軽塗|麻の布に木綿の糸で刺す「こぎん刺し」。寒さをしのぐ工夫が、美しい幾何学になりました。|
iwate|岩手県|tohoku|南部鉄器|砂鉄や漆など、土地の恵みを生かした鉄の器。{霰|あられ}文様の鉄瓶で知られます。|
miyagi|宮城県|tohoku|鳴子のこけし|首をまわすと音が鳴る木の人形。湯治場のみやげとして親しまれました。|
akita|秋田県|tohoku|大館の曲げわっぱ|秋田杉をうすくはいで曲げた弁当箱。木がご飯の湯気をほどよく吸います。|
yamagata|山形県|tohoku|天童の将棋駒と紅花|最上川の舟が、紅花を京へ運びました。駒づくりは武士の内職として広まったと伝わります。|
fukushima|福島県|tohoku|会津塗と赤べこ|会津の漆器と、首をふる赤い牛の張り子。願いをこめた色です。|
ibaraki|茨城県|kanto|結城紬と笠間焼|{真綿|まわた}から手でつむいだ糸で織る、軽くてあたたかな絹です。|
tochigi|栃木県|kanto|益子焼|日用のうつわの産地。大正の終わりに濱田庄司が移り住み、民藝の広がりにも関わりました。|
gunma|群馬県|kanto|桐生織と生糸|養蚕と織物の町。富岡製糸場は近代の産業の歩みを伝えます。|
saitama|埼玉県|kanto|小川の和紙と岩槻の人形|{楮|こうぞ}だけで漉く細川紙は、ユネスコ無形文化遺産「和紙」の一つです。|
chiba|千葉県|kanto|房州うちわ|細い竹の柄を割いて作る、丸みのあるうちわです。|
tokyo|東京都|kanto|江戸切子と、島の文化|色ガラスに刻む切子。伊豆・小笠原の島々には、本土とは違う暮らしもあります。|
kanagawa|神奈川県|kanto|箱根寄木細工|さまざまな木の色を寄せて模様にします。箱根の宿場のみやげとして育ちました。|
niigata|新潟県|hokuriku|火焔型土器と小千谷縮|縄文の器と、雪にさらして仕上げる麻の布。雪国の時間が生んだ手仕事です。|tokamachi
toyama|富山県|hokuriku|高岡銅器と井波彫刻|鋳物の町と、{欄間|らんま}を彫る木の町。寺の再建が技を育てました。|
ishikawa|石川県|hokuriku|輪島塗・加賀友禅・九谷焼|手仕事の里が集まる県です。2024年の能登半島地震のあとも、作り手たちの歩みが続いています。|
fukui|福井県|hokuriku|越前和紙と越前焼|紙の神さまをまつる里があります。眼鏡づくりは近代に始まりました。|
yamanashi|山梨県|chubu|甲州印伝|鹿の革に漆で模様をのせます。武具から、袋物や財布へと使いみちを広げました。|
nagano|長野県|chubu|黒曜石の里と木曽漆器|縄文の人々が求めた黒曜石の産地。山の木は、漆器や曲げ物になりました。|kokuyo1
gifu|岐阜県|chubu|美濃焼と合掌造り|志野や織部が焼かれた土地。飛騨の匠の木工、白川郷の大屋根も知られます。|
shizuoka|静岡県|chubu|登呂遺跡と茶|弥生の水田の跡と、斜面にひろがる茶畑。駿河の竹細工も続きます。|toro
aichi|愛知県|chubu|瀬戸焼・有松絞り|「せともの」の名のもとになった焼き物の町。街道では絞り染めが旅人に売れました。|
mie|三重県|kansai|伊勢参りと伊賀くみひも|多くの旅人が通った参宮の道。型染めに使う{伊勢型紙|いせかたがみ}も作られます。|
shiga|滋賀県|kansai|信楽焼と近江商人|たぬきの置物だけでなく、古くからの壺や茶の器の産地です。|
kyoto|京都府|kansai|西陣織と庭園|分業で織る絹。眺めを守る条例もあり、町ぐるみで景色を受け継いでいます。|shakkei2
osaka|大阪府|kansai|文楽と堺の刃物|三人で一体の人形をつかう{人形浄瑠璃|にんぎょうじょうるり}。町人が育てた芸です。|
hyogo|兵庫県|kansai|松帆銅鐸と丹波焼|淡路島で見つかった七つの銅鐸には、すべて舌がともなっていました。|matsuho
nara|奈良県|kansai|法隆寺と奈良の筆・墨|最古の木造塔が立つ里。筆や墨づくりは、写経や学問を支えました。|horyuji
wakayama|和歌山県|kansai|熊野古道と紀州漆器|祈りの道を、身分をこえて多くの人が歩いたと伝えられます。|
tottori|鳥取県|chugoku|因州和紙と弓浜絣|砂丘に近い浜で育てた綿から、藍の{絣|かすり}が生まれました。|
shimane|島根県|chugoku|石見神楽と石州和紙|夜通し舞う神楽の大蛇は、丈夫な石州和紙で作られます。|
okayama|岡山県|chugoku|備前焼|釉薬をかけず、長く焼きしめます。土と炎だけが模様をつくります。|
hiroshima|広島県|chugoku|熊野筆と、平和の祈り|筆づくりの町。被爆の記憶を語り継ぐ営みも、大切な文化です。|
yamaguchi|山口県|chugoku|萩焼|使ううちに、しみこんだ茶で色が変わります。「萩の七化け」とよばれます。|
tokushima|徳島県|shikoku|阿波藍と人形浄瑠璃|吉野川の土が育てた藍。青い染料は全国へ運ばれました。|
kagawa|香川県|shikoku|香川漆器と丸亀うちわ|漆を彫って色を見せる技。風流踊の一つ「綾子踊」も伝わります。|furyu
ehime|愛媛県|shikoku|砥部焼と伊予かすり|厚手の白い磁器に、のびやかな藍の絵。毎日の食卓の器です。|
kochi|高知県|shikoku|土佐和紙と「からくり半蔵」|薄くて丈夫な紙の里。茶運び人形の作り方を書き残した細川半蔵のふるさとです。|karakuri2
fukuoka|福岡県|kyushu|博多織と小石原焼|{飛|と}び{鉋|かんな}の模様の器。炭鉱の記憶も、近代の歩みを伝えます。|
saga|佐賀県|kyushu|有田焼と唐津焼|十七世紀はじめ、朝鮮半島から来た陶工たちの技が、日本の磁器の始まりを支えました。|
nagasaki|長崎県|kyushu|波佐見焼と写真の始まり|海に開かれた町。1862年、上野彦馬がここで写真館を開きました。|photo2
kumamoto|熊本県|kyushu|熊本城の石垣と肥後象がん|2016年の地震で崩れた石垣を、一つずつ元の場所へ戻す仕事が続いています。|ishigaki
oita|大分県|kyushu|別府竹細工と小鹿田焼|湯治客の道具から育った竹細工。{小鹿田|おんた}では、川の水の力で土をくだきます。|
miyazaki|宮崎県|kyushu|高千穂の夜神楽|集落の人々が、秋から冬の夜を通して舞います。|
kagoshima|鹿児島県|kyushu|薩摩切子と、奄美の文化|幕末に生まれ、一度とだえて復元された切子。奄美の島々は、大島紬や島唄など独自の文化をもちます。|
okinawa|沖縄県|okinawa|琉球の染織・やちむん・音楽|琉球王国として、アジアの国々と交易しながら独自の文化を育てました。{紅型|びんがた}、壺屋の焼き物、{三線|さんしん}。島ごとの言葉も受け継がれています。|`;
const LV = { niigata: ['kaen'], nagano: ['kokuyo'], shizuoka: ['suiro'], hyogo: ['dotaku'], nara: ['gojuto', 'shosoin'], kyoto: ['shakkei', 'kasane', 'waka', 'rinpa'], gifu: ['kintsugi'], tokyo: ['ukiyoe', 'edo', 'kokuyo'], kochi: ['karakuri'], nagasaki: ['anbako'], kumamoto: ['ishigaki'], kagawa: ['bon'], osaka: ['emaki'] };
const loc = Object.fromEntries(map.locations.map((l) => [l.id, l.path]));
const prefs = P.split('\n').map((l) => { const [id, n, r, t, x, s] = l.split('|').length === 6 ? l.split('|') : (() => { const m = l.match(/^([^|]+)\|([^|]+)\|([^|]+)\|((?:\{[^}]*\}|[^|])+)\|((?:\{[^}]*\}|[^|])+)\|(.*)$/); return m.slice(1); })(); if (!loc[id]) throw Error('no path ' + id); return { id, n, r, t, x, s: s ? [s] : [], lv: LV[id] || [], d: loc[id] }; });
fs.writeFileSync('src/content/regions.json', JSON.stringify({ viewBox: map.viewBox, regions: R, prefs }));
console.log(prefs.length, Object.keys(loc).length, map.viewBox, fs.statSync('src/content/regions.json').size);
