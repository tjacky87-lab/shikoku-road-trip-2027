import {members,validRecord,rateId} from './ledger.mjs';
import {createChannel,inviteKey,validKey,connect,newer,types,statuses,limits,validEntry} from './board-sync.mjs';
import {escape,ext,icon,heading} from './ui.mjs';
import {mapsDirections} from './logic.mjs';
import {days} from './data/trip.mjs';
import {places} from './data/places.mjs';

const prefix='shikoku.ideas.v1.';
const read=k=>{try{return localStorage.getItem(prefix+k)}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(prefix+k,v);return true}catch{return false}};
const dayName=n=>'Day '+n+' · '+days[n-1].date.slice(5).replace('-','/');
const allowed=(day,type)=>type!=='stay'||(day>=1&&day<days.length&&!days[day-1].stayId);
const options=(dict,chosen)=>Object.entries(dict).map(([k,v])=>'<option value="'+k+'" '+(k==chosen?'selected':'')+'>'+v+'</option>').join('');
const entries=new Map();
let channel,room,online=0,network,loading=false,shared=false,notify,storeOK=true;
const pending=()=>[...entries.values()].filter(r=>r.dirty).map(r=>r.event);
const ordered=()=>[...entries.values()].filter(r=>r.entry && !r.entry.kind).sort((a,b)=>a.entry.day-b.entry.day||b.event.created_at-a.event.created_at);
const rowKey=id=>channel.pubkey+'.'+id;

function record(row,dirty) {
  const saved=write(rowKey(row.id), JSON.stringify({event:row.event,dirty}));
  if(!saved)storeOK=false;
  entries.set(row.id,{...row,dirty});
  refreshPanels();
}
function receive(row) {
  const old=entries.get(row.id);
  if(old?.event.id===row.event.id) {
    if(old.dirty)record(row,false);
  } else if(newer(row.event,old?.event)) {
    if(old?.dirty)notify('同一項紀錄有另一個版本，請核對最新內容。');
    record(row,false);
  }
}
function sync() {
  network?.close(); online=0;
  loading=shared && navigator.onLine;
  refreshPanels();
  if(!loading)return;
  network=connect(channel,{
    receive, pending,
    ack(ref){for(const row of entries.values())if(row.dirty && row.event.id===ref)record(row,false)},
    status(count){loading=false;online=count;refreshStatus()},
  });
}
function situation() {
  const count=pending().length;
  if(!storeOK)return '瀏覽器未能保存，請先備份';
  if(!shared)return '個人草稿 · 只存此瀏覽器';
  if(!online)return (loading?'連線中':'未連線')+(count?' · '+count+' 項待傳送':' · 顯示本機資料');
  return count?'已連線 · '+count+' 項待傳送':'已連線 · 暫無待傳送項目';
}
function refreshStatus(){
  for(const el of document.querySelectorAll('[data-sync-state]'))el.textContent=situation();
}
function refreshPanels(){
  for(const el of document.querySelectorAll('[data-idea-list]'))el.innerHTML=list(+el.dataset.day,el.dataset.type,el.hasAttribute('data-preview'));
  for(const el of document.querySelectorAll('[data-overnight]'))el.textContent=overnight(+el.dataset.overnight);
  for(const el of document.querySelectorAll('[data-guide]'))el.innerHTML=guideRows(el.dataset.guide);
  refreshStatus();
  document.dispatchEvent(new Event('notebook-change'));
}

export const inGroup=()=>shared;
export function groupLedger(){
  const rows=[...entries.values()].filter(r=>r.entry?.kind==='expense').sort((a,b)=>b.event.created_at-a.event.created_at || a.id.localeCompare(b.id));
  const rateRow=entries.get(rateId);
  return {rows,rate:rateRow?.entry?.rate||'',rateRow};
}
export async function updateGroup(id,entry,version){
  if(!shared || !storeOK)throw Error('未能寫入同行帳簿，請檢查瀏覽器儲存設定。');
  if(entry!==null && !validRecord(id,entry))throw Error('請核對金額、幣別同付款人。');
  const assertCurrent=()=>{
    const current=entries.get(id);
    if(current?.event.id!==version || (current?.entry && !current.entry.kind))
      throw Error('呢筆紀錄已更新，請關閉再睇最新版本。');
  };
  assertCurrent();
  const event=await channel.seal(id,entry,entries.get(id)?.event);
  assertCurrent();
  record({entry,event,id},true);
  network?.publish(event);
  if(!storeOK)throw Error('本機儲存空間不足，請先匯出備份。');
}
export const syncLabel=()=>situation();
export const groupVersion=id=>entries.get(id)?.event.id;

