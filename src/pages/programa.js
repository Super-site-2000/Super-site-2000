/**
 * Programa & Meu Percurso — CCS 2027
 * Gestão de filtros por dia, eixo temático, local e persistência em localStorage.
 */
import { initLayout } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { days, axes, sessions } from '../data/schedule.js';
import { locations } from '../data/locations.js';
import {
  getLang,
  onLangChange,
  ui,
  localizeDay,
  localizeAxis,
  localizeSession,
  localizeLocation,
} from '../i18n/translations.js';

initLayout();

const STORAGE_KEY = 'ccs2027_saved_sessions';

// ── State ──
const urlParams = new URLSearchParams(window.location.search);
let localFilter = urlParams.get('local') || '';
let activeDay = localFilter ? 'all' : 'dia1';
let activeAxis = 'all';
let onlySaved = false;
let savedIds = loadSavedSessions();
let hasRenderedInitial = false;

// ── Lookups ──
const axisLabelById = new Map(axes.map(a => [a.id, a.label]));
const dayById = new Map(days.map(d => [d.id, d]));
const locationById = new Map(locations.map(l => [l.id, l]));

// ── DOM References ──
const dayFiltersEl = document.getElementById('day-filters');
const axisFiltersEl = document.getElementById('axis-filters');
const myRouteToggleBtn = document.getElementById('my-route-toggle');
const savedCountBadgeEl = document.getElementById('saved-count-badge');
const sessionsCountEl = document.getElementById('sessions-count');
const dayThemeTitleEl = document.getElementById('day-theme-title');
const sessionsGridEl = document.getElementById('sessions-grid');
const localBannerEl = document.getElementById('local-filter-banner');
const localFilterNameEl = document.getElementById('local-filter-name');
const clearLocalBtn = document.getElementById('clear-local-filter');

function loadSavedSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

function persistSavedSessions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(savedIds)));
  } catch {
    // Ignorar falhas de armazenamento privado
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function updateSavedCounter() {
  savedCountBadgeEl.textContent = String(savedIds.size);
  myRouteToggleBtn.setAttribute('aria-pressed', onlySaved ? 'true' : 'false');

  if (onlySaved) {
    myRouteToggleBtn.classList.remove('bg-white', 'text-obsidian', 'border-[rgba(6,7,14,0.2)]');
    myRouteToggleBtn.classList.add('bg-forest', 'text-white', 'border-forest');
    savedCountBadgeEl.classList.remove('bg-mint', 'text-obsidian');
    savedCountBadgeEl.classList.add('bg-white', 'text-forest');
  } else {
    myRouteToggleBtn.classList.add('bg-white', 'text-obsidian', 'border-[rgba(6,7,14,0.2)]');
    myRouteToggleBtn.classList.remove('bg-forest', 'text-white', 'border-forest');
    savedCountBadgeEl.classList.add('bg-mint', 'text-obsidian');
    savedCountBadgeEl.classList.remove('bg-white', 'text-forest');
  }
}

function renderLocalBanner() {
  const lang = getLang();
  if (localFilter && locationById.has(localFilter)) {
    const loc = localizeLocation(locationById.get(localFilter), lang);
    localFilterNameEl.textContent = loc.name;
    localBannerEl.classList.remove('hidden');
  } else {
    localFilter = '';
    localBannerEl.classList.add('hidden');
  }
}

function renderDayFilters() {
  const lang = getLang();
  dayFiltersEl.innerHTML = '';

  const dayOptions = [
    ...days.map(d => {
      const ld = localizeDay(d, lang);
      return { id: ld.id, label: ld.label };
    }),
    { id: 'all', label: ui('program.allDays', {}, lang) },
  ];

  dayOptions.forEach(opt => {
    const isActive = activeDay === opt.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    btn.className = `inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition min-h-[44px] cursor-pointer ${
      isActive
        ? 'bg-obsidian text-white border border-obsidian'
        : 'bg-white text-obsidian border border-[rgba(6,7,14,0.16)] hover:border-forest'
    }`;
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      activeDay = opt.id;
      renderDayFilters();
      renderSessions();
    });
    dayFiltersEl.appendChild(btn);
  });

  if (activeDay === 'all') {
    dayThemeTitleEl.textContent = onlySaved
      ? ui('program.myRouteAll', {}, lang)
      : ui('program.fullProgramTitle', {}, lang);
  } else {
    const rawDay = dayById.get(activeDay);
    const dayObj = rawDay ? localizeDay(rawDay, lang) : null;
    dayThemeTitleEl.textContent = dayObj ? `${dayObj.label}: ${dayObj.title}` : '';
  }
}

