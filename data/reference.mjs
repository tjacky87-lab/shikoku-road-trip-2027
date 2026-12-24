import { places } from './places.mjs';

export const flights = [
  { code: 'UO898', date: '1 月 10 日（日）', origin: '香港 HKG', depart: '11:50', destination: '大阪關西 KIX T1', arrive: '16:25' },
  { code: 'UO899', date: '1 月 16 日（六）', origin: '大阪關西 KIX T1', depart: '17:20', destination: '香港 HKG', arrive: '21:00' },
];

export const transport = [
  { title: places.rental.name, text: [places.rental.description,places.rental.address,places.rental.hours,places.rental.reservation].join(' '), links: [
    ['導航去田尻町門市', 'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination='+encodeURIComponent(places.rental.nav)],

  ] },
  { title: '高速公路、ETC 及雪地駕駛', text: '租車時確認 ETC 車載器及可租用的 ETC 卡；經明石海峽大橋及大鳴門橋。車費按車種、入口、出口及收費時段查詢。冬胎裝全車輪，按實際管制準備雪鏈，避免勉強走結冰山路。', links: [
    ['NEXCO 西日本冬季道路', 'https://www.w-nexco.co.jp/safety_drive/snow/'],
    ['高速公路路況與通行費', 'https://ihighway.jp/'],
    ['JB 本四高速', 'https://www.jb-honshi.co.jp/'],
  ] },
];

export const emergency = [
  ['警察', '110', 'tel:110'], ['消防／救護車', '119', 'tel:119'],
  ['JNTO 日本遊客熱線（24 小時）', '050-3816-2787', 'tel:+815038162787'],
  ['日本高速公路道路緊急通報', '#9910', 'tel:%239910'],
];

export const keySources = [
  ['鶴橋燒肉 · あぶりや', places.aburiya.official],
  ['高松 · 栗林のお宿', places.ritsurin.official],
  ['鳴門 Airbnb 獨立屋｜1 月 10–12 日', places.narutoHome.official],
  ['大和屋別荘「梅」｜1 月 12–13 日', places.besso.official],
  ['大和屋別荘自駕及泊車', places.besso.links[0][1]],
  ['高知 GOD VALLEY 小木屋｜1 月 13–14 日', places.godValley.official],
  ['GOD VALLEY 旅宿官網', places.godValley.links[0][1]],
  ['二次元之森｜火影忍者忍里', 'https://nijigennomori.com/naruto_shinobizato/'],
  ['大塚國際美術館開館日曆', 'https://o-museum.or.jp/pages/30/'],
  ['鳴門市 2027 年 1 月潮汐', 'https://www.naruto-kankou.jp/uzu/?str_month=1&str_year=2027'],
  ['Wonder Naruto 購票及檢查停航公告', 'https://www.uzusio.com/yoyaku/?targetDate=2027-01-12'],
  ['滑翔傘｜VAN Sky Sports 集合資料', places.paraglide.official],

  ['透明獨木舟｜官方預約', places.kayak.official],
  ['透明獨木舟｜秋冬行程示例', places.kayak.links[0][1]],

  ['四國水族館日曆', 'https://shikoku-aquarium.jp/schedule/'],
  ['高松至土庄汽車渡輪', 'https://www.shikokuferry.com/route2'],
  ['福田至姬路汽車渡輪', 'https://www.shikokuferry.com/route1'],
  ['天使之路官方潮汐', 'https://www.shikokuferry.com/angel'],
  ['寒霞溪冬季纜車', 'https://www.kankakei.co.jp/ropeway/'],
  ['姬路城門票公告', 'https://www.city.himeji.lg.jp/castle/0000030746.html'],
  ['日本遊客熱線及緊急求助', 'https://www.japan.travel/hk/plan/hotline/'],
  ['底圖｜Natural Earth 公有領域地理資料', 'https://www.naturalearthdata.com/about/terms-of-use/'],
];
