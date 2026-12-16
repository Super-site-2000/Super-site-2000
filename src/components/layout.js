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
import {
  getLang,
  toggleLang,
  applyDocumentLanguage,
  applyPageTranslations,
  ui,
} from '../i18n/translations.js';

const ECO_STORAGE_KEY = 'ccs2027_eco_mode_v2';
const LEGACY_ECO_STORAGE_KEY = 'ccs2027_eco_mode';

const NAV_ITEMS = [
  { href: '/index.html', label: 'Início', page: 'index' },
  { href: '/mapa.html', label: 'Mapa', page: 'mapa' },
  { href: '/programa.html', label: 'Programa', page: 'programa' },
  { href: '/parcerias.html', label: 'Parcerias', page: 'parcerias' },
  { href: '/guia.html', label: 'Guia', page: 'guia' },
];

const KNOWN_PAGES = new Set([...NAV_ITEMS.map(item => item.page), 'projetos', 'privacidade']);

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
  link.textContent = ui('skipLink');
  return link;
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
    const variant = btn.dataset.variant;
    const isMobile = variant === 'mobile';
    const isHeader = variant === 'header';
    btn.setAttribute('aria-checked', ecoOn ? 'true' : 'false');
    btn.setAttribute('aria-label', ecoOn ? ui('ecoOnAria') : ui('ecoOffAria'));
    btn.className = `${
      isMobile
        ? 'inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition min-h-[44px] whitespace-nowrap cursor-pointer'
        : isHeader
          ? 'hidden md:inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold transition min-h-[44px] whitespace-nowrap cursor-pointer'
          : 'inline-flex items-center justify-center rounded-full px-3.5 py-2 text-xs font-semibold transition min-h-[44px] whitespace-nowrap cursor-pointer'
    } ${
      ecoOn
        ? 'bg-mint/15 text-mint border border-mint/60 hover:bg-mint/25'
        : 'bg-white/10 text-white border border-white/30 shadow-[0_0_16px_rgba(172,243,157,0.18)] hover:border-mint/60 hover:bg-white/15'
    }`;
    btn.textContent = `Eco Mode: ${ecoOn ? 'ON' : 'OFF'}`;
  });
}

function syncLangButton(btn, lang = getLang()) {
  if (!btn) return;
  const isEn = lang === 'en';
  btn.setAttribute('aria-label', isEn ? ui('langSwitchToPt', {}, 'en') : ui('langSwitchToEn', {}, 'pt'));
  btn.setAttribute('title', isEn ? 'Português' : 'English');
  btn.innerHTML = `
    ${icon('globe', 'w-3.5 h-3.5 text-mint shrink-0')}
    <span class="${!isEn ? 'text-mint font-bold' : 'text-white/60 font-medium'}">PT</span>
    <span class="text-white/30" aria-hidden="true">/</span>
    <span class="${isEn ? 'text-mint font-bold' : 'text-white/60 font-medium'}">EN</span>
  `;
}

/**
 * Renderiza a Navbar sticky
 */
