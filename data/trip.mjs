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
    intro: '由關西機場去田尻町門市，18:00 辦取車。去鶴橋約 42 分鐘，另預留手續、塞車同泊車時間。晚飯後經淡路島去鳴門，先同屋主夾好深夜入住。',
    backup: '落機或取車延誤，先聯絡鶴橋店商量改時間，再通知鳴門屋主。',
    route: ['rental', 'aburiya', 'awaji', 'narutoHome'],
    stops: [
      ['11:50', 'UO898 香港出發', 'hkg'], ['16:25', '抵達關西機場 T1', 'kix'],
      ['入境後', '按租車公司指引由 T1 前往田尻町門市'],
      ['18:00', 'Japan Rental Car 取車 · BYD SEALION 6', 'rental', 'planned'], ['19:30', '大阪晚餐 · 国産牛焼肉食べ放題 あぶりや鶴橋駅前店（已訂位）', 'aburiya', 'planned'],
      ['晚飯後', '經淡路島，視乎時間喺淡路服務區稍歇', 'awaji', 'candidate'],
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
    date: '2027-01-12', weekday: '二', title: '鳴門漩渦、四國水族館與道後溫泉', stayId: 'miyu', overnight: '道後御湯 Dogo Miyu', photo: 'dogo',
    color: '#ad5638',
    intro: '趁早上大潮睇鳴門漩渦，經宇多津去四國水族館，再到松山道後溫泉。由水族館去旅館車程估算約 1 小時 53 分鐘，揀包晚餐方案就要喺 19:00 前入住。',
    backup: '停航就先查渦之道開放情況，或者提早去水族館。遇上塞車就縮短參觀時間，預早通知旅館。',
    route: ['narutoHome', 'naruto', 'aquarium', 'miyu'],
    stops: [
      ['早上', '鳴門 Airbnb 退房、帶齊行李', 'narutoHome'],
      ['早上擬定', '鳴門漩渦（08:40 滿潮，船班待揀）', 'naruto', 'pending', '優先'],
      ['中午至下午', '四國水族館', 'aquarium', 'planned', '優先'],
      ['傍晚', '抵達道後溫泉，入住道後御湯 Dogo Miyu', 'miyu', 'chosen'],
      ['入住後', '道後溫泉街散步、浸溫泉', 'dogo'],
    ],
  },
  {
    date: '2027-01-13', weekday: '三', title: '晨早浸溫泉、透明獨木舟與高知美食', stayId: 'godValley', overnight: '高知 Airbnb · GOD VALLEY', photo: 'niyodo',
    color: '#6873a6',
    intro: '上午要到仁淀川划艇。想浸溫泉就早起，前一晚同旅館夾好早餐同退房安排。出發前再查山路積雪同封路。夜晚去高知市搵食，再返いの町小木屋。',
    backup: '遇上大風、河水上漲或積雪，先問中心會否出團。取消就按路況提早去高知市，留多啲時間食晚飯。',
    route: ['miyu', 'kayak', 'kochiCity', 'godValley'],
    extras: ['yakiniku', 'petits'],
    stops: [
      ['清早', '享受道後御湯房內露天風呂', 'miyu'],
      ['08:30 建議', '退房出發，預留山路、泊車及報到時間', 'miyu'],
      ['11:20', '仁淀川透明獨木舟（約 2 小時）', 'kayak', 'planned', '優先'],
      ['18:00–20:00', '留意 VAN Sky Sports 電話，核對翌日集合時間'],
      ['晚上', '高知美食', 'kochiCity'],
      ['晚飯後', '入住高知 Airbnb · GOD VALLEY 仁淀川小木屋（核對訂單日期）', 'godValley', 'chosen'],
    ],
  },
  {
    date: '2027-01-14', weekday: '四', title: '1,000 米滑翔傘與多肥西公園', overnight: '高松 Airbnb · 栗林のお宿', stayId: 'ritsurin', photo: 'oboke',
    color: '#a77928',
    intro: '由高知出發去德島縣三好市，挑戰 1,000 米雙人滑翔傘。飛完去高松多肥西公園影相，夜晚住栗林のお宿，租車要泊附近收費停車場。',
    backup: '如風勢或積雪令滑翔傘取消，就按路況直接去高松。落大雨可以略過公園，提早安排晚餐。',
    route: ['godValley', 'paraglide', 'tahi', 'ritsurin'],
    extras: ['olivebeef', 'shiki'],
    stops: [
      ['出發前', '高知 Airbnb 退房，核對集合點同路況', 'godValley'],
      ['集合待通知', 'VAN Sky Sports · 1,000 米雙人滑翔傘（同行時段 08:00–17:00）', 'paraglide', 'planned', '優先'],
      ['活動後', '多肥西公園影相（約 10 分鐘）', 'tahi'],
      ['晚上', '高松晚餐', null, 'pending'], ['住宿', '入住栗林のお宿 · 附近收費泊車', 'ritsurin', 'chosen'],
    ],
  },
  {
    date: '2027-01-15', weekday: '五', title: '小豆島全日自駕、渡輪去姬路', en: 'SHŌDOSHIMA TO HIMEJI', overnight: '', stayPlan: '姬路 Airbnb', photo: 'angel',
    color: '#795e90',
    intro: '由高松 Airbnb 退房後，帶車過海，趁退潮行天使之路。由福田港直接坐船去姬路，喺姬路住一晚。',
    backup: '強風停纜車時，保留島上室內景點並提早去福田港。錯過預定船班時先向船公司查 19:30 尾班車位及運航。兩班取消就向船公司確認可載車改道。',
    route: ['ritsurin', 'takaport', 'tonosho', 'angel', 'olive', 'yam', 'kanka', 'fukuda', 'himeport'],
    ferries: [['takaport', 'tonosho'], ['fukuda', 'himeport']],
    extras: ['islandlunch', 'islandlunch2', 'oden', 'oden2'],
    stops: [
      ['06:45 建議', '栗林のお宿退房、取車去高松港', 'ritsurin'], ['07:15 目標', '到汽車渡輪碼頭辦理上船手續', 'takaport'], ['08:02', '高松港汽車渡輪出發', 'takaport', 'pending', '優先'],
      ['09:02', '抵達土庄港', 'tonosho'], ['09:15–10:15', '天使之路', 'angel', 'planned', '優先'],
      ['10:40–11:45', '小豆島橄欖公園', 'olive'], ['12:00–13:00', '小豆島特色午餐', 'islandlunch', 'candidate'],
      ['13:15–14:00', '山六醬油（可選）', 'yam', 'candidate'], ['14:30–15:45', '寒霞溪纜車', 'kanka'],
      ['16:30', '抵達福田港', 'fukuda'], ['17:15', '汽車渡輪前往姬路', 'fukuda', 'pending', '優先'],
      ['18:55', '抵達姬路港', 'himeport'], ['晚上', '姬路晚餐', null, 'pending'],
    ],
  },
  {
    date: '2027-01-16', weekday: '六', title: '姬路城、田尻町還車與返香港', en: 'HIMEJI TO HONG KONG', overnight: '回港', photo: 'himeji',
    color: '#427e81',
    intro: '姬路城去田尻町門市估計約 2 小時 13 分鐘。14:30 還車後距離 17:20 起飛只剩 2 小時 50 分鐘，仲要轉去 T1。先問清楚接駁同可否提早還車。',
    backup: '排隊、雨雪或路況欠佳就喺姬路城外影相，預留補油、驗車、接駁同辦理登機時間。',
    route: ['himeji', 'rental'],
    stops: [
      ['08:00', '早餐、退房'], ['09:00–10:15', '姬路城參觀或外圍影相', 'himeji'],
      ['10:30', '出發去田尻町，途中按租車單補油'], ['14:30', 'Japan Rental Car 還車 · 歸還 BYD SEALION 6', 'rental', 'planned', '優先'],
      ['還車後', '前往關西機場 T1，直接辦理登機', 'kix'], ['17:20', 'UO899 起飛', 'kix', 'planned', '優先'],
      ['21:00', '抵達香港', 'hkg'],
    ],
  },
];

