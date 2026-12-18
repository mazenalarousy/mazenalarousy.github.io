(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  if (!('IntersectionObserver' in window)) return;
  root.classList.add('js-motion');
  if (reduce.matches) return;

  const targets = [...document.querySelectorAll(
    '.section-head, .card, .service-grid > *, .client-list > *, .wall-grid > *, .about-grid > *, .contact .shell, .strip'
  )];
  const vh = window.innerHeight || 800;
  const pending = targets.filter(node => node.getBoundingClientRect().top > vh * 0.9);

  pending.forEach((node, index) => {
    const parent = node.parentElement;
    const siblings = parent ? [...parent.children].filter(c => pending.includes(c)) : [];
    const order = Math.max(0, siblings.indexOf(node));
    node.style.setProperty('--stagger', Math.min(order, 6) * 70 + 'ms');
    node.classList.add('will-reveal');
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  pending.forEach(node => io.observe(node));

  const counters = [...document.querySelectorAll('.hero-stats dd, .figures dd')]
    .map(node => ({ node, text: node.textContent.trim() }))
    .filter(item => /^\d+\+?$/.test(item.text));
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const item = counters.find(c => c.node === entry.target);
      countIO.unobserve(entry.target);
      if (!item) return;
      const plus = item.text.endsWith('+');
      const goal = parseInt(item.text, 10);
      const started = performance.now();
      const tick = now => {
        const progress = Math.min(1, (now - started) / 900);
        const eased = 1 - Math.pow(1 - progress, 3);
        item.node.textContent = Math.round(goal * eased) + (plus ? '+' : '');
        if (progress < 1) requestAnimationFrame(tick);
        else item.node.textContent = item.text;
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  counters.forEach(item => countIO.observe(item.node));
})();
