/* ==========================================================================
   AkilBello.com v4.0 — Shared site script
   Vanilla JS only, no external libraries. Handles: the Global Spotlight
   Strip, header nav (Start Here dropdown + mobile menu), current-page nav
   highlighting, and touch handling for the reveal-card component.
   Page-specific JS (accordions, lightbox, filters, forms) lives inline at
   the bottom of the page that needs it, per CLAUDE.md Section 2.
   ========================================================================== */

/* -----------------------------------------------------------------------
   GLOBAL SPOTLIGHT STRIP — Akil edits this array by hand. Keep it here,
   at the very top of the file, and keep the shape documented.

   Shape:
     {
       label:    string   — short kicker inside the block, e.g. "New" or
                             "Crisis Construction"
       headline: string   — the one-line headline
       href:     string   — destination, absolute path with leading/trailing
                             slash
       added:    'YYYY-MM-DD'  — date this entry was set live
       review:   'YYYY-MM-DD'  — default ~3 months out; manual review then,
                                  not an auto-expiring timer
     }

   Rules (CLAUDE.md 5.2):
   - Capacity is 2 concurrent slots, maximum. A 3rd+ entry is ignored with a
     console warning — this is not a rotating content feature.
   - An empty array renders nothing and injects no DOM. No empty state.
   - Control is manual. There is no auto-rotation and no auto-expiry here —
     `review` is a reminder for Akil, not logic this script enforces.
   ----------------------------------------------------------------------- */
const SPOTLIGHT = [
  // { label: '', headline: '', href: '', added: 'YYYY-MM-DD', review: 'YYYY-MM-DD' }
];

(function () {
  'use strict';

  /* ---------------------------------------------------------------------
     Spotlight Strip renderer
     --------------------------------------------------------------------- */
  function renderSpotlight() {
    const mount = document.getElementById('spotlight-mount');
    if (!mount) return;

    if (!Array.isArray(SPOTLIGHT) || SPOTLIGHT.length === 0) {
      mount.innerHTML = '';
      return;
    }

    let items = SPOTLIGHT;
    if (items.length > 2) {
      console.warn(
        '[SPOTLIGHT] ' + items.length + ' entries configured; only 2 concurrent ' +
        'slots are allowed. Rendering the first 2 and ignoring the rest.'
      );
      items = items.slice(0, 2);
    }

    const strip = document.createElement('div');
    strip.className = 'spotlight-strip';
    strip.setAttribute('data-count', String(items.length));
    strip.setAttribute('aria-label', 'Site-wide spotlight');

    items.forEach(function (item) {
      const a = document.createElement('a');
      a.className = 'spotlight-item';
      a.href = item.href;
      a.innerHTML =
        (item.label ? '<span class="spotlight-item__label">' + item.label + '</span>' : '') +
        '<span class="spotlight-item__headline">' + item.headline + '</span>';
      strip.appendChild(a);
    });

    mount.innerHTML = '';
    mount.appendChild(strip);
  }

  /* ---------------------------------------------------------------------
     Nav: "Start Here" dropdown — button + disclosure panel, full keyboard
     support (Enter/Space toggles, Escape closes and returns focus, click
     outside closes).
     --------------------------------------------------------------------- */
  function initStartHereDropdown() {
    const wrap = document.querySelector('.site-nav__start');
    if (!wrap) return;
    const button = wrap.querySelector('button');
    const panel = wrap.querySelector('.site-nav__dropdown');
    if (!button || !panel) return;

    function open() {
      wrap.setAttribute('data-open', 'true');
      button.setAttribute('aria-expanded', 'true');
    }
    function close(focusButton) {
      wrap.setAttribute('data-open', 'false');
      button.setAttribute('aria-expanded', 'false');
      if (focusButton) button.focus();
    }
    function isOpen() {
      return wrap.getAttribute('data-open') === 'true';
    }

    button.addEventListener('click', function () {
      isOpen() ? close(false) : open();
    });

    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        close(true);
      } else if (e.key === 'ArrowDown') {
        if (!isOpen()) open();
        const first = panel.querySelector('a');
        if (first) { e.preventDefault(); first.focus(); }
      }
    });

    document.addEventListener('click', function (e) {
      if (isOpen() && !wrap.contains(e.target)) close(false);
    });

    document.addEventListener('focusin', function (e) {
      if (isOpen() && !wrap.contains(e.target)) close(false);
    });
  }

  /* ---------------------------------------------------------------------
     Nav: mobile menu toggle
     --------------------------------------------------------------------- */
  function initMobileMenu() {
    const toggle = document.querySelector('.nav-toggle');
    const menu = document.querySelector('.mobile-nav');
    if (!toggle || !menu) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      menu.setAttribute('data-open', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------------------------------------------------------------------
     Nav: mark the current page's link, by comparing pathname
     --------------------------------------------------------------------- */
  function markCurrentNavItem() {
    const path = window.location.pathname.replace(/\/index\.html$/, '/');
    document.querySelectorAll('.site-nav__list a, .mobile-nav a').forEach(function (a) {
      const href = a.getAttribute('href');
      if (href && href !== '/' && path.indexOf(href) === 0) {
        a.setAttribute('aria-current', 'page');
      } else if (href === '/' && path === '/') {
        a.setAttribute('aria-current', 'page');
      }
    });
  }

  /* ---------------------------------------------------------------------
     Reveal-card touch handling (CLAUDE.md Section 4).
     At and below 820px, CSS renders every card pre-expanded (see
     .reveal-card__detail rules in site.css), so a tap there navigates
     immediately — no JS needed.
     Above 820px on touch-capable hardware (hover: none) — e.g. tablets in
     landscape, touchscreen laptops — hover reveals don't exist, so the
     first tap expands the card and a second tap (or a tap after another
     card was already expanded) navigates.
     --------------------------------------------------------------------- */
  function initRevealCardTouch() {
    const isTouch = window.matchMedia('(hover: none)').matches;
    if (!isTouch) return;

    document.querySelectorAll('.reveal-card').forEach(function (card) {
      if (card.tagName !== 'A') return; // only intercept real navigation targets

      card.addEventListener('click', function (e) {
        if (window.matchMedia('(max-width: 820px)').matches) return; // CSS already expanded
        if (!card.classList.contains('is-expanded')) {
          e.preventDefault();
          document.querySelectorAll('.reveal-card.is-expanded').forEach(function (open) {
            if (open !== card) open.classList.remove('is-expanded');
          });
          card.classList.add('is-expanded');
        }
      });
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.reveal-card')) {
        document.querySelectorAll('.reveal-card.is-expanded').forEach(function (open) {
          open.classList.remove('is-expanded');
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderSpotlight();
    initStartHereDropdown();
    initMobileMenu();
    markCurrentNavItem();
    initRevealCardTouch();
  });
})();