export function overnight(day){
  const names=ordered().filter(r=>r.entry.day===day && r.entry.type==='stay' && r.entry.status==='confirmed').map(r=>r.entry.name);
  return days[day-1].overnight || names.join(' ／ ') || (days[day-1].stayPlan ? days[day-1].stayPlan+'（房源待揀）' : '住宿待填');
}
export function ideaDirections(x){
  // Use the venue's Japanese address for known translated entries without changing the shared notebook.
  const match=x.day===4 && x.name===places.kayak.name && x.address.includes('長谷') ? places.kayak
    : x.day===5 && x.name==='1000m滑翔' && x.address.includes('1035-2') ? places.paraglide : null;
  return mapsDirections(match ? match.ja+' '+match.address : x.name+' '+(x.address||'日本'));
}
function card({entry:x,id,dirty}){
  const dest=ideaDirections(x);
  return `<article class="idea-item">
    <div class="idea-label">${icon(x.type==='stay'?'bed':x.type==='food'?'food':'pin')} ${types[x.type]} <span class="badge ${x.status}">${x.type==='stay' && days[x.day-1].stayId?'舊提議':statuses[x.status]}</span>
    ${dirty&&shared?'<small>待傳送</small>':''}</div>
    <h3>${escape(x.name)}</h3>
    <p>${[x.time,x.cost,x.address].filter(Boolean).map(escape).join(' · ')}</p>
    ${x.note?'<p class="idea-note">'+escape(x.note)+'</p>':''}
    <div class="idea-links">${x.author?'<small>'+escape(x.author)+' 提議</small>':''}
    ${ext('導航',dest)} ${x.url?ext('參考連結',x.url):''}
    <button type="button" class="text-button" data-edit="${id}">編輯</button>
    <button type="button" class="text-button" data-remove="${id}">移除</button></div>
  </article>`;
}
export function confirmedIdeas(day){
  return ordered().map(row=>row.entry).filter(x=>x.day===day && x.status==='confirmed' && allowed(day,x.type));
}
function list(day,type,preview=false){
  const selected=ordered().filter(({entry:x})=>x.day===day && (!type||type===x.type) && !(preview && x.status==='confirmed' && allowed(day,x.type)));
  const stayId=days[day-1].stayId;
  const booked=stayId&&(!type||type==='stay');
  const pendingDate=booked && places[stayId].status==='pending';
  const empty=preview && confirmedIdeas(day).length?'已確認項目見下方時間軸。':type==='stay'?'住宿待填':type==='food'?'餐廳待填':days[day-1].stayPlan?'一齊揀'+escape(days[day-1].stayPlan)+'，記得睇三人床位同泊車安排。':'未有建議，搵到合心水嘅地方就加落嚟。';
  return (booked?`<div class="stay-row">${icon('bed')} <button class="text-button" data-place="${stayId}">${escape(places[stayId].name)}</button> <span class="badge ${pendingDate?'pending':'confirmed'}">${pendingDate?'改期待確認':days[day-2]?.stayId===stayId?'續住':'入住'}</span> ${ext(places[stayId].linkLabel || 'Airbnb 房源',places[stayId].official)}</div>`:'')+
    (selected.map(row=>preview?`<div class="day-choice"><span class="badge">${row.entry.type==='stay' && stayId?'舊提議':statuses[row.entry.status]}</span> <strong>${escape(row.entry.name)}</strong> ${escape(row.entry.time)} ${ext('導航',ideaDirections(row.entry))}</div>`:card(row)).join('')||(!booked?'<p class="idea-empty">'+empty+'</p>':''));
}
const addButton=(day,type,label)=>'<button class="button ghost" type="button" data-add="'+type+'" data-day="'+day+'">＋ '+label+'</button>';
function group(day,type='',compact=false){
  const d=days[day-1];
  return `<section class="idea-group">
    ${compact?'':'<div class="idea-heading"><a href="#day/'+day+'">'+dayName(day)+'</a><span>'+d.title+'</span></div>'}
    <div data-idea-list data-day="${day}" data-type="${type}">${list(day,type)}</div>
    <div class="idea-actions">
      ${!type||type==='food'?addButton(day,'food','餐廳'):''}
      ${(!type||type==='stay')&&allowed(day,'stay')?addButton(day,'stay','住宿'):''}
      ${!type?addButton(day,'activity','其他建議'):''}
    </div>
  </section>`;
}
export function dayPanel(day) {
  return `<section class="day-ideas"><div class="idea-heading"><strong>同行提議</strong><a href="#plan/${day}">編輯 Day ${day} ↗</a></div><small data-sync-state>${situation()}</small><div data-idea-list data-day="${day}" data-type="" data-preview>${list(day,'',true)}</div></section>`;
}
function guideRows(type) {
  const chosen=ordered().filter(({entry:x})=>x.type===type && x.status==='confirmed' && !(type==='stay' && days[x.day-1].stayId));
  const summary=({entry:x})=>`<div class="guide-line"><a href="#plan/${x.day}">${dayName(x.day)}</a><div><strong>${escape(x.name)}</strong>
    <small>${[x.time,x.cost,x.address].filter(Boolean).map(escape).join(' · ')}</small></div>
    ${ext('導航',ideaDirections(x))}</div>`;
  if(type!=='stay')return chosen.length?'<section class="picks"><h2>同行已選</h2>'+chosen.map(summary).join('')+'</section>':'';
  const remaining=days.slice(0,-1).map((d,i)=>i+1).filter(n=>!days[n-1].stayId&&!chosen.some(r=>r.entry.day===n));
  const stays=days.flatMap((d,i)=>{
    const id=d.stayId;
    if(!id || days[i-1]?.stayId===id)return [];
    let end=i+1;
    while(days[end]?.stayId===id)end++;
    const stay=places[id];
    const date=n=>Number(days[n].date.slice(-2));
    const nights=end-i;
    const dates=days.slice(i,end+1).map((_,j)=>date(i+j)+' 日'+(j===0?'入住':j===nights?'退房':'續住')).join('，');
    return [`<div class="stay-feature" data-stay="${id}"><div><div class="eyebrow">${date(i)} – ${date(end)} JAN · ${nights} 晚</div><h2>${escape(stay.name)}</h2>
      <p>${dates}。${escape(stay.staySummary)}</p></div>
      <div class="idea-actions"><button class="button" data-place="${id}">查看住宿</button>${ext(stay.linkLabel || 'Airbnb 房源',stay.official,'button ghost')}</div></div>`];
  });
  return `<section class="picks">
    ${stays.join('')}
    ${chosen.map(summary).join('')}
    ${remaining.length?'<div class="open-nights"><strong>待揀住宿 · '+remaining.length+' 晚</strong>'+remaining.map(n=>'<a class="chip" href="#plan/'+n+'">'+dayName(n)+' · '+escape(days[n-1].stayPlan || '住宿')+' ↗</a>').join('')+'</div>':''}
  </section>`;
}
export function directoryPanel(type) {
  return `<div data-guide="${type}">${guideRows(type)}</div>`;
}

