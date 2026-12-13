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
const ordered=()=>[...entries.values()].filter(r=>r.entry).sort((a,b)=>a.entry.day-b.entry.day||b.event.created_at-a.event.created_at);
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
    if(old?.dirty)notify('同一項建議有另一個版本，請核對最新內容。');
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
  for(const el of document.querySelectorAll('[data-idea-list]'))el.innerHTML=list(+el.dataset.day,el.dataset.type);
  for(const el of document.querySelectorAll('[data-overnight]'))el.textContent=overnight(+el.dataset.overnight);
  refreshStatus();
}
export function overnight(day){
  const names=ordered().filter(r=>r.entry.day===day && r.entry.type==='stay' && r.entry.status==='confirmed').map(r=>r.entry.name);
  return days[day-1].overnight || names.join(' ／ ') || '住宿待填';
}
function card({entry:x,id,dirty}){
  const dest=mapsDirections(x.name+' '+(x.address||'日本'));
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
function list(day,type){
  const selected=ordered().filter(({entry:x})=>x.day===day && (!type||type===x.type));
  const stayId=days[day-1].stayId;
  const booked=stayId&&(!type||type==='stay');
  const empty=type==='stay'?'住宿待填':type==='food'?'餐廳待填':day===4?'想搵有私人溫泉、包晚餐同早餐嘅旅館。':'未有建議，搵到合心水嘅地方就加落嚟。';
  return (booked?`<div class="stay-row">${icon('bed')} <button class="text-button" data-place="${stayId}">${escape(places[stayId].name)}</button> <span class="badge confirmed">${days[day-2]?.stayId===stayId?'續住':'入住'}</span> ${ext('Airbnb 房源',places[stayId].official)}</div>`:'')+
    (selected.map(card).join('')||(!booked?'<p class="idea-empty">'+empty+'</p>':''));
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
  return `<section class="day-ideas"><div class="idea-heading"><strong>同行提議</strong><a href="#plan/${day}">一齊計劃 ↗</a></div><small data-sync-state>${situation()}</small>${group(day,'',true)}</section>`;
}
export function directoryPanel(type) {
  return `<div class="plan-strip"><span data-sync-state>${situation()}</span><a href="#plan">邀請同行朋友 ↗</a></div>
    <div class="ideas-grid">${days.slice(0,type==='stay'?6:7).map((_,i)=>group(i+1,type)).join('')}</div>`;
}

export function planner(day) {
  return `<div class="wrap page-body">
    ${heading('TRIP NOTEBOOK','一齊計劃','將搵到嘅餐廳、住宿同活動加落相應日期，揀好就標記「已確認」。')}
    <section class="share-panel">
      <div class="idea-heading"><strong data-sync-state>${situation()}</strong>${shared?'<button class="text-button" data-reconnect>重新同步</button>':''}</div>
      <p>${shared?'有邀請連結嘅人都可以睇同修改同一本手記。右上角分享掣只會分享公開行程。':'一個人先開啟協作，再將同一條邀請連結私訊俾另外兩位。開啟後，現有草稿都會一齊分享。'}</p>
      <div class="idea-actions">
        ${shared?'<button class="button" data-invite>複製協作連結</button>':'<button class="button" data-enable>開啟協作</button>'}
        <button class="button ghost" data-backup>匯出備份</button>
        <button class="text-button" data-restore>匯入建議</button>
        ${shared?'<button class="text-button" data-leave>離開群組</button>':''}
      </div>
      <p class="privacy">只填地點資料，唔好放訂單編號、私人電話或訂房管理連結。協作內容會先加密再傳到免費公共中繼站，保存期無保證。請保留邀請連結同定期備份。</p>
      <details><summary>同步同私隱</summary><p>每項建議獨立同步，同一項同時編輯會保留一個版本。連線後先核對有冇待傳送項目，必要時撳「重新同步」。離線修改會喺重新連線時傳送。公共 Nostr 中繼站可見連線資料、隨機識別碼、時間同密文，可能保留舊版本。備份係未加密嘅建議清單，唔包含邀請連結、旅費、收藏或 Checklist。</p></details>
    </section>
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
    <div class="field-pair"><label>狀態<select name="status">${options(statuses,x.status||'idea')}</select></label>${input('author','提議人','暱稱')}</div>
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
    if(disabled && form.elements.type.value==='stay') {form.elements.type.value='';error.textContent='首兩晚已選定，最後一日返港。請揀其他日期或類別。'}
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
      if(read('active')===invited || confirm('加入同行手記？建議會加密後經公共中繼站同步。有邀請連結嘅人都可編輯。原有草稿會分開保存。'))storeOK=write('active',invited);
    } else notify('邀請連結唔完整，請重新複製。');
  }
  shared=validKey(read('active')||'');
  room=shared?read('active'):read('draft');
  if(!validKey(room||'')){room=inviteKey();storeOK=write('draft',room)&&storeOK}
  channel=await createChannel(room);
  async function loadRow(value) {
    const {event,dirty}=JSON.parse(value);
    const row=await channel.open(event);
    if(newer(event,entries.get(row.id)?.event)) entries.set(row.id,{...row,dirty});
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
      const p=places[a.seed], n=days.findIndex(d=>d.extras?.includes(a.seed))+1;
      editor(n||1,'food',null,{name:p.name,address:p.address,url:p.official});
    }
    if(a.edit){const r=entries.get(a.edit);if(r?.entry)editor(r.entry.day,r.entry.type,r)}
    if(a.remove){
      const r=entries.get(a.remove);
      if(r?.entry && confirm('移除「'+r.entry.name+'」？'+(shared?'同行朋友嘅手記亦會更新。':'')))await saveIdea(null,r);
    }
    if('enable' in a){
      if(!storeOK)return notify('請允許瀏覽器儲存資料，並先匯出備份。');
      if(!confirm('將呢本手記同現有草稿加密同步到免費公共中繼站？請只將協作連結私訊俾同行朋友。'))return;
      if(!write('active',room))return notify('未能開啟協作，請檢查儲存空間。');
      write('draft','');shared=true;sync();rerender();
      notify('已開啟協作，請複製連結俾同行朋友。');
    }
    if('leave' in a && confirm('離開後要用原本邀請連結先可以再加入。請先備份同保存連結。')){if(write('active',''))location.reload();else notify('未能離開，請檢查瀏覽器儲存設定。')}
    if('invite' in a)await copyInvite();
    if('reconnect' in a)sync();
    if('backup' in a)download();
    if('restore' in a)restore();
  });
}