/**
 * Projetos EcoCampus & Pósteres — CCS 2027
 * Pesquisa em tempo real, filtros por eixo temático e modal acessível de detalhes.
 */
import { initLayout } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { prefersReducedMotion } from '../components/animations.js';
import { axes } from '../data/schedule.js';
import { projects } from '../data/projects.js';
import {
  getLang,
  onLangChange,
  ui,
  localizeAxis,
  localizeProject,
  localizeOdsName,
} from '../i18n/translations.js';

initLayout();

const ODS_NAMES = {
  2: 'Erradicar a Fome',
  3: 'Saúde de Qualidade',
  4: 'Educação de Qualidade',
  6: 'Água Potável e Saneamento',
  7: 'Energias Renováveis e Acessíveis',
  9: 'Indústria, Inovação e Infraestruturas',
  10: 'Reduzir as Desigualdades',
  11: 'Cidades e Comunidades Sustentáveis',
  12: 'Produção e Consumo Sustentáveis',
  13: 'Ação Climática',
  15: 'Proteger a Vida Terrestre',
  17: 'Parcerias para a Implementação dos Objetivos',
};

const axisLabelById = new Map(axes.map(a => [a.id, a.label]));

// ── State ──
let activeAxis = 'all';
let searchQuery = '';
let lastFocusedElement = null;
let closeTimer = null;
let hasRenderedInitial = false;

// ── DOM References ──
const searchInputEl = document.getElementById('project-search');
const clearSearchBtn = document.getElementById('clear-search-btn');
const filtersEl = document.getElementById('project-axis-filters');
const countEl = document.getElementById('projects-count');
const gridEl = document.getElementById('projects-grid');
const modalEl = document.getElementById('project-modal');
const modalPanelEl = document.getElementById('project-modal-panel');

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function normalizeText(str) {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

function getFilteredProjects() {
  const lang = getLang();
  const q = normalizeText(searchQuery.trim());
  return projects.filter(rawProject => {
    if (activeAxis !== 'all' && rawProject.axis !== activeAxis) return false;
    if (!q) return true;

    const p = localizeProject(rawProject, lang);
    const axisObj = axes.find(a => a.id === p.axis);
    const axisText = axisObj ? `${axisObj.label} ${localizeAxis(axisObj, 'en').label}` : '';
    const odsText = p.ods
      .map(n => `ods ${n} sdg ${n} ${ODS_NAMES[n] || ''} ${localizeOdsName(n, ODS_NAMES[n] || '', 'en')}`)
      .join(' ');
    const haystack = normalizeText(
      `${rawProject.title} ${p.title} ${p.school} ${p.partner} ${rawProject.summary} ${p.summary} ${p.objectives} ${axisText} ${odsText}`
    );
    return haystack.includes(q);
  });
}

function renderFilters() {
  const lang = getLang();
  filtersEl.innerHTML = '';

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
      renderFilters();
      renderProjects();
    });
    filtersEl.appendChild(btn);
  });
}

