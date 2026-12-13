import {expenses,days} from './data/trip.mjs';
import {members,billStates,validRecord,rateId,balances,fromLegacy,isBillId,validRate} from './ledger.mjs';
import {inGroup,groupLedger,updateGroup,syncLabel,groupVersion} from './planner.mjs';
import {escape,heading,icon} from './ui.mjs';
import {budgetTotals} from './logic.mjs';

const key='shikoku-trip-2027.private-budget.v2';
function validPrivateBill({id,entry,legacy}) {
  if(!isBillId(id) || !entry)return false;
  if(validRecord(id,entry))return true;
  if(legacy===true && entry.payer==='' && Number.isFinite(Number(entry.amount)) && Number(entry.amount)>0){
    const normalized={...entry,amount:'1',payer:entry.status==='paid'?members[0]:''};
    return typeof entry.amount==='string' && validRecord(id,normalized);
  }
  // Old paid entries can remain unassigned until explicitly edited.
  return entry.payer==='' && entry.status==='paid' && validRecord(id,{...entry,payer:members[0]});
}
const formatters={
  HKD:new Intl.NumberFormat('en-HK',{minimumFractionDigits:2,maximumFractionDigits:2}),
  JPY:new Intl.NumberFormat('en-HK',{maximumFractionDigits:0})
};
const money=(value,c)=>(c==='HKD'?'HKD ':'¥')+(value===null?'—':formatters[c].format(value));
const currencies=['HKD','JPY'];
const options=(values,selected)=>Object.entries(values).map(([v,label])=>
  '<option value="'+escape(v)+'" '+(v==selected?'selected':'')+'>'+escape(label)+'</option>').join('');
const byName=list=>Object.fromEntries(list.map(n=>[n,n]));
const dayLabels=['全程／行前',...days.map((d,i)=>'Day '+(i+1)+' · '+d.date.slice(5).replace('-','/'))];
let personal,notify,filter='all',lastScope;
const groupMode=()=>inGroup()&&location.hash!=='#budget/personal';
const current=()=>groupMode()?groupLedger():personal;
const versionOf=r=>r?.event?.id || r?.version;
const bookLabel=()=>groupMode()?'同行帳簿':'個人試算';

function storePrivate(next) {
  try{localStorage.setItem(key,JSON.stringify(next))}
  catch{throw Error('未能保存個人試算，請檢查瀏覽器儲存空間。')}
  personal=next;
  refresh();
}

async function commit(id,entry,version,group=groupMode(),legacy=false){
  if(group){
    await updateGroup(id,entry,version);
    return;
  }
  const prior=id===rateId?personal.rateRow:personal.rows.find(r=>r.id===id);
  if(versionOf(prior)!==version)throw Error('另一分頁已更新呢筆紀錄，請重開再改。');
  const versionId=crypto.randomUUID();
  if(id===rateId)storePrivate({...personal,rate:entry.rate,rateRow:{version:versionId}});
  else{
    const rest=personal.rows.filter(r=>r.id!==id);
    storePrivate({...personal,rows:entry?[{id,entry,version:versionId,legacy},...rest]:rest});
  }
}

function figure(key,title,totals){
  const order=totals.HKD===null&&totals.JPY!==null?['JPY','HKD']:currencies;
  return `<div class="figure"><span>${title}</span>${order.map(c=>`<div data-money="${key}-${c.toLowerCase()}">${money(totals[c],c)}</div>`).join('')}</div>`;
}
function settlement(rows,rate){
  const {people,unknown,currencies:units}=balances(rows,rate);
  const hasPaid=rows.some(r=>r.status==='paid');
  return `<section class="payment-summary">
    <div class="ledger-heading"><h2>邊個畀咗幾多</h2><small>已付款 · 三人均分</small></div>
    <div class="pay-head"><span>付款人</span><span>已墊付</span><span>分帳後</span></div>
    ${people.map(p=>`<div class="pay-line" data-member="${p.name}">
      <strong><i aria-hidden="true">${p.name[0].toUpperCase()}</i>${p.name}</strong>
      <div>${units.map(c=>'<span>'+money(p.paid[c],c)+'</span>').join('')||'—'}</div>
      <div>${unknown||!hasPaid?'—':units.map(c=>`<span class="${p.net[c]<0?'owe':'receive'}">${p.net[c]===0?'已平衡':(p.net[c]>0?'應收 ':'應補 ')+money(Math.abs(p.net[c]),c)}</span>`).join('')}</div>
    </div>`).join('')}
    <p class="subtext">${unknown?'有 '+unknown+' 筆舊開支未填付款人，補齊後先計分帳。':!hasPaid?'新增已付款項目並揀付款人，就會計出每人應收或應補嘅金額。':rate?'按所填匯率折算港幣。只計已付款，尾數按名單順序分配。':'未設定匯率，按原幣分開均分。'}</p>
  </section>`;
}

