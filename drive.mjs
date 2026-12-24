import {days} from './data/trip.mjs';
import {places} from './data/places.mjs';
import {parking} from './data/parking.mjs';
import {mapsDirections} from './logic.mjs';
import {escape, ext, icon} from './ui.mjs';

// Use the itinerary route order and its road estimates. Unmeasured legs show time budgets.
const plans = [
  ['田尻町 → 鶴橋 → 鳴門','18:00 取車，19:30 已訂燒肉。晚飯後按分段車程推算，連休息約 00:15 先到鳴門。',[
    ['18:30','鶴橋燒肉','19:20 前泊好車，遲出發就聯絡餐廳。'],
    ['21:30','淡路 SA','短休 15 分鐘，預計 22:55 到。'],
    ['約 23:10','鳴門民宿','提前確認深夜入住。']]],
  ['鳴門 → 淡路島 → 鳴門','先睇美術館，再過橋食海膽。最遲 15:00 離開餐廳。',[
    ['09:00','大塚國際美術館','09:30 開館。'],
    ['12:15','うずの丘海膽火鍋','候選餐廳，預計 12:45 到。',30],
    ['14:15','二次元之森・忍里','15:05 泊車，15:20 入場。',50],
    ['19:45','返回鳴門民宿','預計 21:00 前後返到。']]],
  ['鳴門 → 宇多津 → 道後','08:20 到港，首選 09:00 觀潮船。13:50 離開水族館，目標 16:00 入住。',[
    ['08:00','鳴門漩渦','08:20 前到港買飛。'],
    ['09:40','四國水族館','車程未計途中烏冬午餐，11:50 目標入館。'],
    ['13:50','大和屋別荘「梅」','道後溫泉街步行即可。']]],
  ['道後 → 仁淀川 → 高知','08:30 準時開車，10:45 報到。18:00–20:00 留意滑翔傘教練來電。',[
    ['08:30','仁淀川透明獨木舟','山路預留 2 小時 15 分鐘，遇雪先查管制。',135],
    ['14:45','GOD VALLEY','先去小木屋放行李，15:40 入住待確認。',55],
    ['16:15','高知・弘人市場','預留 45 分鐘，泊好車再行帶屋町。',45],
    ['19:45','返回小木屋','夜晚預留 45 分鐘返去。']]],
  ['高知 → 三好 → 高松','暫按 09:30 集合推算。收到教練通知後，按實際時間倒推 2 小時 15 分鐘出發。',[
    ['暫定 07:15','VAN 滑翔傘','預計 09:00 到俱樂部。'],
    ['14:30','多肥西公園','影相約 10 分鐘，可跳過。'],
    ['16:10','高松・栗林のお宿附近','翌朝 06:45 要開車。里程以栗林公園北口站估算。']]],
  ['高松 → 小豆島 → 姬路','兩程都帶車上船。07:10 到高松港，16:10 到福田港。先確認租車准上船同預約車位。',[
    ['06:45','高松港','由栗林公園北口站一帶出發。'],
    ['08:02','土庄港','09:02 抵達，預約待確認。',60],
    ['09:02 落船後','天使之路','09:20 到，10:15 離開。'],
    ['10:15','小豆島橄欖公園','留到 12:40，連午餐。'],
    ['12:40','山六醬油','可略過。'],
    ['13:35','寒霞溪纜車','14:05 到山麓。'],
    ['15:20','福田港','16:10 到港。'],
    ['17:15','姬路港','18:55 抵達，預約待確認。',100],
    ['18:55 落船後','姬路站晚餐','按餐廳及住宿位置決定。',35]]],
  ['姬路 → 田尻町 → 關西機場','最遲 10:30 離開姬路。原訂 14:30 還車，提早至 13:45 須門市同意。17:20 起飛。',[
    ['08:00','姬路城','住宿未定，按實際位置調整出發時間。',20],
    ['10:20','田尻町還車','車程未計午餐、補油、塞車及轉乘。']]]
];
const duration = n => n<60 ? n+' 分鐘' : Math.floor(n/60)+' 小時'+(n%60?' '+n%60+' 分':'');
const searchURL = q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
const timesLink = s=>s?.startsWith('https://times-info.net/');
function target(id) {
  const p=parking[id], place=places[id];
  if(p?.private||p?.search||id==='lodging')return '';
  return p?.query || place?.nav || (place?.address ? place.ja+' '+place.address : p?.name || place?.ja);
}
function parkingInfo(id,from) {
  const p=parking[id], place=places[id];
  const destination=target(id);
  const origin=target(from);
  const preview=origin && destination ? ext('預覽路線 ↗',mapsDirections(destination)+'&origin='+encodeURIComponent(origin)) : '';
  const official=p.source || place?.official;
  const action=p.private ? ext('開啟 Airbnb 行程','https://www.airbnb.com/trips','button')
    : p.search ? ext('搵附近車位',searchURL(p.search),'button')
    : ext((p.boarding?'去候船區':p.returnCar?'去還車':'導航去泊車')+' ↗',mapsDirections(destination),'button');
  const alt=p.alt;
  const extra=alt ? '<div class="drive-alt"><strong>'+(p.returnCar?'補油':'後備')+' · '+escape(alt.name)+'</strong><p>'+escape(alt.fee)+'</p>'+
    ext(p.returnCar?'去油站 ↗':'後備導航 ↗',mapsDirections(alt.query||alt.name),'button ghost')+
    (alt.source?ext('查看資料 ↗',alt.source):'')+'</div>' : '';
  const source=official&&!p.private ? ext(p.boarding?'預約車位 ↗':timesLink(official)?'收費及空位 ↗':'查看資料 ↗',official):'';
  return '<div class="drive-parking"><div class="drive-spot"><b>'+(p.boarding?'船':p.returnCar?'還':'P')+'</b><strong>'+escape(p.name)+'</strong></div>'+
    '<div class="drive-fee">'+escape(p.fee)+'</div><p>'+escape(p.note)+'</p>'+
    '<div class="drive-controls">'+action+preview+source+(p.live?ext('查空位 ↗',p.live):'')+'</div>'+extra+'</div>';
}

