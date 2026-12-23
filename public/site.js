/* MAXXOTO://DEV — minimal vanilla JS.
   Handles: theme toggle, mobile nav, active page state, dev-log filter/search. */
(function () {
  'use strict';

  /* ---------------- theme ---------------- */
  var STORE_KEY = 'maxxoto.theme';
  var root = document.documentElement;
  var memoryTheme = null;

  function readTheme() {
    try {
      return window.localStorage.getItem(STORE_KEY);
    } catch (err) {
      return memoryTheme;
    }
  }

  function writeTheme(value) {
    try {
      window.localStorage.setItem(STORE_KEY, value);
    } catch (err) {
      memoryTheme = value;
    }
  }

  function applyTheme(theme) {
    var next = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', next === 'light' ? 'true' : 'false');
      btn.setAttribute('aria-label', next === 'light'
        ? 'Switch to dark theme'
        : 'Switch to light theme');
    }
  }

  applyTheme(readTheme());

  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      var next = current === 'light' ? 'dark' : 'light';
      applyTheme(next);
      writeTheme(next);
    });
  }

  /* ---------------- mobile nav ---------------- */
  var navToggle = document.getElementById('nav-toggle');
  var navMenu = document.getElementById('nav-menu');
  var mobileQuery = window.matchMedia('(max-width: 719px)');
  var navOpen = false;

  function applyNav() {
    if (!navToggle || !navMenu) { return; }
    var mobile = mobileQuery.matches;
    navMenu.hidden = mobile && !navOpen;
    navToggle.setAttribute('aria-expanded', String(mobile && navOpen));
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      navOpen = !navOpen;
      applyNav();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navOpen) {
        navOpen = false;
        applyNav();
        navToggle.focus();
      }
    });

    if (mobileQuery.addEventListener) {
      mobileQuery.addEventListener('change', function () {
        navOpen = false;
        applyNav();
      });
    } else if (mobileQuery.addListener) {
      mobileQuery.addListener(function () {
        navOpen = false;
        applyNav();
      });
    }

    applyNav();
  }

  /* ---------------- active page state ---------------- */
  var file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var navLinks = document.querySelectorAll('.nav-links a');

  Array.prototype.forEach.call(navLinks, function (link) {
    var href = (link.getAttribute('href') || '').toLowerCase();
    var active = href === file || (file === 'post.html' && href === 'blog.html');
    link.classList.toggle('is-active', active);
    if (active) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  /* ---------------- cv: print to PDF ---------------- */
  var printBtn = document.getElementById('cv-download');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  /* ---------------- code block: copy ---------------- */
  function legacyCopy(text, onDone, onFail) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    document.body.appendChild(area);
    area.select();
    var copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (err) {
      copied = false;
    }
    document.body.removeChild(area);
    if (copied) { onDone(); } else { onFail(); }
  }

  var copyBtn = document.getElementById('code-copy');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var target = document.getElementById(copyBtn.getAttribute('data-copy-target') || '');
      if (!target) { return; }
      var text = target.textContent;
      var label = copyBtn.textContent;
      var revert = function () {
        window.setTimeout(function () { copyBtn.textContent = label; }, 1600);
      };
      var onDone = function () { copyBtn.textContent = 'copied'; revert(); };
      var onFail = function () { copyBtn.textContent = 'copy failed'; revert(); };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(onDone, function () {
          legacyCopy(text, onDone, onFail);
        });
      } else {
        legacyCopy(text, onDone, onFail);
      }
    });
  }

  /* ---------------- post: table of contents highlight ---------------- */
  var tocLinks = document.querySelectorAll('.toc-list a[href^="#"]');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var tocTargets = [];
    Array.prototype.forEach.call(tocLinks, function (link) {
      var id = (link.getAttribute('href') || '').slice(1);
      var target = id ? document.getElementById(id) : null;
      if (target) { tocTargets.push(target); }
    });

    var setToc = function (id) {
      Array.prototype.forEach.call(tocLinks, function (link) {
        if (link.getAttribute('href') === '#' + id) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    var syncToc = function () {
      if (!tocTargets.length) { return; }
      var active = tocTargets[0].id;
      for (var i = 0; i < tocTargets.length; i += 1) {
        if (tocTargets[i].getBoundingClientRect().top <= 120) {
          active = tocTargets[i].id;
        }
      }
      setToc(active);
    };

    var tocObserver = new IntersectionObserver(syncToc, {
      rootMargin: '-88px 0px -70% 0px',
      threshold: 0
    });

    Array.prototype.forEach.call(tocTargets, function (target) {
      tocObserver.observe(target);
    });

    syncToc();
  }

  /* ---------------- dev log filter + search ---------------- */
  var list = document.getElementById('log-list');
  if (!list) { return; }

  var rows = list.querySelectorAll('[data-tags]');
  var chips = document.querySelectorAll('.chip[data-filter]');
  var search = document.getElementById('log-search');
  var status = document.getElementById('filter-status');
  var empty = document.getElementById('empty-state');
  var activeFilter = 'all';

  function query() {
    if (!search) { return []; }
    return search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  }

  function applyFilter() {
    var wanted = query();
    var shown = 0;

    Array.prototype.forEach.call(rows, function (row) {
      var tags = (row.getAttribute('data-tags') || '').split(/\s+/);
      var haystack = (row.getAttribute('data-text') || '').toLowerCase();
      var tagMatch = activeFilter === 'all' || tags.indexOf(activeFilter) !== -1;
      var textMatch = wanted.every(function (word) {
        return haystack.indexOf(word) !== -1;
      });
      var visible = tagMatch && textMatch;
      row.hidden = !visible;
      if (visible) { shown += 1; }
    });

    if (status) {
      status.textContent = 'showing ' + shown + ' of ' + rows.length + ' entries';
    }
    if (empty) { empty.hidden = shown !== 0; }
    list.hidden = shown === 0;
  }

  Array.prototype.forEach.call(chips, function (chip) {
    chip.addEventListener('click', function () {
      activeFilter = chip.getAttribute('data-filter') || 'all';
      Array.prototype.forEach.call(chips, function (other) {
        var on = other === chip;
        other.classList.toggle('is-active', on);
        other.setAttribute('aria-pressed', String(on));
      });
      applyFilter();
    });
  });

  if (search) {
    search.addEventListener('input', applyFilter);
  }

  applyFilter();
})();
