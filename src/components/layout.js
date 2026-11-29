/**
 * Layout partilhado — Navbar + Modal de Alertas + Footer
 * Injeta skip-link, barra de navegação sticky, modal de subscrição de alertas e rodapé institucional em todas as páginas.
 */
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-800.css';
import { icon } from './icons.js';
import { initAnimations } from './animations.js';

const STORAGE_KEY = 'ccs2027_alerts_subscription';
const ECO_STORAGE_KEY = 'ccs2027_eco_mode_v2';
const LEGACY_ECO_STORAGE_KEY = 'ccs2027_eco_mode';

const NAV_ITEMS = [
  { href: '/index.html', label: 'Início', page: 'index' },
  { href: '/mapa.html', label: 'Mapa', page: 'mapa' },
  { href: '/programa.html', label: 'Programa', page: 'programa' },
  { href: '/projetos.html', label: 'Projetos', page: 'projetos' },
  { href: '/parcerias.html', label: 'Parcerias', page: 'parcerias' },
  { href: '/guia.html', label: 'Guia', page: 'guia' },
];

const KNOWN_PAGES = new Set([...NAV_ITEMS.map(item => item.page), 'privacidade']);

const ALERT_TOPICS = [
  {
    id: 'programa',
    label: 'Alterações de Programa',
    description: 'Mudanças de sala, horários e novos oradores convidados.',
  },
  {
    id: 'ecocampus',
    label: 'Novos Projetos EcoCampus',
    description: 'Publicação de pósteres e iniciativas do Eco-Politécnico de Lisboa.',
  },
  {
    id: 'mobilidade',
    label: 'Avisos de Mobilidade & Campus',
    description: 'Recomendações de Metro, Comboio, Carris e acessos às escolas da UPL.',
  },
];

/**
 * Detecta a página ativa a partir do pathname
 */
function getActivePage() {
  const clean = window.location.pathname.replace(/\/+$/, '');
  if (!clean || clean === '/' || clean.endsWith('/index.html') || clean === '/index') {
    return 'index';
  }
  const slug = clean.split('/').pop().replace(/\.html$/i, '');
  return KNOWN_PAGES.has(slug) ? slug : 'index';
}

/**
 * Lê subscrição guardada no localStorage
 */
function loadSubscription() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Guarda subscrição no localStorage
 */
function saveSubscription(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors in private browsing
  }
}

/**
 * Remove subscrição do localStorage
 */
function clearSubscription() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Lê preferência do Eco Mode ('on' | 'off' | null)
 */
function readEcoPreference() {
  try {
    localStorage.removeItem(LEGACY_ECO_STORAGE_KEY);
    return localStorage.getItem(ECO_STORAGE_KEY) === 'off' ? 'off' : 'on';
  } catch {
    return 'on';
  }
}

/**
 * Persiste preferência do Eco Mode em localStorage
 */
function saveEcoPreference(mode) {
  try {
    localStorage.removeItem(LEGACY_ECO_STORAGE_KEY);
    localStorage.setItem(ECO_STORAGE_KEY, mode === 'off' ? 'off' : 'on');
  } catch {
    // Ignore storage errors
  }
}

/**
 * Determina o estado inicial do Eco Mode: 'on' por defeito quando não guardado
 */
function getInitialEcoMode() {
  return readEcoPreference() === 'off' ? 'off' : 'on';
}

/**
 * Indica se o Eco Mode leve está ativo neste momento
 */
export function isEcoMode() {
  return document.documentElement.classList.contains('eco-mode-on');
}

/**
 * Renderiza o skip-link de acessibilidade
 */
function renderSkipLink() {
  const link = document.createElement('a');
  link.href = '#main-content';
  link.className = 'skip-link';
  link.textContent = 'Saltar para o conteúdo principal';
  return link;
}

/**
 * Renderiza e gere o Modal acessível "Receber Alertas"
 */