export function driveRows(n,routes) {
  const day=days[n-1];
  const ids=day.route.slice();
  if(n===6)ids.push('station');
  if(n===7)ids.unshift('lodging');
  return plans[n-1][2].map(([time,name,note,allowance],i)=>{
    const from=ids[i], id=ids[i+1];
    const ferry=day.ferries?.some(([a,b])=>a===from && b===id);
    const route=routes.find(r=>r.day===n && r.ids.some((a,j)=>a===from && r.ids[j+1]===id));
    const leg=route?.legs[route.ids.indexOf(from)];
    const minutes=!leg?.timeNote && leg?.minute;
    const length=leg?leg.km+' km · ':'';
    const measure=ferry?'船程 '+duration(allowance):length+(minutes?'約 '+duration(minutes):allowance?'預留 '+duration(allowance):'按導航');
    return {id,from,time,name,note,ferry,measure,km:leg?.km};
  });
}

export function drive(n,today,routes){
  const [title,tip]=plans[n-1], rows=driveRows(n,routes);
  const known=rows.filter(r=>r.km!=null);
  const missing=rows.filter(r=>!r.ferry && r.km==null).length;
  const total=known.reduce((a,r)=>a+r.km,0).toFixed(1);
  const tabs=days.map(({date,weekday},i)=>'<a href="#drive/'+(i+1)+'" '+(i+1===n?'aria-current="page"':'')+'><span>'+date.slice(8)+'</span><small>'+(today===i+1?'今':weekday)+'</small></a>').join('');
  const list=rows.map(({id,from:originId,time,name,note,ferry,measure},i)=>{
    const from=rows[i-1]?.name || (n===7?'姬路住宿':places[days[n-1].route[0]].name);
    const body=ferry ? '<div class="drive-controls">'+ext('班次及票價 ↗',places[id].official,'button ghost')+'</div>' : parkingInfo(id,originId);
    return '<details class="drive-stop'+(ferry?' sailing':'')+'" '+(!i?'open':'')+'><summary><span class="drive-index">'+String(i+1).padStart(2,'0')+'</span><span class="drive-target"><small>'+escape(time)+' · '+(ferry?'開船':'出發')+'</small><strong>'+escape(name)+'</strong></span><span class="drive-length">'+escape(measure)+'</span></summary>'+
      '<div class="drive-body"><div class="drive-from">由'+escape(from)+(ferry?'乘船':'出發')+'。'+escape(note)+'</div>'+body+'</div></details>';
  }).join('');
  return `<div class="wrap page-body drive">
    <header><div><div class="eyebrow">JAN 2027 · DAY ${n}</div><h1>自駕路線</h1></div>
    <a class="button ghost" href="#map/${n}">${icon('map')} 當日地圖</a></header>
    <nav class="drive-days" aria-label="一月自駕日期">${tabs}</nav>
    <section class="drive-summary"><h2>${title}</h2><p>${tip}</p></section>
    <div class="drive-layout"><section><div class="drive-meta"><strong>${known.length?(missing?'已計 '+total+' km（欠 '+missing+' 段）':'約 '+total+' km'):'距離待確認'}</strong><span>撳路段睇泊車及導航</span></div>
    ${list}
    <div class="drive-foot"><a href="#day/${n}">當日行程</a><a href="#transport">租車及船期</a>${n<7?'<a href="#drive/'+(n+1)+'">下一日 →</a>':''}</div></section>
    <aside><div class="drive-help"><h3>${icon('car')} BYD SEALION 6 AWD</h3>
    <p>長 4.775 m · 闊 1.89 m · 高 1.67 m<br>車重 2.1 t，避開限重 2 t 或限闊 1.85 m 嘅車場。取車後按實車同入口標示核對。</p>
    ${ext('日本版規格 ↗','https://www.byd.com/jp/news/2026_0401')}</div>
    <div class="drive-help"><h3>出發前</h3><p>按日本時間。里程同車程沿用原行程估算，未計泊車、即時路況、渡輪同未有里程嘅路段。「預留」包括行程緩衝。</p>
    <p>導航由目前位置出發，預覽用上一站作起點。收費及車位按現場為準，空位請查營運商。停好車先操作，或交畀乘客。</p>
    ${ext('高速路況 ↗','https://ihighway.jp/')} · ${ext('冬季管制 ↗','https://www.w-nexco.co.jp/safety_drive/snow/')}</div></aside></div>
    </div>`;
}
