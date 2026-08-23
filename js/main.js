// Gestion du mode clair / sombre
const root = document.documentElement;
const toggle = document.getElementById('themeToggle');

const saved = localStorage.getItem('theme');
if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
  root.classList.add('dark');
}

toggle.addEventListener('click', () => {
  root.classList.toggle('dark');
  localStorage.setItem('theme', root.classList.contains('dark') ? 'dark' : 'light');
});

// animations.js — effets visuels du portfolio (indépendant de main.js)
document.addEventListener('DOMContentLoaded', function () {

  // ---------- 1. Apparition au scroll (cartes en cascade) ----------
  var revealSelectors = [
    '.about-card', '.skill-card', '.profile-card', '.projcard',
    '.about-stat', '.stat-flat', '.stat',
    '.skills-total', '.contact-tile'
  ].join(', ');

  var revealEls = document.querySelectorAll(revealSelectors);
  revealEls.forEach(function (el, i) {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 6) * 90 + 'ms';
  });

  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    // pas de support IntersectionObserver : on affiche tout directement
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  // ---------- 2. Compteurs animés (5, 27, 100%, ...) ----------
  function animateCount(el) {
    if (el.dataset.counted) return;
    var raw = el.textContent.trim();
    var match = raw.match(/^(\D*)(\d+)(\D*)$/);
    if (!match) return; // pas de nombre exploitable (ex: "L2") -> on laisse tel quel
    el.dataset.counted = 'true';

    var prefix = match[1], target = parseInt(match[2], 10), suffix = match[3];
    var duration = 1100;
    var start = null;

    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.round(eased * target);
      el.textContent = prefix + current + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = prefix + target + suffix;
    }
    requestAnimationFrame(step);
  }

  var counterEls = document.querySelectorAll(
    '.stat-flat .num, .about-stat .num, .skills-total .num, .stat .num'
  );

  if ('IntersectionObserver' in window && counterEls.length) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counterEls.forEach(function (el) { countObserver.observe(el); });
  }

  // ---------- 3. Barres de langue qui se remplissent ----------
  var fills = document.querySelectorAll('.lang-row .fill');
  fills.forEach(function (fill) {
    fill.dataset.target = fill.style.width || getComputedStyle(fill).width;
    fill.style.width = '0%';
  });

  if ('IntersectionObserver' in window && fills.length) {
    var barObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.width = entry.target.dataset.target;
          barObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    fills.forEach(function (fill) { barObserver.observe(fill); });
  } else {
    fills.forEach(function (fill) { fill.style.width = fill.dataset.target; });
  }

  // ---------- 4. Ombre de la nav au scroll ----------
  var nav = document.querySelector('nav.topnav');
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle('scrolled', window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ---------- 4bis. Lien de navigation actif selon la section visible (page unique) ----------
  var navAnchorLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  var sections = Array.prototype.slice.call(document.querySelectorAll('main > section[id]'));
  if (navAnchorLinks.length && sections.length && 'IntersectionObserver' in window) {
    var setActiveLink = function (id) {
      navAnchorLinks.forEach(function (link) {
        link.classList.toggle('active', link.getAttribute('href') === '#' + id);
      });
    };
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActiveLink(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (sec) { sectionObserver.observe(sec); });
  }

  // ---------- 4ter. Barre de progression de scroll + bouton retour en haut ----------
  var progressBar = document.getElementById('scrollProgress');
  var backToTop = document.getElementById('backToTop');
  function onScrollProgress() {
    var doc = document.documentElement;
    var scrollTop = doc.scrollTop || document.body.scrollTop;
    var height = doc.scrollHeight - doc.clientHeight;
    var pct = height > 0 ? (scrollTop / height) * 100 : 0;
    if (progressBar) progressBar.style.width = pct + '%';
    if (backToTop) backToTop.classList.toggle('visible', scrollTop > 480);
  }
  window.addEventListener('scroll', onScrollProgress, { passive: true });
  onScrollProgress();
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------- 5. Machine à écrire sur le rôle (page d'accueil) ----------
  var roleEl = document.querySelector('.hero .role');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (roleEl && !reduceMotion) {
    var phrases = [
      'Étudiant en Administration Systèmes & Réseaux',
      'Développeur Full Stack'
    ];
    var phraseIndex = 0, charIndex = 0, deleting = false;
    roleEl.innerHTML = '<span class="typed"></span><span class="cursor">&nbsp;</span>';
    var typedEl = roleEl.querySelector('.typed');

    function tick() {
      var current = phrases[phraseIndex];

      if (!deleting) {
        charIndex++;
        typedEl.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
      } else {
        charIndex--;
        typedEl.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
        }
      }
      setTimeout(tick, deleting ? 35 : 55);
    }
    setTimeout(tick, 500);
  }

});