import { trip, days, statuses, checklist, packing, phrases, expenses } from './data/trip.mjs';
import { categories, places } from './data/places.mjs';
import { flights, transport, emergency, keySources } from './data/reference.mjs';
import { icon, escape, ext, sourceLinks, heading, placeLink, directionLink, photo } from './ui.mjs';

const tick = '<span class="tick"></span>';
const dateShort = date => date.slice(5).replace('-', '/');
const badge = status => '<span class="badge ' + status + '">' + statuses[status] + '</span>';
const metric = (glyph, label, value) => '<div class="metric">' + icon(glyph) + '<div><small>' + label + '</small><strong>' + value + '</strong></div></div>';
const sectionTitle = (eyebrow, title, control = '') => '<div class="section-title"><div><div class="eyebrow">' + tick + eyebrow + '</div><h2>' + title + '</h2></div>' + control + '</div>';

export function home(photos, current) {
  const highlights = [
    { day: 3, image: 'iya', title: '祖谷秘境', tag: '德島・祖谷', text: '沿山路入溪谷，探訪傳統蔓橋。' },
    { day: 4, image: 'niyodo', title: '仁淀藍與道後私湯', tag: '高知・愛媛', text: '透明獨木舟遇上房內露天風呂。' },
    { day: 6, image: 'angel', title: '小豆島天使之路', tag: '香川・瀨戶內', text: '趁退潮行沙洲，再坐船去姬路。' },
  ];
  return `
    <div class="wrap">
      <section class="hero" aria-labelledby="home-title">
        <div class="hero-copy">
          <div class="eyebrow">${tick} 日本・四國 &nbsp; / &nbsp; JANUARY 2027</div>
          <h1 id="home-title"><span>Shikoku</span><span class="hero-line">Road Trip</span></h1>
          <p class="hero-zh">四國自駕之旅</p>
          <p class="hero-desc">由大阪出發，穿過鳴門海峽、祖谷山谷同仁淀川，浸一晚道後私湯，再經小豆島同姬路返關西機場。</p>
          <div class="hero-actions">
            <a class="button" href="#day${current ? '/' + current : ''}">${icon('calendar')} ${current ? '查看今日行程' : '探索每日行程'}</a>
            <a class="button ghost" href="#map">${icon('map')} 路線地圖</a>
          </div>
        </div>
        <figure class="hero-photo">
          ${photo(photos, 'oboke', '四國德島大步危峽，吉野川穿過山谷', { eager: true })}
          <span class="hero-kanji" lang="ja">大歩危峡</span>
          <figcaption><div><small>TOKUSHIMA, SHIKOKU</small><strong>大步危峽・吉野川</strong></div><a href="#credits">圖片來源</a></figcaption>
        </figure>
      </section>
      <section class="tripbar" aria-label="旅程資料">
        ${metric('calendar', '旅遊日期・7 日 6 夜', '2027.01.10–01.16')}
        ${metric('car', '自駕起點及終點', '大阪關西機場')}
        ${metric('people', '同行人數', '3 位成人')}
        ${metric('clock', '距離香港出發', '<span class="count-value" data-countdown></span>')}
      </section>
      <section class="section">
        ${sectionTitle('TRIP HIGHLIGHTS', '沿路風景', '<a class="button ghost" href="#explore/activities">戶外活動</a>')}
        <div class="feature-grid">${highlights.map(x => `
          <a class="feature" href="#day/${x.day}">
            ${photo(photos, x.image, x.title)}
            <div class="feature-copy"><small>DAY ${x.day} · ${x.tag}</small><h3>${x.title}</h3><p>${x.text}</p></div>
          </a>`).join('')}</div>
      </section>
    </div>
    <section class="route-band"><div class="wrap section">
      ${sectionTitle('THE ROUTE', '七日自駕路線', '<a class="button ghost" href="#map">開啟互動地圖</a>')}
      <div class="overview-grid">
        <div class="day-index">${days.map((day, i) => `<a class="day-link" href="#day/${i + 1}">
          <time datetime="${day.date}">${dateShort(day.date)}（${day.weekday}）</time>
          <span><strong>${day.title}${current === i + 1 ? ' · 今日' : ''}</strong><small>${day.overnight}</small></span><span class="dot" style="--c:${day.color}"></span>
        </a>`).join('')}</div>
        <div><div class="map-frame compact-map" id="trip-map" aria-label="四國自駕路線總覽"></div>
        <p class="map-key"><span class="dash"></span> 汽車渡輪 · 參考路線</p></div>
      </div>
    </div></section>`;
}