function line({id,entry:x,dirty}){
  const payer=x.status==='paid'?(x.payer?x.payer+' 已付':'待填付款人'):billStates[x.status];
  const canCopy=!groupMode()&&inGroup()&&!groupLedger().rows.some(r=>r.id===id);
  return `<article class="bill" data-bill="${id}">
    <div class="bill-name"><small>${dayLabels[x.day]} · ${escape(x.category)}</small><h3>${escape(x.title||x.category)}</h3></div>
    <div class="bill-money"><strong>${money(Number(x.amount),x.currency)}</strong><span class="badge ${x.status==='paid'?'confirmed':'pending'}">${escape(payer)}</span></div>
    <div class="bill-actions">${dirty?'<small>待傳送</small>':''}
      ${canCopy?'<button class="text-button" data-copy-bill="'+id+'">複製到同行帳簿</button>':''}
      <button class="text-button" data-bill-edit="${id}">編輯</button>
      <button class="text-button" data-bill-delete="${id}">移除</button>
    </div>
  </article>`;
}
function content(){
  const book=current();if(!book.rows.length)filter='all';
  const rows=book.rows.map(r=>r.entry),rate=book.rate;
  const totals=budgetTotals(rows,rate);
  const average=Object.fromEntries(currencies.map(c=>[c,totals.total[c]===null?null:totals.total[c]/members.length]));
  const visible=book.rows.filter(({entry:x})=>filter==='all'||x.status===filter);
  return `<div class="ledger-overview">
    <section class="ledger-totals">
      <div class="ledger-main">${figure('total','總預算',totals.total)}${figure('average','3 人平均',average)}</div>
      ${!rate && totals.native.HKD && totals.native.JPY?'<div class="native-sum">原幣合計 · '+money(totals.native.HKD,'HKD')+' ＋ '+money(totals.native.JPY,'JPY')+'</div>':''}
      <div class="ledger-breakdown">${['paid','confirmed','estimate'].map(k=>figure(k,billStates[k],totals.statuses[k])).join('')}</div>
      <div class="fx-line"><span>${rate?'¥1 = HKD '+escape(rate):'未填匯率 · 跨幣合計暫缺'}</span>
      <button type="button" class="text-button" data-fx>${rate?'修改匯率':'設定匯率'}</button></div>
    </section>
    ${settlement(rows,rate)}
  </div>
  <section class="ledger-list">
    <div class="ledger-heading"><h2>開支明細 <small>· ${rows.length} 筆</small></h2>
    <button class="text-button" data-new-bill>＋ 新增開支</button></div>
    ${rows.length?`<div class="chip-row" aria-label="付款狀態">${Object.entries({all:'全部',...billStates}).map(([k,v])=>'<button class="chip" data-bill-filter="'+k+'" aria-pressed="'+(filter===k)+'">'+v+'</button>').join('')}</div>`:''}
    ${visible.map(line).join('')||`<div class="bill-empty">${rows.length?'暫時未有呢類項目。':'揀一個類別開始記帳。同一類開支可以分幾筆，逐筆揀付款人。'}
    ${!rows.length?'<div class="idea-actions">'+expenses.map(x=>'<button class="chip" data-new-bill="'+x+'">'+x+'</button>').join('')+'</div>':''}</div>`}
    <div class="ledger-tools"><button class="text-button" data-bill-download>匯出旅費</button>
      <button class="text-button" data-bill-import>匯入旅費</button>
      <small>備份只包括目前帳簿同匯率，檔案未加密。</small></div>
  </section>`;
}
export function budgetView(){
  const shared=groupMode();
  if(lastScope!==shared)filter='all';
  lastScope=shared;
  return `<div class="wrap page-body ledger">
    <div class="ledger-heading budget-title">${heading('TRIP BUDGET','旅費計算器')}
      <button class="button" data-new-bill>＋ 記一筆</button>
    </div>
    <div class="ledger-heading">
      ${inGroup()?`<nav class="book-switch" aria-label="選擇帳簿"><a href="#budget" ${shared?'aria-current="page"':''}>同行帳簿</a><a href="#budget/personal" ${!shared?'aria-current="page"':''}>個人試算</a></nav>`:''}
    </div>
    <div class="ledger-bar">
    ${shared?`<div>${icon('people')} <b>同行帳簿</b> <small data-sync-state>${syncLabel()}</small></div>
      <div><button class="text-button" data-invite>複製協作連結</button><button class="text-button" data-reconnect>重新同步</button></div>`:
      `<div>${icon('wallet')} <b>個人試算</b> <small>只存呢個瀏覽器，唔會自動分享。</small></div>
      ${inGroup()?'<a href="#budget">睇同行帳簿 ↗</a>':'<button class="button ghost" data-enable>開啟協作</button>'}`}
    </div>
    ${!inGroup()?'<p class="ledger-hint">如朋友已開咗群組，用佢嘅邀請連結加入，就可以共用同一本帳簿。</p>':''}
    ${shared&&personal.rows.length?'<p class="ledger-hint">舊有旅費留喺<a href="#budget/personal">個人試算</a>，可以逐筆複製過嚟。</p>':''}
    <div id="ledger-content">${content()}</div>
  </div>`;
}
function refresh(){
  const root=document.querySelector('#ledger-content');
  if(root)root.innerHTML=content();
}

