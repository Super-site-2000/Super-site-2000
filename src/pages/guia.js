/**
 * Guia de Mobilidade & Evento Sustentável — CCS 2027
 * Estimador interativo de emissões de CO2 (ida e volta) e Checklist persistente em localStorage.
 */
import { initLayout } from '../components/layout.js';
import { icon } from '../components/icons.js';
import { animateNumberValue } from '../components/animations.js';
import {
  getLang,
  onLangChange,
  ui,
  localizeTransportMode,
  localizeChecklistItem,
} from '../i18n/translations.js';

initLayout();

const CHECKLIST_STORAGE_KEY = 'ccs2027_mobility_checklist';

// ── Modos de Transporte e Fatores (kg CO2 / passageiro-km) ──
const TRANSPORT_MODES = [
  {
    id: 'car',
    label: 'Carro a combustão',
    factor: 0.171,
    iconName: 'car',
    barClass: 'bg-crimson',
    isHighImpact: true,
  },
  {
    id: 'bus',
    label: 'Autocarro (Carris)',
    factor: 0.089,
    iconName: 'bus',
    barClass: 'bg-forest',
    isHighImpact: false,
  },
  {
    id: 'transit',
    label: 'Metro / Comboio (CP)',
    factor: 0.028,
    iconName: 'train',
    barClass: 'bg-forest',
    isHighImpact: false,
  },
  {
    id: 'active',
    label: 'Bicicleta / A pé',
    factor: 0.0,
    iconName: 'bike',
    barClass: 'bg-mint border border-forest',
    isHighImpact: false,
  },
];

// ── Itens da Checklist do Participante ──
const CHECKLIST_ITEMS = [
  {
    id: 'c1',
    title: 'Deslocação em transporte público ou mobilidade ativa',
    detail: 'Opte por Metro, Comboio (CP), shuttle elétrico, bicicleta ou percurso pedonal até ao recinto.',
  },
  {
    id: 'c2',
    title: 'Trazer garrafa reutilizável',
    detail: 'Encha a sua garrafa gratuitamente na Estação de Água Filtrada junto ao Átrio e Jardim Sul.',
  },
  {
    id: 'c3',
    title: 'Usar o companheiro digital sem impressões em papel',
    detail: 'Consulte horários, espaços de sessões e o mapa do recinto diretamente no telemóvel.',
  },
  {
    id: 'c4',
    title: 'Trazer caneca ou copo reutilizável',
    detail: 'Evite copos descartáveis nas pausas de café no Átrio Central entre sessões.',
  },
  {
    id: 'c5',
    title: 'Escolher refeições de base vegetal na Cantina & Jardim',
    detail: 'Experimente os menus sazonais de produtores locais no Pavilhão Sul junto à horta urbana.',
  },
  {
    id: 'c6',
    title: 'Separar corretamente resíduos na Ilha Resíduo Zero',
    detail: 'Utilize os pontos de triagem e compostagem local situados no Jardim Sul.',
  },
  {
    id: 'c7',
    title: 'Planeamento prévio do "Meu Percurso"',
    detail: 'Guarde as suas sessões prioritárias no Programa e localize as salas no Mapa da Conferência.',
  },
];

// ════════════════════════════════════════════════════
// 1. ESTIMADOR INTERATIVO DE EMISSÕES DE CO2
// ════════════════════════════════════════════════════
let distanceKm = 12;
let selectedModeId = 'transit';
let displayedCo2 = 0.67;
let hasCo2Booted = false;

const rangeEl = document.getElementById('co2-distance-range');
const numEl = document.getElementById('co2-distance-num');
const roundtripLabelEl = document.getElementById('co2-roundtrip-label');
const modeButtonsEl = document.getElementById('co2-mode-buttons');
const resultValueEl = document.getElementById('co2-result-value');
const resultBadgeEl = document.getElementById('co2-result-badge');
const comparisonBarsEl = document.getElementById('co2-comparison-bars');
const presetBtns = document.querySelectorAll('.km-preset');