export function itinerary(dayNumber, current, photos, routes) {
  const day = days[dayNumber - 1];
  const legs = routes.filter(r => r.day === dayNumber);
  const legList = legs.flatMap(r => r.legs.map((leg, i) => {
    const [first, next] = r.ids.slice(i, i + 2);
    return `<li>${escape(places[first].name)} → ${escape(places[next].name)}<br><strong>${leg.km} km・約 ${leg.minute} 分鐘</strong></li>`;
  })).join('');
  return `<div class="wrap page-body">
    ${heading('DAILY ITINERARY', '每日行程', '行程時間用日本時間，香港起飛及抵港以香港時間表示。')}
    <nav class="daily-tabs" aria-label="按日期切換">${days.map((item, i) => `
      <a href="#day/${i + 1}" ${i + 1 === dayNumber ? 'aria-current="true"' : ''} data-today="${i + 1 === current}">
        <strong>Day ${i + 1}</strong><small>${dateShort(item.date)}（${item.weekday}）</small>
      </a>`).join('')}</nav>
    <section class="day-banner">
      <div><div class="eyebrow">DAY ${dayNumber} &nbsp; / &nbsp; ${dateShort(day.date)}（${day.weekday}）${current === dayNumber ? ' · 今日' : ''}</div>
      <h2>${day.title}</h2><p>${day.intro}</p></div>
      ${photo(photos, day.photo, day.title, { eager: true })}
    </section>
    <div class="itinerary-grid">
      <ol class="timeline" aria-label="行程時間軸">${day.stops.map(([time, title, id, status, priority]) => `
        <li class="stop">
          <span class="stop-time">${time}</span>
          <div class="stop-card">
            <h3>${title}</h3>
            ${status ? badge(status) : ''} ${priority ? '<span class="badge">' + priority + '</span>' : ''}
            ${id ? '<p>' + placeLink(id, '地點及實用資料') + '</p>' : ''}
          </div>
        </li>`).join('')}</ol>
      <aside class="aside">
        <div><h3>${icon('car')} 自駕約 ${day.km} km</h3><p>原行程純駕駛 ${day.drive}，未計休息及塞車。</p></div>
        ${legList ? '<details><summary>分段行車估算</summary><ul class="source-list leg-list">' + legList + '</ul><p>OSRM／OpenStreetMap 12 月 12 日估算。不含實時交通、封路同泊車。與原行程總計的路線設定可能有差異。</p></details>' : ''}
        <div><h3>${icon('bed')} ${day.overnight}</h3></div>
        <hr><div><h3>${icon('cloud')} 天氣後備</h3><p>${day.backup}</p></div>
        <a class="button ghost" href="#map/${dayNumber}">${icon('map')} 查看當日地圖</a>
      </aside>
    </div></div>`;
}

export const directoryTabs = { food: '美食', stays: '酒店及溫泉', activities: '戶外活動' };
const directoryTypes = { food: 'food', stays: 'stay', activities: 'activity' };
const directoryIntro = {
  food: '跟住路線食德島拉麵、祖谷蕎麥麵、土佐赤牛同小豆島鄉土料理。餐廳按當日供應及訂位再定。',
  stays: '六晚住宿安排，中心一晚留俾道後御湯。房型及一泊兩食要按各自訂房記錄確認。',
  activities: '出發前核對冬季營運、集合點及風浪。未取得可用名額的活動保留待確認標示。',
};

