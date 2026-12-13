export const trip = {
  title: 'SHIKOKU ROAD TRIP 2027｜四國自駕之旅',
  departure: '2027-01-10T11:50:00+08:00',
  first: '2027-01-10',
  last: '2027-01-16',
  travelers: 3,
  checked: '2026-12-12',
};

export const statuses = {
  chosen: '住宿已選定', planned: '已確認行程', pending: '待確認', candidate: '候選', backup: '後備',
};

export const days = [
  {
    date: '2027-01-10', weekday: '日', title: '大阪晚餐、經淡路島到鳴門', stayId: 'narutoHome', overnight: '鳴門 Airbnb 獨立屋', photo: 'awaji',
    color: '#477357',
    intro: '關西機場取車後，先喺大阪食晚餐，再經明石海峽大橋、淡路島同大鳴門橋去鳴門，入住獨立屋，連住兩晚。',
    backup: '落機或取車延誤，就揀沿途方便泊車嘅大阪餐廳，提早同旅居主人確認夜間入住安排。',
    route: ['kix', 'awaji', 'narutoHome'],
    extras: ['toyota'],
    stops: [
      ['11:50', 'UO898 香港出發', 'hkg'], ['16:25', '抵達關西機場 T1', 'kix'],
      ['18:00–18:30', '取車、出發', 'toyota', 'pending'], ['傍晚', '大阪晚餐', null, 'pending'],
      ['晚上', '入住鳴門 Airbnb 獨立屋（第 1 晚）', 'narutoHome', 'chosen'],
    ],
  },
  {
    date: '2027-01-11', weekday: '一', title: '海膽火鍋、大塚國際美術館與火影忍者', stayId: 'narutoHome', overnight: '鳴門 Airbnb 獨立屋', photo: 'museum',
    color: '#31698a',
    intro: '由鳴門出發，海膽火鍋餐廳待揀。大塚國際美術館去淡路島「忍里」車程約 59 分鐘，夜晚由「忍里」返鳴門站一帶約 62 分鐘，返同一間民宿過夜。',
    backup: '遇上大雨，以室內美術館為先。出發前查忍里最遲入場時間、戶外任務同大橋通行狀況。',
    route: ['narutoHome', 'museum', 'ninja', 'narutoHome'],
    stops: [
      ['出發', '由鳴門獨立屋出發', 'narutoHome'], ['用餐', '海膽火鍋', null, 'pending'],
      ['參觀', '大塚國際美術館', 'museum', 'planned', '優先'],
      ['遊玩', '火影忍者 · 二次元之森忍里', 'ninja', 'pending'],
      ['晚上', '返回鳴門 Airbnb 獨立屋（第 2 晚）', 'narutoHome', 'chosen'],
    ],
  },
  {
    date: '2027-01-12', weekday: '二', title: '鳴門漩渦、1,000 米滑翔傘與高知美食', stayId: 'godValley', overnight: 'GOD VALLEY 仁淀川小木屋', photo: 'naruto',
    color: '#a65d35',
    intro: '鳴門大潮時間為 08:40 同 15:10。觀潮同三好滑翔傘嘅集合時間要先夾好。喺高知市食完晚飯，再去仁淀川畔嘅小木屋過夜。',
    backup: '停航可查渦之道開放情況。遇上強風、落雪或滑翔傘取消，就按路況直接去高知搵食。',
    route: ['narutoHome', 'naruto', 'paraglide', 'kochiCity', 'godValley'],
    extras: ['yakiniku', 'petits'],
    stops: [
      ['早上', '鳴門 Airbnb 退房、帶齊行李', 'narutoHome'],
      ['早上擬定', '鳴門漩渦', 'naruto', 'pending', '優先'],
      ['時間待夾', '1,000 米雙人滑翔傘', 'paraglide', 'pending', '優先'],
      ['晚上', '高知美食', 'kochiCity'],
      ['晚飯後', '入住 GOD VALLEY 仁淀川小木屋', 'godValley', 'chosen'],
    ],
  },
  {
    date: '2027-01-13', weekday: '三', title: '仁淀川透明獨木舟與私人溫泉', overnight: '', photo: 'niyodo',
    color: '#6873a6',
    intro: '由小木屋去透明獨木舟集合點約 31.5 公里。出發前查實際路況，預留泊車同報到時間。今晚想要私人風呂、一泊兩食，旅館待揀。',
    backup: '水上活動取消就提早向松山方向出發。按積雪及封路情況揀路線，預留時間食旅館晚餐。',
    route: ['godValley', 'kayak'],
    stops: [
      ['早上', 'GOD VALLEY 小木屋退房，前往仁淀川戶外中心', 'godValley'], ['09:30–11:30', '仁淀川透明獨木舟（目標）', 'kayak', 'pending', '優先'],
      ['中午', '午餐'], ['下午', '入住溫泉旅館、浸私人溫泉', null, 'pending'],
      ['晚上', '一泊兩食 · 旅館晚餐及翌日早餐', null, 'pending'],
    ],
  },
  {
    date: '2027-01-14', weekday: '四', title: '道後溫泉、四國水族館與多肥西公園', overnight: '', photo: 'dogo',
    color: '#a77928',
    intro: '食過早餐，行吓道後溫泉街，再去宇多津睇四國水族館，最後喺多肥西公園影相。',
    backup: '水族館適合雨天。落大雨可以略過公園，留多啲時間喺室內。',
    route: ['dogo', 'aquarium', 'tahi'],
    extras: ['olivebeef', 'shiki'],
    stops: [
      ['早上', '旅館早餐及退房'], ['上午', '道後溫泉', 'dogo'],
      ['中午', '前往宇多津，途中午餐'], ['13:30–16:00', '四國水族館', 'aquarium', 'planned', '優先'],
      ['16:40', '多肥西公園影相（10 分鐘）', 'tahi'], ['晚上', '晚餐', null, 'pending'],
    ],
  },
  {
    date: '2027-01-15', weekday: '五', title: '小豆島全日自駕、渡輪去姬路', en: 'SHŌDOSHIMA TO HIMEJI', overnight: '', photo: 'angel',
    color: '#795e90',
    intro: '帶車過海，趁退潮行天使之路。由福田港直接坐船去姬路。',
    backup: '強風停纜車時，保留島上室內景點並提早去福田港。錯過預定船班時先向船公司查 19:30 尾班車位及運航。兩班取消就向船公司確認可載車改道。',
    route: ['takaport', 'tonosho', 'angel', 'olive', 'yam', 'kanka', 'fukuda', 'himeport'],
    ferries: [['takaport', 'tonosho'], ['fukuda', 'himeport']],
    extras: ['islandlunch', 'islandlunch2', 'oden', 'oden2'],
    stops: [
      ['清早', '前往高松港，按船公司指示報到'], ['08:02', '高松港汽車渡輪出發', 'takaport', 'pending', '優先'],
      ['09:02', '抵達土庄港', 'tonosho'], ['09:15–10:15', '天使之路', 'angel', 'planned', '優先'],
      ['10:40–11:45', '小豆島橄欖公園', 'olive'], ['12:00–13:00', '小豆島特色午餐', 'islandlunch', 'candidate'],
      ['13:15–14:00', '山六醬油（可選）', 'yam', 'candidate'], ['14:30–15:45', '寒霞溪纜車', 'kanka'],
      ['16:30', '抵達福田港', 'fukuda'], ['17:15', '汽車渡輪前往姬路', 'fukuda', 'pending', '優先'],
      ['18:55', '抵達姬路港', 'himeport'], ['晚上', '姬路晚餐', null, 'pending'],
    ],
  },
  {
    date: '2027-01-16', weekday: '六', title: '姬路城、關西機場還車與返香港', en: 'HIMEJI TO HONG KONG', overnight: '回港', photo: 'himeji',
    color: '#427e81',
    intro: '朝早睇白鷺城，之後直接去關西機場入油、還車、返香港。',
    backup: '排隊、雨雪或路況欠佳就喺姬路城外影相，優先預留入油、還車同機場時間。',
    route: ['himeji', 'kix'],
    extras: ['toyota'],
    stops: [
      ['08:00', '早餐、退房'], ['09:00–10:15', '姬路城參觀或外圍影相', 'himeji'],
      ['10:30', '出發去關西機場'], ['13:15–14:00', '入油、還車', 'toyota', 'pending', '優先'],
      ['14:15', '抵達機場 T1、午餐', 'kix'], ['17:20', 'UO899 起飛', 'kix', 'planned', '優先'],
      ['21:00', '抵達香港', 'hkg'],
    ],
  },
];

export const checklist = [
  ['car', '確認租車、雪胎、ETC 卡、渡輪許可及保障'],
  ['naruto-home-arrival', '核對鳴門 Airbnb 1 月 10–12 日訂單、夜間入住及泊車入口'],
  ['god-valley-arrival', '核對 GOD VALLEY 1 月 12–13 日訂單、自助入住及退房時間'],
  ['stays-4-6', '第 4 至 6 晚住宿、三人床位及第四晚私湯一泊兩食'],
  ['ferries', '兩程汽車渡輪車位及報到時間'],
  ['paraglide', '三人 1,000 米滑翔傘'],
  ['kayak', '透明獨木舟 09:30 時段及分艇'],
  ['museum', '大塚國際美術館門票'],
  ['naruto-12', '核對 1/12 觀潮船同滑翔傘集合時間'],
  ['ninja', '確認海膽火鍋訂位及忍里最遲入場時間'],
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