function editor(row,{fx=false,copy=false,category=''}={}){
  const x=row?.entry||{};
  const group=copy||groupMode();
  const id=fx?rateId:row?.id||crypto.randomUUID();
  const version=copy?groupVersion(id):versionOf(row);
  const modal=document.createElement('dialog');
  modal.className='editor bill-editor';
  modal.setAttribute('aria-labelledby','bill-title');
  const select=(label,k,items,value)=>`<label>${label}<select name="${k}">${options(items,value)}</select></label>`;
  modal.innerHTML=`<form class="dialog-body" autocomplete="off">
    <div class="idea-heading"><h2 id="bill-title">${fx?'換算匯率':copy?'複製到同行帳簿':row?'編輯開支':'記一筆'}</h2>
    <button class="round" type="button" aria-label="關閉">×</button></div>
    ${fx?`<label>1 日圓 = 港幣<input autofocus inputmode="decimal" name="rate" maxlength="12" placeholder="輸入實際匯率" value="${escape(current().rate)}"></label>
      <small>最多 8 位小數。留空可清除匯率，兩種貨幣會分開計算。</small>`:`
      <div class="field-pair">${select('類別','category',byName(expenses),x.category||category||'餐飲')}${select('日期','day',dayLabels,x.day||0)}</div>
      <label>項目名稱<input name="title" maxlength="70" value="${escape(x.title)}" placeholder="例如大阪晚餐，可留空"></label>
      <div class="field-pair"><label>三人合計金額<input name="amount" required autofocus inputmode="decimal" maxlength="13" value="${escape(x.amount)}" placeholder="0"></label>
      ${select('幣別','currency',{JPY:'JPY 日圓',HKD:'HKD 港幣'},x.currency||'JPY')}</div>
      <div class="field-pair">${select('付款狀態','status',billStates,x.status||'paid')}
      ${select('付款人','payer',{'':'請選擇',...byName(members)},x.payer||'')}</div>
      <small data-payer-tip></small>`}
    <small>${group?'同行帳簿 · 有協作連結嘅人可以睇同修改。勿填信用卡或訂單資料。':'個人試算 · 只存目前瀏覽器。'}</small>
    <div role="alert" class="form-error"></div><button type="submit" class="button">${fx?'儲存匯率':copy?'確認複製':'儲存開支'}</button>
  </form>`;
  document.body.append(modal);
  const form=modal.querySelector('form'),error=modal.querySelector('[role=alert]'),submit=modal.querySelector('[type=submit]');
  modal.querySelector('button').onclick=()=>modal.close();
  modal.onclose=()=>modal.remove();
  if(!fx){
    const {status,payer}=form.elements;
    const change=()=>{
      payer.disabled=status.value!=='paid';
      payer.required=!payer.disabled;
      form.querySelector('[data-payer-tip]').textContent=payer.disabled?'估算同已確認金額只計入預算，未計入分帳。':'如果多人分開畀錢，請按各人實付金額分開記。';
    };
    status.onchange=change;change();
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    const data=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
    const entry=fx?{kind:'rate',rate:data.rate}:{kind:'expense',payer:'',...data,day:+data.day};
    if(!validRecord(id,entry)){
      error.textContent=fx?'請輸入正數匯率，或留空清除。':'請填正數金額。日圓用整數，港幣最多兩位小數。已付款要揀付款人。';return;
    }
    submit.disabled=true;
    try{
      filter='all';
      await commit(id,entry,version,group);
      modal.close();
      if(copy)location.hash='budget';
      notify(group?'同行帳簿已更新，請留意同步狀態。':'已儲存至個人試算。');
    }catch(e){error.textContent=e.message;submit.disabled=false}
  };
  modal.showModal();
}

