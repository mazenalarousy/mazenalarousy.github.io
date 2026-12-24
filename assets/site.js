/* Home page behaviour: work filters, service prefill, contact form. */
(function () {
  'use strict';
  var track = window.maTrack || function () {};

  /* ---------- work filters ---------- */
  var grid = document.getElementById('work-grid');
  var bar = document.querySelector('.filters');
  if (grid && bar) {
    var buttons = [].slice.call(bar.querySelectorAll('[data-filter]'));
    var cards = [].slice.call(grid.querySelectorAll('.work-card'));
    var count = bar.querySelector('.filter-count');

    var apply = function (key, push) {
      var shown = 0;
      cards.forEach(function (card) {
        var tags = (card.getAttribute('data-tags') || '').split(/\s+/);
        var match = key === 'all' || tags.indexOf(key) !== -1;
        card.classList.toggle('is-hidden', !match);
        if (match) {
          shown++;
          card.classList.add('is-revealed');
        }
      });
      buttons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-filter') === key));
      });
      if (count) count.textContent = shown + (shown === 1 ? ' project' : ' projects');
      if (push && history.replaceState) {
        var url = location.pathname + location.search + (key === 'all' ? '' : '#work-' + key);
        history.replaceState(null, '', key === 'all' ? location.pathname + location.search + '#work' : url);
      }
    };

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-filter');
        apply(key, true);
        track('filter_work', { filter: key });
      });
    });

    var initial = (location.hash || '').replace('#work-', '');
    var known = buttons.map(function (b) { return b.getAttribute('data-filter'); });
    apply(initial && known.indexOf(initial) !== -1 ? initial : 'all', false);
  }

  /* ---------- service buttons prefill the project type ---------- */
  var typeSelect = document.getElementById('cf-type');
  [].slice.call(document.querySelectorAll('[data-service]')).forEach(function (link) {
    link.addEventListener('click', function () {
      if (!typeSelect) return;
      var wanted = link.getAttribute('data-service').toLowerCase();
      [].slice.call(typeSelect.options).forEach(function (opt) {
        if (opt.value.toLowerCase() === wanted) typeSelect.value = opt.value;
      });
    });
  });

  /* ---------- contact form: composes an email, no server needed ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    var to = form.getAttribute('data-mailto') || 'mazenelarousy365@gmail.com';

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var get = function (name) {
        var field = form.elements[name];
        return field ? String(field.value || '').trim() : '';
      };
      var name = get('name');
      var contact = get('contact');
      if (!name || !contact) {
        if (status) status.textContent = 'Add your name and a way to reach you, then send again.';
        (!name ? form.elements['name'] : form.elements['contact']).focus();
        return;
      }
      var lines = [
        'Name: ' + name,
        'Contact: ' + contact,
        'Project type: ' + (get('type') || '-'),
        'Deadline: ' + (get('deadline') || '-'),
        'Budget: ' + (get('budget') || 'not set'),
        '',
        get('message') || '(no brief written)',
        '',
        'Sent from mazenalarousy.github.io'
      ];
      var subject = 'Project enquiry' + (get('type') ? ' - ' + get('type') : '') + ' - ' + name;
      var href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      track('form_submit', { type: get('type') || 'unset' });
      if (status) {
        status.textContent = 'Opening your email app with this brief. If nothing opens, copy the text below or message me on WhatsApp.';
      }
      window.location.href = href;
    });
  }
})();