function renderNavbar(activePage, onToggleEco, onToggleLang) {
  const header = document.createElement('header');
  header.className = 'sticky top-0 z-50 bg-obsidian border-b border-white/10';
  header.setAttribute('role', 'banner');

  const nav = document.createElement('nav');
  nav.className = 'mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 md:px-6 lg:px-8';
  nav.setAttribute('aria-label', ui('navAria'));

  // ── Marca simples ──
  const logoLink = document.createElement('a');
  logoLink.href = '/index.html';
  logoLink.className =
    'inline-flex items-center justify-center text-white font-bold text-lg tracking-tight no-underline min-h-[44px] shrink-0 whitespace-nowrap';
  logoLink.setAttribute('aria-label', ui('logoAria'));
  logoLink.innerHTML = '<span>CCS 2027</span>';

  // ── Desktop nav links pill + Barra de Progresso + Percentagem (Eco Mode OFF) ──
  const desktopNavWrap = document.createElement('div');
  desktopNavWrap.className = 'hidden md:flex flex-col items-center relative';

  const navPill = document.createElement('div');
  navPill.className = 'relative flex items-center rounded-full px-1.5 py-0.5';

  const desktopLinks = document.createElement('ul');
  desktopLinks.className = 'flex items-center gap-0.5 lg:gap-1 list-none m-0 p-0';

  const navAnchorRefs = [];

  NAV_ITEMS.forEach(item => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = item.href;
    a.dataset.navPage = item.page;
    a.textContent = ui(`nav.${item.page}`);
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
    navAnchorRefs.push(a);
    li.appendChild(a);
    desktopLinks.appendChild(li);
  });

  // ── Controlos à direita do header (Idioma PT/EN + Eco Mode + Hamburger mobile) ──
  const rightControls = document.createElement('div');
  rightControls.className = 'flex items-center gap-2 shrink-0';

  const langBtn = document.createElement('button');
  langBtn.type = 'button';
  langBtn.id = 'lang-toggle-btn';
  langBtn.className =
    'inline-flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:border-mint/60 hover:bg-white/10 transition min-h-[44px] whitespace-nowrap cursor-pointer';
  syncLangButton(langBtn, getLang());
  langBtn.addEventListener('click', onToggleLang);

  const ecoHeaderBtn = document.createElement('button');
  ecoHeaderBtn.type = 'button';
  ecoHeaderBtn.id = 'eco-mode-toggle-header';
  ecoHeaderBtn.dataset.variant = 'header';
  ecoHeaderBtn.setAttribute('role', 'switch');
  ecoHeaderBtn.addEventListener('click', onToggleEco);

  // ── Mobile hamburger ──
  const hamburger = document.createElement('button');
  hamburger.type = 'button';
  hamburger.className =
    'md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-white hover:bg-white/10 transition cursor-pointer';
  hamburger.setAttribute('aria-label', ui('openMenuAria'));
  hamburger.setAttribute('aria-expanded', 'false');
  hamburger.setAttribute('aria-controls', 'mobile-menu');
  hamburger.innerHTML = icon('menu', 'w-6 h-6');

  rightControls.appendChild(langBtn);
  rightControls.appendChild(ecoHeaderBtn);
  rightControls.appendChild(hamburger);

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
  closeBtn.setAttribute('aria-label', ui('closeMenuAria'));
  closeBtn.innerHTML = icon('x', 'w-6 h-6');

  const mobileLinks = document.createElement('ul');
  mobileLinks.className = 'flex flex-col items-center gap-2 list-none m-0 p-0';

  NAV_ITEMS.forEach(item => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = item.href;
    a.dataset.navPage = item.page;
    a.textContent = ui(`nav.${item.page}`);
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
    navAnchorRefs.push(a);
    li.appendChild(a);
    mobileLinks.appendChild(li);
  });

  const ecoMobileBtn = document.createElement('button');
  ecoMobileBtn.type = 'button';
  ecoMobileBtn.id = 'eco-mode-toggle-mobile';
  ecoMobileBtn.dataset.variant = 'mobile';
  ecoMobileBtn.setAttribute('role', 'switch');
  ecoMobileBtn.addEventListener('click', onToggleEco);

  drawer.appendChild(closeBtn);
  drawer.appendChild(mobileLinks);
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
  nav.appendChild(rightControls);

  header.appendChild(nav);

  function syncNavbarLang(lang) {
    nav.setAttribute('aria-label', ui('navAria', {}, lang));
    logoLink.setAttribute('aria-label', ui('logoAria', {}, lang));
    hamburger.setAttribute('aria-label', ui('openMenuAria', {}, lang));
    closeBtn.setAttribute('aria-label', ui('closeMenuAria', {}, lang));
    navAnchorRefs.forEach(a => {
      const p = a.dataset.navPage;
      if (p) a.textContent = ui(`nav.${p}`, {}, lang);
    });
    syncLangButton(langBtn, lang);
  }

  return { header, drawer, ecoHeaderBtn, ecoMobileBtn, langBtn, syncNavbarLang };
}

/**
 * Renderiza o Footer institucional com ligação secundária ao Arquivo de Projetos e controlo Eco Mode
 */