function download(){
  const {rows,rate}=current();
  const json=JSON.stringify({format:'shikoku-bills-v1',rate,bills:rows.map(({id,entry,legacy})=>({id,entry,legacy}))},null,2);
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));a.download='shikoku-'+(groupMode()?'group':'private')+'-bills.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function restore(){
  const input=document.createElement('input');input.type='file';input.accept='.json';
  const group=groupMode();
  input.onchange=async()=>{
    try{
      if(input.files[0].size>500000)throw Error();
      const doc=JSON.parse(await input.files[0].text());
      if(doc.format!=='shikoku-bills-v1'||!validRate(doc.rate)||!Array.isArray(doc.bills)||doc.bills.length>500||
        doc.bills.some(r=>!validPrivateBill(r) || (group&&!validRecord(r.id,r.entry))))throw Error();
      const book=current();
      const seen=new Set(book.rows.map(r=>r.id));
      const add=doc.bills.filter(r=>{
        if(seen.has(r.id))return false;
        seen.add(r.id);return true;
      });
      const fillRate=!book.rate&&doc.rate;
      if(!add.length&&!fillRate)return notify('冇新開支或匯率可以匯入。');
      if(group!==groupMode()||!confirm('匯入 '+add.length+' 筆開支到'+bookLabel()+(fillRate?'並補上匯率':'')+'？原有紀錄會保留。'+(group?'同行朋友都會睇到。':'')))return;
      if(fillRate)await commit(rateId,{kind:'rate',rate:doc.rate},versionOf(book.rateRow),group);
      for(const r of add){
        if(group&&groupLedger().rows.some(b=>b.id===r.id))continue;
        await commit(r.id,r.entry,group?groupVersion(r.id):undefined,group,r.legacy===true);
      }
      notify('匯入完成，請核對帳簿。');
    }catch{notify('請檢查備份格式、金額及付款人，並核對已匯入項目。')}
  };input.click();
}
export function initBudget(legacy,message) {
  notify=message;
  try{
    personal=JSON.parse(localStorage.getItem(key));
    if(!personal){personal=fromLegacy(legacy);localStorage.setItem(key,JSON.stringify(personal))}
    else if(!Array.isArray(personal.rows)||!personal.rows.every(validPrivateBill)||!validRate(personal.rate)) {
      personal=fromLegacy(legacy);notify('部分舊資料格式未能讀取，請核對個人試算。');
    }
  }catch{personal=fromLegacy(legacy)}
  document.addEventListener('notebook-change',refresh);
  window.addEventListener('storage',e=>{
    if(e.key===key&&e.newValue){try{const next=JSON.parse(e.newValue);if(next.rows.every(validPrivateBill)&&validRate(next.rate)){personal=next;refresh()}}catch{notify('未能讀取另一分頁嘅更新。')}}
  });
  window.addEventListener('hashchange',()=>document.querySelector('.bill-editor')?.close());
  document.addEventListener('click',async e=>{
    const a=e.target.closest('button')?.dataset;
    if(!a||!document.querySelector('#ledger-content'))return;
    if('newBill' in a)editor(null,{category:a.newBill});
    if('fx' in a)editor(current().rateRow,{fx:true});
    if('billFilter' in a){filter=a.billFilter;refresh()}
    const row=current().rows.find(r=>r.id===(a.billEdit||a.billDelete||a.copyBill));
    if(row && a.billEdit)editor(row);
    if(row && a.copyBill)editor(row,{copy:true});
    if(row && a.billDelete && confirm('由'+bookLabel()+'移除「'+(row.entry.title||row.entry.category)+'」？'+(groupMode()?'其他人嘅帳簿亦會更新。':''))){
      try{await commit(row.id,null,versionOf(row))}catch(err){notify(err.message)}
    }
    if('billDownload' in a)download();
    if('billImport' in a)restore();
  });
}