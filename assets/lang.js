/* Language choice: the toggle records it, and a returning visitor lands on the
   language they last used. Home pages only, once per session. */
(function () {
  'use strict';
  var KEY = 'ma-lang';
  var html = document.documentElement;
  var pageLang = html.getAttribute('lang') === 'ar' ? 'ar' : 'en';

  var links = document.querySelectorAll('[data-lang]');
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener('click', function () {
      try { localStorage.setItem(KEY, this.getAttribute('data-lang')); } catch (e) {}
    });
  }

  try {
    var stored = localStorage.getItem(KEY);
    if (!stored || stored === pageLang) return;
    if (!document.body || document.body.getAttribute('data-lang-root') !== 'true') return;
    if (pageLang !== 'en') return; // an explicit /ar/ link always wins
    if (sessionStorage.getItem('ma-lang-jumped')) return;
    sessionStorage.setItem('ma-lang-jumped', '1');
    location.replace(stored === 'ar' ? '/ar/' : '/');
  } catch (e) {}
})();