function renderFooter(onToggleEco) {
  const footer = document.createElement('footer');
  footer.className = 'bg-obsidian text-white/60 border-t border-white/10';
  footer.setAttribute('role', 'contentinfo');

  footer.innerHTML = `
    <div class="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
      <div class="grid gap-8 md:grid-cols-3">
        <!-- Coluna 1: Sobre -->
        <div>
          <div class="mb-4">
            <span class="text-white font-bold">CCS 2027</span>
          </div>
          <p data-footer-i18n="aboutText" class="text-sm leading-relaxed mb-5">
            ${ui('footer.aboutText')}
          </p>
          <button type="button" id="eco-mode-toggle-desktop" data-variant="desktop" role="switch"></button>
        </div>

        <!-- Coluna 2: Ligações -->
        <div>
          <h3 data-footer-i18n="conferenceTitle" class="text-white font-semibold text-sm mb-4">${ui('footer.conferenceTitle')}</h3>
          <ul class="space-y-2 list-none m-0 p-0">
            <li><a data-footer-i18n="linkHome" href="/index.html" class="text-sm text-white/60 hover:text-mint transition no-underline">${ui('footer.linkHome')}</a></li>
            <li><a data-footer-i18n="linkMap" href="/mapa.html" class="text-sm text-white/60 hover:text-mint transition no-underline">${ui('footer.linkMap')}</a></li>
            <li><a data-footer-i18n="linkProgram" href="/programa.html" class="text-sm text-white/60 hover:text-mint transition no-underline">${ui('footer.linkProgram')}</a></li>
            <li><a data-footer-i18n="linkPartners" href="/parcerias.html" class="text-sm text-white/60 hover:text-mint transition no-underline">${ui('footer.linkPartners')}</a></li>
            <li><a data-footer-i18n="linkGuide" href="/guia.html" class="text-sm text-white/60 hover:text-mint transition no-underline">${ui('footer.linkGuide')}</a></li>
            <li><a data-footer-i18n="linkProjects" href="/projetos.html" class="text-sm text-white/45 hover:text-mint transition no-underline">${ui('footer.linkProjects')}</a></li>
          </ul>
        </div>

        <!-- Coluna 3: Institucional -->
        <div>
          <h3 data-footer-i18n="orgTitle" class="text-white font-semibold text-sm mb-4">${ui('footer.orgTitle')}</h3>
          <ul class="space-y-2 list-none m-0 p-0 text-sm">
            <li>
              <a href="https://www.upl.pt/" target="_blank" rel="noopener noreferrer"
                class="text-sm text-white/60 hover:text-mint transition no-underline inline-flex items-center gap-1.5">
                <span data-footer-i18n="orgUpl">${ui('footer.orgUpl')}</span>
                ${icon('external-link', 'w-3.5 h-3.5 shrink-0 opacity-70')}
              </a>
            </li>
            <li>
              <a href="https://www.redecampussustentavel.pt/" target="_blank" rel="noopener noreferrer"
                class="text-sm text-white/60 hover:text-mint transition no-underline inline-flex items-center gap-1.5">
                <span data-footer-i18n="orgRcs">${ui('footer.orgRcs')}</span>
                ${icon('external-link', 'w-3.5 h-3.5 shrink-0 opacity-70')}
              </a>
            </li>
            <li>
              <a href="https://www.upl.pt/comunidade/sustentabilidade/eco-politecnico-de-lisboa" target="_blank" rel="noopener noreferrer"
                class="text-sm text-white/60 hover:text-mint transition no-underline inline-flex items-center gap-1.5">
                <span data-footer-i18n="orgEcoPl">${ui('footer.orgEcoPl')}</span>
                ${icon('external-link', 'w-3.5 h-3.5 shrink-0 opacity-70')}
              </a>
            </li>
            <li>
              <a href="https://ecocampus.abaae.pt/" target="_blank" rel="noopener noreferrer"
                class="text-sm text-white/60 hover:text-mint transition no-underline inline-flex items-center gap-1.5">
                <span data-footer-i18n="orgEcoCampus">${ui('footer.orgEcoCampus')}</span>
                ${icon('external-link', 'w-3.5 h-3.5 shrink-0 opacity-70')}
              </a>
            </li>
          </ul>
          <a href="/parcerias.html"
            class="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-mint hover:underline transition no-underline">
            <span data-footer-i18n="viewPartners">${ui('footer.viewPartners')}</span>
            ${icon('arrow-right', 'w-3.5 h-3.5 shrink-0')}
          </a>
        </div>
      </div>

      <div class="mt-10 border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/50">
        <p data-footer-i18n="copyright">${ui('footer.copyright')}</p>
        <!-- 3 botões invisíveis: substitua href="#" pelos URLs pretendidos -->
        <div class="flex items-center gap-2">
          <a href="https://www.instagram.com/lmo.martin/" target="_blank" rel="noopener noreferrer" aria-label="Link oculto 1"
            class="inline-flex items-center justify-center rounded px-3 py-1.5 min-h-[28px] bg-obsidian text-obsidian hover:bg-obsidian hover:text-obsidian border border-obsidian no-underline select-none">
            Link 1
          </a>
          <a href="https://openfront.io/" target="_blank" rel="noopener noreferrer" aria-label="Link oculto 2"
            class="inline-flex items-center justify-center rounded px-3 py-1.5 min-h-[28px] bg-obsidian text-obsidian hover:bg-obsidian hover:text-obsidian border border-obsidian no-underline select-none">
            Link 2
          </a>
          <a href="https://www.elitelisbon.com/pt/fabio-marques/" target="_blank" rel="noopener noreferrer" aria-label="Link oculto 3"
            class="inline-flex items-center justify-center rounded px-3 py-1.5 min-h-[28px] bg-obsidian text-obsidian hover:bg-obsidian hover:text-obsidian border border-obsidian no-underline select-none">
            Link 3
          </a>
        </div>
        <div class="flex flex-wrap items-center gap-4">
          <a data-footer-i18n="privacy" href="/privacidade.html#privacidade" class="text-white/60 hover:text-mint transition no-underline py-1">${ui('footer.privacy')}</a>
          <span aria-hidden="true" class="text-white/25">·</span>
          <a data-footer-i18n="terms" href="/privacidade.html#termos" class="text-white/60 hover:text-mint transition no-underline py-1">${ui('footer.terms')}</a>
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

  const ecoFooterBtn = footer.querySelector('#eco-mode-toggle-desktop');
  if (ecoFooterBtn && onToggleEco) {
    ecoFooterBtn.addEventListener('click', onToggleEco);
  }

  function syncFooterLang(lang) {
    footer.querySelectorAll('[data-footer-i18n]').forEach(el => {
      const key = el.getAttribute('data-footer-i18n');
      if (key) el.textContent = ui(`footer.${key}`, {}, lang);
    });
  }

  return { footer, ecoFooterBtn, syncFooterLang };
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

  let ecoToggleRefs = [];
  const toast = createEcoToast();
  const pageTransition = setupAeroPageTransition(ecoMode);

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
        isEcoOn ? ui('ecoOnToast') : ui('ecoOffToast'),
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

  applyDocumentLanguage(getLang());
  applyPageTranslations(getLang());

  const skipLinkEl = renderSkipLink();
  let syncNavbarLangFn = () => {};
  let syncFooterLangFn = () => {};

  function handleLangToggle() {
    const nextLang = toggleLang();
    skipLinkEl.textContent = ui('skipLink', {}, nextLang);
    syncNavbarLangFn(nextLang);
    syncFooterLangFn(nextLang);
    syncEcoButtons(ecoToggleRefs, ecoMode === 'on');
  }

  const { header, drawer, ecoHeaderBtn, ecoMobileBtn, syncNavbarLang } = renderNavbar(
    activePage,
    handleEcoToggle,
    handleLangToggle
  );
  syncNavbarLangFn = syncNavbarLang;

  const { footer, ecoFooterBtn, syncFooterLang } = renderFooter(handleEcoToggle);
  syncFooterLangFn = syncFooterLang;

  ecoToggleRefs = [ecoHeaderBtn, ecoFooterBtn, ecoMobileBtn].filter(Boolean);
  syncEcoButtons(ecoToggleRefs, ecoMode === 'on');

  // Ordem no DOM: skip-link -> header -> main -> footer -> drawer -> toast
  body.prepend(header);
  body.prepend(skipLinkEl);

  const main = document.querySelector('main') || document.querySelector('#main-content');
  if (main && main.nextSibling) {
    body.insertBefore(footer, main.nextSibling);
  } else {
    body.appendChild(footer);
  }

  body.appendChild(drawer);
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
