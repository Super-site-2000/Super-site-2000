/**
 * Mapa Interativo do Recinto da Conferência — CCS 2027
 * Leaflet.js com L.CRS.Simple sobre planta ilustrada do evento,
 * mostrando espaços onde acontecem as sessões e pontos de interesse eco.
 */
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { initLayout } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { categories, locations } from '../data/locations.js';
import { sessions } from '../data/schedule.js';
import {
  getLang,
  onLangChange,
  ui,
  localizeCategory,
  localizeLocation,
  localizeSession,
} from '../i18n/translations.js';

initLayout();

// ── State ──
let activeCategory = 'all';
let activeLocationId = null;
const markersById = new Map();

// ── DOM References ──
const filtersEl = document.getElementById('map-filters');
const listEl = document.getElementById('location-list');
const countEl = document.getElementById('location-count');
const resetBtn = document.getElementById('reset-map-btn');
const mapWrapper = document.getElementById('map-wrapper');
const mapEl = document.getElementById('upl-map');
const zoomHint = document.getElementById('map-zoom-hint');
const zoomHintText = document.getElementById('map-zoom-hint-text');

// ── Session lookup map ──
const sessionById = new Map(sessions.map(s => [s.id, s]));

// ── Initialize Leaflet Venue Map (CRS.Simple + Illustrated SVG Floorplan) ──
const MAP_BOUNDS = [
  [0, 0],
  [700, 1000],
];
const MAX_BOUNDS = [
  [-90, -110],
  [790, 1110],
];

const map = L.map(mapEl, {
  crs: L.CRS.Simple,
  minZoom: -1,
  maxZoom: 2,
  zoomSnap: 0.25,
  zoomDelta: 0.5,
  scrollWheelZoom: false,
  zoomControl: true,
  maxBounds: MAX_BOUNDS,
  maxBoundsViscosity: 0.85,
  attributionControl: false,
});

L.imageOverlay('/images/conference-venue-map.svg', MAP_BOUNDS, {
  interactive: false,
  alt: ui('map.venueAlt'),
}).addTo(map);

map.fitBounds(MAP_BOUNDS, { padding: [16, 16] });

const markerLayer = L.layerGroup().addTo(map);

function syncZoomHintText() {
  if (!zoomHintText) return;
  zoomHintText.textContent = map.scrollWheelZoom.enabled()
    ? ui('map.zoomActive')
    : ui('map.zoomPrompt');
}

// ── Scroll-Hijack Prevention ──
function enableMapScrollZoom() {
  if (!map.scrollWheelZoom.enabled()) {
    map.scrollWheelZoom.enable();
    syncZoomHintText();
    if (zoomHint) zoomHint.classList.add('border-mint/50');
  }
}

function disableMapScrollZoom() {
  if (map.scrollWheelZoom.enabled()) {
    map.scrollWheelZoom.disable();
    syncZoomHintText();
    if (zoomHint) zoomHint.classList.remove('border-mint/50');
  }
}

mapEl.addEventListener('pointerdown', enableMapScrollZoom);
map.on('click', enableMapScrollZoom);
mapWrapper.addEventListener('mouseleave', disableMapScrollZoom);

