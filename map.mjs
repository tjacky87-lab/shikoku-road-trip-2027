import { days } from './data/trip.mjs';
import { places, categories } from './data/places.mjs';
import { escape, heading, directionLink, placeLink } from './ui.mjs';

const allBounds = [[33.44, 132.58], [34.98, 135.36]];
const labels = [
  [34.11, 133.07, '四 國  SHIKOKU'], [34.51, 133.74, '瀨 戶 內 海'], [34.88, 134.02, '本 州  HONSHU'],
  [33.32, 134.06, '太 平 洋'], [34.42, 134.89, '淡路島'],
];

export function mapView(selected) {
  return `<div class="wrap page-body">
    ${heading('ROUTE MAP', '互動路線地圖', '揀日期或地點類別，再撳地圖標記或列表查看詳情。地圖提供離線路線參考。同行提議可喺「一齊計劃」用店名或地址導航。')}
    <nav class="chip-row" aria-label="地圖日期篩選">
      <a class="chip" href="#drive${selected ? '/'+selected : ''}">自駕及泊車 ↗</a>
      <a class="chip" href="#map" ${!selected ? 'aria-current="true"' : ''}>全部日期</a>
      ${days.map((day, i) => `<a class="chip" href="#map/${i + 1}" ${selected === i + 1 ? 'aria-current="true"' : ''}><span class="dot" style="--c:${day.color}"></span>Day ${i + 1}</a>`).join('')}
    </nav>
    <div class="chip-row" aria-label="地點類型篩選">
      <button class="chip" type="button" data-map-category="all" aria-pressed="true">所有地點</button>
      ${Object.entries(categories).map(([key, name]) => `<button class="chip" type="button" data-map-category="${key}" aria-pressed="false">${name}</button>`).join('')}
    </div>
    <div class="map-layout">
      <div><div class="map-frame" id="trip-map" aria-label="互動地圖"></div>
        <p class="map-key"><span class="dash"></span> 汽車渡輪 · 較淡虛線為未有分段估算的連線 · Google Maps 作實際導航</p></div>
      <div class="data-panel"><h2>地點 <span class="subtext" id="map-count"></span></h2><div class="map-list" id="map-list"></div></div>
    </div>
  </div>`;
}

export function mountMap(element, selected, coastline, routes, compact = false) {
  const Leaflet = window.L;
  if (!Leaflet) {
    element.textContent = '地圖元件載入失敗。可透過每日行程開啟 Google Maps。';
    return { remove() {}, filter() {}, locate() {} };
  }
  // The route view can unmount before Leaflet's deferred zoom ends.
  const map = Leaflet.map(element, { zoomAnimation: false, scrollWheelZoom: false, zoomControl: !compact, minZoom: 6, maxZoom: 16, zoomSnap: 0.25 });
  map.fitBounds(allBounds, { padding: [24, 20], maxZoom: 12 });
  map.attributionControl.setPrefix(false).addAttribution('Natural Earth · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>／OSRM');
  if (coastline) Leaflet.geoJSON(coastline, {
    interactive: false, style: { color: '#879d87', weight: 1, fillOpacity: 1, fillColor: getComputedStyle(element).getPropertyValue('--map-land').trim() },
  }).addTo(map);
  const labelLayer = Leaflet.layerGroup(labels.map(([lat, lng, name]) => Leaflet.marker([lat, lng], {
    interactive: false, keyboard: false, icon: Leaflet.divIcon({ className: 'map-label', html: name, iconSize: [1, 1] }),
  }))).addTo(map);
  map.on('zoomend', () => {
    if (map.getZoom() > 10) labelLayer.remove();
    else labelLayer.addTo(map);
  });
  const active = days.map((day, i) => [day, i + 1]).filter(([, n]) => !selected || n === selected);
  const pointDays = new Map();
  for (const [day, n] of active) {
    for (const id of [...day.route, ...day.stops.map(s => s[2]).filter(Boolean), ...(day.extras ?? [])]) {
      if (places[id].coords && !pointDays.has(id)) pointDays.set(id, n);
    }
    const tracks = routes.filter(r => r.day === n);
    for (const r of tracks) {
      Leaflet.polyline(r.shape.map(([lng, lat]) => [lat, lng]), {
        color: day.color, weight: compact ? 2.5 : 3.4, opacity: 0.9, interactive: false,
      }).addTo(map);
    }
    const hasLeg = (a, b) => tracks.some(track => track.ids.some((id, i) => id === a && track.ids[i + 1] === b));
    for (const [i, id] of day.route.entries()) {
      const next = day.route[i + 1];
      if (!next || hasLeg(id, next)) continue;
      const ferry = day.ferries?.some(([from, to]) => id === from && next === to);
      Leaflet.polyline([places[id].coords, places[next].coords], {
        color: day.color, weight: ferry ? 3.4 : 2.2, dashArray: ferry ? '8 6' : '4 6', opacity: ferry ? 1 : 0.57,
        interactive: false,
      }).addTo(map);
    }
  }
  const markers = Leaflet.layerGroup().addTo(map);
  const markerById = new Map();
  function filter(category) {
    markers.clearLayers();
    markerById.clear();
    const list = document.querySelector('#map-list');
    const ids = compact ? ['kix', 'aburiya', 'narutoHome', 'ninja', 'naruto', 'aquarium', 'besso', 'kayak', 'godValley', 'paraglide', 'tahi', 'ritsurin', 'angel', 'himeji']
      : [...pointDays.keys()].filter(id => category === 'all' || places[id].type === category);
    for (const id of ids) {
      const p = places[id];
      if (!p.coords) continue;
      const n = pointDays.get(id);
      const m = Leaflet.marker(p.coords, {
        title: p.mapLabel || p.name, alt: p.mapLabel || p.name, riseOnHover: true,
        icon: Leaflet.divIcon({ className: 'map-pin', html: String(n), iconAnchor: [12, 12], popupAnchor: [0, -12] }),
      });
      m.on('add', () => m.getElement()?.style.setProperty('--c', days[n - 1].color));
      m.bindPopup(`<strong>${escape(p.name)}</strong><p>${escape(p.mapLabel || categories[p.type])}</p><div class="place-actions">${placeLink(id)}${directionLink(id, '導航')}</div>`);
      m.addTo(markers);
      markerById.set(id, m);
    }
    if (list) {
      document.querySelector('#map-count').textContent = '· ' + ids.length;
      list.innerHTML = ids.map(id =>
        `<div class="map-item"><button type="button" data-map-place="${id}">${escape(places[id].name + (places[id].mapLabel ? '（車站示意）' : ''))}</button><small>${categories[places[id].type]}</small></div>`).join('')
        || '<p class="subtext">呢日暫時冇此類地點。</p>';
    }
  }
  filter('all');
  const coordinates = [...pointDays.keys()].map(id => places[id].coords).filter(Boolean);
  if (selected && coordinates.length > 0) map.fitBounds(coordinates, { padding: [24, 20], maxZoom: 12 });
  return {
    filter,
    locate(id) {
      const marker = markerById.get(id);
      if (!marker) return false;
      map.setView(marker.getLatLng(), Math.max(map.getZoom(), 11));
      marker.openPopup();
      return true;
    },
    recolor() {
      map.eachLayer(layer => {
        if (layer instanceof Leaflet.GeoJSON) layer.setStyle({ fillColor: getComputedStyle(element).getPropertyValue('--map-land').trim() });
      });
    },
    remove() { map.remove(); },
  };
}
