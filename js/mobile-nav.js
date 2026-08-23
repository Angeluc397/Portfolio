// mobile-nav.js — ouverture/fermeture du menu de navigation sur mobile
document.addEventListener('DOMContentLoaded', function () {
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.querySelector('.nav-links');
  var backdrop = document.getElementById('navBackdrop');

  if (!navToggle || !navLinks) return;

  function closeMenu() {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Ouvrir le menu');
    if (backdrop) backdrop.classList.remove('open');
    document.body.classList.remove('nav-open');
  }

  function openMenu() {
    navLinks.classList.add('open');
    navToggle.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Fermer le menu');
    if (backdrop) backdrop.classList.add('open');
    document.body.classList.add('nav-open');
  }

  function toggleMenu() {
    if (navLinks.classList.contains('open')) closeMenu(); else openMenu();
  }

  navToggle.addEventListener('click', function (e) {
    e.stopPropagation();
    toggleMenu();
  });

  // Ferme le menu quand on clique sur un lien
  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // Ferme le menu si on clique sur le fond assombri
  if (backdrop) backdrop.addEventListener('click', closeMenu);

  // Ferme le menu si on clique en dehors
  document.addEventListener('click', function (e) {
    if (navLinks.classList.contains('open') && !navLinks.contains(e.target) && e.target !== navToggle) {
      closeMenu();
    }
  });

  // Ferme le menu avec la touche Échap
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) closeMenu();
  });

  // Ferme le menu si on repasse en desktop (resize)
  window.addEventListener('resize', function () {
    if (window.innerWidth > 980) closeMenu();
  });
});
