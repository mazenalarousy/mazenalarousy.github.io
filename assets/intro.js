/* ---------------------------------------------------------------
   Intro, in four moves: the magnifier drops in once, his name types
   itself into the bar, the magnifier is pressed and the search
   resolves to his mark, then the whole screen lifts up and the site
   is already underneath it. Home page only.

   The inline script in <head> adds .intro-active to <html> before
   the first paint, so the intro is up from the start with no flash
   of the page behind it. Everything here is a no-op unless that
   class is present: without JavaScript, on a second visit, or with
   reduced motion set, the overlay is removed and the page is
   exactly the page.
   --------------------------------------------------------------- */
(() => {
  const KEY = 'ma-intro-seen-v1';
  const NAME = 'Mazen Alarousy';
  const TYPE_MS = 58;          // per character
  const LIFT_MS = 520;         // must match .intro.is-leaving
  const root = document.documentElement;
  const intro = document.getElementById('intro');

  if (!intro) return;

  if (!root.classList.contains('intro-active')) {
    intro.remove();
    return;
  }

  const typed = document.getElementById('intro-typed');
  const failsafe = window.__maIntroFailsafe;

  let finished = false;
  let timers = [];
  const at = (ms, fn) => { timers.push(setTimeout(fn, ms)); };
  const stopTimers = () => { timers.forEach(clearTimeout); timers = []; };

  const teardown = () => {
    stopTimers();
    clearTimeout(failsafe);
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    root.classList.add('intro-done');
    root.classList.remove('intro-active');
    if (intro.parentNode) intro.remove();
    window.removeEventListener('pointerdown', skip, true);
    window.removeEventListener('keydown', skip, true);
    window.removeEventListener('wheel', skip, true);
    window.removeEventListener('touchstart', skip, true);
  };

  // Skipping is instant: the tap or key removes the intro there and then.
  const skip = () => {
    if (finished) return;
    finished = true;
    teardown();
  };

  window.addEventListener('pointerdown', skip, { capture: true, passive: true });
  window.addEventListener('keydown', skip, { capture: true, passive: true });
  window.addEventListener('wheel', skip, { capture: true, passive: true });
  window.addEventListener('touchstart', skip, { capture: true, passive: true });

  // Timed from the first painted frame, so the moves keep their spacing even
  // while the page is still settling.
  const begin = () => {
    // 0.00s  the magnifier drops in: the first thing that moves
    intro.classList.add('is-dropping');

    // 0.41s  the placeholder clears
    at(410, () => { intro.classList.add('is-ready'); });

    // 0.55s  the name types itself into the bar
    at(550, () => {
      intro.classList.add('is-typing');
      let i = 0;
      const step = () => {
        if (finished) return;
        i += 1;
        typed.textContent = NAME.slice(0, i);
        if (i < NAME.length) at(TYPE_MS, step);
      };
      step();
    });

    // 1.44s  the click on the magnifier
    at(1440, () => { intro.classList.add('is-pressing'); });

    // 1.60s  the bar clears
    at(1600, () => { intro.classList.add('is-resolved'); });

    // 1.64s  his mark lands in its place
    at(1640, () => { intro.classList.add('is-mark'); });

    // 2.07s  the whole screen lifts up, the site already underneath
    at(2070, () => {
      if (finished) return;
      intro.classList.add('is-leaving');
    });

    // 2.59s  lift done: remember it and clean up
    at(2070 + LIFT_MS + 20, () => {
      if (finished) return;
      finished = true;
      teardown();
    });
  };

  // wait until the overlay is actually on screen before anything moves
  requestAnimationFrame(() => requestAnimationFrame(begin));
})();
