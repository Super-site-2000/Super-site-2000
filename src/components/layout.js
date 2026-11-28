/**
 * Layout partilhado — Navbar + Modal de Alertas + Footer
 * Injeta skip-link, barra de navegação sticky, modal de subscrição de alertas e rodapé institucional em todas as páginas.
 */
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import { icon } from './icons.js';
import { initAnimations } from './animations.js';

const STORAGE_KEY = 'ccs2027_alerts_subscription';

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
  overlay.className =
    'fixed inset-0 z-[120] hidden items-center justify-center bg-obsidian/80 backdrop-blur-sm p-4 pointer-events-none';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'alerts-modal-title');
  overlay.setAttribute('aria-hidden', 'true');

  const panel = document.createElement('div');
  panel.className =
    'light-section relative w-full max-w-md rounded-lg border border-[rgba(6,7,14,0.16)] bg-white text-obsidian shadow-2xl overflow-hidden';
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
 * Renderiza a Navbar sticky
 */
function renderNavbar(activePage, onOpenAlerts) {
  const header = document.createElement('header');
  header.className = 'sticky top-0 z-50 bg-obsidian border-b border-white/10';
  header.setAttribute('role', 'banner');

  const nav = document.createElement('nav');
  nav.className = 'mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6 lg:px-8';
  nav.setAttribute('aria-label', 'Navegação principal');

  // ── Logo ──
  const logoLink = document.createElement('a');
  logoLink.href = '/index.html';
  logoLink.className = 'inline-flex items-center justify-center gap-2 text-white font-bold text-lg no-underline min-h-[44px]';
  logoLink.setAttribute('aria-label', 'CCS 2027 — Página Inicial');
  logoLink.innerHTML = `
    ${icon('leaf', 'w-6 h-6 text-mint shrink-0')}
    <span class="hidden sm:inline">CCS <span class="text-mint">2027</span></span>
  `;

  // ── Desktop nav links ──
  const desktopLinks = document.createElement('ul');
  desktopLinks.className = 'hidden md:flex items-center gap-1 list-none m-0 p-0';

  NAV_ITEMS.forEach(item => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = item.href;
    a.textContent = item.label;
    a.className = `ccs-nav-link px-2.5 lg:px-3 py-2 rounded-lg text-xs lg:text-sm font-medium transition-colors no-underline min-h-[44px] inline-flex items-center justify-center ${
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

  // ── Desktop CTA: Receber Alertas ──
  const ctaWrapper = document.createElement('div');
  ctaWrapper.className = 'hidden md:block';
  const ctaBtn = document.createElement('button');
  ctaBtn.type = 'button';
  ctaBtn.className =
    'inline-flex items-center justify-center gap-2 rounded-full bg-mint px-5 py-2.5 text-sm font-semibold text-obsidian hover:brightness-110 transition min-h-[44px] cursor-pointer';
  ctaBtn.setAttribute('aria-haspopup', 'dialog');
  ctaBtn.innerHTML = `${icon('bell', 'w-4 h-4 shrink-0')} <span>Receber Alertas</span>`;
  ctaBtn.addEventListener('click', onOpenAlerts);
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
  drawer.className =
    'fixed inset-0 z-[100] bg-obsidian flex flex-col items-center justify-center gap-6 transition-all duration-300 opacity-0 pointer-events-none';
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
    'mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-mint px-8 py-3 text-lg font-semibold text-obsidian hover:brightness-110 transition min-h-[44px] cursor-pointer';
  mobileCta.setAttribute('aria-haspopup', 'dialog');
  mobileCta.innerHTML = `${icon('bell', 'w-5 h-5 shrink-0')} <span>Receber Alertas</span>`;
  mobileCta.addEventListener('click', () => {
    closeDrawer(false);
    onOpenAlerts();
  });

  drawer.appendChild(closeBtn);
  drawer.appendChild(mobileLinks);
  drawer.appendChild(mobileCta);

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

  // ── Assemble nav ──
  nav.appendChild(logoLink);
  nav.appendChild(desktopLinks);
  nav.appendChild(ctaWrapper);
  nav.appendChild(hamburger);

  header.appendChild(nav);

  return { header, drawer, ctaBtn, mobileCta };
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
    </div>
  `;

  return footer;
}

/**
 * Inicializa o layout: skip-link, navbar, modal de alertas e footer
 * Chamar no início de cada página
 */
export function initLayout() {
  const activePage = getActivePage();
  const body = document.body;

  let ctaRefs = [];
  function updateSubscriptionBadges(subscribed) {
    ctaRefs.forEach(btn => {
      btn.setAttribute('data-subscribed', subscribed ? 'true' : 'false');
    });
  }

  const modal = createAlertsModal(updateSubscriptionBadges);
  const { header, drawer, ctaBtn, mobileCta } = renderNavbar(activePage, modal.open);
  ctaRefs = [ctaBtn, mobileCta];
  updateSubscriptionBadges(Boolean(loadSubscription()));

  // Ordem no DOM: skip-link -> header -> main -> footer -> drawer -> modal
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

  // Garantir que scroll do body nunca fica bloqueado ao voltar via histórico (bfcache)
  window.addEventListener('pageshow', () => {
    document.body.style.overflow = '';
  });

  // Inicializar animações editoriais (hero stagger, scroll-reveal, count-up)
  initAnimations();
}