export function planner(day) {
  return `<div class="wrap page-body">
    ${heading('TRIP NOTEBOOK','一齊計劃','按日期加建議、揀心水。標記「已確認」後會加入你嘅每日時間軸。協作成員同步後亦會見到，私人提議唔會自動公開。')}
    <section class="share-panel">
      <div class="idea-heading"><div><strong data-sync-state>${situation()}</strong>
      <p>${shared?'行程提議同同行帳簿共用同一條邀請連結。':'由一人開啟協作，再私訊同一條連結俾另外兩位。'}</p></div>
      <div class="idea-actions">
        ${shared?'<button class="button" data-invite>複製協作連結</button>':'<button class="button" data-enable>開啟協作</button>'}
        <a class="button ghost" href="#budget">${icon('wallet')} 旅費</a>
      </div></div>
      <details><summary>手記備份、同步及私隱</summary>
        <div class="idea-actions">
        <button class="button ghost" data-backup>匯出備份</button>
        <button class="text-button" data-restore>匯入建議</button>
        ${shared?'<button class="text-button" data-reconnect>重新同步</button><button class="text-button" data-leave>離開群組</button>':''}
        </div>
        <p>手記備份只包含行程建議。旅費請去「旅費」另行備份。備份檔未加密，請私下保管。</p>
        <p>有邀請連結嘅人都可以睇同修改提議、同行開支同匯率。右上角只分享公開行程。勿填訂單編號或私人聯絡資料。</p>
        <p>離線修改會喺重新連線時補傳。同一項同時修改只保留一個版本。公共中繼站可見連線資料、時間、隨機識別碼同密文，保存期無保證。</p>
      </details>
    </section>
    <div class="plan-intro"><h2>每日提議</h2><a href="#explore/food">搵食・住・玩 ↗</a></div>
    <nav class="chip-row" aria-label="建議日期"><a class="chip" href="#plan" ${!day?'aria-current="true"':''}>全部</a>${days.map((_,i)=>'<a class="chip" href="#plan/'+(i+1)+'" '+(day===i+1?'aria-current="true"':'')+'>Day '+(i+1)+'</a>').join('')}</nav>
    <div class="ideas-grid">${day?group(day):days.map((_,i)=>group(i+1)).join('')}</div>
  </div>`;
}

