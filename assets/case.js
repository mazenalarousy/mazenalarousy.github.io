(() => {
  const shots = [...document.querySelectorAll('[data-lightbox]')];
  if (!shots.length) return;

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Design preview');
  box.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close preview">&#215;</button><img alt="">';
  document.body.appendChild(box);

  const img = box.querySelector('img');
  const closeBtn = box.querySelector('.lightbox-close');
  let last = null;

  const open = (href, alt) => {
    img.src = href;
    img.alt = alt || '';
    box.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };
  const close = () => {
    box.classList.remove('is-open');
    img.removeAttribute('src');
    document.body.style.overflow = '';
    if (last) last.focus();
  };

  shots.forEach(a => {
    a.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      last = a;
      const inner = a.querySelector('img');
      open(a.getAttribute('href'), inner ? inner.alt : '');
    });
  });

  box.addEventListener('click', event => {
    if (event.target === box || event.target === closeBtn) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && box.classList.contains('is-open')) close();
  });
})();