function createAlertsModal(onStateChange) {
  const overlay = document.createElement('div');
  overlay.id = 'alerts-modal';
  overlay.setAttribute('data-lenis-prevent', '');
  overlay.className =
    'fixed inset-0 z-[120] hidden items-center justify-center bg-obsidian/80 backdrop-blur-sm p-4 pointer-events-none';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'alerts-modal-title');
  overlay.setAttribute('aria-hidden', 'true');

  const panel = document.createElement('div');
  panel.className =
    'ccs-alerts-panel light-section relative w-full max-w-md rounded-lg border border-[rgba(6,7,14,0.16)] bg-white text-obsidian shadow-2xl overflow-hidden';
  overlay.appendChild(panel);

  let previouslyFocused = null;
  let isEditing = false;

  function getFocusableElements() {
    return Array.from(
      panel.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      )
    );
  }

  function renderContent() {
    const saved = loadSubscription();
    const showConfirmation = Boolean(saved) && !isEditing;

    if (showConfirmation) {
      const selectedLabels = ALERT_TOPICS.filter(t => saved.preferences.includes(t.id)).map(
        t => t.label
      );

      panel.innerHTML = `
        <div class="flex items-start justify-between gap-4 border-b border-[rgba(6,7,14,0.1)] bg-blush px-6 py-5">
          <div>
            <span class="eyebrow text-forest block mb-1">Atualizações CCS 2027</span>
            <h2 id="alerts-modal-title" class="text-xl font-bold text-obsidian leading-tight">
              Alertas Ativos
            </h2>
          </div>
          <button type="button" id="alerts-close-btn"
            class="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-obsidian/70 hover:bg-white hover:text-obsidian transition cursor-pointer"
            aria-label="Fechar janela de alertas">
            ${icon('x', 'w-5 h-5')}
          </button>
        </div>

        <div class="p-6 space-y-5">
          <div class="rounded-lg border border-forest/30 bg-lavender p-4 flex items-start gap-3">
            <span class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-white">
              ${icon('check', 'w-4 h-4')}
            </span>
            <div>
              <p class="font-semibold text-obsidian text-sm">Subscrição confirmada!</p>
              <p class="text-obsidian/80 text-sm mt-1">
                Irá receber notificações da conferência em <strong class="text-obsidian break-all">${escapeHtml(saved.email)}</strong>.
              </p>
            </div>
          </div>

          <div>
            <p class="eyebrow text-forest mb-2">Preferências selecionadas</p>
            <ul class="space-y-1.5 list-none m-0 p-0">
              ${selectedLabels
                .map(
                  label => `
                <li class="flex items-center gap-2 text-sm text-obsidian/85">
                  <span class="text-forest shrink-0">${icon('check-circle', 'w-4 h-4')}</span>
                  <span>${escapeHtml(label)}</span>
                </li>`
                )
                .join('')}
            </ul>
          </div>

          <div class="flex flex-col sm:flex-row gap-3 pt-2">
            <button type="button" id="alerts-edit-btn"
              class="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-[rgba(6,7,14,0.2)] bg-white px-5 py-2.5 text-sm font-semibold text-obsidian hover:border-forest transition min-h-[44px] cursor-pointer">
              Alterar preferências
            </button>
            <button type="button" id="alerts-done-btn"
              class="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-mint px-5 py-2.5 text-sm font-semibold text-obsidian hover:brightness-110 transition min-h-[44px] cursor-pointer">
              Concluir
            </button>
          </div>

          <div class="border-t border-[rgba(6,7,14,0.1)] pt-4 text-center">
            <button type="button" id="alerts-unsubscribe-btn"
              class="inline-flex items-center justify-center px-3 py-2 text-xs font-semibold text-crimson hover:underline min-h-[44px] cursor-pointer">
              Cancelar subscrição de alertas
            </button>
          </div>
        </div>
      `;

      panel.querySelector('#alerts-close-btn').addEventListener('click', close);
      panel.querySelector('#alerts-done-btn').addEventListener('click', close);
      panel.querySelector('#alerts-edit-btn').addEventListener('click', () => {
        isEditing = true;
        renderContent();
        const emailInput = panel.querySelector('#alerts-email');
        if (emailInput) emailInput.focus();
      });
      panel.querySelector('#alerts-unsubscribe-btn').addEventListener('click', () => {
        clearSubscription();
        isEditing = false;
        onStateChange(false);
        renderContent();
        const emailInput = panel.querySelector('#alerts-email');
        if (emailInput) emailInput.focus();
      });
      return;
    }

    const defaultEmail = saved ? saved.email : '';
    const defaultPrefs = saved ? saved.preferences : ['programa', 'ecocampus'];

    panel.innerHTML = `
      <div class="flex items-start justify-between gap-4 border-b border-[rgba(6,7,14,0.1)] bg-blush px-6 py-5">
        <div>
          <span class="eyebrow text-forest block mb-1">Notificações UPL</span>
          <h2 id="alerts-modal-title" class="text-xl font-bold text-obsidian leading-tight">
            Receber Alertas da Conferência
          </h2>
        </div>
        <button type="button" id="alerts-close-btn"
          class="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-obsidian/70 hover:bg-white hover:text-obsidian transition cursor-pointer"
          aria-label="Fechar janela de alertas">
          ${icon('x', 'w-5 h-5')}
        </button>
      </div>

      <form id="alerts-form" class="p-6 space-y-5" novalidate>
        <p class="text-sm text-obsidian/75 leading-relaxed">
          Receba atualizações em tempo real sobre alterações de salas, novos projetos EcoCampus e informações úteis de mobilidade em Lisboa.
        </p>

        <div>
          <label for="alerts-email" class="block text-sm font-semibold text-obsidian mb-1.5">
            Endereço de e-mail
          </label>
          <input
            id="alerts-email"
            name="email"
            type="email"
            autocomplete="email"
            required
            value="${escapeHtml(defaultEmail)}"
            placeholder="nome@upl.pt"
            class="w-full min-h-[44px] rounded-lg border border-[rgba(6,7,14,0.2)] bg-white px-3.5 py-2.5 text-sm text-obsidian placeholder:text-obsidian/40 focus:border-forest focus:outline-none"
          />
          <p id="alerts-email-error" class="mt-1.5 hidden text-xs font-semibold text-crimson" role="alert"></p>
        </div>

        <fieldset class="border-0 m-0 p-0">
          <legend class="text-sm font-semibold text-obsidian mb-2">Preferências de atualização</legend>
          <div class="space-y-2">
            ${ALERT_TOPICS.map(topic => {
              const checked = defaultPrefs.includes(topic.id) ? 'checked' : '';
              return `
                <label class="flex items-start gap-3 rounded-lg border border-[rgba(6,7,14,0.12)] bg-lavender/60 p-3 min-h-[44px] cursor-pointer hover:border-forest transition">
                  <input
                    type="checkbox"
                    name="topic"
                    value="${topic.id}"
                    ${checked}
                    class="mt-0.5 h-5 w-5 shrink-0 rounded accent-forest cursor-pointer"
                  />
                  <span>
                    <span class="block text-sm font-semibold text-obsidian leading-snug">${topic.label}</span>
                    <span class="block text-xs text-obsidian/70 mt-0.5">${topic.description}</span>
                  </span>
                </label>
              `;
            }).join('')}
          </div>
          <p id="alerts-topics-error" class="mt-1.5 hidden text-xs font-semibold text-crimson" role="alert"></p>
        </fieldset>

        <div class="flex items-center justify-end gap-3 pt-1">
          <button type="button" id="alerts-cancel-btn"
            class="inline-flex items-center justify-center rounded-full border border-[rgba(6,7,14,0.2)] bg-white px-5 py-2.5 text-sm font-semibold text-obsidian hover:border-forest transition min-h-[44px] cursor-pointer">
            Cancelar
          </button>
          <button type="submit"
            class="inline-flex items-center justify-center gap-2 rounded-full bg-mint px-6 py-2.5 text-sm font-semibold text-obsidian hover:brightness-110 transition min-h-[44px] cursor-pointer">
            ${icon('bell', 'w-4 h-4 shrink-0')}
            Ativar Alertas
          </button>
        </div>
      </form>
    `;

    panel.querySelector('#alerts-close-btn').addEventListener('click', close);
    panel.querySelector('#alerts-cancel-btn').addEventListener('click', close);

    const form = panel.querySelector('#alerts-form');
    const emailInput = panel.querySelector('#alerts-email');
    const emailError = panel.querySelector('#alerts-email-error');
    const topicsError = panel.querySelector('#alerts-topics-error');

    form.addEventListener('submit', e => {
      e.preventDefault();
      const email = emailInput.value.trim();
      const selectedTopics = Array.from(form.querySelectorAll('input[name="topic"]:checked')).map(
        el => el.value
      );

      let valid = true;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      if (!email) {
        emailError.textContent = 'Introduza um endereço de e-mail para continuar.';
        emailError.classList.remove('hidden');
        emailInput.setAttribute('aria-invalid', 'true');
        emailInput.setAttribute('aria-describedby', 'alerts-email-error');
        valid = false;
      } else if (!emailRegex.test(email)) {
        emailError.textContent = 'O formato do e-mail é inválido (ex.: participante@upl.pt).';
        emailError.classList.remove('hidden');
        emailInput.setAttribute('aria-invalid', 'true');
        emailInput.setAttribute('aria-describedby', 'alerts-email-error');
        valid = false;
      } else {
        emailError.classList.add('hidden');
        emailInput.removeAttribute('aria-invalid');
        emailInput.removeAttribute('aria-describedby');
      }

      if (selectedTopics.length === 0) {
        topicsError.textContent = 'Selecione pelo menos um tipo de atualização.';
        topicsError.classList.remove('hidden');
        valid = false;
      } else {
        topicsError.classList.add('hidden');
      }

      if (!valid) {
        if (emailInput.getAttribute('aria-invalid') === 'true') {
          emailInput.focus();
        }
        return;
      }

      saveSubscription({
        email,
        preferences: selectedTopics,
        subscribedAt: new Date().toISOString(),
      });
      isEditing = false;
      onStateChange(true);
      renderContent();
      const doneBtn = panel.querySelector('#alerts-done-btn');
      if (doneBtn) doneBtn.focus();
    });
  }

  function open() {
    previouslyFocused = document.activeElement;
    isEditing = false;
    renderContent();
    overlay.classList.remove('hidden', 'pointer-events-none');
    overlay.classList.add('flex', 'pointer-events-auto');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    const firstTarget = panel.querySelector('#alerts-email') || panel.querySelector('#alerts-close-btn');
    if (firstTarget) firstTarget.focus();
  }

  function close() {
    overlay.classList.add('hidden', 'pointer-events-none');
    overlay.classList.remove('flex', 'pointer-events-auto');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
      previouslyFocused.focus();
    }
  }

  overlay.addEventListener('click', e => {
    if (e.target === overlay) close();
  });

  overlay.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = getFocusableElements();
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

  return { overlay, open, close };
}

