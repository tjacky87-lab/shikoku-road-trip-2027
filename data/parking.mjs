// Parking destinations are separate from sightseeing pins. Leave private addresses out.
const times = (region, city, id) => 'https://times-info.net/P'+region+'/C'+city+'/park-detail-BUK'+id+'/';
const awaji = 'https://nijigennomori.com/2026/12/21/narutoboruto-1320/';
const himeji = 'https://himeji-machishin.jp/toshi/parking/parking_1/';
const ferry = 'https://yoyaku.shikokuferry.com/';
export const parking = {
  aburiya: {
    name:'タイムズ鶴橋駅前第４', query:'タイムズ鶴橋駅前第４ 大阪市天王寺区筆ケ崎町1-3',
    fee:'周日 12 小時上限 ¥1,400', note:'14 位，24 小時。每 15 分鐘 ¥200，食兩個鐘會到上限。限闊 1.9 m、重 2.5 t。先落客再泊，預留時間行返鶴橋站。',
    source:times('27-osaka','109','0019746'),
    alt:{name:'タイムズＪＲ鶴橋駅北第５',query:'タイムズJR鶴橋駅北第5 大阪市天王寺区舟橋町1',fee:'較平，步程較長。10 位，24 小時上限 ¥800，同樣限闊 1.9 m、重 2.5 t。',source:times('27-osaka','109','0059058')}
  },
  awaji:{name:'淡路サービスエリア（下り）',fee:'短休',note:'過明石海峽大橋後跟「淡路 SA 下り」指示入小型車區。離開時跟鳴門方向，唔使出高速。'},
  narutoHome:{name:'鳴門 Airbnb 屋旁車位',fee:'免費 · 2 位',private:true,note:'用 Airbnb 訂單地址同屋主入口相。行程以 JR 鳴門站估算，車站唔係住宿地點。'},
  museum:{name:'大塚国際美術館 専用駐車場',fee:'免費 · 有接駁',note:'跟美術館 P 指示入專用場，搭免費接駁巴士到正門。離館要預時間搭車返停車場。',source:'https://o-museum.or.jp/pages/31/'},
  uni:{name:'うずの丘 大鳴門橋記念館',fee:'免費 · 200 位',note:'淡路島南 IC 落高速，跟記念館指示，餐廳喺 2 樓。別駛入高速公路嘅淡路島南 PA。',source:'https://rest.uzunokuni.com/shop/'},
  ninja:{name:'兵庫県立淡路島公園 E駐車場',fee:'免費 · 步行約 10 分鐘',note:'忍里最近係 E 場。入園後轉右沿路行，完成任務後記得原路返 E 場。',source:awaji,
    alt:{name:'兵庫県立淡路島公園 F駐車場',fee:'免費，預多啲時間行去忍里。'}},
  naruto:{name:'うずしお観潮船 亀浦観光港',fee:'免費 · 150 位',note:'揀德島縣鳴門側嘅龜浦觀光港，泊好車去買 09:00 大型船船票。',source:'https://www.uzusio.com/access/'},
  aquarium:{name:'四国水族館 直営駐車場',query:'四国水族館駐車場 宇多津町 浜一番丁',fee:'¥600 · 223 位',note:'搵「直営」水族館停車場，限長 5 m、高 2.3 m。附近「第一」係另一個營運商。',source:'https://shikoku-aquarium.jp/access/',
    alt:{name:'水族館第一駐車場 宇多津町',fee:'330 位，收費另計，入場前睇價目表。'}},
  besso:{name:'道後温泉 大和屋別荘',fee:'須預約 · 19 位',note:'道後鷺谷町 2-27，認清「別荘」。先確認留咗一個車位同首車收費，到門口跟職員安排。泊好車步行逛溫泉街。',source:'https://yamatoyabesso.com/access/'},
  kayak:{name:'仁淀川アウトドアセンター',fee:'中心專用場',note:'導航去長屋 6，按中心指示泊車。預留 35 分鐘報到同更衣，收費按現場安排。',source:'https://niyodo.jp/facilityoverview/'},
  godValley:{name:'ログハウス GOD VALLEY',fee:'免費 · 6 位',note:'いの町神谷 448。第一次入住時認清入口，晚飯後再跟同一條路返小木屋。',source:'https://r.goope.jp/godvalley/about'},
  kochiCity:{name:'タイムズひろめ市場',query:'タイムズひろめ市場 高知市帯屋町2-3',fee:'¥200 / 30 分鐘',note:'市場 2、3 樓，限高 2.2 m、闊 1.9 m、重 2.5 t。帶泊車票，每間店消費滿 ¥3,000 可減 1 小時，合共最多減 2 小時。留低千円紙幣或散銀。',source:'https://hirome.co.jp/access.html',live:times('39-kochi','201','0041732')},
  paraglide:{name:'VAN スカイスポーツ 徳島クラブハウス',fee:'俱樂部車位',note:'按前一晚教練通知為準。沿縣道 12 號，以道の駅三野做路標。先到俱樂部報到，唔好自行駛上起飛場。'},
  tahi:{name:'多肥西公園附近收費車位',search:'高松市 多肥下町1574 多肥西公園 周辺 コインパーキング',fee:'未確認專用場',note:'只係影相短停。先搵准許公眾使用嘅車位，搵唔到就略過，唔好泊路邊或借用商戶車位。'},
  ritsurin:{name:'タイムズ高松番町５丁目',query:'タイムズ高松番町5丁目 高松市番町5-4',fee:'平日每日上限 ¥700',note:'5 位，24 小時出入，限闊 1.9 m、重 2.5 t。18:00–08:00 每小時 ¥100，上限午夜重計。先按訂單睇步程、放行李。民宿車位只限 3.5 × 1.5 m。',source:times('37-kagawa','201','0086228'),
    alt:{name:'ナイスチケットパーク中野町第4 高松市',fee:'近栗林公園北口站，14 位，24 小時 ¥400。未查到闊度同重量限制，先睇現場牌，備 ¥1,000 紙幣。',source:'https://www.navitime.co.jp/parking/around/?category=0805001001&node=00001990'}},
  takaport:{name:'高松港 土庄行きフェリーのりば',fee:'汽車候船線',boarding:true,note:'サンポート 8-22。跟「小豆島・土庄」汽車渡輪排隊，停好再去窗口。07:32 前辦妥手續，唔好入高速船客運大樓。',source:ferry},
  angel:{name:'エンジェルロード 第一駐車場',query:'エンジェルロード 第一駐車場 土庄町',fee:'約 ¥400 / 1 小時',note:'園內 27 個普通車位，首 30 分鐘 ¥300，其後每 30 分鐘 ¥100。想慳泊車費可先去第二場。',source:'https://www.town.tonosho.kagawa.jp/gyosei/soshiki/shoko/4/3/172.html',
    alt:{name:'エンジェルロード 第二駐車場 土庄町',fee:'免費，搵しまむら或 7-Eleven 西面有町營指示嘅車位，勿泊店舖專用位。'}},
  olive:{name:'道の駅 小豆島オリーブ公園 駐車場',fee:'免費',note:'跟「道の駅」指示，泊好再行去風車影相。留喺園內食午餐就唔使移車。',source:'https://www.olive-pk.jp/'},
  yam:{name:'ヤマロク醤油 駐車場',fee:'車位有限',note:'工房前後只有少量車位。若滿位或午餐遲咗，直接揀下一程去寒霞溪。'},
  kanka:{name:'寒霞渓ロープウェイ こううん駅 駐車場',fee:'免費 · 約 40 位',note:'入山麓紅雲亭站，坐來回纜車。冬天唔好跟導航駛去山頂站，落山後 15:20 開車。'},
  fukuda:{name:'福田港 姫路行きフェリーのりば',fee:'汽車候船線',boarding:true,note:'福田甲 1196-54，跟「姫路」車道。16:45 前辦好手續，遲到可能失去預約車位。',source:ferry},
  station:{name:'タイムズＪＲ姫路駅東第９',query:'タイムズJR姫路駅東第9 姫路市南駅前町128',fee:'¥220 / 30 分鐘',note:'姬路站附近晚餐候選。17 位，限闊 1.9 m、重 2.5 t，只收非現金。住宿未定，過夜另按訂單安排。',source:times('28-hyogo','201','0086516')},
  himeji:{name:'姫路城 大手門駐車場',fee:'¥600 / 首 3 小時',note:'城南平面場，555 位，步行約 10 分鐘到正門。超過 3 小時至 24 小時 ¥900。10:00 開始行返車場。',source:himeji+'5otemon/',
    alt:{name:'姫山駐車場 姫路市',fee:'246 位，首 3 小時 ¥600。',source:himeji+'2himeyama/'}},
  rental:{name:'Japan Rental Car 田尻町門市',fee:'還車入口',note:'田尻町吉見 233-1。按租車單補油、留收據。先返門市驗車，再乘接駁去 T1。',returnCar:true,
    alt:{name:'ENEOS セルフりんくうタウンSS',query:'ENEOS セルフりんくうタウンSS 泉佐野市りんくう往来北1-19',fee:'13:25 補油候選，先核對租車單有冇指定油站同油種。',source:'https://eneos-ss.com/search/ss/pc/detail.php?SCODE=600745'}}
};
