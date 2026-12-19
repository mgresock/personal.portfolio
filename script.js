/* =========================================================
   Matt Gresock — Portfolio Script
   ========================================================= */

// ── Footer year ──────────────────────────────────────────
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.dev-icons-row, .bento-grid, .interest-pills, .skill-groups, .contact-methods').forEach(group => {
  Array.from(group.children).forEach((el, i) => {
    el.style.setProperty('--delay', Math.min(i * (group.children.length > 6 ? 35 : 70), 490) + 'ms');
  });
});

// Keep pointer lighting inside the current card.
document.querySelectorAll('.bento-cell, .timeline-item, .project-feature-card, .edu-card-v2, .contact-card, .dev-skills-card, .cta-banner').forEach(card => {
  card.classList.add('spotlight');
  card.addEventListener('pointermove', e => {
    if (reduceMotion?.matches || e.pointerType !== 'mouse') return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--light-x', (e.clientX - rect.left) + 'px');
    card.style.setProperty('--light-y', (e.clientY - rect.top) + 'px');
  }, { passive: true });
});

// ── Scroll reveal ────────────────────────────────────────
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.about-story p, .home-about-text p, .project-detail-grid, .site-footer .footer-inner').forEach(el => el.classList.add('reveal'));
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

// ── Nav toggle (mobile) ──────────────────────────────────
const navToggle = document.querySelector('.nav-toggle');
const navLinks  = document.querySelector('.nav-links');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    navLinks.classList.toggle('open', !expanded);
    navToggle.classList.toggle('open', !expanded);
  });
}

// ── Text scramble ────────────────────────────────────────
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';

function scramble(el, finalText, duration = 1400) {
  // Lock the h1's dimensions before scramble so random char widths
  // never cause layout reflow that shakes the photo panel
  const h1 = el.closest('h1');
  if (h1) {
    const w = h1.offsetWidth;
    const h = h1.offsetHeight;
    h1.style.width   = w + 'px';
    h1.style.height  = h + 'px';
    h1.style.overflow = 'hidden';
  }

  const start = performance.now();
  const len = finalText.length;

  function tick() {
    const progress = (performance.now() - start) / duration;
    if (progress >= 1 || reduceMotion?.matches) {
      el.textContent = finalText;
      // Release the locked dimensions after scramble completes
      if (h1) {
        h1.style.width   = '';
        h1.style.height  = '';
        h1.style.overflow = '';
      }
      return;
    }
    const revealed  = Math.floor(progress * len);
    let result = '';
    for (let i = 0; i < len; i++) {
      if (finalText[i] === ' ') { result += ' '; continue; }
      if (i < revealed)          { result += finalText[i]; continue; }
      result += CHARS[Math.floor(Math.random() * CHARS.length)];
    }
    el.textContent = result;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const scrambleEl = document.querySelector('.scramble');
if (scrambleEl && !reduceMotion?.matches) {
  const text = scrambleEl.dataset.text || scrambleEl.textContent.trim();
  scrambleEl.dataset.text = text;
  setTimeout(() => scramble(scrambleEl, text, 900), 200);
}

// ── Magnetic buttons ─────────────────────────────────────
document.querySelectorAll('.magnetic').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    if (reduceMotion?.matches) return;
    const rect = btn.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width  / 2)) * 0.32;
    const dy = (e.clientY - (rect.top  + rect.height / 2)) * 0.32;
    btn.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
  });
});

