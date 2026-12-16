(() => {
  const root = document.querySelector('[data-slider]');
  if (!root) return;
  const track = root.querySelector('.cards');
  const cards = track ? [...track.querySelectorAll('.card')] : [];
  const prev = root.querySelector('.slider-prev');
  const next = root.querySelector('.slider-next');
  const dotsBox = root.querySelector('[data-dots]');
  if (!track || cards.length < 2) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const behavior = () => (reduce.matches ? 'auto' : 'smooth');
  prev.hidden = false;
  next.hidden = false;

  const index = () => {
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    let bestDistance = Infinity;
    cards.forEach((card, i) => {
      const distance = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
      if (distance < bestDistance) { bestDistance = distance; best = i; }
    });
    return best;
  };

  const goTo = i => {
    const card = cards[Math.max(0, Math.min(cards.length - 1, i))];
    if (!card) return;
    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: behavior() });
  };

  const dots = cards.map((card, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'slider-dot';
    const name = card.querySelector('.card-name');
    dot.setAttribute('aria-label', 'Project ' + (i + 1) + (name ? ': ' + name.textContent.trim() : ''));
    dot.addEventListener('click', () => goTo(i));
    dotsBox.append(dot);
    return dot;
  });

  let frame = 0;
  const sync = () => {
    frame = 0;
    const current = index();
    dots.forEach((dot, i) => {
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    prev.disabled = track.scrollLeft < 8;
    next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 8;
  };
  track.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(sync); }, { passive: true });
  window.addEventListener('resize', sync);
  sync();

  prev.addEventListener('click', () => goTo(index() - 1));
  next.addEventListener('click', () => goTo(index() + 1));

  track.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') { event.preventDefault(); goTo(index() + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(index() - 1); }
    if (event.key === 'Home') { event.preventDefault(); goTo(0); }
    if (event.key === 'End') { event.preventDefault(); goTo(cards.length - 1); }
  });

  let dragging = false;
  let startX = 0;
  let startScroll = 0;
  track.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    dragging = true;
    startX = event.clientX;
    startScroll = track.scrollLeft;
    track.classList.add('is-dragging');
    track.setPointerCapture(event.pointerId);
  });
  track.addEventListener('pointermove', event => {
    if (!dragging) return;
    track.scrollLeft = startScroll - (event.clientX - startX);
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    track.classList.remove('is-dragging');
    const target = index();
    goTo(target);
  };
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);
})();
