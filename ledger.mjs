import {expenses} from './data/trip.mjs';

export const members=['kitb','牙G','TP'];
export const billStates={estimate:'估算',confirmed:'已確認',paid:'已付款'};
export const rateId='00000000-0000-4000-8000-000000000001';
export const isBillId=id=>typeof id==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id)&&id!==rateId;
export const validRate=x=>typeof x==='string' && (x==='' || (/^\d{1,3}(?:\.\d{1,8})?$/.test(x)&&Number(x)>0));
export function validRecord(id,x) {
  if(!x||typeof x!=='object')return false;
  if(id===rateId)return x.kind==='rate' && validRate(x.rate) && Object.keys(x).length===2;
  return isBillId(id) && x.kind==='expense' && Object.keys(x).length===8 &&
    expenses.includes(x.category) && typeof x.title==='string' && x.title.length<=70 &&
    Number.isInteger(x.day) && x.day>=0 && x.day<=7 &&
    typeof x.status==='string' && Object.hasOwn(billStates,x.status) &&
    (x.status==='paid'?members.includes(x.payer):x.payer==='') &&
    ['HKD','JPY'].includes(x.currency) && typeof x.amount==='string' &&
    (x.currency==='JPY'?/^\d{1,10}$/:/^\d{1,10}(?:\.\d{1,2})?$/).test(x.amount) && Number(x.amount)>0;
}

// Keep legacy entries local, including older payments whose payer is unknown.
export function fromLegacy(budget) {
  const rows=[];
  budget.rows.forEach((x,i)=>{
    if(!Number.isFinite(Number(x.amount))||!(Number(x.amount)>0))return;
    rows.push({id:crypto.randomUUID(),entry:{kind:'expense',category:expenses[i],day:0,title:'',currency:x.currency,
      amount:String(Number(x.amount)),status:x.status,payer:''},legacy:true});
  });
  return {rows,rate:validRate(String(budget.rate??''))?String(budget.rate??''):''};
}

// Work in whole yen and HK cents. Remainders go in the displayed member order.
export function balances(rows,rate) {
  const paid=rows.filter(x=>x.status==='paid');
  const unknown=paid.filter(x=>!members.includes(x.payer)).length;
  const fx=validRate(String(rate))&&Number(rate)>0;
  const currencies=fx?['HKD']:['HKD','JPY'].filter(c=>paid.some(x=>x.currency===c));
  const people=members.map(name=>({name,paid:{},net:{}}));
  for(const c of currencies){
    const scale=c==='HKD'?100:1;
    let sum=0;
    for(const person of people) {
      const native=paid.filter(x=>x.payer===person.name).reduce((tot,x)=>{
        if(x.currency==='HKD')tot.HKD+=Math.round(Number(x.amount)*100);
        else tot.JPY+=Number(x.amount);
        return tot;
      },{HKD:0,JPY:0});
      const units=fx?native.HKD+Math.round(native.JPY*Number(rate)*100):native[c];
      sum+=units;
      person.paid[c]=units/scale;
    }
    if(!unknown)people.forEach((p,i)=>{
      const share=Math.floor(sum/members.length)+(i<sum%members.length?1:0);
      p.net[c]=(Math.round(p.paid[c]*scale)-share)/scale;
    });
  }
  return {people,unknown,currencies};
}