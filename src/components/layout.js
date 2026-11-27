/**
 * Layout partilhado — Navbar + Footer
 * Injeta skip-link, barra de navegação sticky e rodapé institucional em todas as páginas.
 * Usa inline SVGs para todos os ícones (Lucide 2px stroke).
 */

// ── Inline SVG icons (Lucide, 24×24 viewBox, 2px stroke) ──
const ICONS = {
  leaf: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.9C15.5 4.9 20 .5 20 .5s-1.5 5-4 8.5c-2.5 3.5-5 5-5 5"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
  'arrow-right': `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  menu: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
  x: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
};

/**
 * Returns an inline SVG string for a given icon name and CSS classes.
 */
function icon(name, classes = '') {
  const svg = ICONS[name] || '';
  if (!svg) return '';
  return svg.replace('<svg ', `<svg class="${classes}" `);
}

const NAV_ITEMS = [
  { href: '/index.html', label: 'Início', page: 'index' },
  { href: '/mapa.html', label: 'Mapa', page: 'mapa' },
  { href: '/programa.html', label: 'Programa', page: 'programa' },
  { href: '/projetos.html', label: 'Projetos', page: 'projetos' },
  { href: '/guia.html', label: 'Guia', page: 'guia' },
];

/**
 * Detecta a página ativa a partir do pathname
 */
function getActivePage() {
  const path = window.location.pathname;
  if (path === '/' || path.endsWith('index.html')) return 'index';
  const match = path.match(/(\w+)\.html/);
  return match ? match[1] : 'index';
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
 * Renderiza a Navbar sticky
 */
function renderNavbar(activePage) {
  const header = document.createElement('header');
  header.className = 'sticky top-0 z-50 bg-obsidian border-b border-white/10';
  header.setAttribute('role', 'banner');

  const nav = document.createElement('nav');
  nav.className = 'mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6 lg:px-8';
  nav.setAttribute('aria-label', 'Navegação principal');

  // ── Logo ──
  const logoLink = document.createElement('a');
  logoLink.href = '/index.html';
  logoLink.className = 'inline-flex items-center justify-center gap-2 text-white font-bold text-lg no-underline';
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
    a.className = `px-3 py-2 rounded-lg text-sm font-medium transition-colors no-underline min-h-[44px] inline-flex items-center justify-center ${
      activePage === item.page
        ? 'text-mint bg-white/10'
        : 'text-white/70 hover:text-white hover:bg-white/5'
    }`;
    if (activePage === item.page) {
      a.setAttribute('aria-current', 'page');
    }
    li.appendChild(a);
    desktopLinks.appendChild(li);
  });

  // ── Desktop CTA ──
  const ctaWrapper = document.createElement('div');
  ctaWrapper.className = 'hidden md:block';
  const ctaBtn = document.createElement('a');
  ctaBtn.href = '/mapa.html';
  ctaBtn.className =
    'inline-flex items-center justify-center gap-2 rounded-full bg-mint px-5 py-2.5 text-sm font-semibold text-obsidian hover:brightness-110 transition no-underline min-h-[44px]';
  ctaBtn.innerHTML = `Explorar Mapa ${icon('arrow-right', 'w-4 h-4 shrink-0')}`;
  ctaWrapper.appendChild(ctaBtn);

  // ── Mobile hamburger ──
  const hamburger = document.createElement('button');
  hamburger.className =
    'md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-white hover:bg-white/10 transition';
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
  closeBtn.className =
    'absolute top-4 right-4 inline-flex items-center justify-center w-11 h-11 rounded-lg text-white hover:bg-white/10 transition';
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
    li.appendChild(a);
    mobileLinks.appendChild(li);
  });

  const mobileCta = document.createElement('a');
  mobileCta.href = '/mapa.html';
  mobileCta.className =
    'mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-mint px-8 py-3 text-lg font-semibold text-obsidian hover:brightness-110 transition no-underline min-h-[44px]';
  mobileCta.innerHTML = `Explorar Mapa ${icon('arrow-right', 'w-5 h-5 shrink-0')}`;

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

  function closeDrawer() {
    drawer.classList.add('opacity-0', 'pointer-events-none');
    drawer.classList.remove('opacity-100', 'pointer-events-auto');
    drawer.setAttribute('aria-hidden', 'true');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    hamburger.focus();
  }

  hamburger.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', closeDrawer);
  drawer.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeDrawer();
  });

  // ── Assemble nav ──
  nav.appendChild(logoLink);
  nav.appendChild(desktopLinks);
  nav.appendChild(ctaWrapper);
  nav.appendChild(hamburger);

  header.appendChild(nav);

  return { header, drawer };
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
            <li><a href="/guia.html" class="text-sm text-white/60 hover:text-mint transition no-underline">Guia de Mobilidade</a></li>
          </ul>
        </div>

        <!-- Coluna 3: Institucional -->
        <div>
          <h3 class="text-white font-semibold text-sm mb-4">Parceiros Institucionais</h3>
          <ul class="space-y-2 list-none m-0 p-0 text-sm">
            <li>Universidade Politécnica de Lisboa</li>
            <li>Rede Campus Sustentável</li>
            <li>Eco-Politécnico de Lisboa</li>
            <li>UI GreenMetric</li>
          </ul>
        </div>
      </div>

      <div class="mt-10 border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/40">
        <p>© 2027 CCS — Conferência Campus Sustentável. Todos os direitos reservados.</p>
        <p>Companheiro Digital desenvolvido para a UPL · Lisboa · 2027</p>
      </div>
    </div>
  `;

  return footer;
}

/**
 * Inicializa o layout: skip-link, navbar e footer
 * Chamar no início de cada página
 */
export function initLayout() {
  const activePage = getActivePage();
  const body = document.body;

  // Skip link
  body.prepend(renderSkipLink());

  // Navbar + drawer
  const { header, drawer } = renderNavbar(activePage);
  body.prepend(header);
  body.appendChild(drawer);

  // Footer — inserir antes do drawer (que está no fim)
  const main = document.querySelector('main') || document.querySelector('#main-content');
  if (main && main.nextSibling) {
    body.insertBefore(renderFooter(), main.nextSibling);
  } else {
    body.insertBefore(renderFooter(), drawer);
  }
}
