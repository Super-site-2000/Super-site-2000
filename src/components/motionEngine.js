/**
 * Motor "Full Motion" (Estética Aeruk + WebGL 3D + Pixel Trails + Pirâmide) — CCS 2027
 * Carrega GSAP, ScrollTrigger, Lenis e hero3d/Three.js exclusivamente via dynamic import()
 * apenas quando o utilizador está em Eco Mode OFF.
 *
 * Toda a coreografia corre dentro de um único gsap.context() + gsap.matchMedia()
 * com reversão completa em destroyMotion() (zero WebGL leaks, zero pin-spacers, zero opacity: 0).
 */

let currentCtx = null;
let currentMm = null;
let currentLenis = null;
let tickerFn = null;
let activeGsap = null;
let activeScrollTrigger = null;
let hero3dController = null;
let hero3dTeardownFn = null;
let customEventsTeardown = null;
let cursorTeardown = null;
let tiltCleanups = [];
let pixelCleanups = [];
let dynamicTiltCleanups = [];
let dynamicPixelCleanups = [];
let restoreDomCallbacks = [];
let runSequence = 0;
let destroyed = true;

const LENIS_PROTECTED_SELECTORS =
  '#map-wrapper, #upl-map, #location-list, #project-modal, #alerts-modal, #mobile-menu, [data-lenis-prevent]';

/**
 * Divide um heading <h1> em spans por palavra com máscara overflow-hidden,
 * preservando <br> e classes inline.
 */
function splitHeadingToWords(heading) {
  if (!heading || heading.dataset.motionSplit === 'true') return () => {};

  const originalHtml = heading.innerHTML;
  const previousAriaLabel = heading.getAttribute('aria-label');
  const plainText = (heading.textContent || '').replace(/\s+/g, ' ').trim();

  if (!plainText) return () => {};

  heading.dataset.motionSplit = 'true';
  heading.setAttribute('aria-label', plainText);

  const createWordSpan = (wordText, className = '') => {
    const mask = document.createElement('span');
    mask.className = 'ccs-word-mask inline-block overflow-hidden align-bottom';
    mask.setAttribute('aria-hidden', 'true');

    const inner = document.createElement('span');
    inner.className = `ccs-word-inner inline-block ${className}`.trim();
    inner.setAttribute('data-hero-word', '');
    inner.textContent = wordText;

    mask.appendChild(inner);
    return mask;
  };

  const transformNode = (node, inheritedClass = '') => {
    const frag = document.createDocumentFragment();

    if (node.nodeType === Node.TEXT_NODE) {
      const tokens = (node.textContent || '').split(/(\s+)/);
      tokens.forEach(token => {
        if (!token) return;
        if (/^\s+$/.test(token)) {
          frag.appendChild(document.createTextNode(' '));
        } else {
          frag.appendChild(createWordSpan(token, inheritedClass));
        }
      });
      return frag;
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      if (node.tagName === 'BR') {
        frag.appendChild(node.cloneNode(false));
        return frag;
      }

      const nextClass = [inheritedClass, node.getAttribute('class') || ''].filter(Boolean).join(' ');
      Array.from(node.childNodes).forEach(child => {
        frag.appendChild(transformNode(child, nextClass));
      });
      return frag;
    }

    return frag;
  };

  const nextFragment = document.createDocumentFragment();
  Array.from(heading.childNodes).forEach(child => {
    nextFragment.appendChild(transformNode(child, ''));
  });

  heading.innerHTML = '';
  heading.appendChild(nextFragment);

  return () => {
    heading.innerHTML = originalHtml;
    delete heading.dataset.motionSplit;
    if (previousAriaLabel === null) {
      heading.removeAttribute('aria-label');
    } else {
      heading.setAttribute('aria-label', previousAriaLabel);
    }
  };
}

/**
 * Hidrata `src` apenas nas imagens `.eco-media img[data-eco-src]`
 * e anima imagens com cortina clip-path + parallax interno.
 */
