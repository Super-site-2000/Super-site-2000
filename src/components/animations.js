/**
 * Utilitário leve de animações editoriais — CCS 2027
 * Zero dependências externas; respeita integralmente `prefers-reduced-motion: reduce`.
 * Nunca usa MutationObserver nem aplica opacity: 0 a listas dinâmicas.
 */

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Hero entrance stagger: anima os elementos [data-hero-stagger] com escalonamento de 80ms.
 */
export function initHeroEntrance() {
  if (prefersReducedMotion()) return;

  const items = document.querySelectorAll('[data-hero-stagger]');
  items.forEach((el, index) => {
    el.style.animationDelay = `${index * 80}ms`;
    el.classList.add('ccs-hero-enter');
  });
}

/**
 * Scroll-reveal editorial com IntersectionObserver (apenas elementos estáticos [data-reveal],
 * revela uma única vez e faz unobserve imediato).
 */
export function initScrollReveal() {
  const targets = document.querySelectorAll('[data-reveal]');
  if (targets.length === 0) return;

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    targets.forEach(el => {
      el.classList.remove('ccs-reveal');
      el.classList.add('is-revealed');
      el.style.opacity = '1';
    });
    return;
  }

  targets.forEach(el => {
    const delay = el.getAttribute('data-reveal-delay');
    if (delay) {
      el.style.transitionDelay = `${delay}ms`;
    }
    el.classList.add('ccs-reveal');
  });

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.01,
      rootMargin: '0px',
    }
  );

  requestAnimationFrame(() => {
    targets.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        el.classList.add('is-revealed');
      } else {
        observer.observe(el);
      }
    });
  });
}

/**
 * Interpola suavemente um número num elemento HTML usando requestAnimationFrame.
 * Cancela animações anteriores no mesmo elemento e valida valores finitos.
 */
const activeNumberFrames = new WeakMap();

export function animateNumberValue({ element, from = 0, to, duration = 600, format }) {
  if (!element) return;

  const prevRaf = activeNumberFrames.get(element);
  if (prevRaf) {
    cancelAnimationFrame(prevRaf);
    activeNumberFrames.delete(element);
  }

  const safeTo = Number(to);
  const safeFrom = Number(from);
  if (!Number.isFinite(safeTo)) return;

  const formatter = format || (val => String(Math.round(val)));

  if (prefersReducedMotion() || !Number.isFinite(safeFrom) || safeFrom === safeTo || duration <= 0) {
    element.textContent = formatter(safeTo);
    return;
  }

  const start = performance.now();

  function tick(now) {
    const elapsed = Math.max(0, now - start);
    const t = Math.min(1, elapsed / duration);
    // Ease-out cubic
    const eased = 1 - Math.pow(1 - t, 3);
    const current = safeFrom + (safeTo - safeFrom) * eased;
    element.textContent = formatter(current);

    if (t < 1) {
      const rafId = requestAnimationFrame(tick);
      activeNumberFrames.set(element, rafId);
    } else {
      element.textContent = formatter(safeTo);
      activeNumberFrames.delete(element);
    }
  }

  const rafId = requestAnimationFrame(tick);
  activeNumberFrames.set(element, rafId);
}

/**
 * Count-up nos indicadores numéricos [data-count-to] ao entrar no viewport (~800ms).
 */
export function initCountUp() {
  const counters = document.querySelectorAll('[data-count-to]');
  if (counters.length === 0) return;

  const runCounter = el => {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    const target = Number(el.getAttribute('data-count-to'));
    if (!Number.isFinite(target)) return;

    const prefix = el.getAttribute('data-count-prefix') || '';
    const suffix = el.getAttribute('data-count-suffix') || '';

    animateNumberValue({
      element: el,
      from: 0,
      to: target,
      duration: 800,
      format: val => `${prefix}${Math.round(val)}${suffix}`,
    });
  };

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    counters.forEach(runCounter);
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.1 }
  );

  counters.forEach(el => observer.observe(el));
}

/**
 * Inicializa as animações globais de entrada e scroll-reveal.
 */
export function initAnimations() {
  initHeroEntrance();
  initScrollReveal();
  initCountUp();
}
