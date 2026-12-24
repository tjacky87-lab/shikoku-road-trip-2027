import { drive } from './drive.mjs';
import {budgetView, initBudget} from './budget.mjs';
import { planner, initPlanner } from './planner.mjs';
import { trip, days, checklist, packing, expenses } from './data/trip.mjs';
import { places } from './data/places.mjs';
import { countdown, japanDay } from './logic.mjs';
import { timeline, home, itinerary, directory, directoryTabs, placeDetails, transportView, toolsView, toolTabs, favoritesPanel, credits } from './views.mjs';
import { mapView, mountMap } from './map.mjs';
import { icon } from './ui.mjs';

const main = document.querySelector('main');
const dialog = document.querySelector('#place-dialog');
const toast = document.querySelector('#toast');
const darkQuery = matchMedia('(prefers-color-scheme: dark)');
const storageKey = 'shikoku-trip-2027.v1';
const nav = [
  ['home', '首頁', 'home'], ['day', '每日行程', 'calendar'], ['drive', '自駕', 'car'], ['map', '地圖', 'map'],
  ['plan', '一齊計劃', 'people'], ['explore', '食・住・玩', 'food'], ['transport', '交通', 'car'], ['budget', '旅費', 'wallet'], ['tools', '工具', 'bag'],
];
const blanks = () => expenses.map(() => ({ amount: '', currency: 'JPY', status: 'estimate' }));
function fromStorage() {
  let data;
  try { data = JSON.parse(localStorage.getItem(storageKey)); } catch { /* private browsing or invalid prior value */ }
  data ??= {};
  return {
    theme: ['dark', 'light'].includes(data.theme) ? data.theme : null,
    saved: Array.isArray(data.saved) ? data.saved.filter(id => typeof id==='string') : [],
    checklist: Array.isArray(data.checklist) ? data.checklist : [],
    packing: Array.isArray(data.packing) ? data.packing : [],
    budget: {
      rate: data.budget?.rate ?? '',
      rows: blanks().map((row, i) => ({ ...row, ...data.budget?.rows?.[i] })),
    },
  };
}
const state = fromStorage();
let toastTimeout;
let view = '';
let mapController;
let installPrompt;
let offline = '正在準備離線資料…';
let today = findTravelDay();
let focusAfterDialog;

function notify(message) {
  toast.textContent = message;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { toast.textContent = ''; }, 3200);
}

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { notify('瀏覽器暫時未能儲存，今次使用仍會保留。'); }
}

function findTravelDay() {
  return days.findIndex(d => d.date === japanDay()) + 1;
}

async function readData(file, fallback) {
  try {
    const response = await fetch('./data/' + file);
    return response.ok ? await response.json() : fallback;
  } catch { return fallback; }
}

const [photos, coastline, routes] = await Promise.all([
  readData('photos.json', {}), readData('japan.json', null), readData('routes.json', []),
]);

function updateTheme() {
  const theme = state.theme ?? (darkQuery.matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#17241d' : '#f6f4eb';
  const label = theme === 'dark' ? '切換淺色模式' : '切換深色模式';
  const button = document.querySelector('#theme');
  button.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon');
  button.setAttribute('aria-label', label);
  button.title = label;
  mapController?.recolor?.();
}

function navLinks(mobile) {
  const items = mobile ? nav.filter(([key]) => !['explore', 'transport'].includes(key)) : nav;
  return items.map(([key, name, glyph]) => {
    const pageDay = dayNumber(location.hash.split('/')[1]);
    const href = key==='drive' && pageDay && ['day','map','drive'].includes(view) ? 'drive/'+pageDay : key;
    const label = mobile ? ({day:'行程',plan:'計劃'}[key] || name) : name;
    const active = view === key || (mobile && ((key === 'tools' && ['transport', 'credits'].includes(view)) || (key==='plan' && view==='explore')));
    return `<a href="#${href}" ${active ? 'aria-current="page"' : ''}>${mobile ? icon(glyph) : ''}<span>${label}</span></a>`;
  }).join('');
}

function dayNumber(value) {
  return /^[1-7]$/.test(value) ? Number(value) : 0;
}

function render(scroll = false) {
  const [requested, tab = ''] = location.hash.slice(1).split('/');
  view = [...nav.map(item => item[0]), 'credits'].includes(requested) ? requested : 'home';
  mapController?.remove();
  mapController = null;
  if (dialog.open) dialog.close();
  const selected = dayNumber(tab);
  const views = {
    home: () => home(photos, today),
    day: () => itinerary(selected || today || 1, today, photos, routes),
    drive: () => drive(selected || today || 1,today,routes),
    map: () => mapView(selected),
    explore: () => directory(Object.hasOwn(directoryTabs, tab) ? tab : 'food', photos, state.saved),
    plan: () => planner(selected),
    transport: () => transportView(routes),
    budget: budgetView,
    tools: () => toolsView(Object.hasOwn(toolTabs, tab) ? tab : 'checklist', state, photos),
    credits: () => credits(photos),
  };
  main.innerHTML = views[view]();
  document.querySelector('[data-nav]').innerHTML = navLinks(false);
  document.querySelector('[data-mobile-nav]').innerHTML = navLinks(true);
  updateCountdown();
  updateChecks();
  updateOffline();
  const mapElement = document.querySelector('#trip-map');
  if (mapElement) mapController = mountMap(mapElement, view === 'map' ? selected : 0, coastline, routes, view === 'home');
  if (scroll) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

function updateCountdown() {
  const element = document.querySelector('[data-countdown]');
  if (!element) return;
  const now = Date.now();
  const { days: daysLeft, hours, minutes } = countdown(trip.departure, now);
  element.textContent = now < Date.parse(trip.departure)
    ? daysLeft + ' 日 ' + String(hours).padStart(2, '0') + ' 時 ' + String(minutes).padStart(2, '0') + ' 分'
    : japanDay() <= trip.last ? '旅程進行中' : '旅程已結束';
}

function updateChecks() {
  for (const [group, items] of Object.entries({ checklist, packing })) {
    const label = document.querySelector('[data-check-count="' + group + '"]');
    if (!label) continue;
    const count = items.filter(([id]) => state[group].includes(id)).length;
    label.textContent = count + ' / ' + items.length + ' 已完成';
    document.querySelector('[data-check-progress="' + group + '"]').value = count;
  }
}

function updateOffline() {
  const label = document.querySelector('#offline-status');
  if (label) label.textContent = offline;
  const install = document.querySelector('#install-app');
  if (install) install.hidden = !installPrompt;
}

function toggleItem(list, id, next = !list.includes(id)) {
  return next ? [...new Set([...list, id])] : list.filter(item => item !== id);
}

function showPlace(id, focus) {
  if (!Object.hasOwn(places, id)) return;
  focusAfterDialog = focus;
  document.querySelector('#place-body').innerHTML = placeDetails(id, photos, state.saved);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

function updateFavorites(id, button) {
  state.saved = toggleItem(state.saved, id);
  save();
  const added = state.saved.includes(id);
  for (const element of document.querySelectorAll('[data-favorite="' + id + '"]')) element.setAttribute('aria-pressed', added);
  const panel = document.querySelector('#favorites-panel');
  if (panel) {
    panel.innerHTML = favoritesPanel(state.saved, photos);
    if (!dialog.open && !button.isConnected) {
      const next = panel.querySelector('button, a');
      (next ?? main).focus();
    }
  }
  notify(added ? '已收藏地點' : '已移除收藏');
}

async function share() {
  const url = new URL(location.href);
  url.hash = '';
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      await navigator.share({ title: trip.title, url: url.href });
    } else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url.href);
      notify('已複製網站網址');
    } else {
      window.prompt('複製網站網址', url.href);
    }
  } catch (error) {
    if (error.name !== 'AbortError') window.prompt('複製網站網址', url.href);
  }
}