function renderAxisFilters() {
  const lang = getLang();
  axisFiltersEl.innerHTML = '';

  axes.forEach(rawAxis => {
    const axis = localizeAxis(rawAxis, lang);
    const isActive = activeAxis === axis.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    btn.className = `inline-flex items-center justify-center rounded-full px-4 py-2 text-xs md:text-sm font-semibold transition min-h-[44px] cursor-pointer ${
      isActive
        ? 'bg-forest text-white border border-forest'
        : 'bg-white text-obsidian border border-[rgba(6,7,14,0.16)] hover:border-forest'
    }`;
    btn.textContent = axis.label;
    btn.addEventListener('click', () => {
      activeAxis = axis.id;
      renderAxisFilters();
      renderSessions();
    });
    axisFiltersEl.appendChild(btn);
  });
}

function getFilteredSessions() {
  return sessions.filter(s => {
    if (activeDay !== 'all' && s.day !== activeDay) return false;
    if (activeAxis !== 'all' && s.axis !== activeAxis) return false;
    if (onlySaved && !savedIds.has(s.id)) return false;
    if (localFilter && s.locationId !== localFilter) return false;
    return true;
  });
}

function toggleSaveSession(sessionId) {
  if (savedIds.has(sessionId)) {
    savedIds.delete(sessionId);
  } else {
    savedIds.add(sessionId);
  }
  persistSavedSessions();
  updateSavedCounter();
  savedCountBadgeEl.classList.remove('ccs-badge-pop');
  requestAnimationFrame(() => {
    savedCountBadgeEl.classList.add('ccs-badge-pop');
  });
  renderSessions();
}

