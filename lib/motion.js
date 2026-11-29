export function prefersReducedMotion() {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function animate(element, keyframes, options = {}) {
  const target = typeof element === 'string' ? document.querySelector(element) : element;
  if (!target) throw new Error('Animation target was not found.');
  if (prefersReducedMotion()) return null;
  return target.animate(keyframes, { duration: 240, easing: 'ease-out', ...options });
}

export function stagger(elements, keyframes, options = {}) {
  const targets = typeof elements === 'string' ? [...document.querySelectorAll(elements)] : [...elements];
  const interval = options.interval ?? 70;
  return targets.map((element, index) => animate(element, keyframes, { ...options, delay: (options.delay ?? 0) + index * interval }));
}

export function reveal(elements, options = {}) {
  if (typeof IntersectionObserver === 'undefined') return () => {};
  const targets = typeof elements === 'string' ? [...document.querySelectorAll(elements)] : [...elements];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate(entry.target, options.keyframes || [
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], options);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: options.threshold ?? 0.15, rootMargin: options.rootMargin });
  targets.forEach(target => observer.observe(target));
  return () => observer.disconnect();
}

export function swipe(element, handlers = {}) {
  const target = typeof element === 'string' ? document.querySelector(element) : element;
  if (!target) throw new Error('Swipe target was not found.');
  let startX = 0;
  let startY = 0;
  const start = event => {
    const point = event.touches?.[0] || event;
    startX = point.clientX;
    startY = point.clientY;
  };
  const end = event => {
    const point = event.changedTouches?.[0] || event;
    const dx = point.clientX - startX;
    const dy = point.clientY - startY;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < (handlers.threshold || 40)) return;
    if (Math.abs(dx) > Math.abs(dy)) handlers[dx > 0 ? 'right' : 'left']?.({ dx, dy });
    else handlers[dy > 0 ? 'down' : 'up']?.({ dx, dy });
  };
  target.addEventListener('touchstart', start, { passive: true });
  target.addEventListener('touchend', end, { passive: true });
  return () => {
    target.removeEventListener('touchstart', start);
    target.removeEventListener('touchend', end);
  };
}