document.addEventListener('click', async event => {
  const target = event.target.closest('button');
  if (!target) return;
  if (target.id === 'theme') {
    state.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    save();
    updateTheme();
  }
  if (target.id === 'share') await share();
  if (target.classList.contains('dialog-close')) dialog.close();
  if (target.dataset.place) showPlace(target.dataset.place, target);
  if (target.dataset.favorite) updateFavorites(target.dataset.favorite, target);
  if (target.dataset.mapCategory) {
    for (const chip of document.querySelectorAll('[data-map-category]')) chip.setAttribute('aria-pressed', chip === target);
    mapController?.filter(target.dataset.mapCategory);
  }
  if (target.dataset.mapPlace && !mapController?.locate(target.dataset.mapPlace)) showPlace(target.dataset.mapPlace, target);
  if (target.id === 'install-app' && installPrompt) {
    const prompt = installPrompt;
    installPrompt = null;
    updateOffline();
    try { await prompt.prompt(); }
    catch { notify('請喺瀏覽器選單選擇加入主畫面。'); }
  }
});

document.addEventListener('input', event => {
  const target = event.target;
  if (target.dataset.checkGroup) {
    const group = target.dataset.checkGroup;
    state[group] = toggleItem(state[group], target.dataset.checkId, target.checked);
    save();
    updateChecks();
  }
});

dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  if (focusAfterDialog?.isConnected) focusAfterDialog.focus();
});
document.addEventListener('notebook-change',()=>{
  const list=main.querySelector('[data-timeline]');
  if(list){
    const html=timeline(Number(list.dataset.timeline));
    if(list.innerHTML!==html) list.innerHTML=html;
  }
});
window.addEventListener('hashchange', () => render(true));
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
darkQuery.addEventListener('change', () => { if (!state.theme) updateTheme(); });

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  updateOffline();
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  updateOffline();
  notify('已加入主畫面');
});

if ('serviceWorker' in navigator) {
  // Switch read-only pages to a newly installed bundle without discarding edits.
  let controlled=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(!controlled){controlled=true;return}
    if(!document.querySelector('dialog[open],form') && ['home','day','explore','transport','map','drive'].includes(view)){
      location.reload();
    }else{
      const update=document.createElement('button');
      update.className='button trip-update';
      update.textContent='新版已備妥 · 儲存後撳此重載';
      update.onclick=()=>location.reload();
      document.body.append(update);
    }
  });
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(registration => {
    const observe = worker => worker?.addEventListener('statechange', () => {
      if (worker.state === 'redundant' && !registration.active) {
        offline = '未能準備離線資料，保持連線後重新載入。';
        updateOffline();
      }
    });
    observe(registration.installing);
    registration.addEventListener('updatefound', () => observe(registration.installing));
    return navigator.serviceWorker.ready;
  }).then(() => {
    offline = '可離線使用';
    updateOffline();
  }).catch(() => {
    offline = '離線儲存未啟用。請用 HTTPS 網址開啟網站。';
    updateOffline();
  });
} else {
  offline = '目前瀏覽器未支援離線儲存。';
}

document.querySelector('#share').innerHTML = icon('share');
document.querySelector('#share').title = '分享網址';
initBudget(state.budget,notify);
await initPlanner(notify, () => render());
updateTheme();
render();
setInterval(() => {
  const travelDay = findTravelDay();
  if (travelDay !== today) {
    today = travelDay;
    if (view === 'home' || view === 'day') render();
  }
  updateCountdown();
}, 15000);
