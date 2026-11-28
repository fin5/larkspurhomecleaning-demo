/*
 * Larkspur Home Cleaning — vanilla JS, no libraries.
 * Mobile menu, scroll reveals, FAQ motion, quote form.
 * Each feature has a no-JS or reduced-motion fallback.
 */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var root = document.documentElement;
  root.classList.remove('no-js');

  /* Mobile navigation */
  var toggle = document.getElementById('nav-toggle');
  var mobileNav = document.getElementById('mobile-nav');

  function setMenu(open) {
    if (!toggle || !mobileNav) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileNav.hidden = !open;
  }

  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    mobileNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768) setMenu(false);
    });
  }

  /* Scroll reveal, once only */
  var revealItems = document.querySelectorAll('.reveal');

  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (item) { item.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  }

  /* Animated FAQ, still native <details> */
  if (!reduceMotion.matches) {
    document.querySelectorAll('.faq-item').forEach(function (item) {
      var summary = item.querySelector('summary');
      var panel = item.querySelector('.faq-panel');
      var timer;

      summary.addEventListener('click', function (event) {
        event.preventDefault();
        window.clearTimeout(timer);

        if (item.classList.contains('is-closing')) {
          item.classList.remove('is-closing');
          item.open = true;
          return;
        }

        if (item.open) {
          item.classList.add('is-closing');
          var finish = function () {
            item.open = false;
            item.classList.remove('is-closing');
          };
          panel.addEventListener('transitionend', finish, { once: true });
          timer = window.setTimeout(finish, 450);
        } else {
          item.open = true;
        }
      });
    });
  }

  /* Quote form: validation + inline response */
  var form = document.getElementById('quote-form');
  if (!form) return;

  var status = document.getElementById('form-status');
  var button = form.querySelector('button[type="submit"]');
  var phonePattern = /^[0-9+()\s.-]{7,}$/;

  var checks = {
    name: function (value) {
      return value.trim().length >= 2 ? '' : 'Could you add your name?';
    },
    phone: function (value) {
      return phonePattern.test(value.trim()) ? '' : 'Add a phone number so we can reply.';
    },
    service: function (value) {
      return value ? '' : 'Pick the closest option.';
    },
    message: function () { return ''; }
  };

  function errorNode(field) {
    return form.querySelector('[data-error-for="' + field.name + '"]');
  }

  function mark(field, message) {
    var note = errorNode(field);
    if (note) note.textContent = message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }

  function showStatus(message, type) {
    status.textContent = message;
    status.className = 'form-status is-visible ' + (type === 'success' ? 'is-success' : 'is-error');
  }

  function clearStatus() {
    status.textContent = '';
    status.className = 'form-status';
  }

  ['input', 'change'].forEach(function (eventName) {
    form.addEventListener(eventName, function (event) {
      if (event.target.name && checks[event.target.name]) {
        mark(event.target, checks[event.target.name](event.target.value));
      }
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    clearStatus();

    var firstBad = null;
    Object.keys(checks).forEach(function (name) {
      var field = form.elements[name];
      if (!field) return;
      var message = checks[name](field.value);
      mark(field, message);
      if (message && !firstBad) firstBad = field;
    });

    if (firstBad) {
      showStatus('Almost there — check the highlighted fields above.', 'error');
      firstBad.focus();
      return;
    }

    // Honeypot caught a bot: stay quiet, don't send anything.
    if (form.elements['bot-field'] && form.elements['bot-field'].value) {
      showStatus('Thanks — we\'ll be in touch soon.', 'success');
      form.reset();
      return;
    }

    var payload = new URLSearchParams(new FormData(form)).toString();
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');

    fetch(form.action || '/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: payload
    }).then(function (response) {
      if (!response.ok) throw new Error('send failed');
      form.reset();
      showStatus('Thanks — we have your note. We reply within one working day. Need it sooner? Call (734) 555-0148.', 'success');
    }).catch(function () {
      showStatus('That didn\'t send. Please call (734) 555-0148 and we\'ll take the details by phone.', 'error');
    }).then(function () {
      button.disabled = false;
      button.removeAttribute('aria-busy');
    });
  });
})();
