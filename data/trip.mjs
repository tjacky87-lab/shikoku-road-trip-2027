export const trip = {
  title: 'SHIKOKU ROAD TRIP 2027｜四國自駕之旅',
  departure: '2027-01-10T11:50:00+08:00',
  first: '2027-01-10',
  last: '2027-01-16',
  travelers: 3,
  checked: '2026-12-12',
  source: 'https://chatgpt.com/s/t_6b1cd82fd944819186284e9080bec83f',
};

export const statuses = {
  planned: '已確認行程', pending: '待確認', candidate: '候選', backup: '後備',
};

export const days = [
  {
    date: '2027-01-10', weekday: '日', title: '大阪到德島', en: 'OSAKA TO TOKUSHIMA', overnight: '德島／鳴門', photo: 'awaji',
    km: 188, drive: '2 小時 33 分', color: '#477357',
    intro: '關西機場取車，經明石海峽大橋、淡路島同大鳴門橋入四國。',
    backup: '司機太攰就喺鳴門附近留宿。晚餐可視乎取車時間，留待德島再食。',
    route: ['kix', 'awaji', 'tokushima'],
    extras: ['ramen', 'toyota'],
    stops: [
      ['11:50', 'UO898 香港出發', 'hkg'], ['16:25', '抵達關西機場 T1', 'kix'],
      ['18:00–18:30', '取車、出發', 'toyota', 'pending'], ['19:30', '淡路島休息、晚餐', 'awaji', 'candidate'],
      ['21:30–22:00', '抵達德島酒店', 'tokushima', 'pending'],
    ],
  },
  {
    date: '2027-01-11', weekday: '一', title: '大塚美術館與鳴門漩渦', en: 'ART & WHIRLPOOLS', overnight: '三好市・阿波池田', photo: 'naruto',
    km: 126, drive: '1 小時 58 分', color: '#31698a',
    intro: '成人節朝早入館，下午趕上 14:30 大潮，再去三好市過夜。',
    backup: '觀潮船停航時，先查渦之道及橋面風況。兩者都不適合就提早前往三好。',
    route: ['tokushima', 'museum', 'naruto', 'ikeda'],
    stops: [
      ['08:00', '早餐'], ['08:45', '酒店出發', 'tokushima'], ['09:30–12:45', '大塚國際美術館', 'museum', 'planned', '優先'],
      ['12:45–13:40', '午餐'], ['13:50', '抵達觀潮船碼頭', 'naruto'], ['14:20–14:50', '大型觀潮船 Wonder Naruto', 'naruto', 'planned', '優先'],
      ['15:15', '出發前往三好市'], ['17:00', '酒店入住', 'ikeda', 'pending'], ['18:30', '晚餐、休息'],
    ],
  },
  {
    date: '2027-01-12', weekday: '二', title: '滑翔傘與祖谷秘境', en: 'INTO THE IYA VALLEY', overnight: '高知', photo: 'iya',
    km: 110, drive: '1 小時 39 分', color: '#a65d35',
    intro: '試飛 1,000 米雙人滑翔傘，下午視乎風雪探訪祖谷溪谷，再落高知。',
    backup: '滑翔傘及滑索停開時，可去祖谷蔓橋、大步危觀光船。山路結冰就取消山區停留，按即時路況改走高速去高知。',
    route: ['ikeda', 'paraglide', 'kochi'],
    extras: ['vine', 'oboke', 'zip', 'soba', 'soba2', 'yakiniku', 'petits'],
    stops: [
      ['08:00', '早餐'], ['09:00', '滑翔傘集合（目標）', 'paraglide', 'pending', '優先'],
      ['09:00–12:00', '三人滑翔傘體驗', 'paraglide', 'pending'], ['12:00', '祖谷蕎麥麵', 'soba', 'candidate'],
      ['13:00–15:00', '祖谷滑索（如開放）', 'zip', 'candidate'], ['同時段', '祖谷蔓橋、大步危', 'vine', 'backup'],
      ['同時段', '大步危峽觀光船', 'oboke', 'backup'], ['15:00–15:30', '前往高知'],
      ['17:30–18:00', '抵達高知酒店', 'kochi', 'pending'], ['19:00', '土佐赤牛燒肉', 'yakiniku', 'candidate'],
    ],
  },
  {
    date: '2027-01-13', weekday: '三', title: '仁淀藍與道後私湯', en: 'NIYODO BLUE & DŌGO', overnight: '道後御湯', photo: 'niyodo',
    km: 127, drive: '3 小時 4 分', color: '#6873a6',
    intro: '早上喺仁淀川划透明獨木舟，下午留俾道後御湯嘅房內露天風呂。',
    backup: '水上活動取消就直接向松山出發。按積雪及封路情況揀較安全路線，保留旅館晚餐。',
    route: ['kochi', 'kayak', 'miyu'],
    stops: [
      ['08:00', '高知酒店出發', 'kochi'], ['09:30–11:30', '仁淀川透明獨木舟（目標）', 'kayak', 'pending', '優先'],
      ['11:45–12:45', '午餐'], ['12:45', '前往松山'], ['15:00–16:00', '道後御湯入住', 'miyu', 'pending', '優先'],
      ['16:00', '房內私人溫泉', 'miyu'], ['18:30', '日式會席晚餐（計劃）', 'miyu', 'pending'],
      ['21:00', '再浸溫泉', 'miyu'],
    ],
  },
  {
    date: '2027-01-14', weekday: '四', title: '道後溫泉到高松', en: 'DŌGO TO TAKAMATSU', overnight: '高松', photo: 'dogo',
    km: 180, drive: '2 小時 53 分', color: '#a77928',
    intro: '慢慢享受旅館早餐同私湯，下午睇四國水族館，夜晚食橄欖和牛。',
    backup: '水族館適合雨天。落大雨可以略過多肥西公園，直接入住高松酒店。',
    route: ['miyu', 'aquarium', 'tahi', 'takamatsu'],
    extras: ['dogo', 'olivebeef', 'shiki'],
    stops: [
      ['08:30', '旅館早餐', 'miyu'], ['09:30', '再浸私人溫泉', 'miyu'], ['11:00', '退房', 'miyu'],
      ['11:00–13:30', '前往宇多津，途中午餐'], ['13:30–16:00', '四國水族館', 'aquarium', 'planned', '優先'],
      ['16:40', '多肥西公園影相（10 分鐘）', 'tahi'], ['17:30', '高松酒店入住', 'takamatsu', 'pending'],
      ['19:00', '高級橄欖和牛燒肉', 'olivebeef', 'candidate'],
    ],
  },
  {
    date: '2027-01-15', weekday: '五', title: '小豆島一日遊到姬路', en: 'SHŌDOSHIMA TO HIMEJI', overnight: '姬路', photo: 'angel',
    km: 45, drive: '1 小時 20 分', color: '#795e90',
    intro: '帶車過海，趁退潮行天使之路。由福田港直接坐船去姬路。',
    backup: '強風停纜車時，保留島上室內景點並提早去福田港。錯過預定船班時先向船公司查 19:30 尾班車位及運航。兩班取消就向船公司確認可載車改道。',
    route: ['takamatsu', 'takaport', 'tonosho', 'angel', 'olive', 'yam', 'kanka', 'fukuda', 'himeport', 'himehotel'],
    ferries: [['takaport', 'tonosho'], ['fukuda', 'himeport']],
    extras: ['islandlunch', 'islandlunch2', 'oden', 'oden2'],
    stops: [
      ['07:20', '退房、前往碼頭', 'takamatsu'], ['08:02', '高松港汽車渡輪出發', 'takaport', 'pending', '優先'],
      ['09:02', '抵達土庄港', 'tonosho'], ['09:15–10:15', '天使之路', 'angel', 'planned', '優先'],
      ['10:40–11:45', '小豆島橄欖公園', 'olive'], ['12:00–13:00', '小豆島特色午餐', 'islandlunch', 'candidate'],
      ['13:15–14:00', '山六醬油（可選）', 'yam', 'candidate'], ['14:30–15:45', '寒霞溪纜車', 'kanka'],
      ['16:30', '抵達福田港', 'fukuda'], ['17:15', '汽車渡輪前往姬路', 'fukuda', 'pending', '優先'],
      ['18:55', '抵達姬路港', 'himeport'], ['19:30', '酒店、晚餐', 'himehotel', 'pending'],
    ],
  },
  {
    date: '2027-01-16', weekday: '六', title: '姬路城與返香港', en: 'HIMEJI TO HONG KONG', overnight: '回港', photo: 'himeji',
    km: 157, drive: '2 小時 45 分', color: '#427e81',
    intro: '朝早睇白鷺城，之後直接去關西機場入油、還車、返香港。',
    backup: '排隊、雨雪或路況欠佳就喺姬路城外影相，優先預留入油、還車同機場時間。',
    route: ['himehotel', 'himeji', 'kix'],
    extras: ['toyota'],
    stops: [
      ['08:00', '早餐、退房', 'himehotel'], ['09:00–10:15', '姬路城參觀或外圍影相', 'himeji'],
      ['10:30', '出發去關西機場'], ['13:15–14:00', '入油、還車', 'toyota', 'pending', '優先'],
      ['14:15', '抵達機場 T1、午餐', 'kix'], ['17:20', 'UO899 起飛', 'kix', 'planned', '優先'],
      ['21:00', '抵達香港', 'hkg'],
    ],
  },
];