/**
 * Escapa HTML básico para prevenir injeção ao renderizar valores do utilizador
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
 * Cria o toast não bloqueante no canto inferior (auto-dismiss após 2,5s)
 */
function createEcoToast() {
  const toast = document.createElement('div');
  toast.id = 'eco-mode-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.setAttribute('aria-atomic', 'true');
  toast.className =
    'ccs-eco-toast pointer-events-none hidden fixed bottom-4 right-4 left-4 sm:left-auto z-[150] max-w-md rounded-full border border-mint/45 bg-obsidian/95 px-4 py-2.5 text-xs font-semibold text-white shadow-2xl backdrop-blur-md items-center gap-2.5';
  toast.innerHTML = `
    <span class="eco-toast-icon inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-mint">
      ${icon('leaf', 'w-3.5 h-3.5')}
    </span>
    <span id="eco-mode-toast-text" class="leading-snug"></span>
  `;

  let dismissTimer = null;
  let hideTimer = null;

  function show(message, ecoOn) {
    const textEl = toast.querySelector('#eco-mode-toast-text');
    const iconBadge = toast.querySelector('.eco-toast-icon');
    if (textEl) textEl.textContent = message;
    if (iconBadge) {
      iconBadge.className = `eco-toast-icon inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
        ecoOn ? 'bg-mint text-obsidian' : 'bg-forest text-mint'
      }`;
    }

    if (dismissTimer) clearTimeout(dismissTimer);
    if (hideTimer) clearTimeout(hideTimer);

    toast.classList.remove('hidden');
    toast.classList.add('flex');

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        toast.classList.add('is-visible');
      });
    });

    dismissTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      hideTimer = setTimeout(() => {
        if (!toast.classList.contains('is-visible')) {
          toast.classList.add('hidden');
          toast.classList.remove('flex');
        }
      }, 250);
    }, 2500);
  }

  return { element: toast, show };
}

/**
 * Atualiza aparência acessível e minimalista (apenas texto) dos botões Eco Mode
 */