export function placeCard(photos, id, saved) {
  const p = places[id];
  return `<article class="place-card">
    ${photo(photos, p.photo, p.name)}
    <div class="place-card-body">
      <div class="place-meta">${badge(p.status ?? 'planned')}${favoriteButton(id, saved)}</div>
      <h3>${escape(p.name)}</h3>
      <p>${escape(p.description)}</p>
      ${p.price ? '<p>' + escape(p.price) + '</p>' : ''}
      <div class="place-actions">${placeLink(id)} ${directionLink(id, '導航')}</div>
    </div>
  </article>`;
}

export function favoriteButton(id, saved) {
  const active = saved.includes(id);
  return `<button type="button" class="round" data-favorite="${id}" aria-label="收藏 ${escape(places[id].name)}" aria-pressed="${active}">${icon('heart')}</button>`;
}

export function directory(tab, photos, saved) {
  return `<div class="wrap page-body">
    ${heading('EXPLORE', directoryTabs[tab], directoryIntro[tab])}
    <nav class="chip-row" aria-label="旅遊主題">${Object.entries(directoryTabs).map(([key, name]) => `<a class="chip" href="#explore/${key}" ${tab === key ? 'aria-current="true"' : ''}>${name}</a>`).join('')}</nav>
    <div class="directory">${Object.keys(places).filter(id => places[id].type === directoryTypes[tab]).map(id => placeCard(photos, id, saved)).join('')}</div>
  </div>`;
}

export function placeDetails(id, photos, saved) {
  const p = places[id];
  const details = { address: '日本地址', hours: '營業／入住', duration: '逗留時間', price: '參考收費', parking: '泊車', reservation: '預約', weather: '天氣及後備', mapcode: 'MapCode' };
  return `
    ${photos[p.photo] ? '<figure class="dialog-figure">' + photo(photos, p.photo, p.name, { eager: true }) + '</figure>' : ''}
    <div class="dialog-body">
      ${badge(p.status ?? 'planned')} <span class="badge">${categories[p.type]}</span>
      <h2 id="place-title">${escape(p.name)}</h2>
      <p class="subtext" lang="ja">${escape(p.ja)}</p>
      <p>${escape(p.description)}</p>
      <dl class="details">${Object.entries(details).filter(([key]) => p[key]).map(([key, label]) => '<div><dt>' + label + '</dt><dd>' + escape(p[key]) + '</dd></div>').join('')}</dl>
      <div class="place-actions">${directionLink(id)}${favoriteButton(id, saved)}</div>
      ${p.official ? '<p class="subtext photo-credit">資料核對 ' + trip.checked + '</p><ul class="source-list">' + sourceLinks([['官方資料', p.official], ...(p.links ?? [])]) + '</ul>' : '<p class="subtext photo-credit">詳細資料待核對。</p>'}
    </div>`;
}

