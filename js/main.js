/* ==========================================================================
   Christos Theodoropoulos - Personal Website
   Vanilla JS - 2026
   ========================================================================== */

(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- Theme ---------- */
  // The initial theme is set by the inline script in <head> (before first paint).
  var themeToggle = document.getElementById('theme-toggle');
  var themeColor = document.querySelector('meta[name="theme-color"]');
  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

  function storedTheme() {
    try {
      return localStorage.getItem('theme');
    } catch (e) {
      return null;
    }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
    if (themeColor) {
      themeColor.setAttribute('content', theme === 'dark' ? '#0b2523' : '#f0f9f7');
    }
  }

  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      // Only an explicit choice is remembered; otherwise the system setting is followed.
      try {
        localStorage.setItem('theme', next);
      } catch (e) { /* storage unavailable */ }
    });
  }

  function onSystemThemeChange(e) {
    if (!storedTheme()) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  }

  if (prefersDark.addEventListener) {
    prefersDark.addEventListener('change', onSystemThemeChange);
  } else if (prefersDark.addListener) {
    prefersDark.addListener(onSystemThemeChange);
  }

  /* ---------- Mobile Nav Toggle ---------- */
  var navToggle = document.getElementById('nav-toggle');
  var navMenu = document.getElementById('nav-menu');

  function setMenu(open) {
    navMenu.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.textContent = open ? 'Close' : 'Menu';
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      setMenu(!navMenu.classList.contains('is-open'));
    });

    // Close menu on link click
    navMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', function (e) {
      if (navMenu.classList.contains('is-open') &&
          !navMenu.contains(e.target) &&
          !navToggle.contains(e.target)) {
        setMenu(false);
      }
    });

    // Close menu with Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        setMenu(false);
        navToggle.focus();
      }
    });
  }

  /* ---------- Active Nav Link Highlighting ---------- */
  var sections = document.querySelectorAll('main section[id]');
  var navLinks = document.querySelectorAll('.nav__links a[href^="#"]');

  function updateActiveLink() {
    var scrollPos = window.scrollY + 100;
    var currentId = null;

    sections.forEach(function (section) {
      if (scrollPos >= section.offsetTop) {
        currentId = section.getAttribute('id');
      }
    });

    // At the very bottom the last section may be too short to reach the top
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2 && sections.length) {
      currentId = sections[sections.length - 1].getAttribute('id');
    }

    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  window.addEventListener('resize', updateActiveLink, { passive: true });
  updateActiveLink();

  /* ---------- Email Obfuscation ---------- */
  document.querySelectorAll('.email-link').forEach(function (el) {
    var user = el.getAttribute('data-user');
    var domain = el.getAttribute('data-domain');
    if (user && domain) {
      el.href = 'mai' + 'lto:' + user + '@' + domain;
    }
  });

  /* ---------- External Links ---------- */
  // Links written in the data files (Markdown) carry no target: open other sites in a new tab.
  document.querySelectorAll('a[href^="http"]').forEach(function (link) {
    if (link.hostname && link.hostname !== window.location.hostname && !link.hasAttribute('target')) {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener');
    }
  });

  /* ---------- BibTeX ---------- */
  function copyText(text, node) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    // Older browsers / non-https: select the entry and use the legacy command.
    return new Promise(function (resolve, reject) {
      var range = document.createRange();
      range.selectNodeContents(node);
      var selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      try {
        if (document.execCommand('copy')) { resolve(); } else { reject(); }
      } catch (e) {
        reject(e);
      }
    });
  }

  document.querySelectorAll('.bib-toggle').forEach(function (toggle) {
    var body = toggle.closest('.row__body');
    var panel = body && body.querySelector('.bib');
    if (!panel) return;

    toggle.addEventListener('click', function () {
      var show = panel.hasAttribute('hidden');
      if (show) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', '');
      }
      toggle.setAttribute('aria-expanded', show ? 'true' : 'false');
    });

    var copy = panel.querySelector('.bib__copy');
    var code = panel.querySelector('.bib__code');
    if (copy && code) {
      copy.addEventListener('click', function () {
        copyText(code.textContent, code).then(function () {
          copy.textContent = 'Copied';
        }, function () {
          copy.textContent = 'Press Ctrl/Cmd + C';   // the entry is left selected
        }).then(function () {
          window.setTimeout(function () { copy.textContent = 'Copy'; }, 1800);
        });
      });
    }
  });

  /* ---------- Name Pronunciation ---------- */
  // Without JS the link simply opens the audio file.
  var pronounceLink = document.getElementById('pronounce-link');
  var pronounceAudio = null;

  if (pronounceLink && typeof Audio === 'function') {
    pronounceLink.setAttribute('role', 'button');
    pronounceLink.addEventListener('click', function (e) {
      e.preventDefault();
      if (!pronounceAudio) {
        pronounceAudio = new Audio(pronounceLink.getAttribute('href'));
      }
      pronounceAudio.currentTime = 0;
      var playing = pronounceAudio.play();
      if (playing && typeof playing.catch === 'function') {
        playing.catch(function () {
          // Playback was blocked or failed: fall back to opening the file.
          window.location.href = pronounceLink.getAttribute('href');
        });
      }
    });
  }

})();