function syncEcoButtons(buttons, ecoOn) {
  buttons.forEach(btn => {
    const isMobile = btn.dataset.variant === 'mobile';
    btn.setAttribute('aria-checked', ecoOn ? 'true' : 'false');
    btn.setAttribute(
      'aria-label',
      ecoOn
        ? 'Eco Mode ativo — desativar para ver Motion Graphics e imagens eco'
        : 'Eco Mode desativado — ativar modo leve e baixa energia'
    );
    btn.className = `${
      isMobile
        ? 'inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition min-h-[44px] whitespace-nowrap cursor-pointer'
        : 'inline-flex items-center justify-center rounded-full px-3.5 py-2 text-xs font-semibold transition min-h-[44px] whitespace-nowrap cursor-pointer'
    } ${
      ecoOn
        ? 'bg-mint/15 text-mint border border-mint/60 hover:bg-mint/25'
        : 'bg-white/10 text-white border border-white/30 shadow-[0_0_16px_rgba(172,243,157,0.18)] hover:border-mint/60 hover:bg-white/15'
    }`;
    btn.textContent = `Eco Mode: ${ecoOn ? 'ON' : 'OFF'}`;
  });
}

/**
 * Renderiza a Navbar sticky
 */
function renderNavbar(activePage, onOpenAlerts, onToggleEco) {
  const header = document.createElement('header');
  header.className = 'sticky top-0 z-50 bg-obsidian border-b border-white/10';
  header.setAttribute('role', 'banner');

  const nav = document.createElement('nav');
  nav.className = 'mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 md:px-6 lg:px-8';
  nav.setAttribute('aria-label', 'Navegação principal');

  // ── Logo ──
  const logoLink = document.createElement('a');
  logoLink.href = '/index.html';
  logoLink.className =
    'inline-flex items-center justify-center gap-2 text-white font-bold text-lg no-underline min-h-[44px] shrink-0 whitespace-nowrap';
  logoLink.setAttribute('aria-label', 'CCS 2027 — Página Inicial');
  logoLink.innerHTML = `
    ${icon('leaf', 'w-6 h-6 text-mint shrink-0')}
    <span class="hidden sm:inline">CCS <span class="text-mint">2027</span></span>
  `;

  // ── Desktop nav links pill + Barra de Progresso + Percentagem (Eco Mode OFF) ──
  const desktopNavWrap = document.createElement('div');
  desktopNavWrap.className = 'hidden md:flex flex-col items-center relative';

  const navPill = document.createElement('div');
  navPill.className = 'relative flex items-center rounded-full px-1.5 py-0.5';

  const desktopLinks = document.createElement('ul');
  desktopLinks.className = 'flex items-center gap-0.5 lg:gap-1 list-none m-0 p-0';

  NAV_ITEMS.forEach(item => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = item.href;
    a.textContent = item.label;
    a.className = `ccs-nav-link px-2 lg:px-3 py-2 rounded-lg text-xs lg:text-sm font-medium transition-colors no-underline min-h-[44px] inline-flex items-center justify-center whitespace-nowrap ${
      activePage === item.page
        ? 'text-mint bg-white/10'
        : 'text-white/70 hover:text-white hover:bg-white/5'
    }`;
    if (activePage === item.page) {
      a.setAttribute('aria-current', 'page');
    }
    a.addEventListener('click', () => {
      document.body.style.overflow = '';
    });
    li.appendChild(a);
    desktopLinks.appendChild(li);
  });

  // ── Desktop Actions: Eco Mode Switch + Receber Alertas CTA ──
  const ctaWrapper = document.createElement('div');
  ctaWrapper.className = 'hidden md:flex items-center gap-2 shrink-0';

  const ecoDesktopBtn = document.createElement('button');
  ecoDesktopBtn.type = 'button';
  ecoDesktopBtn.id = 'eco-mode-toggle-desktop';
  ecoDesktopBtn.dataset.variant = 'desktop';
  ecoDesktopBtn.setAttribute('role', 'switch');
  ecoDesktopBtn.addEventListener('click', onToggleEco);

  const ctaBtn = document.createElement('button');
  ctaBtn.type = 'button';
  ctaBtn.className =
    'inline-flex items-center justify-center gap-2 rounded-full bg-mint px-3.5 lg:px-5 py-2.5 text-xs lg:text-sm font-semibold text-obsidian hover:brightness-110 transition min-h-[44px] whitespace-nowrap cursor-pointer';
  ctaBtn.setAttribute('aria-haspopup', 'dialog');
  ctaBtn.innerHTML = `${icon('bell', 'w-4 h-4 shrink-0')} <span>Receber Alertas</span>`;
  ctaBtn.addEventListener('click', onOpenAlerts);

  ctaWrapper.appendChild(ecoDesktopBtn);
  ctaWrapper.appendChild(ctaBtn);

  // ── Mobile hamburger ──
  const hamburger = document.createElement('button');
  hamburger.type = 'button';
  hamburger.className =
    'md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-white hover:bg-white/10 transition cursor-pointer';
  hamburger.setAttribute('aria-label', 'Abrir menu de navegação');
  hamburger.setAttribute('aria-expanded', 'false');
  hamburger.setAttribute('aria-controls', 'mobile-menu');
  hamburger.innerHTML = icon('menu', 'w-6 h-6');

  // ── Mobile drawer ──
  const drawer = document.createElement('div');
  drawer.id = 'mobile-menu';
  drawer.setAttribute('data-lenis-prevent', '');
  drawer.className =
    'ccs-mobile-drawer fixed inset-0 z-[100] bg-obsidian flex flex-col items-center justify-center gap-5 opacity-0 pointer-events-none';
  drawer.setAttribute('aria-hidden', 'true');

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className =
    'absolute top-4 right-4 inline-flex items-center justify-center w-11 h-11 rounded-lg text-white hover:bg-white/10 transition cursor-pointer';
  closeBtn.setAttribute('aria-label', 'Fechar menu de navegação');
  closeBtn.innerHTML = icon('x', 'w-6 h-6');

  const mobileLinks = document.createElement('ul');
  mobileLinks.className = 'flex flex-col items-center gap-2 list-none m-0 p-0';

  NAV_ITEMS.forEach(item => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = item.href;
    a.textContent = item.label;
    a.className = `px-8 py-3 rounded-xl text-xl font-semibold no-underline min-h-[44px] inline-flex items-center justify-center ${
      activePage === item.page
        ? 'text-obsidian bg-mint'
        : 'text-white/80 hover:text-white hover:bg-white/10'
    }`;
    if (activePage === item.page) {
      a.setAttribute('aria-current', 'page');
    }
    a.addEventListener('click', () => {
      closeDrawer(false);
    });
    li.appendChild(a);
    mobileLinks.appendChild(li);
  });

  const mobileCta = document.createElement('button');
  mobileCta.type = 'button';
  mobileCta.className =
    'mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-mint px-8 py-3 text-lg font-semibold text-obsidian hover:brightness-110 transition min-h-[44px] cursor-pointer';
  mobileCta.setAttribute('aria-haspopup', 'dialog');
  mobileCta.innerHTML = `${icon('bell', 'w-5 h-5 shrink-0')} <span>Receber Alertas</span>`;
  mobileCta.addEventListener('click', () => {
    closeDrawer(false);
    onOpenAlerts();
  });

  const ecoMobileBtn = document.createElement('button');
  ecoMobileBtn.type = 'button';
  ecoMobileBtn.id = 'eco-mode-toggle-mobile';
  ecoMobileBtn.dataset.variant = 'mobile';
  ecoMobileBtn.setAttribute('role', 'switch');
  ecoMobileBtn.addEventListener('click', onToggleEco);

  drawer.appendChild(closeBtn);
  drawer.appendChild(mobileLinks);
  drawer.appendChild(mobileCta);
  drawer.appendChild(ecoMobileBtn);

  // ── Toggle logic ──
  function openDrawer() {
    drawer.classList.remove('opacity-0', 'pointer-events-none');
    drawer.classList.add('opacity-100', 'pointer-events-auto');
    drawer.setAttribute('aria-hidden', 'false');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeDrawer(restoreFocus = true) {
    drawer.classList.add('opacity-0', 'pointer-events-none');
    drawer.classList.remove('opacity-100', 'pointer-events-auto');
    drawer.setAttribute('aria-hidden', 'true');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (restoreFocus) hamburger.focus();
  }

  hamburger.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', () => closeDrawer(true));
  drawer.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeDrawer(true);
  });

  const navProgress = document.createElement('div');
  navProgress.id = 'nav-scroll-progress';
  navProgress.setAttribute('aria-hidden', 'true');
  navProgress.className =
    'eco-mode-off-only pointer-events-none absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-white/90 shadow-[0_0_8px_rgba(172,243,157,0.85)] origin-left';
  navProgress.style.transform = 'scaleX(0)';

  navPill.appendChild(desktopLinks);
  navPill.appendChild(navProgress);

  const navPercent = document.createElement('span');
  navPercent.id = 'nav-scroll-percent';
  navPercent.setAttribute('aria-hidden', 'true');
  navPercent.className =
    'eco-mode-off-only pointer-events-none mt-1 text-[10px] font-mono tracking-wider text-white/70 tabular-nums leading-none';
  navPercent.textContent = '0%';

  desktopNavWrap.appendChild(navPill);
  desktopNavWrap.appendChild(navPercent);

  // ── Assemble nav ──
  nav.appendChild(logoLink);
  nav.appendChild(desktopNavWrap);
  nav.appendChild(ctaWrapper);
  nav.appendChild(hamburger);

  header.appendChild(nav);

  return { header, drawer, ctaBtn, mobileCta, ecoDesktopBtn, ecoMobileBtn };
}