export const checklist = [
  ['car', '確認租車交收、BYD 雪胎、ETC 卡、渡輪許可及保障'],
  ['naruto-home-arrival', '核對鳴門 Airbnb 1 月 10–12 日訂單、夜間入住及泊車入口'],
  ['miyu-12', '確認道後御湯 1 月 12–13 日三人房、早晚餐及最遲入住時間'],
  ['god-valley-13', '核對高知 GOD VALLEY 1 月 13–14 日訂單日期及自助入住'],
  ['ritsurin-parking', '確認栗林のお宿附近過夜泊車及清晨出車，揀姬路住宿'],
  ['ferries', '兩程汽車渡輪車位及報到時間'],
  ['paraglide-14', '1/13 晚接聽 VAN 電話，核對翌日三人集合時間及天氣'],
  ['kayak-1120', '核對 1/13 11:20 透明獨木舟報到要求、三人分艇及山路路況'],
  ['museum', '大塚國際美術館門票'],
  ['cruise-aquarium-12', '核對 1/12 早上觀潮船班次、水族館開放時間及往道後車程'],
  ['ninja', '確認海膽火鍋訂位及忍里最遲入場時間'],
  ['rental-docs', '列印租車憑證，帶相片證件、駕照、國際駕駛許可證及按金卡，確認接駁'],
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
