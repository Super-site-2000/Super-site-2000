/**
 * Mapa Interativo das Escolas e Campus da UPL — CCS 2027
 * Leaflet.js com CartoDB Positron, marcadores personalizados, filtros sincronizados
 * e proteção contra scroll-hijack.
 */
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { initLayout } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { categories, locations } from '../data/locations.js';
import { sessions } from '../data/schedule.js';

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

// ── Initialize Leaflet Map (scrollWheelZoom disabled by default) ──
const LISBON_CENTER = [38.7585, -9.148];
const map = L.map(mapEl, {
  center: LISBON_CENTER,
  zoom: 13,
  scrollWheelZoom: false,
  zoomControl: true,
});

L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  subdomains: 'abcd',
  maxZoom: 19,
}).addTo(map);

const markerLayer = L.layerGroup().addTo(map);

// ── Scroll-Hijack Prevention ──
function enableMapScrollZoom() {
  if (!map.scrollWheelZoom.enabled()) {
    map.scrollWheelZoom.enable();
    if (zoomHint && zoomHintText) {
      zoomHintText.textContent = 'Zoom ativo — saia do mapa para deslocar a página';
      zoomHint.classList.add('border-mint/50');
    }
  }
}

function disableMapScrollZoom() {
  if (map.scrollWheelZoom.enabled()) {
    map.scrollWheelZoom.disable();
    if (zoomHint && zoomHintText) {
      zoomHintText.textContent = 'Clique no mapa para ativar zoom';
      zoomHint.classList.remove('border-mint/50');
    }
  }
}

mapEl.addEventListener('pointerdown', enableMapScrollZoom);
map.on('click', enableMapScrollZoom);
mapWrapper.addEventListener('mouseleave', disableMapScrollZoom);

// Ensure Leaflet recalculates dimensions cleanly after layout paint
requestAnimationFrame(() => map.invalidateSize());
window.addEventListener('resize', () => map.invalidateSize());

/**
 * Escapa HTML básico
 */
function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Cria o ícone personalizado (L.divIcon) para cada marcador
 */
