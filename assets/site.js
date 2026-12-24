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
      if (count) {
        var one = bar.getAttribute('data-count-one') || 'project';
        var many = bar.getAttribute('data-count-many') || 'projects';
        count.textContent = shown + ' ' + (shown === 1 ? one : many);
      }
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

  /* ---------- contact form: opens WhatsApp with the brief written out ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    var copyBtn = document.getElementById('copy-brief');
    var wa = form.getAttribute('data-whatsapp') || '201551254189';

    var buildBrief = function () {
      var get = function (name) {
        var field = form.elements[name];
        return field ? String(field.value || '').trim() : '';
      };
      var lines = [];
      var name = get('name');
      var contact = get('contact');
      var type = get('type');
      var deadline = get('deadline');
      var budget = get('budget');
      var message = get('message');
      if (name) lines.push('Name: ' + name);
      if (contact) lines.push('Contact: ' + contact);
      if (type) lines.push('Project: ' + type);
      if (deadline) lines.push('Deadline: ' + deadline);
      if (budget) lines.push('Budget: ' + budget);
      if (message) {
        if (lines.length) lines.push('');
        lines.push(message);
      }
      return { text: lines.join('\n'), name: name, contact: contact, type: type };
    };

    var copyBrief = function (text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text);
      }
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      return Promise.resolve();
    };

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var brief = buildBrief();
      if (!brief.name || !brief.contact) {
        if (status) status.textContent = 'Add your name and a way to reach you, then send again.';
        (!brief.name ? form.elements['name'] : form.elements['contact']).focus();
        return;
      }
      var url = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(brief.text);
      track('form_submit', { type: brief.type || 'unset', channel: 'whatsapp' });
      if (status) {
        status.textContent = 'WhatsApp is opening with your brief.';
      }
      window.open(url, '_blank', 'noopener');
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var brief = buildBrief();
        if (!brief.text) {
          if (status) status.textContent = 'Fill the form first, then copy the brief.';
          return;
        }
        copyBrief(brief.text).then(function () {
          if (status) status.textContent = 'Brief copied.';
          track('copy_brief', {});
        });
      });
    }
  }
})();