function formatKg(val, lang = getLang()) {
  const fixed = val.toFixed(2);
  return lang === 'en' ? fixed : fixed.replace('.', ',');
}

function renderModeButtons() {
  const lang = getLang();
  modeButtonsEl.innerHTML = '';

  TRANSPORT_MODES.forEach(rawMode => {
    const mode = localizeTransportMode(rawMode, lang);
    const isSelected = mode.id === selectedModeId;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    btn.className = `inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-xs md:text-sm font-semibold transition min-h-[44px] cursor-pointer ${
      isSelected
        ? mode.isHighImpact
          ? 'bg-crimson text-white border border-crimson'
          : 'bg-forest text-white border border-forest'
        : 'bg-white text-obsidian border border-[rgba(6,7,14,0.16)] hover:border-forest'
    }`;
    btn.innerHTML = `${icon(mode.iconName, 'w-4 h-4 shrink-0')} <span>${mode.label}</span>`;
    btn.addEventListener('click', () => {
      selectedModeId = mode.id;
      renderModeButtons();
      updateCo2Estimator();
    });
    modeButtonsEl.appendChild(btn);
  });
}

function updateCo2Estimator({ rebuildBars = false } = {}) {
  const lang = getLang();
  const parsedKm = Number(distanceKm);
  const safeKm = Number.isFinite(parsedKm) ? Math.max(1, Math.min(300, Math.round(parsedKm))) : 12;
  distanceKm = safeKm;
  const roundTripKm = safeKm * 2;
  roundtripLabelEl.textContent = ui('guide.roundTrip', { km: roundTripKm }, lang);

  const selectedMode = TRANSPORT_MODES.find(m => m.id === selectedModeId) || TRANSPORT_MODES[2];
  const carMode = TRANSPORT_MODES[0];

  const selectedCo2 = roundTripKm * selectedMode.factor;
  const carCo2 = roundTripKm * carMode.factor;
  const savings = Math.max(0, carCo2 - selectedCo2);

  animateNumberValue({
    element: resultValueEl,
    from: Number.isFinite(displayedCo2) ? displayedCo2 : selectedCo2,
    to: selectedCo2,
    duration: rebuildBars ? 0 : 420,
    format: val => `${formatKg(val, lang)} kg CO₂`,
  });
  displayedCo2 = selectedCo2;

  if (selectedMode.isHighImpact) {
    resultValueEl.classList.remove('text-obsidian', 'text-forest');
    resultValueEl.classList.add('text-crimson');
    resultBadgeEl.className =
      'rounded-lg border border-crimson/30 bg-blush px-3.5 py-2 text-xs font-semibold text-crimson flex items-center gap-2';
    resultBadgeEl.innerHTML = `${icon('alert-triangle', 'w-4 h-4 shrink-0')} <span>${ui('guide.highImpactBadge', {}, lang)}</span>`;
  } else {
    resultValueEl.classList.remove('text-crimson');
    resultValueEl.classList.add('text-forest');
    resultBadgeEl.className =
      'rounded-lg bg-mint px-3.5 py-2 text-xs font-bold text-obsidian flex items-center gap-2';
    resultBadgeEl.innerHTML = `${icon('check-circle', 'w-4 h-4 shrink-0')} <span>${ui('guide.savingsBadge', { kg: formatKg(savings, lang) }, lang)}</span>`;
  }

  // Preset active highlight
  presetBtns.forEach(btn => {
    const val = Number(btn.getAttribute('data-km'));
    if (val === safeKm) {
      btn.classList.remove('bg-blush/60', 'text-obsidian', 'border-[rgba(6,7,14,0.16)]');
      btn.classList.add('bg-forest', 'text-white', 'border-forest');
    } else {
      btn.classList.add('bg-blush/60', 'text-obsidian', 'border-[rgba(6,7,14,0.16)]');
      btn.classList.remove('bg-forest', 'text-white', 'border-forest');
    }
  });

  // Render or update comparison bars in place so CSS width transitions animate smoothly
  if (rebuildBars || comparisonBarsEl.children.length !== TRANSPORT_MODES.length) {
    comparisonBarsEl.innerHTML = '';
    TRANSPORT_MODES.forEach(rawMode => {
      const mode = localizeTransportMode(rawMode, lang);
      const row = document.createElement('div');
      row.setAttribute('data-mode-row', mode.id);
      const valueColor = mode.isHighImpact ? 'text-crimson' : 'text-forest';
      row.innerHTML = `
        <div class="flex items-center justify-between gap-2 text-xs mb-1.5">
          <span class="inline-flex items-center gap-1.5 font-semibold text-obsidian">
            ${icon(mode.iconName, `w-3.5 h-3.5 shrink-0 ${valueColor}`)}
            <span>${mode.label}</span>
            <span class="mode-selected-tag hidden rounded bg-lavender px-1.5 py-0.5 text-[10px] font-bold text-forest uppercase">${ui('guide.selectedTag', {}, lang)}</span>
          </span>
          <span class="mode-kg-value font-bold ${valueColor}"></span>
        </div>
        <div class="h-3 w-full overflow-hidden rounded-full bg-white border border-[rgba(6,7,14,0.1)]">
          ${
            mode.factor === 0
              ? `<div class="h-full w-full bg-mint/40 flex items-center px-2 text-[9px] font-bold text-obsidian uppercase tracking-wider">${ui('guide.zeroEmissions', {}, lang)}</div>`
              : `<div class="mode-bar-fill h-full rounded-full ${mode.barClass} transition-all duration-300" style="width: 0%;"></div>`
          }
        </div>
      `;
      comparisonBarsEl.appendChild(row);
    });
  }

  TRANSPORT_MODES.forEach(mode => {
    const row = comparisonBarsEl.querySelector(`[data-mode-row="${mode.id}"]`);
    if (!row) return;
    const kg = roundTripKm * mode.factor;
    const pct = carCo2 > 0 ? Math.round((kg / carCo2) * 100) : 0;
    const isSelected = mode.id === selectedModeId;
    const barWidth = mode.factor === 0 ? 100 : Math.max(4, pct);

    row.className = `rounded-lg p-2.5 transition ${isSelected ? 'bg-white border border-[rgba(6,7,14,0.14)] shadow-xs' : ''}`;
    const selectedTag = row.querySelector('.mode-selected-tag');
    if (selectedTag) selectedTag.classList.toggle('hidden', !isSelected);

    const kgEl = row.querySelector('.mode-kg-value');
    if (kgEl) kgEl.textContent = `${formatKg(kg, lang)} kg CO₂`;

    const fillEl = row.querySelector('.mode-bar-fill');
    if (fillEl) fillEl.style.width = `${barWidth}%`;
  });

  if (hasCo2Booted) {
    window.dispatchEvent(new CustomEvent('ccs:co2-updated', { detail: { selectedCo2, savings } }));
  }
  hasCo2Booted = true;
}

