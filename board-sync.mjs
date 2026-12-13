import {validRecord,rateId} from './ledger.mjs';
// NIP-78. Each idea is independently addressable. Only ciphertext and random identifiers leave the browser.
import { finalizeEvent, verifyEvent, getPublicKey } from './assets/signing.mjs';

const relays = ['wss://nos.lol', 'wss://relay.primal.net', 'wss://nostr.mom'];
const encoder = new TextEncoder();
const bytes = n => crypto.getRandomValues(new Uint8Array(n));
const to64 = value => btoa(String.fromCharCode(...value));
const from64 = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));
export const inviteKey = () => to64(bytes(32)).replaceAll('+','-').replaceAll('/','_').slice(0,43);
export const validKey = key => /^[A-Za-z0-9_-]{42}[AEIMQUYcgkosw048]$/.test(key);
export const nowSeconds = () => Math.floor(Date.now()/1000);
export const types = {food:'餐廳', stay:'住宿', activity:'景點／活動', other:'其他'};
export const statuses = {idea:'候選', pending:'待確認', confirmed:'已確認', backup:'後備'};
export const limits = { name:90, time:50, cost:50, address:150, url:600, author:24, note:600 };
export function validEntry(x) {
  if (!x || typeof x.type!=='string' || typeof x.status!=='string' || !Number.isInteger(x.day) || x.day<1 || x.day>7 || !Object.hasOwn(types,x.type) || !Object.hasOwn(statuses,x.status)) return false;
  if (Object.keys(x).some(k=>!['day','type','status',...Object.keys(limits)].includes(k))) return false;
  if (x.type==='stay' && (x.day===1 || x.day===7)) return false;
  if (!Object.entries(limits).every(([field,max])=>typeof x[field]==='string' && x[field].length<=max) || !x.name.trim()) return false;
  if (x.url) {
    try { const u=new URL(x.url); if (u.protocol!=='https:' || u.username || u.password) return false; }
    catch { return false; }
  }
  return true;
}

export async function createChannel(secret) {
  if (!validKey(secret)) throw Error('invalid invitation');
  const material=await crypto.subtle.importKey('raw',from64(secret.replaceAll('-','+').replaceAll('_','/')), 'HKDF', false, ['deriveBits']);
  const derive = async label => new Uint8Array(await crypto.subtle.deriveBits({
    name:'HKDF',hash:'SHA-256',salt:encoder.encode('shikoku-2027-v1'),info:encoder.encode(label)
  },material,256));
  const signing=await derive('signature');
  const key=await crypto.subtle.importKey('raw',await derive('content'),'AES-GCM',false,['encrypt','decrypt']);
  const pubkey=getPublicKey(signing);
  async function seal(id, entry, previous) {
    const created_at=Math.max(nowSeconds(),(previous?.created_at||0)+1);
    const iv=bytes(12);
    const content=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(id)},key,encoder.encode(JSON.stringify(entry)));
    return finalizeEvent({kind:30078,created_at,tags:[['d',id],['expiration',String(created_at+90*86400)]],content:to64(iv)+to64(new Uint8Array(content))},signing);
  }
  async function open(event) {
    if (!event || event.pubkey!==pubkey || event.kind!==30078 || !Number.isSafeInteger(event.created_at) || event.created_at>nowSeconds()+600 ||
        event.content.length>16000 || !verifyEvent(event)) throw Error('invalid event');
    const id=event.tags[0]?.[1];
    if (event.tags[0]?.[0]!=='d' || !/^[0-9a-f-]{36}$/.test(id)) throw Error('invalid key');
    const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(event.content.slice(0,16)),additionalData:encoder.encode(id)},key,from64(event.content.slice(16)));
    const entry=JSON.parse(new TextDecoder().decode(data));
    if (entry!==null && !(entry.kind || id===rateId ? validRecord(id,entry) : validEntry(entry))) throw Error('invalid data');
    return {id,entry,event};
  }
  return {pubkey,seal,open};
}

// NIP-01 tie-break for concurrent edits to the same idea.
export const newer = (a,b) => !b || a.created_at>b.created_at || (a.created_at===b.created_at && a.id<b.id);
export function connect(channel, {receive,ack,status,pending}) {
  const sockets=new Set(), ready=new Set();
  let active=true;
  const publish=event=>{
    for(const socket of ready) if(socket.readyState===1) socket.send(JSON.stringify(['EVENT',event]));
  };
  for (const url of relays) {
    const s=new WebSocket(url);
    sockets.add(s);
    const timer=setTimeout(()=>{if(!ready.has(s))s.close()},12500);
    s.onopen=()=>s.send(JSON.stringify(['REQ','ideas',{authors:[channel.pubkey],kinds:[30078],limit:1000}]));
    let queue=Promise.resolve();
    s.onmessage=({data})=>{
      queue=queue.then(async()=>{
        if (!active || typeof data!=='string' || data.length>20000) return;
        const [type,ref,value]=JSON.parse(data);
        if (type==='EVENT' && ref==='ideas') {
          const decoded=await channel.open(value);
          if (active) receive(decoded);
        } else if (type==='EOSE' && ref==='ideas' && s.readyState===1) {
          clearTimeout(timer);
          ready.add(s);
          status(ready.size);
          for(const event of pending()) s.send(JSON.stringify(['EVENT',event]));
        } else if(type==='OK' && value===true) ack(ref);
        else if(type==='CLOSED') s.close();
      }).catch(()=>{}); // Ignore malformed, unverifiable or unrelated relay messages.
    };
    s.onclose=()=>{clearTimeout(timer);ready.delete(s);sockets.delete(s);if(active)status(ready.size)};
  }
  return {publish,close(){active=false;for(const s of sockets)s.close();ready.clear()}};
}