/**
 * Renderiza o Footer institucional
 */
function renderFooter() {
  const footer = document.createElement('footer');
  footer.className = 'bg-obsidian text-white/60 border-t border-white/10';
  footer.setAttribute('role', 'contentinfo');

  footer.innerHTML = `
    <div class="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
      <div class="grid gap-8 md:grid-cols-3">
        <!-- Coluna 1: Sobre -->
        <div>
          <div class="inline-flex items-center gap-2 mb-4">
            ${icon('leaf', 'w-5 h-5 text-mint shrink-0')}
            <span class="text-white font-bold">CCS 2027</span>
          </div>
          <p class="text-sm leading-relaxed">
            9.ª Conferência Campus Sustentável — promovida pela Universidade Politécnica de Lisboa
            em parceria com a Rede Campus Sustentável e o Eco-Politécnico de Lisboa.
          </p>
        </div>

        <!-- Coluna 2: Ligações -->
        <div>
          <h3 class="text-white font-semibold text-sm mb-4">Navegação</h3>
          <ul class="space-y-2 list-none m-0 p-0">
            <li><a href="/index.html" class="text-sm text-white/60 hover:text-mint transition no-underline">Início</a></li>
            <li><a href="/mapa.html" class="text-sm text-white/60 hover:text-mint transition no-underline">Mapa Interativo</a></li>
            <li><a href="/programa.html" class="text-sm text-white/60 hover:text-mint transition no-underline">Programa</a></li>
            <li><a href="/projetos.html" class="text-sm text-white/60 hover:text-mint transition no-underline">Projetos EcoCampus</a></li>
            <li><a href="/parcerias.html" class="text-sm text-white/60 hover:text-mint transition no-underline">Parcerias &amp; Contactos</a></li>
            <li><a href="/guia.html" class="text-sm text-white/60 hover:text-mint transition no-underline">Guia de Mobilidade</a></li>
          </ul>
        </div>

        <!-- Coluna 3: Institucional -->
        <div>
          <h3 class="text-white font-semibold text-sm mb-4">Parceiros Institucionais</h3>
          <ul class="space-y-2 list-none m-0 p-0 text-sm">
            <li>
              <a href="https://www.upl.pt/" target="_blank" rel="noopener noreferrer"
                class="text-sm text-white/60 hover:text-mint transition no-underline inline-flex items-center gap-1.5">
                <span>Universidade Politécnica de Lisboa</span>
                ${icon('external-link', 'w-3.5 h-3.5 shrink-0 opacity-70')}
              </a>
            </li>
            <li>
              <a href="https://www.redecampussustentavel.pt/" target="_blank" rel="noopener noreferrer"
                class="text-sm text-white/60 hover:text-mint transition no-underline inline-flex items-center gap-1.5">
                <span>Rede Campus Sustentável</span>
                ${icon('external-link', 'w-3.5 h-3.5 shrink-0 opacity-70')}
              </a>
            </li>
            <li>
              <a href="https://www.upl.pt/comunidade/sustentabilidade/eco-politecnico-de-lisboa" target="_blank" rel="noopener noreferrer"
                class="text-sm text-white/60 hover:text-mint transition no-underline inline-flex items-center gap-1.5">
                <span>Eco-Politécnico de Lisboa</span>
                ${icon('external-link', 'w-3.5 h-3.5 shrink-0 opacity-70')}
              </a>
            </li>
            <li>
              <a href="https://ecocampus.abaae.pt/" target="_blank" rel="noopener noreferrer"
                class="text-sm text-white/60 hover:text-mint transition no-underline inline-flex items-center gap-1.5">
                <span>Programa EcoCampus (ABAAE)</span>
                ${icon('external-link', 'w-3.5 h-3.5 shrink-0 opacity-70')}
              </a>
            </li>
            <li>
              <a href="https://uigreenmetric.com/" target="_blank" rel="noopener noreferrer"
                class="text-sm text-white/60 hover:text-mint transition no-underline inline-flex items-center gap-1.5">
                <span>UI GreenMetric</span>
                ${icon('external-link', 'w-3.5 h-3.5 shrink-0 opacity-70')}
              </a>
            </li>
          </ul>
          <a href="/parcerias.html"
            class="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-mint hover:underline transition no-underline">
            <span>Ver todos os parceiros e contactos</span>
            ${icon('arrow-right', 'w-3.5 h-3.5 shrink-0')}
          </a>
        </div>
      </div>

      <div class="mt-10 border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/50">
        <p>© 2027 CCS — Conferência Campus Sustentável · Companheiro Digital UPL, Lisboa.</p>
        <div class="flex flex-wrap items-center gap-4">
          <a href="/privacidade.html#privacidade" class="text-white/60 hover:text-mint transition no-underline py-1">Política de Privacidade</a>
          <span aria-hidden="true" class="text-white/25">·</span>
          <a href="/privacidade.html#termos" class="text-white/60 hover:text-mint transition no-underline py-1">Termos de Utilização</a>
        </div>
      </div>

      <div class="eco-mode-off-only mt-12 pt-6 overflow-hidden border-t border-white/10 select-none pointer-events-none text-center" aria-hidden="true">
        <p data-footer-monumental class="font-extrabold tracking-tighter leading-[0.88] text-white/95 whitespace-nowrap"
          style="font-size: clamp(4.5rem, 15vw, 13.5rem);">
          CCS 2027
        </p>
      </div>
    </div>
  `;

  return footer;
}