requestAnimationFrame(() => {
  map.invalidateSize();
  if (!activeLocationId) {
    map.fitBounds(MAP_BOUNDS, { padding: [16, 16] });
  }
});
window.addEventListener('resize', () => map.invalidateSize());

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function createCustomDivIcon(loc, isActive = false) {
  const iconName = loc.iconType || (loc.category === 'event' ? 'mic' : 'leaf');
  const size = loc.category === 'event' ? 34 : 30;
  const activeClass = isActive ? 'ccs-map-pin--active' : '';
  const svgHtml = icon(iconName, 'w-4 h-4');

  return L.divIcon({
    className: 'ccs-map-pin-wrapper',
    html: `<div class="ccs-map-pin ccs-map-pin--${loc.category} ${activeClass}" aria-hidden="true">${svgHtml}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2 + 6)],
  });
}

function buildPopupHtml(rawLoc) {
  const lang = getLang();
  const loc = localizeLocation(rawLoc, lang);
  const locSessions = (loc.sessions || [])
    .map(id => sessionById.get(id))
    .filter(Boolean)
    .map(s => localizeSession(s, lang));

  const kickerColor = loc.category === 'event' ? 'text-forest' : 'text-obsidian/70';

  const actionsHtml =
    locSessions.length > 0
      ? `
      <div class="mt-3 pt-3 border-t border-[rgba(6,7,14,0.1)]">
        <p class="text-[11px] font-semibold uppercase tracking-wider text-forest mb-1.5">
          ${escapeHtml(ui('map.sessionsTitle', {}, lang))} (${locSessions.length})
        </p>
        <ul class="space-y-1.5 list-none m-0 p-0 mb-3">
          ${locSessions
            .map(
              s => `
            <li class="text-xs text-obsidian/85 leading-snug">
              <strong class="text-obsidian tabular-nums">${escapeHtml(s.time)}</strong> · ${escapeHtml(s.title)}
            </li>`
            )
            .join('')}
        </ul>
        <a href="/programa.html?local=${encodeURIComponent(loc.id)}"
          class="ccs-popup-cta inline-flex items-center justify-center gap-1.5 w-full rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white min-h-[44px] transition">
          <span>${escapeHtml(ui('map.viewSessionsCta', {}, lang))}</span>
          ${icon('arrow-right', 'w-3.5 h-3.5 shrink-0')}
        </a>
      </div>`
      : loc.category === 'event'
        ? `
      <div class="mt-3 pt-3 border-t border-[rgba(6,7,14,0.1)]">
        <a href="/programa.html"
          class="ccs-popup-cta inline-flex items-center justify-center gap-1.5 w-full rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white min-h-[44px] transition">
          <span>${escapeHtml(ui('map.viewFullProgramCta', {}, lang))}</span>
          ${icon('arrow-right', 'w-3.5 h-3.5 shrink-0')}
        </a>
      </div>`
        : '';

  const floorHtml = loc.floor
    ? `<p class="text-xs font-medium text-obsidian/85 flex items-start gap-1.5 mb-2">
        ${icon('layers', 'w-3.5 h-3.5 text-forest shrink-0 mt-0.5')}
        <span>${escapeHtml(loc.floor)}</span>
      </p>`
    : '';

  return `
    <div class="p-4 font-sans text-obsidian">
      <p class="text-[11px] font-semibold uppercase tracking-wider mb-1 ${kickerColor}">
        ${escapeHtml(loc.badge || '')}
      </p>
      <h3 class="text-sm font-bold text-obsidian leading-snug mb-1">${escapeHtml(loc.name)}</h3>
      <p class="text-xs font-medium text-forest mb-1.5">${escapeHtml(loc.address)}</p>
      ${floorHtml}
      <p class="text-xs text-obsidian/75 leading-relaxed mb-2">${escapeHtml(loc.description)}</p>
      <p class="text-[11px] text-obsidian/65 flex items-start gap-1.5">
        ${icon('accessibility', 'w-3.5 h-3.5 text-forest shrink-0 mt-0.5')}
        <span>${escapeHtml(loc.accessibility)}</span>
      </p>
      ${actionsHtml}
    </div>
  `;
}

function getFilteredLocations() {
  if (activeCategory === 'all') return locations;
  return locations.filter(loc => loc.category === activeCategory);
}

function renderFilters() {
  const lang = getLang();
  filtersEl.innerHTML = '';
  categories.forEach(rawCat => {
    const cat = localizeCategory(rawCat, lang);
    const isActive = activeCategory === cat.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    btn.className = `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer ${
      isActive
        ? 'bg-forest text-white border border-forest'
        : 'bg-white text-obsidian border border-[rgba(6,7,14,0.16)] hover:border-forest'
    }`;
    btn.textContent = cat.label;
    btn.addEventListener('click', () => {
      activeCategory = cat.id;
      activeLocationId = null;
      renderFilters();
      renderLocationsAndMarkers(true);
    });
    filtersEl.appendChild(btn);
  });
}

function updateActiveStyles() {
  locations.forEach(loc => {
    const marker = markersById.get(loc.id);
    if (marker) {
      const isSelected = loc.id === activeLocationId;
      const pinEl = marker.getElement()?.querySelector('.ccs-map-pin');
      if (pinEl) {
        pinEl.classList.toggle('ccs-map-pin--active', isSelected);
      }
      marker.setZIndexOffset(isSelected ? 1000 : 0);
    }
  });

  const cards = listEl.querySelectorAll('[data-location-id]');
  cards.forEach(card => {
    const id = card.getAttribute('data-location-id');
    const selectBtn = card.querySelector('.loc-select-btn');
    const isSelected = id === activeLocationId;
    if (isSelected) {
      card.classList.remove('bg-white', 'border-[rgba(6,7,14,0.12)]');
      card.classList.add('bg-lavender', 'border-forest', 'ring-2', 'ring-forest/20');
    } else {
      card.classList.add('bg-white', 'border-[rgba(6,7,14,0.12)]');
      card.classList.remove('bg-lavender', 'border-forest', 'ring-2', 'ring-forest/20');
    }
    if (selectBtn) {
      selectBtn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    }
  });
}

function selectLocation(locId, { flyToMarker = true, openPopup = true, scrollCard = false } = {}) {
  const loc = locations.find(item => item.id === locId);
  if (!loc) return;

  activeLocationId = locId;
  updateActiveStyles();

  const marker = markersById.get(locId);
  if (marker) {
    if (flyToMarker) {
      map.stop();
      const targetZoom = Math.max(map.getZoom(), 0.75);
      map.flyTo([loc.lat, loc.lng], targetZoom, { duration: 0.55 });
    }
    if (openPopup) {
      marker.openPopup();
    }
  }

  if (scrollCard && window.innerWidth >= 1024 && listEl.scrollHeight > listEl.clientHeight) {
    const targetCard = listEl.querySelector(`[data-location-id="${locId}"]`);
    if (targetCard) {
      const offsetTop = targetCard.offsetTop - listEl.offsetTop - 12;
      listEl.scrollTo({ top: Math.max(0, offsetTop), behavior: 'smooth' });
    }
  }
}

function renderLocationsAndMarkers(fitToBounds = false) {
  const lang = getLang();
  const filtered = getFilteredLocations();
  countEl.textContent = `${filtered.length} ${
    filtered.length === 1 ? ui('map.pointSingular', {}, lang) : ui('map.pointPlural', {}, lang)
  }`;

  map.closePopup();
  markerLayer.clearLayers();
  markersById.clear();
  listEl.innerHTML = '';

  const bounds = [];

  filtered.forEach(rawLoc => {
    const loc = localizeLocation(rawLoc, lang);
    const marker = L.marker([loc.lat, loc.lng], {
      icon: createCustomDivIcon(loc, loc.id === activeLocationId),
      title: loc.name,
      alt: loc.name,
    });

    marker.bindPopup(buildPopupHtml(rawLoc), {
      maxWidth: 300,
      autoPan: true,
      autoPanPadding: [24, 24],
      className: 'ccs-leaflet-popup',
    });

    marker.on('click', () => {
      selectLocation(loc.id, { flyToMarker: false, openPopup: true, scrollCard: true });
    });

    marker.addTo(markerLayer);
    markersById.set(loc.id, marker);
    bounds.push([loc.lat, loc.lng]);

    const iconName = loc.iconType || (loc.category === 'event' ? 'mic' : 'leaf');
    const iconBoxColor =
      loc.category === 'event'
        ? 'bg-forest text-white'
        : 'bg-white text-forest border border-forest/30';

    const card = document.createElement('article');
    card.setAttribute('data-location-id', loc.id);
    card.className =
      'rounded-lg bg-white border border-[rgba(6,7,14,0.12)] p-4 transition hover:border-forest';

    const locSessions = (loc.sessions || []).map(id => sessionById.get(id)).filter(Boolean);

    card.innerHTML = `
      <button type="button"
        aria-pressed="${loc.id === activeLocationId ? 'true' : 'false'}"
        class="loc-select-btn w-full text-left cursor-pointer rounded focus-visible:outline-none">
        <div class="flex items-start gap-3">
          <div class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconBoxColor}">
            ${icon(iconName, 'w-4 h-4')}
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-forest mb-1">
              ${escapeHtml(loc.badge || '')}
            </p>
            <h3 class="text-sm font-bold text-obsidian leading-snug mb-1">${escapeHtml(loc.name)}</h3>
            <p class="text-xs font-medium text-obsidian/60 mb-1.5">${escapeHtml(loc.address)}${loc.floor ? ` · ${escapeHtml(loc.floor)}` : ''}</p>
            <p class="text-xs text-obsidian/75 leading-relaxed">${escapeHtml(loc.description)}</p>
          </div>
        </div>
      </button>

      <div class="mt-3 pt-2.5 border-t border-[rgba(6,7,14,0.08)] flex flex-wrap items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 text-[11px] text-obsidian/65">
          ${icon('accessibility', 'w-3.5 h-3.5 text-forest shrink-0')}
          <span>${escapeHtml(loc.accessibility)}</span>
        </span>
        ${
          locSessions.length > 0
            ? `<a href="/programa.html?local=${encodeURIComponent(loc.id)}"
                class="inline-flex items-center justify-center gap-1 rounded-full bg-forest/10 px-3 py-1.5 text-xs font-semibold text-forest hover:bg-forest hover:text-white transition no-underline min-h-[44px] whitespace-nowrap shrink-0">
                <span>${locSessions.length} ${
                  locSessions.length === 1
                    ? escapeHtml(ui('map.eventSingular', {}, lang))
                    : escapeHtml(ui('map.eventPlural', {}, lang))
                }</span>
                ${icon('arrow-right', 'w-3.5 h-3.5 shrink-0')}
              </a>`
            : ''
        }
      </div>
    `;

    const selectBtn = card.querySelector('.loc-select-btn');
    selectBtn.addEventListener('click', () => {
      selectLocation(loc.id, { flyToMarker: true, openPopup: true, scrollCard: false });
    });

    listEl.appendChild(card);
  });

  updateActiveStyles();

  if (fitToBounds) {
    if (activeCategory === 'all') {
      map.fitBounds(MAP_BOUNDS, { padding: [16, 16] });
    } else if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [64, 64], maxZoom: 0.75 });
    }
  }
}

resetBtn.addEventListener('click', () => {
  activeLocationId = null;
  updateActiveStyles();
  map.closePopup();
  map.fitBounds(MAP_BOUNDS, { padding: [16, 16] });
});

// ── Boot ──
syncZoomHintText();
renderFilters();
renderLocationsAndMarkers(true);

onLangChange(() => {
  syncZoomHintText();
  renderFilters();
  renderLocationsAndMarkers(false);
});

const params = new URLSearchParams(window.location.search);
const initialLocal = params.get('local');
if (initialLocal && locations.some(l => l.id === initialLocal)) {
  setTimeout(() => {
    selectLocation(initialLocal, { flyToMarker: true, openPopup: true, scrollCard: true });
  }, 250);
}