rangeEl.addEventListener('input', () => {
  distanceKm = Number(rangeEl.value);
  numEl.value = String(distanceKm);
  updateCo2Estimator();
});

numEl.addEventListener('input', () => {
  const raw = numEl.value.trim();
  if (raw === '') return;
  const val = Number(raw);
  if (Number.isFinite(val) && val >= 1) {
    distanceKm = Math.min(300, Math.round(val));
    rangeEl.value = String(Math.min(100, distanceKm));
    updateCo2Estimator();
  }
});

numEl.addEventListener('blur', () => {
  const parsed = Number(numEl.value);
  const val = Number.isFinite(parsed) && parsed >= 1 ? Math.min(300, Math.round(parsed)) : 12;
  distanceKm = val;
  numEl.value = String(val);
  rangeEl.value = String(Math.min(100, val));
  updateCo2Estimator();
});

presetBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    distanceKm = Number(btn.getAttribute('data-km')) || 12;
    numEl.value = String(distanceKm);
    rangeEl.value = String(Math.min(100, distanceKm));
    updateCo2Estimator();
  });
});

// ════════════════════════════════════════════════════
// 2. CHECKLIST DO PARTICIPANTE SUSTENTÁVEL
// ════════════════════════════════════════════════════
let checkedIds = loadChecklist();