const CURTAIN_LOADER_MARKUP = `
  <svg class="ccs-loader-icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="29" stroke="currentColor" stroke-opacity="0.24" stroke-width="1.5"/>
    <path d="M47 17C30 17 19 26.5 19 42c15.5 0 28-9.5 28-25Z" fill="currentColor"/>
    <path d="M18 46c8-8.5 15-15 24-21" stroke="#060A0D" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="48" cy="46" r="4" fill="#6EE7B7"/>
  </svg>
  <span class="ccs-loader-label">CCS 2027</span>
`;

/**
 * Sistema síncrono de transição em pirâmide simétrica (9 colunas) + Loading Screen CCS 2027.
 * Corre exclusivamente quando `html.eco-mode-off` está ativo e sem `prefers-reduced-motion`.
 */
function setupAeroPageTransition(initialEcoMode) {
  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isTransitionEnabled = () =>
    !reducedMotionMq.matches && document.documentElement.classList.contains('eco-mode-off');

  let curtainEl = null;
  let loaderEl = null;
  let colEls = [];
  let navigating = false;
  let timers = [];

  const schedule = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  };

  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  const ensureCurtainElements = () => {
    if (curtainEl && loaderEl && curtainEl.isConnected && loaderEl.isConnected) {
      return { curtain: curtainEl, loader: loaderEl, cols: colEls };
    }

    curtainEl = document.getElementById('ccs-page-curtain');
    if (!curtainEl) {
      curtainEl = document.createElement('div');
      curtainEl.id = 'ccs-page-curtain';
      curtainEl.setAttribute('aria-hidden', 'true');

      for (let i = 0; i < 9; i += 1) {
        const col = document.createElement('div');
        col.className = 'ccs-curtain-col';
        col.innerHTML = '<div class="ccs-curtain-cap"></div><div class="ccs-curtain-body"></div>';
        curtainEl.appendChild(col);
      }
      document.body.appendChild(curtainEl);
    }

    loaderEl = document.getElementById('ccs-page-loader');
    if (!loaderEl) {
      loaderEl = document.createElement('div');
      loaderEl.id = 'ccs-page-loader';
      loaderEl.setAttribute('aria-hidden', 'true');
      loaderEl.innerHTML = CURTAIN_LOADER_MARKUP;
      document.body.appendChild(loaderEl);
    }

    colEls = Array.from(curtainEl.querySelectorAll('.ccs-curtain-col'));
    return { curtain: curtainEl, loader: loaderEl, cols: colEls };
  };

  const resetInstantClosed = () => {
    const { curtain, loader, cols } = ensureCurtainElements();
    curtain.style.visibility = 'visible';
    curtain.style.pointerEvents = 'all';
    cols.forEach(col => {
      col.style.transition = 'none';
      col.style.transitionDelay = '0ms';
      col.style.transform = 'translate3d(0, -14vh, 0)';
    });
    loader.style.transition = 'none';
    loader.style.opacity = '1';
    return { curtain, loader, cols };
  };

  const resetHidden = () => {
    navigating = false;
    clearTimers();
    document.documentElement.classList.remove('curtain-loading');
    if (curtainEl) {
      curtainEl.style.visibility = 'hidden';
      curtainEl.style.pointerEvents = 'none';
      colEls.forEach(col => {
        col.style.transition = 'none';
        col.style.transitionDelay = '0ms';
        col.style.transform = 'translate3d(0, 120%, 0)';
      });
    }
    if (loaderEl) {
      loaderEl.style.transition = 'none';
      loaderEl.style.opacity = '0';
    }
  };

  // Verificar chegada de navegação anterior (Eco Mode OFF)
  let hadSessionCurtain = false;
  try {
    hadSessionCurtain = sessionStorage.getItem('ccs_curtain_in') === '1';
    if (hadSessionCurtain) {
      sessionStorage.removeItem('ccs_curtain_in');
    }
  } catch {
    // Ignore storage errors
  }

  const shouldRevealArrival =
    !reducedMotionMq.matches &&
    initialEcoMode === 'off' &&
    (hadSessionCurtain ||
      window.__ccsCurtainIn === true ||
      document.documentElement.classList.contains('curtain-loading'));

  window.__ccsCurtainIn = false;

  if (shouldRevealArrival) {
    const { curtain, loader, cols } = resetInstantClosed();
    curtain.getBoundingClientRect();
    document.documentElement.classList.remove('curtain-loading');

    schedule(() => {
      loader.style.transition = 'opacity 180ms ease';
      loader.style.opacity = '0';

      cols.forEach((col, i) => {
        const delay = (4 - Math.abs(i - 4)) * 42;
        col.style.transition = 'transform 460ms cubic-bezier(0.76, 0, 0.24, 1)';
        col.style.transitionDelay = `${delay}ms`;
        col.style.transform = 'translate3d(0, 120%, 0)';
      });

      schedule(() => {
        curtain.style.visibility = 'hidden';
        curtain.style.pointerEvents = 'none';
        cols.forEach(col => {
          col.style.transition = 'none';
          col.style.transitionDelay = '0ms';
        });
      }, 660);
    }, 320);
  } else {
    document.documentElement.classList.remove('curtain-loading');
  }

  const onDocumentClick = e => {
    if (navigating) return;
    if (!isTransitionEnabled()) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const anchor = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (!anchor) return;
    if (anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return;

    const rawHref = (anchor.getAttribute('href') || '').trim();
    if (
      !rawHref ||
      rawHref.startsWith('#') ||
      rawHref.startsWith('mailto:') ||
      rawHref.startsWith('tel:') ||
      rawHref.startsWith('javascript:')
    ) {
      return;
    }

    let targetUrl;
    try {
      targetUrl = new URL(anchor.href, window.location.href);
    } catch {
      return;
    }

    if (targetUrl.origin !== window.location.origin) return;
    if (/\.(pdf|png|jpe?g|webp|svg|gif|ico|zip|json|css|js|xml|txt)$/i.test(targetUrl.pathname)) return;
    if (targetUrl.pathname === window.location.pathname && targetUrl.search === window.location.search) return;

    e.preventDefault();
    navigating = true;
    clearTimers();

    const { curtain, loader, cols } = ensureCurtainElements();
    curtain.style.visibility = 'visible';
    curtain.style.pointerEvents = 'all';
    loader.style.transition = 'none';
    loader.style.opacity = '0';
    cols.forEach(col => {
      col.style.transition = 'none';
      col.style.transitionDelay = '0ms';
      col.style.transform = 'translate3d(0, 120%, 0)';
    });

    // Garantir commit visual do estado base antes de subir a pirâmide
    curtain.getBoundingClientRect();

    requestAnimationFrame(() => {
      cols.forEach((col, i) => {
        const delay = Math.abs(i - 4) * 42;
        col.style.transition = 'transform 420ms cubic-bezier(0.76, 0, 0.24, 1)';
        col.style.transitionDelay = `${delay}ms`;
        col.style.transform = 'translate3d(0, -14vh, 0)';
      });
    });

    schedule(() => {
      loader.style.transition = 'opacity 200ms ease';
      loader.style.opacity = '1';
    }, 440);

    try {
      sessionStorage.setItem('ccs_curtain_in', '1');
    } catch {
      // Ignore storage errors
    }

    const go = () => window.location.assign(targetUrl.href);
    schedule(go, 620);
    schedule(() => {
      if (navigating) go();
    }, 1100);
  };

  document.addEventListener('click', onDocumentClick, true);

  return {
    resetHidden,
    ensureForEcoOff: () => {
      if (isTransitionEnabled()) ensureCurtainElements();
    },
  };
}