function editor(day,type,row,seed) {
  const x=row?.entry??seed??{};
  const modal=document.createElement('dialog');
  modal.className='editor';
  modal.setAttribute('aria-labelledby','idea-title');
  const input=(k,label,placeholder='',inputType='text')=>`<label>${label}<input type="${inputType}" name="${k}" maxlength="${limits[k]}" value="${escape(x[k])}" placeholder="${placeholder}" ${k==='name'?'required autofocus':''}></label>`;
  modal.innerHTML=`<form class="dialog-body" autocomplete="off">
    <div class="idea-heading"><h2 id="idea-title">${row?'編輯':'新增'}建議</h2><button type="button" class="round" aria-label="關閉">×</button></div>
    <div class="field-pair"><label>日期<select name="day">${options(Object.fromEntries(days.map((_,i)=>[i+1,dayName(i+1)])),day)}</select></label>
    <label>類別<select name="type">${options(types,type)}</select></label></div>
    ${input('name','名稱（必填）','餐廳、酒店或景點名稱')}
    <div class="field-pair"><label>狀態<select name="status">${options(statuses,x.status||'idea')}</select></label><label>提議人<select name="author"><option value="">未選擇</option>${[...new Set([...members,...(x.author?[x.author]:[])])].map(n=>'<option '+(n===x.author?'selected':'')+'>'+escape(n)+'</option>').join('')}</select></label></div>
    <div class="field-pair">${input('time','時段','晚餐、入住時間等')}${input('cost','預算','¥3,000／位')}</div>
    ${input('address','地區或地址','日本地址，方便導航')}${input('url','地圖或官網連結','https://','url')}
    <label>備註<textarea rows="2" name="note" maxlength="600" placeholder="招牌菜、三人房、私湯、泊車或預約安排">${escape(x.note)}</textarea></label>
    <small>${shared?'同行朋友可以睇同改呢項建議。':'只存此瀏覽器，開啟協作後先會分享。'}勿填私人或訂房資料。</small>
    <div class="form-error" role="alert"></div><button class="button" type="submit">儲存建議</button>
  </form>`;
  document.body.append(modal);
  const form=modal.querySelector('form'), error=form.querySelector('[role=alert]');
  const checkDay=()=>{
    const disabled=!allowed(+form.elements.day.value,'stay');
    form.elements.type.querySelector('[value=stay]').disabled=disabled;
    if(disabled && form.elements.type.value==='stay') {form.elements.type.value='';error.textContent='呢日已有住宿安排或當日返港，請揀其他日期或類別。'}
    else error.textContent='';
  };
  form.elements.day.onchange=checkDay;
  form.elements.type.onchange=checkDay;
  checkDay();
  modal.querySelector('button').onclick=()=>modal.close();
  modal.onclose=()=>modal.remove();
  form.onsubmit=async e=>{
    e.preventDefault();
    const values=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
    values.day=+values.day;
    if(!validEntry(values)){error.textContent='請填寫名稱、揀好類別，連結要用 https:// 開頭。';return}
    if(row && entries.get(row.id)?.event.id!==row.event.id){error.textContent='朋友已改動呢項建議，請先複製你嘅修改，再重開最新版本。';return}
    const submit=form.querySelector('[type=submit]');submit.disabled=true;
    try{await saveIdea(values,row);modal.close();notify(!storeOK?situation():'Day '+values.day+(shared?' 已儲存，請留意同步狀態':' 已儲存至個人草稿'))}
    catch{error.textContent='未能儲存，請保留內容再試。';submit.disabled=false}
  };
  modal.showModal();
}
async function saveIdea(entry,row) {
  const id=row?.id||crypto.randomUUID();
  const event=await channel.seal(id,entry,row?.event);
  record({entry,event,id},true);
  network?.publish(event);
}
async function copyInvite(){
  const url=new URL(location.href);
  url.search='';url.hash='join/'+room;
  try{await navigator.clipboard.writeText(url.href);notify('已複製協作連結，只限私下分享')}
  catch{window.prompt('複製協作連結，只限私下分享',url.href)}
}
function download(){
  const json=JSON.stringify(ordered().map(r=>r.entry),null,2);
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));a.download='shikoku-plans.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function restore(){
  const file=document.createElement('input');file.type='file';file.accept='.json';
  file.onchange=async()=>{
    try{
      if(file.files[0].size>500000)throw Error();
      const list=JSON.parse(await file.files[0].text());
      if(!Array.isArray(list)||list.length>300||!list.every(validEntry))throw Error();
      const signature=x=>JSON.stringify(Object.keys(x).sort().map(k=>x[k]));
      const seen=new Set(ordered().map(r=>signature(r.entry)));
      const fresh=list.filter(x=>!seen.has(signature(x)));
      if(!fresh.length)return notify('未有新建議');
      if(!confirm('將 '+fresh.length+' 項建議加到'+(shared?'共享手記？同行朋友都會睇到。':'個人草稿？')))return;
      for(const x of fresh)await saveIdea(x);
      notify('已匯入 '+fresh.length+' 項建議');
    }catch{notify('未能匯入，請檢查備份檔案。')}
  };file.click();
}
export async function initPlanner(message,rerender) {
  notify=message;
  const invited=location.hash.match(/^#join\/(.*)$/)?.[1];
  if(invited!==undefined){
    history.replaceState(null,'','#plan');
    if(validKey(invited)){
      if(read('active')===invited || confirm('加入同行手記同帳簿？提議同群組開支會加密同步。連結持有人可查看及編輯。原有個人試算同草稿會分開保存。'))storeOK=write('active',invited);
    } else notify('邀請連結唔完整，請重新複製。');
  }
  shared=validKey(read('active')||'');
  room=shared?read('active'):read('draft');
  if(!validKey(room||'')){room=inviteKey();storeOK=write('draft',room)&&storeOK}
  channel=await createChannel(room);
  async function loadRow(value) {
    const {event,dirty}=JSON.parse(value);
    const row=await channel.open(event);
    const prior=entries.get(row.id);
    if(newer(event,prior?.event) || (prior?.event.id===event.id && !dirty)) entries.set(row.id,{...row,dirty});
  }
  try{
    const keys=Object.keys(localStorage).filter(k=>k.startsWith(prefix+channel.pubkey+'.'));
    for(const k of keys)try{await loadRow(localStorage.getItem(k))}catch{storeOK=false}
  }catch{storeOK=false}
  window.addEventListener('storage',async e=>{
    if(e.key?.startsWith(prefix+channel.pubkey+'.') && e.newValue){try{await loadRow(e.newValue);refreshPanels()}catch{}}
  });
  window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#join/'))location.reload()});
  window.addEventListener('online',sync);window.addEventListener('offline',sync);
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden && shared&&!online&&!loading)sync()});
  if(shared)sync();
  document.addEventListener('click',async e=>{
    const button=e.target.closest('button');if(!button)return;
    const a=button.dataset;
    if(a.add)editor(+a.day,a.add);
    if(a.seed){
      const p=places[a.seed], n=days.findIndex(d=>d.extras?.includes(a.seed)||d.stops.some(stop=>stop[2]===a.seed))+1;
      editor(n||1,p.type,null,{name:p.name,address:p.address,url:p.official});
    }
    if(a.edit){const r=entries.get(a.edit);if(r?.entry&&!r.entry.kind)editor(r.entry.day,r.entry.type,r)}
    if(a.remove){
      const r=entries.get(a.remove);
      if(r?.entry && !r.entry.kind && confirm('移除「'+r.entry.name+'」？'+(shared?'同行朋友嘅手記亦會更新。':'')))await saveIdea(null,r);
    }
    if('enable' in a){
      if(!storeOK)return notify('請允許瀏覽器儲存資料，並先匯出備份。');
      if(!confirm('開啟同行手記同帳簿？現有行程草稿同之後嘅群組開支會加密同步，個人試算會分開保存。請只將邀請連結私訊俾同行朋友。'))return;
      if(!write('active',room))return notify('未能開啟協作，請檢查儲存空間。');
      write('draft','');shared=true;if(location.hash==='#budget/personal')history.replaceState(null,'','#budget');sync();rerender();
      notify('已開啟協作，請複製連結俾同行朋友。');
    }
    if('leave' in a && confirm('離開後要用原本邀請連結先可以再加入。請先備份同保存連結。')){if(write('active',''))location.reload();else notify('未能離開，請檢查瀏覽器儲存設定。')}
    if('invite' in a)await copyInvite();
    if('reconnect' in a)sync();
    if('backup' in a)download();
    if('restore' in a)restore();
  });
}