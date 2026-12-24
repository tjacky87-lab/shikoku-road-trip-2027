import { mapsDirections } from './logic.mjs';
import { places } from './data/places.mjs';

const paths = {
  home: '<path d="M3 10.5 12 3l9 7.5V21H3zM9 21v-7h6v7"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h2m4 0h2"/>',
  map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  people: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  car: '<path d="M5 17H3v-5l2-2 2-5h10l2 5 2 2v5h-2M5 17h14m-14 0v2m14-2v2M5 10h14M7 14h1m8 0h1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
  moon: '<path d="M20.7 15.1A9 9 0 0 1 8.9 3.3a9 9 0 1 0 11.8 11.8z"/>',
  share: '<path d="M12 15V3m-4 4 4-4 4 4M5 11H4v10h16V11h-1"/>',
  wallet: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M21 10h-6a2 2 0 0 0 0 4h6m-5-2h.01"/>',
  bag: '<rect x="4" y="7" width="16" height="14" rx="2"/><path d="M9 7V4h6v3m-7 4v6m8-6v6"/>',
  food: '<path d="M5 3v7a3 3 0 0 0 6 0V3M8 3v18M19 3c-2 2-3 5-3 8h3v10m0-18v8"/>',
  bed: '<path d="M3 20V5m18 15v-7h-11v-4H3m0 8h18m-18-4h7"/>',
  activity: '<path d="m2 20 7-12 4 7 3-4 6 9H2zM15 5h.01"/><circle cx="17.5" cy="5.5" r="2.5"/>',
  heart: '<path d="M20.8 8.6c0 4.6-8.8 10.7-8.8 10.7S3.2 13.2 3.2 8.6a4.5 4.5 0 0 1 8.8-1.5 4.5 4.5 0 0 1 8.8 1.5Z"/>',
  plane: '<path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/>',
  cloud: '<path d="M7 17a4 4 0 1 1 1-7.9 5 5 0 0 1 9.6 1.9H19a3 3 0 0 1 0 6H7Z"/>',
};

export function icon(name) {
  return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
}

export function escape(value = '') {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export const ext = (label, url, cls = '') => '<a class="' + cls + '" href="' + escape(url) + '" target="_blank" rel="noopener noreferrer">' + escape(label) + '</a>';
export const sourceLinks = (links = []) => links.map(([name, href]) => '<li>' + ext(name, href) + '</li>').join('');
export const heading = (en, name, summary = '') => '<div class="page-head"><div class="eyebrow"><span class="tick"></span>' + en + '</div><h1>' + name + '</h1>' + (summary ? '<p>' + summary + '</p>' : '') + '</div>';

export function placeLink(id, label = '查看詳情') {
  return '<button type="button" class="text-button" data-place="' + id + '">' + label + '</button>';
}

export function directionLink(id, label = 'Google Maps 導航') {
  const place = places[id];
  const destination = place.nav ?? place.ja + (place.address ? ' ' + place.address : '');
  if (id === 'rental') return '';
  return ext(id === 'ritsurin' ? '導航至栗林公園北口站（非民宿）' : place.mapLabel ? '導航至鳴門站（非民宿）' : label, mapsDirections(destination), 'button ghost');
}

export function photo(photos, id, alt, options = {}) {
  if (!photos[id]) return '';
  const loading = options.eager ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"';
  return '<img src="./' + escape(photos[id].file) + '" alt="' + escape(alt) + '"' + loading + ' decoding="async">';
}