/**
 * Remove classes/estilos do motor leve antes de iniciar Motion Graphics GSAP
 */
function clearLightweightAnimationArtifacts() {
  document.querySelectorAll('[data-hero-stagger]').forEach(el => {
    el.classList.remove('ccs-hero-enter');
    el.style.animationDelay = '';
    el.style.opacity = '';
  });
  document.querySelectorAll('[data-reveal]').forEach(el => {
    el.classList.remove('ccs-reveal', 'is-revealed');
    el.style.transitionDelay = '';
    el.style.opacity = '';
  });
}

/**
 * Inicializa o layout: skip-link, navbar, modal de alertas, footer e motor de animações (Eco ON vs Full Motion)
 * Chamar no início de cada página
 */
export function initLayout() {
  const activePage = getActivePage();
  const body = document.body;

  let ecoMode = getInitialEcoMode();
  let toggleSequence = 0;
  let motionEngineModule = null;

  // Manter classes .eco-mode-on / .eco-mode-off sincronizadas com o estado inicial
  document.documentElement.classList.toggle('eco-mode-on', ecoMode === 'on');
  document.documentElement.classList.toggle('eco-mode-off', ecoMode === 'off');

  let ctaRefs = [];
  let ecoToggleRefs = [];
  const toast = createEcoToast();
  const pageTransition = setupAeroPageTransition(ecoMode);

  function updateSubscriptionBadges(subscribed) {
    ctaRefs.forEach(btn => {
      btn.setAttribute('data-subscribed', subscribed ? 'true' : 'false');
    });
  }

  async function applyEcoState(nextMode, { persist = false, notify = false } = {}) {
    ecoMode = nextMode;
    const isEcoOn = nextMode === 'on';
    const seq = ++toggleSequence;

    if (persist) {
      saveEcoPreference(nextMode);
    }

    syncEcoButtons(ecoToggleRefs, isEcoOn);
    document.documentElement.classList.toggle('eco-mode-on', isEcoOn);
    document.documentElement.classList.toggle('eco-mode-off', !isEcoOn);

    if (notify) {
      toast.show(
        isEcoOn
          ? 'Eco Mode ON — Modo leve e baixa energia ativo'
          : 'Eco Mode OFF — Motion Graphics e imagens eco ativos',
        isEcoOn
      );
    }

    if (isEcoOn) {
      pageTransition.resetHidden();
      if (motionEngineModule) {
        motionEngineModule.destroyMotion();
      }
      initAnimations();
      return;
    }

    // Eco Mode OFF — garantir cortina pronta e carregar dinamicamente o motor GSAP + ScrollTrigger + Lenis
    pageTransition.ensureForEcoOff();
    clearLightweightAnimationArtifacts();
    try {
      motionEngineModule = motionEngineModule || (await import('./motionEngine.js'));
      if (seq !== toggleSequence || isEcoMode()) return;
      await motionEngineModule.initMotion();
    } catch (err) {
      // Fallback seguro para o motor leve se falhar o chunk dinâmico
      if (seq === toggleSequence) {
        document.documentElement.classList.add('eco-mode-on');
        document.documentElement.classList.remove('eco-mode-off');
        syncEcoButtons(ecoToggleRefs, true);
        initAnimations();
      }
      console.error('Motion Engine fallback:', err);
    }
  }

  function handleEcoToggle() {
    const nextMode = ecoMode === 'on' ? 'off' : 'on';
    applyEcoState(nextMode, { persist: true, notify: true });
  }

  const modal = createAlertsModal(updateSubscriptionBadges);
  const { header, drawer, ctaBtn, mobileCta, ecoDesktopBtn, ecoMobileBtn } = renderNavbar(
    activePage,
    modal.open,
    handleEcoToggle
  );
  ctaRefs = [ctaBtn, mobileCta];
  ecoToggleRefs = [ecoDesktopBtn, ecoMobileBtn];
  updateSubscriptionBadges(Boolean(loadSubscription()));
  syncEcoButtons(ecoToggleRefs, ecoMode === 'on');

  // Ordem no DOM: skip-link -> header -> main -> footer -> drawer -> modal -> toast
  body.prepend(header);
  body.prepend(renderSkipLink());

  const main = document.querySelector('main') || document.querySelector('#main-content');
  if (main && main.nextSibling) {
    body.insertBefore(renderFooter(), main.nextSibling);
  } else {
    body.appendChild(renderFooter());
  }

  body.appendChild(drawer);
  body.appendChild(modal.overlay);
  body.appendChild(toast.element);

  // Destruir Lenis e timers de animações ao sair da página (sem unload/beforeunload)
  window.addEventListener('pagehide', () => {
    if (motionEngineModule) {
      motionEngineModule.destroyMotion();
    }
  });

  // Garantir restauração limpa ao voltar via histórico (bfcache)
  window.addEventListener('pageshow', event => {
    document.body.style.overflow = '';
    if (event.persisted) {
      pageTransition.resetHidden();
      const currentMode = getInitialEcoMode();
      if (currentMode === 'off') {
        requestAnimationFrame(() => applyEcoState('off', { persist: false, notify: false }));
      } else {
        applyEcoState('on', { persist: false, notify: false });
      }
    }
  });

  // Inicializar o motor leve imediatamente ou iniciar Full Motion após primeiro paint via rAF
  if (ecoMode === 'off') {
    requestAnimationFrame(() => {
      applyEcoState('off', { persist: false, notify: false });
    });
  } else {
    applyEcoState('on', { persist: false, notify: false });
  }
}