function openProjectModal(rawProject, triggerEl) {
  const lang = getLang();
  const project = localizeProject(rawProject, lang);
  if (closeTimer) {
    clearTimeout(closeTimer);
    closeTimer = null;
  }
  lastFocusedElement = triggerEl || document.activeElement;
  const axisObj = axes.find(a => a.id === project.axis);
  const axisLabel = axisObj ? localizeAxis(axisObj, lang).label : axisLabelById.get(project.axis) || project.axis;
  const odsPrefix = ui('projects.odsPrefix', {}, lang);

  modalPanelEl.innerHTML = `
    <div class="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[rgba(6,7,14,0.1)] bg-blush px-6 py-5">
      <div>
        <div class="flex flex-wrap items-center gap-2 mb-2">
          <span class="eyebrow rounded-full bg-forest text-white px-3 py-1">${escapeHtml(axisLabel)}</span>
          <span class="eyebrow rounded-full bg-white border border-[rgba(6,7,14,0.14)] text-obsidian px-3 py-1">${escapeHtml(project.school)}</span>
        </div>
        <h2 id="project-modal-title" class="text-xl md:text-2xl font-bold text-obsidian leading-tight">
          ${escapeHtml(project.title)}
        </h2>
      </div>
      <button type="button" id="project-modal-close"
        class="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-obsidian/70 hover:bg-white hover:text-obsidian transition cursor-pointer"
        aria-label="${escapeHtml(ui('projects.closeModalAria', {}, lang))}">
        ${icon('x', 'w-5 h-5')}
      </button>
    </div>

    <div class="p-6 space-y-6">
      <div class="grid gap-3 sm:grid-cols-2 rounded-lg border border-[rgba(6,7,14,0.1)] bg-blush/50 p-4 text-sm">
        <div>
          <span class="eyebrow text-forest block mb-0.5">${escapeHtml(ui('projects.schoolLabel', {}, lang))}</span>
          <p class="font-semibold text-obsidian">${escapeHtml(project.school)}</p>
        </div>
        <div>
          <span class="eyebrow text-forest block mb-0.5">${escapeHtml(ui('projects.partnerLabel', {}, lang))}</span>
          <p class="font-semibold text-obsidian">${escapeHtml(project.partner)}</p>
        </div>
      </div>

      <div>
        <h3 class="eyebrow text-forest mb-2">${escapeHtml(ui('projects.summaryLabel', {}, lang))}</h3>
        <p class="text-sm md:text-base text-obsidian/80 leading-relaxed">${escapeHtml(project.summary)}</p>
      </div>

      <div>
        <h3 class="eyebrow text-forest mb-2">${escapeHtml(ui('projects.objectivesLabel', {}, lang))}</h3>
        <p class="text-sm md:text-base text-obsidian/80 leading-relaxed">${escapeHtml(project.objectives)}</p>
      </div>

      <div>
        <h3 class="eyebrow text-forest mb-3">${escapeHtml(ui('projects.impactLabel', {}, lang))}</h3>
        <div class="grid gap-3 sm:grid-cols-3">
          ${project.impact
            .map(
              m => `
            <div class="rounded-lg border border-[rgba(6,7,14,0.12)] bg-lavender p-4">
              <p class="text-xl font-extrabold text-forest leading-tight mb-1">${escapeHtml(m.value)}</p>
              <p class="text-xs font-medium text-obsidian/75">${escapeHtml(m.label)}</p>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div>
        <h3 class="eyebrow text-forest mb-2.5">${escapeHtml(ui('projects.odsLabel', {}, lang))}</h3>
        <div class="flex flex-wrap gap-2">
          ${project.ods
            .map(n => {
              const odsName = localizeOdsName(n, ODS_NAMES[n] || '', lang);
              return `
            <span class="inline-flex items-center gap-1.5 rounded-full border border-forest/30 bg-white px-3 py-1.5 text-xs font-semibold text-obsidian">
              <span class="inline-flex h-5 w-5 items-center justify-center rounded-full bg-forest text-white text-[11px] font-bold">${n}</span>
              <span>${escapeHtml(odsPrefix)} ${n}${odsName ? ` · ${escapeHtml(odsName)}` : ''}</span>
            </span>`;
            })
            .join('')}
        </div>
      </div>

      <div class="pt-3 border-t border-[rgba(6,7,14,0.1)] flex flex-wrap items-center justify-between gap-3">
        <a href="/programa.html"
          class="inline-flex items-center justify-center gap-2 rounded-full border border-[rgba(6,7,14,0.2)] bg-white px-5 py-2.5 text-sm font-semibold text-obsidian hover:border-forest transition no-underline min-h-[44px]">
          <span>${escapeHtml(ui('projects.viewProgramBtn', {}, lang))}</span>
          ${icon('arrow-right', 'w-4 h-4 shrink-0')}
        </a>
        <button type="button" id="project-modal-done"
          class="inline-flex items-center justify-center rounded-full bg-mint px-6 py-2.5 text-sm font-semibold text-obsidian hover:brightness-110 transition min-h-[44px] cursor-pointer">
          ${escapeHtml(ui('projects.closeBtn', {}, lang))}
        </button>
      </div>
    </div>
  `;

  modalEl.classList.remove('hidden');
  modalEl.classList.add('flex');
  modalEl.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  requestAnimationFrame(() => {
    modalEl.classList.add('is-open');
  });

  const closeBtn = modalPanelEl.querySelector('#project-modal-close');
  const doneBtn = modalPanelEl.querySelector('#project-modal-done');
  closeBtn.addEventListener('click', closeProjectModal);
  doneBtn.addEventListener('click', closeProjectModal);
  closeBtn.focus();
}

function closeProjectModal() {
  if (closeTimer) {
    clearTimeout(closeTimer);
    closeTimer = null;
  }
  modalEl.classList.remove('is-open');
  modalEl.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';

  try {
    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.has('projeto')) {
      currentUrl.searchParams.delete('projeto');
      const remainingSearch = currentUrl.searchParams.toString();
      const nextUrl = `${currentUrl.pathname}${remainingSearch ? `?${remainingSearch}` : ''}${currentUrl.hash}`;
      window.history.replaceState({}, '', nextUrl);
    }
  } catch {
    // Ignore URL/history errors
  }

  const finishClose = () => {
    closeTimer = null;
    if (modalEl.classList.contains('is-open')) return;
    modalEl.classList.add('hidden');
    modalEl.classList.remove('flex');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  };

  if (prefersReducedMotion()) {
    finishClose();
  } else {
    closeTimer = setTimeout(finishClose, 200);
  }
}

function renderProjects() {
  const lang = getLang();
  const filtered = getFilteredProjects();
  countEl.textContent = `${filtered.length} ${
    filtered.length === 1
      ? ui('projects.projectSingular', {}, lang)
      : ui('projects.projectPlural', {}, lang)
  }`;
  gridEl.innerHTML = '';

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className =
      'md:col-span-2 lg:col-span-3 rounded-lg bg-white border border-[rgba(6,7,14,0.12)] p-10 text-center';
    empty.innerHTML = `
      <p class="text-lg font-bold text-obsidian mb-2">${escapeHtml(ui('projects.emptyTitle', {}, lang))}</p>
      <p class="text-sm text-obsidian/70 max-w-md mx-auto mb-6">
        ${escapeHtml(ui('projects.emptyDesc', {}, lang))}
      </p>
      <button type="button" id="reset-project-filters"
        class="inline-flex items-center justify-center rounded-full bg-mint px-6 py-3 text-sm font-semibold text-obsidian hover:brightness-110 transition min-h-[44px] cursor-pointer">
        ${escapeHtml(ui('projects.resetFiltersBtn', {}, lang))}
      </button>
    `;
    gridEl.appendChild(empty);
    empty.querySelector('#reset-project-filters').addEventListener('click', () => {
      activeAxis = 'all';
      searchQuery = '';
      searchInputEl.value = '';
      clearSearchBtn.classList.add('hidden');
      clearSearchBtn.classList.remove('flex');
      renderFilters();
      renderProjects();
    });
    return;
  }

  filtered.forEach(rawProject => {
    const project = localizeProject(rawProject, lang);
    const axisObj = axes.find(a => a.id === project.axis);
    const axisLabel = axisObj ? localizeAxis(axisObj, lang).label : axisLabelById.get(project.axis) || project.axis;
    const odsPrefix = ui('projects.odsPrefix', {}, lang);
    const ecoImageSrc = project.image;
    const card = document.createElement('article');
    card.setAttribute('data-motion-card', '');
    card.setAttribute('data-tilt-card', '');
    card.setAttribute('data-cursor-card', '');
    card.setAttribute('data-cursor-label', lang === 'en' ? 'View' : 'Ver');
    card.setAttribute('data-project-id', project.id);
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', ui('projects.cardAria', { title: project.title }, lang));
    card.className =
      'group rounded-lg bg-white border border-[rgba(6,7,14,0.12)] p-6 flex flex-col h-full justify-between transition hover:border-forest hover:shadow-md overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-forest';

    card.innerHTML = `
      <div>
        <div class="-mx-6 -mt-6 mb-5 overflow-hidden rounded-t-[7px] bg-obsidian/15 aspect-[16/9]" aria-hidden="true">
          <img src="${escapeHtml(ecoImageSrc)}" alt="" loading="lazy" decoding="async"
            class="h-full w-full object-cover block" />
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span class="eyebrow rounded-full bg-lavender border border-forest/20 px-3 py-1 text-forest">
            ${escapeHtml(axisLabel)}
          </span>
          <span class="text-xs font-semibold text-obsidian/70">
            ${escapeHtml(project.school)}
          </span>
        </div>

        <h2 class="text-lg font-bold text-obsidian group-hover:text-forest transition-colors leading-snug mb-2">${escapeHtml(project.title)}</h2>
        <p class="text-sm text-obsidian/75 leading-relaxed mb-4">${escapeHtml(project.summary)}</p>
      </div>

      <div class="mt-auto space-y-4">
        <div class="grid grid-cols-2 gap-2 rounded-lg bg-blush/70 border border-[rgba(6,7,14,0.08)] p-3">
          ${project.impact
            .slice(0, 2)
            .map(
              m => `
            <div>
              <p class="text-sm font-extrabold text-forest leading-tight">${escapeHtml(m.value)}</p>
              <p class="text-[11px] text-obsidian/70 leading-tight mt-0.5">${escapeHtml(m.label)}</p>
            </div>`
            )
            .join('')}
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div class="flex flex-wrap gap-1.5">
            ${project.ods
              .map(
                n => `
              <span class="rounded-full bg-lavender px-2.5 py-0.5 text-[11px] font-semibold text-obsidian">
                ${escapeHtml(odsPrefix)} ${n}
              </span>`
              )
              .join('')}
          </div>

          <span
            class="open-project-btn inline-flex items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white group-hover:brightness-110 transition min-h-[44px]"
            aria-hidden="true">
            <span>${escapeHtml(ui('projects.viewDetailsBtn', {}, lang))}</span>
            ${icon('arrow-right', 'w-3.5 h-3.5 shrink-0')}
          </span>
        </div>
      </div>
    `;

    card.addEventListener('click', () => openProjectModal(rawProject, card));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProjectModal(rawProject, card);
      }
    });

    gridEl.appendChild(card);
  });

  if (hasRenderedInitial) {
    window.dispatchEvent(new CustomEvent('ccs:projects-rendered'));
  }
  hasRenderedInitial = true;
}

// ── Search & Modal Events ──
searchInputEl.addEventListener('input', () => {
  searchQuery = searchInputEl.value;
  if (searchQuery.trim().length > 0) {
    clearSearchBtn.classList.remove('hidden');
    clearSearchBtn.classList.add('flex');
  } else {
    clearSearchBtn.classList.add('hidden');
    clearSearchBtn.classList.remove('flex');
  }
  renderProjects();
});

clearSearchBtn.addEventListener('click', () => {
  searchQuery = '';
  searchInputEl.value = '';
  clearSearchBtn.classList.add('hidden');
  clearSearchBtn.classList.remove('flex');
  renderProjects();
  searchInputEl.focus();
});

modalEl.addEventListener('click', e => {
  if (e.target === modalEl) closeProjectModal();
});

modalEl.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    e.preventDefault();
    closeProjectModal();
    return;
  }
  if (e.key === 'Tab') {
    const focusables = Array.from(
      modalPanelEl.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

// ── Boot ──
renderFilters();
renderProjects();

onLangChange(() => {
  renderFilters();
  renderProjects();
});

const requestedProjectId = new URLSearchParams(window.location.search).get('projeto');
if (requestedProjectId) {
  const matchedProject = projects.find(p => p.id === requestedProjectId);
  if (matchedProject) {
    const matchedCard = gridEl.querySelector(`[data-project-id="${CSS.escape(matchedProject.id)}"]`);
    openProjectModal(matchedProject, matchedCard || undefined);
  }
}