export function transportView() {
  const ferryCards = ['takaport', 'fukuda'].map(id => {
    const p = places[id];
    return `<section class="data-panel"><h2>${p.name}</h2><p>${p.description}</p><p>${p.reservation}</p>
      <div class="place-actions">${directionLink(id)} ${ext('官方班次及票價', p.official, 'button ghost')}${ext('預約車位', p.links[0][1], 'button ghost')}</div></section>`;
  }).join('');
  return `<div class="wrap page-body">
    ${heading('GETTING AROUND', '交通安排', '關西機場取還車，連接兩段汽車渡輪。實際班次、櫃位、車位及道路管制按當日資料。')}
    <div class="panels">${flights.map(f => `<section class="data-panel">
      <div class="eyebrow">${f.code} · ${f.date}</div>
      <div class="flight"><div><strong>${f.depart}</strong><p>${f.origin}</p></div>${icon('plane')}<div><strong>${f.arrive}</strong><p>${f.destination}</p></div></div>
      <p class="subtext">各地當地時間，請核對電子機票及航廈。</p>
      ${ext('香港快運航班狀態', 'https://irop.hkexpress.com/en-us/flight-status')}
    </section>`).join('')}</div>
    <div class="panels">${ferryCards}</div>
    <div class="panels">${transport.map(p => `<section class="data-panel"><h2>${p.title}</h2><p>${p.text}</p><ul class="source-list">${sourceLinks(p.links)}</ul></section>`).join('')}</div>
    <section class="data-panel">
      <h2>每日駕駛距離</h2><div class="table-scroll"><table><thead><tr><th scope="col">日期</th><th scope="col">陸路距離</th><th scope="col">原行程車程</th></tr></thead>
      <tbody>${days.map((d, i) => `<tr><th scope="row"><a href="#day/${i + 1}">Day ${i + 1} · ${dateShort(d.date)}</a></th><td>${d.km} km</td><td>${d.drive}</td></tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">合計</th><td>約 933 km</td><td>約 16 小時</td></tr></tfoot></table></div>
      <p class="subtext">來自原行程估算，未計塞車、休息、祖谷額外路段、冬季繞路及酒店附近交通。Day 7 姬路城至關西機場約 149 km、2 小時 21 分。</p>
    </section>
  </div>`;
}

const expenseStatus = { estimate: '估算', confirmed: '已確認', paid: '已付款' };
export function budgetView(budget) {
  return `<div class="wrap page-body">
    ${heading('TRIP BUDGET', '旅費計算器', '輸入各項三人合計開支，按付款狀態標記。資料只儲存在目前瀏覽器。')}
    <div class="budget-top">
      <section class="data-panel"><h2>總預算</h2><div class="money" data-money="total-hkd"></div><p data-money="total-jpy"></p></section>
      <section class="data-panel"><h2>3 人平均</h2><div class="money" data-money="average-hkd"></div><p data-money="average-jpy"></p></section>
    </div>
    <section class="data-panel">
      <h2>換算匯率</h2>
      <label for="rate">1 日圓 = 港幣</label>
      <div class="rate-input"><input id="rate" name="rate" type="number" min="0" step="0.00001" inputmode="decimal" placeholder="輸入你嘅匯率" value="${escape(budget.rate)}"></div>
      <p class="subtext" id="rate-note">用換錢或信用卡實際匯率。填好後即可換算兩種貨幣。</p>
    </section>
    <div class="budget-statuses">${['paid', 'confirmed', 'estimate'].map(status => `
      <section class="data-panel"><h3>${expenseStatus[status]}</h3><div class="money" data-money="${status}-hkd"></div><small data-money="${status}-jpy"></small></section>`).join('')}</div>
    <section class="data-panel">
      <h2>開支明細</h2>
      <div class="budget-rows">${expenses.map((name, i) => {
        const row = budget.rows[i];
        return `<div class="budget-row">
          <label for="expense-${i}">${name}</label>
          <input type="number" id="expense-${i}" inputmode="decimal" min="0" step="0.01" data-expense="${i}" data-field="amount" value="${escape(row?.amount)}" placeholder="金額">
          <select aria-label="${name} 貨幣" data-expense="${i}" data-field="currency">${['JPY', 'HKD'].map(c => '<option ' + (c === row?.currency ? 'selected' : '') + '>' + c + '</option>').join('')}</select>
          <select aria-label="${name} 狀態" data-expense="${i}" data-field="status">${Object.entries(expenseStatus).map(([k, v]) => '<option value="' + k + '" ' + (k === row?.status ? 'selected' : '') + '>' + v + '</option>').join('')}</select>
        </div>`;
      }).join('')}</div>
    </section></div>`;
}

const listChecks = (list, group, checked) => list.map(([id, label]) => `
  <label class="check"><input type="checkbox" data-check-group="${group}" data-check-id="${id}" ${checked.includes(id) ? 'checked' : ''}><span>${label}</span></label>`).join('');

export const toolTabs = { checklist: '出發準備', packing: '行李', saved: '收藏', help: '緊急及日文' };
export function toolsView(tab, state, photos) {
  const content = {
    checklist: `<section class="data-panel"><h2>出發前 Checklist</h2><p data-check-count="checklist"></p><progress class="progress" data-check-progress="checklist" aria-label="出發前準備進度" max="${checklist.length}"></progress><div class="checks">${listChecks(checklist, 'checklist', state.checklist)}</div></section>
      <section class="data-panel"><h2>離線瀏覽同主畫面</h2><p id="offline-status">正在檢查離線資料…</p>
      <p>連線時先開啟一次，待顯示可離線使用。離線可睇行程、已儲存照片及路線圖；Google Maps、官網及電話通話需要各自的網絡服務。</p>
      <p>iPhone Safari 開啟分享選單，再揀「加入主畫面」。Android Chrome 用瀏覽器選單安裝，或按下方按鈕。</p>
      <div class="place-actions"><button type="button" class="button ghost" id="install-app" hidden>加入主畫面</button></div></section>`,
    packing: `<section class="data-panel wide"><h2>行李清單</h2><p data-check-count="packing"></p><progress class="progress" data-check-progress="packing" aria-label="行李清單進度" max="${packing.length}"></progress><div class="checks">${listChecks(packing, 'packing', state.packing)}</div></section>`,
    saved: `<div class="wide" id="favorites-panel">${favoritesPanel(state.saved, photos)}</div>`,
    help: `<section class="data-panel"><h2>日本緊急聯絡</h2><div class="details">${emergency.map(([label, number, href]) => `<div><strong>${label}</strong><a href="${href}">${number}</a></div>`).join('')}</div>
      <p>${ext('JNTO 旅客支援資料', 'https://www.japan.travel/hk/plan/hotline/')}</p></section>
      <section class="data-panel"><h2>日文旅遊用語</h2><ul class="phrase-list">${phrases.map(([ja, zh, romaji]) => `<li><strong lang="ja">${ja}</strong><span>${zh}</span><small>${romaji}</small></li>`).join('')}</ul></section>`,
  };
  return `<div class="wrap page-body">
    ${heading('TRAVEL KIT', '實用工具', 'Checklist、行李及收藏會儲喺目前瀏覽器，各人各自使用。')}
    <nav class="chip-row" aria-label="實用工具">${Object.entries(toolTabs).map(([key, name]) => `<a class="chip" href="#tools/${key}" ${tab === key ? 'aria-current="true"' : ''}>${name}</a>`).join('')}</nav>
    <div class="tools-grid">${content[tab]}</div>
    <div class="place-actions"><a class="button ghost" href="#transport">${icon('car')} 交通安排</a><a class="button ghost" href="#explore/food">${icon('food')} 美食、酒店及活動</a></div>
  </div>`;
}

export function favoritesPanel(saved, photos) {
  return saved.length ? '<div class="directory">' + saved.map(id => placeCard(photos, id, saved)).join('') + '</div>'
    : '<section class="data-panel"><h2>暫時未有收藏</h2><p>打開地點詳情，撳心形掣收藏。</p><div class="place-actions"><a class="button ghost" href="#map">找地點</a></div></section>';
}

export function credits(photos) {
  return `<div class="wrap page-body">
    ${heading('TRAVEL SOURCES', '資料及圖片來源', '原行程及最新官方查核日期 2026 年 12 月 12 日。官方公布的營業安排與個人預約分開記錄。')}
    <div class="panels">
      <section class="data-panel"><h2>行程核實</h2>
        <ul class="source-list">${sourceLinks([['共享行程｜四國＋大阪 7 日 6 夜', trip.source], ...keySources, ['道路分段估算｜FOSSGIS OSRM', 'https://routing.openstreetmap.de/'], ['OpenStreetMap 資料授權', 'https://www.openstreetmap.org/copyright']])}</ul>
      </section>
      <section class="data-panel"><h2>照片授權</h2>
        <ul class="source-list">${Object.values(photos).map(p => `<li class="photo-credit">${ext(p.title, p.source)}<small>${escape(p.credit)} · ${ext(p.license, p.licenseUrl)} · 轉為 WebP，介面按版面裁切顯示。</small></li>`).join('')}</ul>
      </section>
    </div>
  </div>`;
}