// ── Contact form ─────────────────────────────────────────
document.querySelectorAll('[data-contact-form]').forEach(form => {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const data    = new FormData(form);
    const name    = String(data.get('name')    || '').trim();
    const email   = String(data.get('email')   || '').trim();
    const company = String(data.get('company') || '').trim();
    const message = String(data.get('message') || '').trim();

    const subject = `Portfolio inquiry from ${name || 'Website visitor'}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Company / Organization: ${company || 'N/A'}`,
      '',
      'Message:',
      message,
    ].join('\n');

    window.location.href =
      `mailto:mcg244@cornell.edu?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;
  });
});

// Keep a readable mark if a remote wordmark is unavailable.
document.querySelectorAll('.brand-tile img').forEach(img => {
  const fallback = () => img.remove();
  img.addEventListener('error', fallback, { once: true });
  if (img.complete && !img.naturalWidth) fallback();
});

// A small orbit follows the pointer and becomes an action label beside links.
function setupPointer() {
  const mode = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
  const root = document.documentElement;
  const ring = document.createElement('div');
  const label = document.createElement('span');
  ring.className = 'pointer-ring';
  ring.setAttribute('aria-hidden', 'true');
  ring.append(label);
  document.body.append(ring);

  function actionFor(el) {
    const link = el.closest('a, button');
    if (!link) return '';
    if (link.dataset.cursor) return link.dataset.cursor;
    if (link.hash === '#research') return 'Study';
    if (link.matches('button')) return link.type === 'submit' ? 'Draft' : 'Menu';
    if (link.protocol === 'mailto:') return 'Email';
    if (link.pathname.endsWith('.pdf')) return 'PDF';
    if (link.origin !== location.origin) return 'Visit';
    const page = link.pathname.split('/').pop().replace(/\.html$/, '');
    return ({
      experience: 'Work', projects: 'View', education: 'Study', contact: 'Hello',
      about: 'About', index: 'Home', '': 'Home',
    })[page] || 'Open';
  }

  function hide() {
    root.classList.remove('has-pointer');
    ring.classList.remove('pressed');
  }

  function follow(event) {
    if (!mode.matches || event.pointerType !== 'mouse' ||
        event.target.closest('input, textarea, select, [contenteditable="true"]')) {
      hide();
      return;
    }
    const action = actionFor(event.target);
    if (action !== label.textContent) {
      label.textContent = action;
      ring.toggleAttribute('data-label', !!action);
    }
    let x = event.clientX;
    let y = event.clientY;
    if (action) {
      // Leave the target and click point unobstructed, even near viewport edges.
      x += x > window.innerWidth - 66 ? -34 : 34;
      y += y < 68 ? 36 : -36;
    }
    ring.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    root.classList.add('has-pointer');
  }

  document.addEventListener('pointermove', follow, { passive: true });
  document.addEventListener('pointerover', follow);
  document.addEventListener('pointerdown', e => ring.classList.toggle('pressed', e.pointerType === 'mouse'));
  window.addEventListener('pointerup', () => ring.classList.remove('pressed'));
  root.addEventListener('pointerleave', hide);
  document.addEventListener('pointercancel', hide);
  document.addEventListener('visibilitychange', hide);
  window.addEventListener('blur', hide);
  mode.addEventListener('change', hide);
}

if (window.matchMedia) setupPointer();

// The section index follows the reader, including visits to a deep link.
const chapters = [...document.querySelectorAll('.experience-index a')];
if (chapters.length) {
  const headings = chapters.map(a => document.querySelector(a.hash));
  let scheduled = false;
  let current = -1;
  function syncChapter() {
    scheduled = false;
    let next = 0;
    headings.forEach((heading, i) => {
      if (heading.getBoundingClientRect().top < window.innerHeight * .38) next = i;
    });
    if (current === next) return;
    chapters[current]?.removeAttribute('aria-current');
    chapters[next].setAttribute('aria-current', 'location');
    current = next;
  }
  function queueChapter() {
    if (!scheduled) requestAnimationFrame(syncChapter);
    scheduled = true;
  }
  window.addEventListener('scroll', queueChapter, { passive: true });
  window.addEventListener('resize', queueChapter);
  syncChapter();
}

// Rotate the surface around the cursor while its contents move independently.
document.querySelectorAll('.hero, .page-hero, .bento-cell, .contact-card, .home-about-photo, .about-photo-wrap').forEach(panel => {
  panel.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduceMotion?.matches) return;
    const b = panel.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - .5;
    const y = (e.clientY - b.top) / b.height - .5;
    panel.style.setProperty('--dx', (x * 24).toFixed(1) + 'px');
    panel.style.setProperty('--dy', (y * 20).toFixed(1) + 'px');
    panel.style.setProperty('--rx', (-y * 11).toFixed(1) + 'deg');
    panel.style.setProperty('--ry', (x * 11).toFixed(1) + 'deg');
  }, {passive: true});
  panel.addEventListener('pointerleave', () => {
    for (const prop of ['--dx','--dy','--rx','--ry']) panel.style.removeProperty(prop);
  });
});