function renderSessions() {
  const lang = getLang();
  const filtered = getFilteredSessions();
  sessionsCountEl.textContent = `${filtered.length} ${
    filtered.length === 1
      ? ui('program.sessionSingular', {}, lang)
      : ui('program.sessionPlural', {}, lang)
  }`;
  sessionsGridEl.innerHTML = '';

  if (filtered.length === 0) {
    const emptyCard = document.createElement('div');
    emptyCard.className =
      'lg:col-span-2 rounded-lg bg-white border border-[rgba(6,7,14,0.12)] p-10 text-center';
    emptyCard.innerHTML = `
      <p class="text-lg font-bold text-obsidian mb-2">
        ${escapeHtml(
          onlySaved && savedIds.size === 0
            ? ui('program.emptySavedTitle', {}, lang)
            : ui('program.emptyFilterTitle', {}, lang)
        )}
      </p>
      <p class="text-sm text-obsidian/70 max-w-md mx-auto mb-6">
        ${escapeHtml(
          onlySaved && savedIds.size === 0
            ? ui('program.emptySavedDesc', {}, lang)
            : ui('program.emptyFilterDesc', {}, lang)
        )}
      </p>
      <button type="button" id="reset-program-filters"
        class="inline-flex items-center justify-center gap-2 rounded-full bg-mint px-6 py-3 text-sm font-semibold text-obsidian hover:brightness-110 transition min-h-[44px] cursor-pointer">
        ${escapeHtml(ui('program.viewAllProgram', {}, lang))}
      </button>
    `;
    sessionsGridEl.appendChild(emptyCard);
    emptyCard.querySelector('#reset-program-filters').addEventListener('click', () => {
      activeDay = 'all';
      activeAxis = 'all';
      onlySaved = false;
      localFilter = '';
      if (window.location.search) {
        window.history.replaceState({}, '', window.location.pathname);
      }
      renderLocalBanner();
      updateSavedCounter();
      renderDayFilters();
      renderAxisFilters();
      renderSessions();
    });
    return;
  }

  filtered.forEach(rawSession => {
    const s = localizeSession(rawSession, lang);
    const isSaved = savedIds.has(s.id);
    const axisObj = axes.find(a => a.id === s.axis);
    const axisLabel = axisObj ? localizeAxis(axisObj, lang).label : axisLabelById.get(s.axis) || s.axis;

    const card = document.createElement('article');
    card.setAttribute('data-motion-card', '');
    card.className = `rounded-lg border p-6 flex flex-col h-full justify-between transition ${
      isSaved
        ? 'bg-lavender/50 border-forest shadow-sm'
        : 'bg-white border-[rgba(6,7,14,0.12)] hover:border-forest'
    }`;

    card.innerHTML = `
      <div>
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div class="flex flex-wrap items-center gap-2">
            <span class="eyebrow rounded-full bg-obsidian text-white px-3 py-1">
              ${escapeHtml(s.day === 'dia1' ? ui('program.day1Pill', {}, lang) : ui('program.day2Pill', {}, lang))}
            </span>
            <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-obsidian/80">
              ${icon('clock', 'w-3.5 h-3.5 text-forest shrink-0')}
              ${escapeHtml(s.time)} · ${escapeHtml(s.duration)}
            </span>
          </div>
          <span class="eyebrow rounded-full bg-lavender border border-forest/20 px-3 py-1 text-forest">
            ${escapeHtml(axisLabel)}
          </span>
        </div>

        <h3 class="text-lg font-bold text-obsidian leading-snug mb-2">${escapeHtml(s.title)}</h3>
        <p class="text-sm text-obsidian/75 leading-relaxed mb-4">${escapeHtml(s.description)}</p>
      </div>

      <div class="mt-auto pt-4 border-t border-[rgba(6,7,14,0.08)] space-y-3">
        <div class="flex items-start gap-2 text-sm font-medium text-forest">
          ${icon('users', 'w-4 h-4 shrink-0 mt-0.5')}
          <span>${escapeHtml(s.speaker)}</span>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3">
          <a href="/mapa.html?local=${encodeURIComponent(s.locationId)}"
            class="inline-flex items-center gap-1.5 text-xs font-semibold text-obsidian/85 hover:text-forest no-underline min-h-[44px]"
            aria-label="${escapeHtml(ui('program.viewMapAria', { location: s.location }, lang))}">
            ${icon('map-pin', 'w-4 h-4 text-forest shrink-0')}
            <span>${escapeHtml(s.location)}</span>
          </a>

          <button type="button"
            data-session-id="${escapeHtml(s.id)}"
            aria-pressed="${isSaved ? 'true' : 'false'}"
            aria-label="${escapeHtml(
              isSaved
                ? ui('program.removeAria', { title: s.title }, lang)
                : ui('program.saveAria', { title: s.title }, lang)
            )}"
            class="save-session-btn ${
              isSaved
                ? 'is-saved bg-forest text-white border border-forest hover:bg-white hover:text-crimson hover:border-crimson focus-visible:bg-white focus-visible:text-crimson focus-visible:border-crimson'
                : 'bg-lavender text-obsidian border border-forest/30 hover:bg-forest hover:text-white'
            } inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition min-h-[44px] cursor-pointer">
            ${
              isSaved
                ? `<span class="saved-default-label inline-flex items-center gap-1.5">${icon('check', 'w-4 h-4 shrink-0')} ${escapeHtml(ui('program.savedLabel', {}, lang))}</span>
                   <span class="saved-hover-label items-center gap-1.5">${icon('trash', 'w-4 h-4 shrink-0')} ${escapeHtml(ui('program.removeLabel', {}, lang))}</span>`
                : `${icon('bookmark', 'w-4 h-4 shrink-0')} <span>${escapeHtml(ui('program.saveBtnLabel', {}, lang))}</span>`
            }
          </button>
        </div>
      </div>
    `;

    card.querySelector('.save-session-btn').addEventListener('click', () => {
      toggleSaveSession(s.id);
    });

    sessionsGridEl.appendChild(card);
  });

  if (hasRenderedInitial) {
    window.dispatchEvent(new CustomEvent('ccs:sessions-rendered'));
  }
  hasRenderedInitial = true;
}

// ── Event Listeners ──
myRouteToggleBtn.addEventListener('click', () => {
  onlySaved = !onlySaved;
  if (onlySaved && savedIds.size > 0 && activeDay !== 'all') {
    const currentDayHasSaved = sessions.some(s => s.day === activeDay && savedIds.has(s.id));
    if (!currentDayHasSaved) {
      activeDay = 'all';
    }
  }
  updateSavedCounter();
  renderDayFilters();
  renderSessions();
});

clearLocalBtn.addEventListener('click', () => {
  localFilter = '';
  if (window.location.search) {
    window.history.replaceState({}, '', window.location.pathname);
  }
  renderLocalBanner();
  renderSessions();
});

// ── Boot ──
renderLocalBanner();
updateSavedCounter();
renderDayFilters();
renderAxisFilters();
renderSessions();

onLangChange(() => {
  renderLocalBanner();
  renderDayFilters();
  renderAxisFilters();
  renderSessions();
});