function hydrateEcoMedia(gsap, ScrollTrigger, root = document) {
  const containers = Array.from(root.querySelectorAll('.eco-media'));

  containers.forEach(container => {
    const img = container.querySelector('img[data-eco-src]');
    if (!img) return;

    const targetSrc = img.getAttribute('data-eco-src');
    if (targetSrc && img.getAttribute('src') !== targetSrc) {
      img.setAttribute('src', targetSrc);
    }
    container.classList.add('is-eco-loaded');

    const isHeroBg = container.classList.contains('eco-hero-media');
    if (isHeroBg || img.dataset.ecoAnimated === 'true') return;

    img.dataset.ecoAnimated = 'true';

    const rect = container.getBoundingClientRect();
    const isNearView = rect.top <= window.innerHeight * 0.94;

    if (isNearView) {
      gsap.fromTo(
        img,
        { scale: 1.08, clipPath: 'inset(15% 0% 0% 0% round 16px)' },
        {
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0% round 16px)',
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'clipPath,transform',
        }
      );
    } else {
      gsap.fromTo(
        img,
        { scale: 1.12, clipPath: 'inset(15% 0% 0% 0% round 16px)' },
        {
          scale: 1.03,
          clipPath: 'inset(0% 0% 0% 0% round 16px)',
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: container,
            start: 'top 92%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        img,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }
  });
}

/**
 * Inclinação magnética 3D subtil com gsap.quickTo em desktop.
 */
function attachTiltBehavior(gsap, cards) {
  const cleanups = [];

  cards.forEach(card => {
    if (card.dataset.tiltBound === 'true') return;
    card.dataset.tiltBound = 'true';

    let glare = card.querySelector('.ccs-tilt-glare');
    let createdGlare = false;
    if (!glare) {
      glare = document.createElement('span');
      glare.className = 'ccs-tilt-glare';
      glare.setAttribute('aria-hidden', 'true');
      card.appendChild(glare);
      createdGlare = true;
    }

    const pos = getComputedStyle(card).position;
    let addedRelative = false;
    if (pos === 'static') {
      card.style.position = 'relative';
      addedRelative = true;
    }

    const rotateXTo = gsap.quickTo(card, 'rotationX', { duration: 0.35, ease: 'power3.out' });
    const rotateYTo = gsap.quickTo(card, 'rotationY', { duration: 0.35, ease: 'power3.out' });
    const scaleTo = gsap.quickTo(card, 'scale', { duration: 0.35, ease: 'power3.out' });

    gsap.set(card, { transformPerspective: 900, transformStyle: 'preserve-3d' });

    const onMove = e => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;

      const rotY = (relX - 0.5) * 7.5;
      const rotX = (0.5 - relY) * 7.5;

      rotateXTo(rotX);
      rotateYTo(rotY);
      scaleTo(1.012);

      card.style.setProperty('--glare-x', `${Math.round(relX * 100)}%`);
      card.style.setProperty('--glare-y', `${Math.round(relY * 100)}%`);
      glare.style.opacity = '1';
    };

    const onLeave = () => {
      rotateXTo(0);
      rotateYTo(0);
      scaleTo(1);
      glare.style.opacity = '0';
    };

    card.addEventListener('pointermove', onMove, { passive: true });
    card.addEventListener('pointerleave', onLeave, { passive: true });

    cleanups.push(() => {
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
      delete card.dataset.tiltBound;
      card.style.removeProperty('--glare-x');
      card.style.removeProperty('--glare-y');
      if (addedRelative) card.style.position = '';
      if (createdGlare && glare.parentNode) glare.parentNode.removeChild(glare);
      gsap.set(card, { clearProps: 'rotationX,rotationY,scale,transformPerspective,transformStyle,transform' });
    });
  });

  return cleanups;
}

/**
 * Pixel-Grid Hover Trail em `<canvas>` estilo Aeruk (0% CPU em repouso).
 */
function attachPixelGridTrails(cards) {
  const cleanups = [];
  const CELL_SIZE = 18;
  const LIFE_MS = 450;
  const COLORS = ['#060A0D', '#060A0D', '#6EE7B7', '#10B981'];

  cards.forEach(card => {
    if (card.dataset.pixelBound === 'true') return;
    card.dataset.pixelBound = 'true';

    const computedPos = getComputedStyle(card).position;
    let addedRelative = false;
    if (computedPos === 'static') {
      card.style.position = 'relative';
      addedRelative = true;
    }

    const canvas = document.createElement('canvas');
    canvas.className = 'eco-pixel-canvas pointer-events-none absolute inset-0 z-10 w-full h-full rounded-[inherit]';
    canvas.style.pointerEvents = 'none';
    canvas.setAttribute('aria-hidden', 'true');
    card.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let canvasW = 0;
    let canvasH = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const activePixels = new Map();
    let lastGridKey = '';
    let rafId = null;

    const syncCanvasSize = () => {
      const rect = card.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      if (nextW === canvasW && nextH === canvasH) return;
      canvasW = nextW;
      canvasH = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(nextW * dpr);
      canvas.height = Math.round(nextH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = now => {
      rafId = null;
      ctx.clearRect(0, 0, canvasW, canvasH);

      for (const [key, px] of activePixels) {
        const age = now - px.bornAt;
        if (age >= px.life) {
          activePixels.delete(key);
          continue;
        }

        const t = age / px.life;
        let alpha = 0.88;
        let inset = 0;
        if (t > 0.78) {
          alpha = 0.28;
          inset = 5;
        } else if (t > 0.52) {
          alpha = 0.58;
          inset = 2;
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = px.color;
        ctx.fillRect(
          px.gx * CELL_SIZE + inset,
          px.gy * CELL_SIZE + inset,
          Math.max(2, CELL_SIZE - inset * 2),
          Math.max(2, CELL_SIZE - inset * 2)
        );
      }
      ctx.globalAlpha = 1;

      if (activePixels.size > 0) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const ensureRunning = () => {
      if (rafId === null && activePixels.size > 0) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const spawnCluster = (gx, gy, now) => {
      const count = 3 + Math.floor(Math.random() * 4); // 3 a 6 blocos vizinhos
      const offsets = [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [-1, -1],
        [1, -1],
        [-1, 1],
      ];

      for (let i = 0; i < count; i += 1) {
        const idx = i === 0 ? 0 : Math.floor(Math.random() * offsets.length);
        const [ox, oy] = offsets[idx];
        const cx = gx + ox;
        const cy = gy + oy;
        if (cx < 0 || cy < 0) continue;
        const key = `${cx}:${cy}`;
        activePixels.set(key, {
          gx: cx,
          gy: cy,
          bornAt: now + i * 24,
          life: LIFE_MS + Math.random() * 90,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
      }
      ensureRunning();
    };

    const onPointerMove = e => {
      syncCanvasSize();
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      const gx = Math.floor(x / CELL_SIZE);
      const gy = Math.floor(y / CELL_SIZE);
      const gridKey = `${gx}:${gy}`;
      if (gridKey === lastGridKey) return;
      lastGridKey = gridKey;
      spawnCluster(gx, gy, performance.now());
    };

    const onPointerLeave = () => {
      lastGridKey = '';
    };

    card.addEventListener('pointermove', onPointerMove, { passive: true });
    card.addEventListener('pointerleave', onPointerLeave, { passive: true });

    cleanups.push(() => {
      card.removeEventListener('pointermove', onPointerMove);
      card.removeEventListener('pointerleave', onPointerLeave);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      activePixels.clear();
      delete card.dataset.pixelBound;
      if (addedRelative) card.style.position = '';
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    });
  });

  return cleanups;
}

/**
 * Helper seguro de batch reveal para cartões mantendo visibilidade garantida.
 */
function setupCardBatch(gsap, ScrollTrigger, cards, { y = 40, scale = 0.96, clip = true, stagger = 0.08 } = {}) {
  if (!cards.length) return;

  const inViewOrAbove = [];
  const belowFold = [];

  cards.forEach(card => {
    const rect = card.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.94) {
      inViewOrAbove.push(card);
    } else {
      belowFold.push(card);
    }
  });

  const fromProps = clip
    ? { opacity: 0.25, y: Math.round(y * 0.5), scale: 0.98, clipPath: 'inset(10% 0% 0% 0% round 14px)' }
    : { opacity: 0.25, y: Math.round(y * 0.5), scale: 0.98 };

  const toPropsBase = clip
    ? {
        opacity: 1,
        y: 0,
        scale: 1,
        clipPath: 'inset(0% 0% 0% 0% round 14px)',
        duration: 0.65,
        stagger,
        ease: 'power3.out',
        clearProps: 'clipPath,transform,opacity',
      }
    : { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger, ease: 'power3.out', clearProps: 'transform,opacity' };

  if (inViewOrAbove.length > 0) {
    gsap.fromTo(inViewOrAbove, fromProps, toPropsBase);
  }

  if (belowFold.length > 0) {
    gsap.set(
      belowFold,
      clip ? { opacity: 0, y, scale, clipPath: 'inset(15% 0% 0% 0% round 16px)' } : { opacity: 0, y, scale }
    );

    ScrollTrigger.batch(belowFold, {
      start: 'top 92%',
      once: true,
      onEnter: batch => {
        gsap.to(
          batch,
          clip
            ? {
                opacity: 1,
                y: 0,
                scale: 1,
                clipPath: 'inset(0% 0% 0% 0% round 16px)',
                duration: 0.78,
                stagger,
                ease: 'power3.out',
                overwrite: 'auto',
                clearProps: 'clipPath,transform,opacity',
              }
            : {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.72,
                stagger,
                ease: 'power3.out',
                overwrite: 'auto',
                clearProps: 'transform,opacity',
              }
        );
      },
    });
  }
}

/**
 * Proteção defensiva: só mostra o cursor `[↗ | Ver]` se o cartão for genuinamente interativo.
 */
function isInteractiveCursorCard(el) {
  if (!(el instanceof Element)) return false;
  const tag = el.tagName;
  if (tag === 'A' || tag === 'BUTTON') return true;
  if (el.getAttribute('role') === 'button') return true;
  if (el.hasAttribute('data-project-id')) return true;
  return Boolean(el.querySelector('a[href]'));
}

/**
 * Cursor Duplo Flutuante estilo Aeruk (`[↗ | Ver]` / `[↗ | Explorar]`) nos cartões.
 */
function setupFloatingCardCursor(gsap) {
  let cursorWrap = document.getElementById('ccs-floating-cursor');
  if (!cursorWrap) {
    cursorWrap = document.createElement('div');
    cursorWrap.id = 'ccs-floating-cursor';
    cursorWrap.setAttribute('aria-hidden', 'true');
    cursorWrap.className = 'eco-mode-off-only pointer-events-none fixed left-0 top-0 z-[90] flex items-center gap-[2px] opacity-0';
    cursorWrap.innerHTML = `
      <span class="w-6 h-6 flex items-center justify-center rounded-[4px] bg-mint text-obsidian text-xs font-bold shadow-md">↗</span>
      <span data-cursor-text class="h-6 px-2.5 flex items-center rounded-[4px] bg-white text-obsidian font-medium text-[11px] shadow-md">Ver</span>
    `;
    document.body.appendChild(cursorWrap);
  }

  const labelEl = cursorWrap.querySelector('[data-cursor-text]');
  gsap.set(cursorWrap, { scale: 0.65, opacity: 0 });

  const xTo = gsap.quickTo(cursorWrap, 'x', { duration: 0.2, ease: 'power3.out' });
  const yTo = gsap.quickTo(cursorWrap, 'y', { duration: 0.2, ease: 'power3.out' });

  let activeCard = null;

  const showCursor = card => {
    const label = card.getAttribute('data-cursor-label') || 'Ver';
    if (labelEl) labelEl.textContent = label;
    gsap.to(cursorWrap, { opacity: 1, scale: 1, duration: 0.22, ease: 'back.out(1.7)', overwrite: 'auto' });
  };

  const hideCursor = () => {
    activeCard = null;
    gsap.to(cursorWrap, { opacity: 0, scale: 0.65, duration: 0.16, ease: 'power2.out', overwrite: 'auto' });
  };

  const onPointerMove = e => {
    if (!activeCard) return;
    xTo(e.clientX + 16);
    yTo(e.clientY + 16);
  };

  const onPointerOver = e => {
    if (!document.documentElement.classList.contains('eco-mode-off')) return;
    const candidate = e.target instanceof Element ? e.target.closest('[data-cursor-card]') : null;
    const targetCard = candidate && isInteractiveCursorCard(candidate) ? candidate : null;
    if (targetCard && targetCard !== activeCard) {
      activeCard = targetCard;
      xTo(e.clientX + 16);
      yTo(e.clientY + 16);
      showCursor(targetCard);
    } else if (!targetCard && activeCard) {
      hideCursor();
    }
  };

  const onPointerOut = e => {
    if (!activeCard) return;
    const candidate = e.relatedTarget instanceof Element ? e.relatedTarget.closest('[data-cursor-card]') : null;
    const related = candidate && isInteractiveCursorCard(candidate) ? candidate : null;
    if (related !== activeCard) {
      if (related) {
        activeCard = related;
        showCursor(related);
      } else {
        hideCursor();
      }
    }
  };

  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerover', onPointerOver, { passive: true });
  document.addEventListener('pointerout', onPointerOut, { passive: true });
  document.addEventListener('pointerleave', hideCursor, { passive: true });

  return () => {
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerover', onPointerOver);
    document.removeEventListener('pointerout', onPointerOut);
    document.removeEventListener('pointerleave', hideCursor);
    activeCard = null;
    if (cursorWrap && cursorWrap.parentNode) {
      cursorWrap.parentNode.removeChild(cursorWrap);
    }
  };
}

/**
 * Inicializa e executa toda a coreografia personalizada por página (apenas Eco Mode OFF).
 */
export async function initMotion() {
  const runId = ++runSequence;
  destroyed = false;

  teardownMotionState();

  const pageName = document.querySelector('main[data-page]')?.getAttribute('data-page') || 'index';

  const [{ default: gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('lenis'),
  ]);

  if (destroyed || runId !== runSequence) {
    return false;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  activeGsap = gsap;
  activeScrollTrigger = ScrollTrigger;
  document.documentElement.classList.add('motion-active');

  // ── 1. Lenis Smooth Scroll com proteção rigorosa ao Leaflet e Modais ──
  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    syncTouch: false,
    stopInertiaOnNavigate: true,
    prevent: node => {
      if (!(node instanceof Element)) return false;
      return Boolean(node.closest(LENIS_PROTECTED_SELECTORS));
    },
  });
  currentLenis = lenis;

  const hero3dState = {
    posX: 0,
    posY: 0,
    posZ: -3,
    rotX: 0,
    rotY: -0.35,
    rotZ: 0,
    scale: 0.2,
    opacity: 0,
  };

  lenis.on('scroll', ScrollTrigger.update);
  tickerFn = time => {
    lenis.raf(time * 1000);
    if (hero3dController) {
      Object.assign(hero3dController.state, hero3dState);
    }
  };
  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);

  // Carregar Three.js em paralelo apenas em index.html com Eco Mode OFF
  if (pageName === 'index') {
    const hero3dStage = document.querySelector('[data-hero-3d-stage]');
    if (hero3dStage) {
      import('./hero3d.js')
        .then(async hero3dMod => {
          if (destroyed || runId !== runSequence) {
            hero3dMod.destroyHero3D();
            return;
          }
          hero3dTeardownFn = hero3dMod.destroyHero3D;
          const instance = await hero3dMod.initHero3D(hero3dStage);
          if (destroyed || runId !== runSequence) {
            hero3dMod.destroyHero3D();
            return;
          }
          hero3dController = instance;
          Object.assign(hero3dController.state, hero3dState);
        })
        .catch(() => {
          // Ignorar erro silenciosamente se WebGL falhar após teardown
        });
    }
  }

  // ── 2. Contexto Único GSAP ──
  currentCtx = gsap.context(() => {
    hydrateEcoMedia(gsap, ScrollTrigger, document);

    // 2A. Barra de progresso na Navbar + Contador % (0% - 100%)
    const navProgress = document.getElementById('nav-scroll-progress');
    const navPercent = document.getElementById('nav-scroll-percent');
    if (navProgress || navPercent) {
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: self => {
          const p = Math.max(0, Math.min(1, self.progress || 0));
          if (navProgress) gsap.set(navProgress, { scaleX: p });
          if (navPercent) navPercent.textContent = `${Math.round(p * 100)}%`;
        },
      });
    }

    // 2B. Rodapé Monumental Editorial (`CCS 2027` yPercent: 100 -> 0)
    const footerMonumental = document.querySelector('[data-footer-monumental]');
    if (footerMonumental) {
      gsap.fromTo(
        footerMonumental,
        { yPercent: 100 },
        {
          yPercent: 0,
          duration: 0.9,
          ease: 'expo.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: footerMonumental.parentElement || footerMonumental,
            start: 'top 95%',
            once: true,
          },
        }
      );
    }

    // 2C. Entrada cinética de Hero comum a todas as páginas
    const heroSection = document.querySelector('main > section:first-child');
    if (heroSection) {
      const heroHeading = heroSection.querySelector('h1');
      if (heroHeading) {
        restoreDomCallbacks.push(splitHeadingToWords(heroHeading));
        const words = heroSection.querySelectorAll('[data-hero-word]');
        if (words.length > 0) {
          gsap.fromTo(
            words,
            { yPercent: 120, skewY: 4, opacity: 0 },
            {
              yPercent: 0,
              skewY: 0,
              opacity: 1,
              duration: 0.9,
              stagger: 0.05,
              ease: 'expo.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      }

      const heroItems = Array.from(heroSection.querySelectorAll('[data-hero-stagger]')).flatMap(el => {
        if (heroHeading && el === heroHeading) return [];
        if (heroHeading && el.contains(heroHeading)) {
          return Array.from(el.children).filter(child => child !== heroHeading && !child.contains(heroHeading));
        }
        return [el];
      });

      if (heroItems.length > 0) {
        gsap.fromTo(
          heroItems,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.07,
            delay: 0.14,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }

      const scrollCue = heroSection.querySelector('[data-hero-scroll-cue]');
      if (scrollCue) {
        gsap.to(scrollCue, {
          y: 5,
          duration: 1.35,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      if (pageName !== 'index') {
        const dotGrid = heroSection.querySelector('.hero-dot-grid');
        if (dotGrid) {
          gsap.to(dotGrid, {
            yPercent: 16,
            ease: 'none',
            scrollTrigger: { trigger: heroSection, start: 'top top', end: 'bottom top', scrub: 1 },
          });
        }
        const heroBgImg = heroSection.querySelector('.eco-hero-media img');
        if (heroBgImg) {
          gsap.fromTo(
            heroBgImg,
            { scale: 1.08, yPercent: -4 },
            {
              scale: 1,
              yPercent: 14,
              ease: 'none',
              scrollTrigger: { trigger: heroSection, start: 'top top', end: 'bottom top', scrub: 1 },
            }
          );
        }
      }
    }

    // 2D. Coreografias dedicadas por página
    if (pageName === 'index') {
      const impactSection = document.querySelector('[data-impact-section]');
      if (impactSection) {
        const svgShapes = Array.from(impactSection.querySelectorAll('[data-motion-svg] path, [data-motion-svg] circle'));
        svgShapes.forEach(shape => {
          if (typeof shape.getTotalLength !== 'function') return;
          const len = shape.getTotalLength();
          gsap.set(shape, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(shape, {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: { trigger: impactSection, start: 'top 86%', end: 'center 42%', scrub: true },
          });
        });

        const counters = Array.from(impactSection.querySelectorAll('[data-count-to]'));
        counters.forEach(counterEl => {
          const target = Number(counterEl.getAttribute('data-count-to'));
          if (!Number.isFinite(target)) return;
          const prefix = counterEl.getAttribute('data-count-prefix') || '';
          const suffix = counterEl.getAttribute('data-count-suffix') || '';
          const originalText = counterEl.dataset.countOriginal || counterEl.textContent;
          counterEl.dataset.countOriginal = originalText;

          restoreDomCallbacks.push(() => {
            counterEl.textContent = originalText;
          });

          const proxy = { val: 0 };
          gsap.to(proxy, {
            val: target,
            duration: 1.15,
            ease: 'expo.out',
            onUpdate: () => {
              counterEl.textContent = `${prefix}${Math.round(proxy.val)}${suffix}`;
            },
            onComplete: () => {
              counterEl.textContent = `${prefix}${Math.round(target)}${suffix}`;
            },
            scrollTrigger: { trigger: impactSection, start: 'top 78%', once: true },
          });
        });
      }

      const ctaInner = document.querySelector('[data-motion-cta]');
      if (ctaInner) {
        gsap.fromTo(
          ctaInner,
          { scale: 0.94, y: 26, opacity: 0.8 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: { trigger: ctaInner, start: 'top 92%', end: 'center 68%', scrub: 1 },
          }
        );
      }
    }

    if (pageName === 'mapa') {
      const heroInner = document.querySelector('[data-mapa-hero-inner]');
      const mapaHero = document.querySelector('.ccs-mapa-hero');
      if (heroInner && mapaHero) {
        gsap.to(heroInner, {
          scale: 0.94,
          yPercent: -10,
          opacity: 0.45,
          ease: 'none',
          scrollTrigger: { trigger: mapaHero, start: 'top top', end: 'bottom top', scrub: 1 },
        });
      }

      const mapaWorkspace = document.querySelector('[data-mapa-workspace]');
      if (mapaWorkspace) {
        gsap.fromTo(
          mapaWorkspace,
          { scale: 0.94, borderRadius: '28px', y: 24, opacity: 0.85 },
          {
            scale: 1,
            borderRadius: '16px',
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform,borderRadius,opacity',
            scrollTrigger: { trigger: mapaWorkspace, start: 'top 88%', once: true },
          }
        );
      }
    }

    if (pageName === 'programa') {
      const timelineWrap = document.querySelector('[data-programa-timeline-wrap]');
      const timelineFill = document.querySelector('[data-timeline-fill]');
      if (timelineWrap && timelineFill) {
        gsap.fromTo(
          timelineFill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: timelineWrap, start: 'top 65%', end: 'bottom 80%', scrub: true },
          }
        );
      }
    }

    if (pageName === 'projetos') {
      const projBanner = document.querySelector('[data-projetos-banner]');
      if (projBanner) {
        gsap.fromTo(
          projBanner,
          { clipPath: 'inset(0% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 10% 0% round 0 0 28px 28px)',
            ease: 'none',
            scrollTrigger: { trigger: projBanner, start: 'top top', end: 'bottom top', scrub: 1 },
          }
        );
      }
    }

    if (pageName === 'guia') {
      const routeSection = document.querySelector('[data-guia-route-section]');
      const routePath = document.querySelector('[data-guia-route-path]');
      if (routeSection && routePath && typeof routePath.getTotalLength === 'function') {
        const len = routePath.getTotalLength();
        gsap.set(routePath, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(routePath, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: { trigger: routeSection, start: 'top 88%', end: 'center 52%', scrub: true },
        });
      }
    }

    if (pageName === 'privacidade') {
      const chapters = Array.from(document.querySelectorAll('[data-privacidade-chapter]'));
      chapters.forEach(chapter => {
        gsap.fromTo(
          chapter,
          { scale: 0.985, opacity: 0.88 },
          {
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: chapter,
              start: 'top 72%',
              end: 'bottom 28%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      });
    }

    // 2E. Batch Reveal de Cartões
    const allMotionCards = Array.from(document.querySelectorAll('[data-motion-card]'));
    if (allMotionCards.length > 0) {
      setupCardBatch(gsap, ScrollTrigger, allMotionCards, {
        y: pageName === 'programa' ? 36 : 40,
        scale: pageName === 'programa' ? 0.97 : 0.96,
        stagger: pageName === 'programa' ? 0.05 : 0.08,
        clip: pageName !== 'programa' && pageName !== 'privacidade',
      });
    }

    const plainReveals = Array.from(
      document.querySelectorAll('[data-reveal]:not([data-motion-card]):not([data-motion-cta]):not([data-privacidade-chapter])')
    );
    if (plainReveals.length > 0) {
      setupCardBatch(gsap, ScrollTrigger, plainReveals, { y: 24, scale: 1, stagger: 0.06, clip: false });
    }
  });

  // ── 3. MatchMedia Responsivo (Desktop 3D Hero Scroll >= 1024px + Mobile + Pixel Trail + Cursor Duplo) ──
  currentMm = gsap.matchMedia();

  currentMm.add('(min-width: 1024px)', () => {
    if (pageName === 'index') {
      const heroSection = document.querySelector('.ccs-index-hero');
      const heroInitial = heroSection?.querySelector('[data-hero-initial]');
      const beat1 = heroSection?.querySelector('[data-hero-beat="1"]');
      const beat2 = heroSection?.querySelector('[data-hero-beat="2"]');
      const beat3 = heroSection?.querySelector('[data-hero-beat="3"]');
      const heroEcoImg = heroSection?.querySelector('.eco-hero-media img');
      const dotGrid = heroSection?.querySelector('.hero-dot-grid');

      // Coreografia Full-Bleed 4 Fases sincronizada com o Objeto 3D Metálico
      if (heroSection && heroInitial && beat1 && beat2 && beat3) {
        gsap.set(beat1, { opacity: 0, y: 28, yPercent: -50 });
        gsap.set(beat2, { opacity: 0, y: 28, yPercent: -50 });
        gsap.set(beat3, { opacity: 0, xPercent: -50, y: 24, filter: 'none' });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: '+=240%',
            pin: true,
            scrub: 0.85,
            anticipatePin: 1,
            onUpdate: self => {
              heroInitial.style.pointerEvents = self.progress > 0.12 ? 'none' : 'auto';
            },
          },
        });

        // 0% – 25%: Recuo em profundidade + nascimento do objeto 3D no centro
        tl.fromTo(
          heroInitial,
          { scale: 1, opacity: 1, filter: 'blur(0px)' },
          { scale: 0.84, opacity: 0, filter: 'blur(10px)', ease: 'power2.inOut', duration: 25 },
          0
        );

        Object.assign(hero3dState, {
          posX: 0,
          posY: 0.08,
          posZ: -3,
          rotX: 0,
          rotY: -0.35,
          rotZ: 0,
          scale: 0.2,
          opacity: 0,
        });

        // Fase 1 (0 -> 25): nasce da profundidade no centro
        tl.to(
          hero3dState,
          {
            posY: 0.08,
            posZ: 0,
            scale: 0.85,
            rotY: 0.15,
            opacity: 1,
            ease: 'power2.out',
            duration: 21,
          },
          4
        )
          // Fase 2 (25 -> 55): objeto 3D desloca-se para a esquerda sem tocar no texto direito
          .to(
            hero3dState,
            {
              posX: -1.55,
              posY: 0.05,
              scale: 0.86,
              rotY: 0.95,
              rotX: 0.22,
              ease: 'power2.inOut',
              duration: 22,
            },
            25
          )
          // Fase 3 (55 -> 82): cruza para a direita rodando nos 3 eixos sem cortar bordas
          .to(
            hero3dState,
            {
              posX: 1.55,
              posY: 0.05,
              scale: 0.86,
              rotY: 2.35,
              rotX: -0.18,
              rotZ: 0.12,
              ease: 'power2.inOut',
              duration: 22,
            },
            55
          )
          // Fase 4 (82 -> 100): centra-se no terço superior médio, escala controlada e respiro livre do beat final
          .to(
            hero3dState,
            {
              posX: 0,
              posY: 0.42,
              rotY: 3.14,
              rotX: 0,
              rotZ: 0,
              scale: 0.56,
              opacity: 1,
              ease: 'power2.inOut',
              duration: 9,
            },
            82
          );

        if (heroEcoImg) {
          tl.fromTo(
            heroEcoImg,
            { scale: 1.04, opacity: 0.25 },
            { scale: 1.12, opacity: 0.14, ease: 'none', duration: 35 },
            0
          );
        }
        if (dotGrid) {
          tl.to(dotGrid, { opacity: 0.3, ease: 'none', duration: 60 }, 0);
        }

        // Beat 1 (25% – 55%): surge à direita ("8 Escolas. 3 Campus.")
        tl.to(beat1, { opacity: 1, y: 0, yPercent: -50, ease: 'power3.out', duration: 12 }, 30)
          .to(beat1, { opacity: 0, y: -22, yPercent: -50, ease: 'power2.in', duration: 8 }, 50);

        // Beat 2 (55% – 82%): surge à esquerda ("Feito para durar.")
        tl.to(beat2, { opacity: 1, y: 0, yPercent: -50, ease: 'power3.out', duration: 12 }, 60)
          .to(beat2, { opacity: 0, y: -22, yPercent: -50, ease: 'power2.in', duration: 8 }, 77);

        // Beat 3 (82% – 100%): fecho centrado no terço inferior (nítido e com opacity: 1 até ao fim da janela)
        tl.fromTo(
          beat3,
          { opacity: 0, xPercent: -50, y: 24, filter: 'none' },
          { opacity: 1, xPercent: -50, y: 0, filter: 'none', ease: 'power3.out', duration: 6 },
          82
        );
      }

      // Impacto Real — Desktop Cascade
      const impactSection = document.querySelector('[data-impact-section]');
      if (impactSection) {
        const header = impactSection.querySelector('[data-impact-header]');
        const kpis = Array.from(impactSection.querySelectorAll('[data-impact-kpi]'));
        const pills = Array.from(impactSection.querySelectorAll('[data-impact-pill]'));
        const isAlreadyVisible = impactSection.getBoundingClientRect().top <= window.innerHeight * 0.88;

        if (header) {
          gsap.fromTo(
            header,
            { scale: 0.93, y: 26, opacity: isAlreadyVisible ? 1 : 0 },
            {
              scale: 1,
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: isAlreadyVisible ? undefined : { trigger: impactSection, start: 'top 82%', once: true },
            }
          );
        }

        if (kpis.length > 0) {
          gsap.fromTo(
            kpis,
            { y: 40, scale: 0.88, opacity: isAlreadyVisible ? 1 : 0 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.85,
              stagger: 0.12,
              ease: 'expo.out',
              clearProps: 'transform,opacity',
              scrollTrigger: isAlreadyVisible ? undefined : { trigger: impactSection, start: 'top 76%', once: true },
            }
          );
        }

        if (pills.length > 0) {
          gsap.fromTo(
            pills,
            { y: 18, opacity: isAlreadyVisible ? 1 : 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.08,
              delay: 0.2,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: isAlreadyVisible ? undefined : { trigger: impactSection, start: 'top 72%', once: true },
            }
          );
        }
      }
    }
  });

  currentMm.add('(max-width: 1023px)', () => {
    if (pageName === 'index') {
      const heroSection = document.querySelector('.ccs-index-hero');
      const heroInitial = heroSection?.querySelector('[data-hero-initial]');
      const heroEcoImg = heroSection?.querySelector('.eco-hero-media img');

      // Em mobile, renderizar objeto 3D subtil atrás do conteúdo sem pinning longo
      Object.assign(hero3dState, {
        posX: 0,
        posY: 0.2,
        posZ: -1.6,
        rotX: 0,
        rotY: -0.35,
        rotZ: 0,
        scale: 0.72,
        opacity: 0.42,
      });

      if (heroSection) {
        gsap.to(hero3dState, {
          rotY: 1.8,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: heroSection, start: 'top top', end: 'bottom top', scrub: 1 },
        });
      }

      if (heroSection && heroInitial) {
        gsap.to(heroInitial, {
          opacity: 0.35,
          yPercent: -6,
          ease: 'none',
          scrollTrigger: { trigger: heroSection, start: 'top top', end: 'bottom top', scrub: 1 },
        });
      }

      if (heroSection && heroEcoImg) {
        gsap.fromTo(
          heroEcoImg,
          { scale: 1.06, opacity: 0.25 },
          {
            scale: 1.12,
            opacity: 0.14,
            ease: 'none',
            scrollTrigger: { trigger: heroSection, start: 'top top', end: 'bottom top', scrub: 1 },
          }
        );
      }

      const impactSection = document.querySelector('[data-impact-section]');
      if (impactSection) {
        const kpis = Array.from(impactSection.querySelectorAll('[data-impact-kpi]'));
        const isAlreadyVisible = impactSection.getBoundingClientRect().top <= window.innerHeight * 0.9;
        if (kpis.length > 0) {
          gsap.fromTo(
            kpis,
            { y: 20, opacity: isAlreadyVisible ? 1 : 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.08,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: isAlreadyVisible ? undefined : { trigger: impactSection, start: 'top 86%', once: true },
            }
          );
        }
      }
    }
  });

  // Tilt 3D + Pixel-Grid Canvas Hover Trail + Cursor Duplo (apenas desktop com rato)
  currentMm.add('(hover: hover) and (pointer: fine)', () => {
    const tiltCards = Array.from(document.querySelectorAll('[data-tilt-card]'));
    const pixelCards = Array.from(document.querySelectorAll('[data-cursor-card]')).filter(isInteractiveCursorCard);

    tiltCleanups = attachTiltBehavior(gsap, tiltCards);
    pixelCleanups = attachPixelGridTrails(pixelCards);
    cursorTeardown = setupFloatingCardCursor(gsap);

    return () => {
      tiltCleanups.forEach(fn => fn());
      tiltCleanups = [];
      pixelCleanups.forEach(fn => fn());
      pixelCleanups = [];
      if (cursorTeardown) {
        cursorTeardown();
        cursorTeardown = null;
      }
    };
  });

  // ── 4. Eventos explícitos para conteúdo dinâmico ──
  const hoverFineMq = window.matchMedia('(hover: hover) and (pointer: fine)');

  const onProjectsRendered = () => {
    if (destroyed || runId !== runSequence) return;
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    dynamicTiltCleanups.forEach(fn => fn());
    dynamicTiltCleanups = [];
    dynamicPixelCleanups.forEach(fn => fn());
    dynamicPixelCleanups = [];

    hydrateEcoMedia(gsap, ScrollTrigger, grid);

    const cards = Array.from(grid.querySelectorAll('article'));
    if (cards.length > 0) {
      gsap.fromTo(
        cards,
        { opacity: 0.25, y: 22, clipPath: 'inset(10% 0% 0% 0% round 14px)' },
        {
          opacity: 1,
          y: 0,
          clipPath: 'inset(0% 0% 0% 0% round 14px)',
          duration: 0.55,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'clipPath,transform,opacity',
        }
      );

      if (hoverFineMq.matches) {
        dynamicTiltCleanups = attachTiltBehavior(
          gsap,
          cards.filter(c => c.hasAttribute('data-tilt-card'))
        );
        dynamicPixelCleanups = attachPixelGridTrails(
          cards.filter(c => c.hasAttribute('data-cursor-card') && isInteractiveCursorCard(c))
        );
      }
    }
    ScrollTrigger.refresh();
  };

  const onSessionsRendered = () => {
    if (destroyed || runId !== runSequence) return;
    const grid = document.getElementById('sessions-grid');
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll('article'));
    if (cards.length > 0) {
      gsap.fromTo(
        cards,
        { opacity: 0.35, y: 24, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.52,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }
    ScrollTrigger.refresh();
  };

  const onCo2Updated = () => {
    if (destroyed || runId !== runSequence) return;
    const badge = document.getElementById('co2-result-badge');
    const resultVal = document.getElementById('co2-result-value');
    if (badge) {
      gsap.fromTo(badge, { scale: 0.93 }, { scale: 1, duration: 0.38, ease: 'back.out(2)', clearProps: 'transform' });
    }
    if (resultVal) {
      gsap.fromTo(resultVal, { scale: 0.95 }, { scale: 1, duration: 0.32, ease: 'back.out(1.6)', clearProps: 'transform' });
    }
  };

  const onChecklistToggled = event => {
    if (destroyed || runId !== runSequence) return;
    const itemEl = event?.detail?.element;
    if (!itemEl) return;
    gsap.fromTo(itemEl, { scale: 0.985 }, { scale: 1, duration: 0.34, ease: 'back.out(2.2)', clearProps: 'transform' });
  };

  window.addEventListener('ccs:projects-rendered', onProjectsRendered);
  window.addEventListener('ccs:sessions-rendered', onSessionsRendered);
  window.addEventListener('ccs:co2-updated', onCo2Updated);
  window.addEventListener('ccs:checklist-toggled', onChecklistToggled);

  customEventsTeardown = () => {
    window.removeEventListener('ccs:projects-rendered', onProjectsRendered);
    window.removeEventListener('ccs:sessions-rendered', onSessionsRendered);
    window.removeEventListener('ccs:co2-updated', onCo2Updated);
    window.removeEventListener('ccs:checklist-toggled', onChecklistToggled);
    dynamicTiltCleanups.forEach(fn => fn());
    dynamicTiltCleanups = [];
    dynamicPixelCleanups.forEach(fn => fn());
    dynamicPixelCleanups = [];
  };

  ScrollTrigger.refresh();
  return true;
}

/**
 * Reverte e limpa WebGL 3D, GSAP, ScrollTrigger, pin-spacers, pixéis, cursor, Lenis e listeners.
 */
function teardownMotionState() {
  document.documentElement.classList.remove('motion-active', 'lenis', 'lenis-smooth');

  if (hero3dController) {
    hero3dController.destroy();
    hero3dController = null;
  }
  if (hero3dTeardownFn) {
    hero3dTeardownFn();
    hero3dTeardownFn = null;
  }

  if (cursorTeardown) {
    cursorTeardown();
    cursorTeardown = null;
  }

  if (customEventsTeardown) {
    customEventsTeardown();
    customEventsTeardown = null;
  }

  tiltCleanups.forEach(fn => fn());
  tiltCleanups = [];

  pixelCleanups.forEach(fn => fn());
  pixelCleanups = [];

  dynamicTiltCleanups.forEach(fn => fn());
  dynamicTiltCleanups = [];

  dynamicPixelCleanups.forEach(fn => fn());
  dynamicPixelCleanups = [];

  if (activeGsap && tickerFn) {
    activeGsap.ticker.remove(tickerFn);
    activeGsap.ticker.lagSmoothing(500, 33);
    tickerFn = null;
  }

  if (currentLenis) {
    if (activeScrollTrigger) {
      currentLenis.off('scroll', activeScrollTrigger.update);
    }
    currentLenis.destroy();
    currentLenis = null;
  }

  if (currentMm) {
    currentMm.revert();
    currentMm = null;
  }

  if (currentCtx) {
    currentCtx.revert();
    currentCtx = null;
  }

  if (activeScrollTrigger) {
    activeScrollTrigger.getAll().forEach(t => t.kill(true));
    activeScrollTrigger.killAll();
    activeScrollTrigger = null;
  }

  restoreDomCallbacks.forEach(fn => fn());
  restoreDomCallbacks = [];

  document.querySelectorAll('.pin-spacer').forEach(spacer => {
    while (spacer.firstChild) {
      spacer.parentNode?.insertBefore(spacer.firstChild, spacer);
    }
    spacer.remove();
  });

  const navPercent = document.getElementById('nav-scroll-percent');
  if (navPercent) navPercent.textContent = '0%';

  const resetSelectors =
    '.ccs-index-hero, [data-hero-initial], [data-hero-beat], [data-hero-halo], [data-mapa-hero-inner], [data-mapa-workspace], [data-projetos-banner], [data-timeline-fill], #nav-scroll-progress, [data-footer-monumental], [data-privacidade-chapter], [data-motion-card], [data-reveal]';
  document.querySelectorAll(resetSelectors).forEach(el => {
    el.style.transform = '';
    el.style.opacity = '';
    el.style.filter = '';
    el.style.pointerEvents = '';
    el.style.clipPath = '';
    el.style.borderRadius = '';
    el.style.position = '';
    el.style.inset = '';
    el.style.width = '';
    el.style.height = '';
    el.style.maxWidth = '';
    el.style.maxHeight = '';
  });
}

export function destroyMotion() {
  destroyed = true;
  runSequence += 1;
  teardownMotionState();
}