export const checklist = [
  ['car', '確認租車、雪胎、ETC 卡、渡輪許可及保障'],
  ['miyu', '道後御湯 77㎡ Suite 一泊兩食'],
  ['other-hotels', '其餘五晚酒店及三人入住安排'],
  ['ferries', '兩程汽車渡輪車位及報到時間'],
  ['paraglide', '三人 1,000 米滑翔傘'],
  ['kayak', '透明獨木舟 09:30 時段及分艇'],
  ['museum', '大塚國際美術館門票'],
  ['naruto', '核對 14:20 觀潮船、出發前查停航公告'],
  ['zip', '查詢祖谷滑索冬季開放'],
  ['flight', '核對來回機票、航廈及寄艙行李'],
  ['offline', '開啟網站、確認離線可用並下載離線導航地圖'],
];

export const packing = [
  ['passport', '護照、機票及私人訂位資料'], ['licence', '香港駕駛執照及有效國際駕駛許可證'],
  ['warm', '防風外套、保暖內衣、帽同手套'], ['shoes', '防滑鞋、防水層及獨木舟替換衫褲'],
  ['phone', '電話、車充、尿袋、日本上網卡'], ['cash', '日圓現金、信用卡'],
  ['health', '常用藥、旅遊保險及海外支援資料'], ['car-kit', '核對租車冬季裝備、雪鏈和緊急用品'],
];

export const phrases = [
  ['駐車場はどこですか？', '停車場喺邊度？', 'Chūshajō wa doko desu ka?'],
  ['三人です。予約していません。', '我哋三位，未有預約。', 'San-nin desu. Yoyaku shite imasen.'],
  ['冬用タイヤは付いていますか？', '架車有冇裝雪胎？', 'Fuyuyō taiya wa tsuite imasu ka?'],
  ['車をフェリーに載せてもいいですか？', '可唔可以揸架車上渡輪？', 'Kuruma o ferī ni nosete mo ii desu ka?'],
  ['レギュラー満タンでお願いします。', '麻煩入滿普通汽油。（先核對車輛油種）', 'Regyurā mantan de onegai shimasu.'],
  ['救急車を呼んでください。', '請幫我叫救護車。', 'Kyūkyūsha o yonde kudasai.'],
];

export const expenses = ['機票', '租車', '酒店', '油費', '高速公路', '渡輪', '餐飲', '活動', '其他支出'];