function createCustomDivIcon(loc, isActive = false) {
  const iconName = loc.iconType || (loc.category === 'campus' ? 'building' : loc.category === 'mobility' ? 'train' : 'droplet');
  const size = loc.category === 'campus' ? 40 : 36;
  const activeClass = isActive ? 'ccs-map-pin--active' : '';
  const svgHtml = icon(iconName, 'w-4 h-4');

  return L.divIcon({
    className: 'ccs-map-pin-wrapper',
    html: `<div class="ccs-map-pin ccs-map-pin--${loc.category} ${activeClass}" aria-hidden="true">${svgHtml}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2 + 4)],
  });
}

/**
 * Gera o HTML do popup Leaflet em PT-PT
 */
function buildPopupHtml(loc) {
  const locSessions = (loc.sessions || []).map(id => sessionById.get(id)).filter(Boolean);

  const badgeStyle =
    loc.category === 'campus'
      ? 'bg-forest text-white'
      : loc.category === 'mobility'
        ? 'bg-obsidian text-white'
        : 'bg-lavender text-forest border border-forest/30';

  const sessionsHtml =
    locSessions.length > 0
      ? `
      <div class="mt-3 pt-3 border-t border-[rgba(6,7,14,0.1)]">
        <p class="text-[11px] font-semibold uppercase tracking-wider text-forest mb-1.5">
          Sessões neste local (${locSessions.length})
        </p>
        <ul class="space-y-1.5 list-none m-0 p-0 mb-3">
          ${locSessions
            .map(
              s => `
            <li class="text-xs text-obsidian/85 leading-snug">
              <strong class="text-obsidian">${escapeHtml(s.time)}</strong> · ${escapeHtml(s.title)}
            </li>`
            )
            .join('')}
        </ul>
        <a href="/programa.html?local=${encodeURIComponent(loc.id)}"
          class="ccs-popup-cta inline-flex items-center justify-center gap-1.5 w-full rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white min-h-[44px] transition">
          <span>Ver sessões no Programa</span>
          ${icon('arrow-right', 'w-3.5 h-3.5 shrink-0')}
        </a>
      </div>`
      : loc.category === 'campus'
        ? `
      <div class="mt-3 pt-3 border-t border-[rgba(6,7,14,0.1)]">
        <a href="/programa.html"
          class="ccs-popup-cta inline-flex items-center justify-center gap-1.5 w-full rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white min-h-[44px] transition">
          <span>Consultar Programa</span>
          ${icon('arrow-right', 'w-3.5 h-3.5 shrink-0')}
        </a>
      </div>`
        : '';

  return `
    <div class="p-4 font-sans text-obsidian">
      <span class="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider mb-2 ${badgeStyle}">
        ${escapeHtml(loc.badge || '')}
      </span>
      <h3 class="text-sm font-bold text-obsidian leading-snug mb-1">${escapeHtml(loc.name)}</h3>
      <p class="text-xs font-medium text-forest mb-2">${escapeHtml(loc.address)}</p>
      <p class="text-xs text-obsidian/75 leading-relaxed mb-2">${escapeHtml(loc.description)}</p>
      <p class="text-[11px] text-obsidian/65 flex items-center gap-1.5">
        ${icon('accessibility', 'w-3.5 h-3.5 text-forest shrink-0')}
        <span>${escapeHtml(loc.accessibility)}</span>
      </p>
      ${sessionsHtml}
    </div>
  `;
}

/**
 * Devolve os locais filtrados pela categoria atual
 */
function getFilteredLocations() {
  if (activeCategory === 'all') return locations;
  return locations.filter(loc => loc.category === activeCategory);
}

/**
 * Renderiza os botões de filtro por categoria
 */
function renderFilters() {
  filtersEl.innerHTML = '';
  categories.forEach(cat => {
    const isActive = activeCategory === cat.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    btn.className = `inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition min-h-[44px] cursor-pointer ${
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

/**
 * Atualiza destaques nos marcadores e cartões
 */
function updateActiveStyles() {
  locations.forEach(loc => {
    const marker = markersById.get(loc.id);
    if (marker) {
      const isSelected = loc.id === activeLocationId;
      marker.setIcon(createCustomDivIcon(loc, isSelected));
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

/**
 * Seleciona um local: sincroniza cartão e marcador
 */
function selectLocation(locId, { flyToMarker = true, openPopup = true, scrollCard = false } = {}) {
  const loc = locations.find(item => item.id === locId);
  if (!loc) return;

  activeLocationId = locId;
  updateActiveStyles();

  const marker = markersById.get(locId);
  if (marker) {
    if (flyToMarker) {
      map.flyTo([loc.lat, loc.lng], 16, { duration: 0.7 });
    }
    if (openPopup) {
      marker.openPopup();
    }
  }

  if (scrollCard) {
    const targetCard = listEl.querySelector(`[data-location-id="${locId}"]`);
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } else if (window.innerWidth < 1024) {
    // Em ecrãs móveis/tablet, assegurar que o mapa fica visível ao clicar num cartão
    mapWrapper.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

/**
 * Renderiza a lista de locais e os marcadores no mapa
 */
function renderLocationsAndMarkers(fitToBounds = false) {
  const filtered = getFilteredLocations();
  countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'local' : 'locais'}`;

  markerLayer.clearLayers();
  markersById.clear();
  listEl.innerHTML = '';

  const bounds = [];

  filtered.forEach(loc => {
    // 1. Criar marcador Leaflet
    const marker = L.marker([loc.lat, loc.lng], {
      icon: createCustomDivIcon(loc, loc.id === activeLocationId),
      title: loc.name,
      alt: loc.name,
    });

    marker.bindPopup(buildPopupHtml(loc), {
      maxWidth: 290,
      className: 'ccs-leaflet-popup',
    });

    marker.on('click', () => {
      selectLocation(loc.id, { flyToMarker: false, openPopup: true, scrollCard: true });
    });

    marker.addTo(markerLayer);
    markersById.set(loc.id, marker);
    bounds.push([loc.lat, loc.lng]);

    // 2. Criar cartão na lista lateral
    const iconName = loc.iconType || 'map-pin';
    const badgeColor =
      loc.category === 'campus'
        ? 'bg-forest text-white'
        : loc.category === 'mobility'
          ? 'bg-obsidian text-white'
          : 'bg-lavender text-forest border border-forest/30';

    const iconBoxColor =
      loc.category === 'campus'
        ? 'bg-forest text-mint'
        : loc.category === 'mobility'
          ? 'bg-obsidian text-mint'
          : 'bg-lavender text-forest border border-forest/30';

    const card = document.createElement('article');
    card.setAttribute('data-location-id', loc.id);
    card.className =
      'rounded-lg bg-white border border-[rgba(6,7,14,0.12)] p-4 transition hover:border-forest';

    const locSessionsCount = (loc.sessions || []).length;

    card.innerHTML = `
      <button type="button"
        aria-pressed="${loc.id === activeLocationId ? 'true' : 'false'}"
        class="loc-select-btn w-full text-left cursor-pointer rounded focus-visible:outline-none">
        <div class="flex items-start gap-3">
          <div class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconBoxColor}">
            ${icon(iconName, 'w-4 h-4')}
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <span class="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${badgeColor}">
                ${escapeHtml(loc.badge || '')}
              </span>
            </div>
            <h3 class="text-sm font-bold text-obsidian leading-snug mb-1">${escapeHtml(loc.name)}</h3>
            <p class="text-xs font-medium text-forest mb-1.5">${escapeHtml(loc.address)}</p>
            <p class="text-xs text-obsidian/70 leading-relaxed">${escapeHtml(loc.description)}</p>
          </div>
        </div>
      </button>

      <div class="mt-3 pt-2.5 border-t border-[rgba(6,7,14,0.08)] flex flex-wrap items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 text-[11px] text-obsidian/65">
          ${icon('accessibility', 'w-3.5 h-3.5 text-forest shrink-0')}
          <span>${escapeHtml(loc.accessibility)}</span>
        </span>
        ${
          locSessionsCount > 0
            ? `<a href="/programa.html?local=${encodeURIComponent(loc.id)}"
                class="inline-flex items-center justify-center gap-1 rounded-full bg-forest/10 px-3 py-1.5 text-xs font-semibold text-forest hover:bg-forest hover:text-white transition no-underline min-h-[44px]">
                <span>${locSessionsCount} ${locSessionsCount === 1 ? 'sessão' : 'sessões'}</span>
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

  if (fitToBounds && bounds.length > 0) {
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
  }
}

// ── Reset View Button ──
resetBtn.addEventListener('click', () => {
  activeLocationId = null;
  updateActiveStyles();
  map.closePopup();
  const filtered = getFilteredLocations();
  if (filtered.length > 0) {
    const bounds = filtered.map(loc => [loc.lat, loc.lng]);
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
  } else {
    map.setView(LISBON_CENTER, 13);
  }
});

// ── Boot ──
renderFilters();
renderLocationsAndMarkers(true);

// Verificar parâmetro opcional ?local=id na URL
const params = new URLSearchParams(window.location.search);
const initialLocal = params.get('local');
if (initialLocal && locations.some(l => l.id === initialLocal)) {
  setTimeout(() => {
    selectLocation(initialLocal, { flyToMarker: true, openPopup: true, scrollCard: true });
  }, 250);
}