const checklistStatusEl = document.getElementById('checklist-status-text');
const checklistBadgeEl = document.getElementById('checklist-complete-badge');
const checklistBarEl = document.getElementById('checklist-progressbar');
const checklistFillEl = document.getElementById('checklist-progress-fill');
const checklistListEl = document.getElementById('checklist-items');
const checklistResetBtn = document.getElementById('checklist-reset-btn');

function loadChecklist() {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

function saveChecklist() {
  try {
    localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(Array.from(checkedIds)));
  } catch {
    // Ignorar falhas de armazenamento privado
  }
}

function updateChecklistProgress() {
  const lang = getLang();
  const total = CHECKLIST_ITEMS.length;
  const done = checkedIds.size;
  const pct = Math.round((done / total) * 100);

  checklistStatusEl.textContent = ui('guide.checklistStatus', { done, total, pct }, lang);
  checklistBarEl.setAttribute('aria-valuenow', String(pct));
  checklistFillEl.style.width = `${pct}%`;

  if (done === total) {
    checklistBadgeEl.classList.remove('hidden');
  } else {
    checklistBadgeEl.classList.add('hidden');
  }

  checklistResetBtn.disabled = done === 0;
  checklistResetBtn.classList.toggle('opacity-40', done === 0);
  checklistResetBtn.classList.toggle('cursor-not-allowed', done === 0);
}

function applyChecklistItemStyle(li, isChecked) {
  const label = li.querySelector('label');
  const titleEl = li.querySelector('.checklist-item-title');
  if (label) {
    label.className = `flex items-start gap-3.5 rounded-lg border p-4 min-h-[44px] cursor-pointer transition ${
      isChecked
        ? 'bg-lavender/60 border-forest'
        : 'bg-white border-[rgba(6,7,14,0.12)] hover:border-forest'
    }`;
  }
  if (titleEl) {
    titleEl.className = `checklist-item-title block text-sm font-bold text-obsidian ${
      isChecked ? 'line-through text-obsidian/65' : ''
    }`;
  }
}

function renderChecklist() {
  const lang = getLang();
  checklistListEl.innerHTML = '';

  CHECKLIST_ITEMS.forEach(rawItem => {
    const item = localizeChecklistItem(rawItem, lang);
    const isChecked = checkedIds.has(item.id);
    const li = document.createElement('li');

    li.innerHTML = `
      <label>
        <input type="checkbox"
          data-item-id="${item.id}"
          ${isChecked ? 'checked' : ''}
          class="mt-0.5 h-5 w-5 shrink-0 rounded accent-forest cursor-pointer" />
        <span class="flex-1">
          <span class="checklist-item-title">
            ${item.title}
          </span>
          <span class="block text-xs text-obsidian/70 mt-0.5 leading-relaxed">
            ${item.detail}
          </span>
        </span>
      </label>
    `;

    applyChecklistItemStyle(li, isChecked);

    const checkbox = li.querySelector('input[type="checkbox"]');
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) {
        checkedIds.add(item.id);
      } else {
        checkedIds.delete(item.id);
      }
      saveChecklist();
      applyChecklistItemStyle(li, checkbox.checked);
      updateChecklistProgress();
      window.dispatchEvent(
        new CustomEvent('ccs:checklist-toggled', {
          detail: { element: li, checked: checkbox.checked },
        })
      );
    });

    checklistListEl.appendChild(li);
  });

  updateChecklistProgress();
}

checklistResetBtn.addEventListener('click', () => {
  checkedIds.clear();
  saveChecklist();
  renderChecklist();
});

// ── Boot ──
renderModeButtons();
updateCo2Estimator();
renderChecklist();

onLangChange(() => {
  renderModeButtons();
  updateCo2Estimator({ rebuildBars: true });
  renderChecklist();
});
