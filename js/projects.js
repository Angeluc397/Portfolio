// projects.js — filtres de projets, carrousels de captures, liens GitHub et accordéon "en savoir plus"

// ==========================================================================
// Renseigne ici ton profil GitHub une fois qu'il sera rempli.
// Chaque carte projet peut aussi avoir son propre dépôt via data-repo="...".
// Tant que data-repo est vide, le bouton pointe vers ce profil.
// ==========================================================================
const GITHUB_PROFILE = 'https://github.com/Angeluc397';

document.addEventListener('DOMContentLoaded', function () {

  // ---------- 1. Filtres de projets (transition en fondu + décalage en cascade) ----------
  var tabs = document.querySelectorAll('.filter-tab');
  var cards = document.querySelectorAll('.projcard');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      if (tab.classList.contains('active')) return;
      tabs.forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      var filter = tab.getAttribute('data-filter');

      var visibleIndex = 0;
      cards.forEach(function (card) {
        var matches = filter === 'all' || card.getAttribute('data-category') === filter;
        if (matches) {
          card.style.transitionDelay = (visibleIndex * 70) + 'ms';
          visibleIndex++;
          if (card.classList.contains('hide')) {
            card.style.display = '';
            // force un reflow avant de retirer la classe pour que la transition se joue
            void card.offsetWidth;
            card.classList.remove('hide');
          }
        } else {
          card.style.transitionDelay = '0ms';
          card.classList.add('hide');
          card.addEventListener('transitionend', function onEnd(e) {
            if (e.propertyName !== 'opacity') return;
            if (card.classList.contains('hide')) card.style.display = 'none';
            card.removeEventListener('transitionend', onEnd);
          });
        }
      });
    });
  });

  // ---------- 2. Liens vers le code (GitHub) ----------
  var codeLinks = document.querySelectorAll('.btn-code');
  codeLinks.forEach(function (link) {
    var repo = link.getAttribute('data-repo');
    link.setAttribute('href', repo && repo.trim() ? repo.trim() : GITHUB_PROFILE);
  });
  ['githubInlineLink', 'heroGithubBtn', 'contactGithubBtn', 'footerGithubBtn'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.setAttribute('href', GITHUB_PROFILE);
  });

  // ---------- 3. "En savoir plus" (accordéon animé des projets réseau) ----------
  var moreButtons = document.querySelectorAll('.btn-more');
  moreButtons.forEach(function (btn) {
    var detail = btn.closest('.projcard-body').querySelector('.projcard-detail');
    if (!detail) return;
    btn.addEventListener('click', function () {
      var isOpen = detail.classList.toggle('open');
      btn.classList.toggle('open', isOpen);
      btn.textContent = isOpen ? 'Réduire' : 'En savoir plus';
    });
  });

  // ---------- 4. Carrousels de captures (défilement droite -> gauche) ----------
  var carousels = document.querySelectorAll('.carousel');
  carousels.forEach(function (carousel) {
    var track = carousel.querySelector('.carousel-track');
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.carousel-slide'));
    var dotsWrap = carousel.querySelector('.carousel-dots');
    var prevBtn = carousel.querySelector('.carousel-btn.prev');
    var nextBtn = carousel.querySelector('.carousel-btn.next');
    if (!track || slides.length <= 1) {
      // Une seule image (ou aucune) : pas besoin de contrôles de carrousel
      if (prevBtn) prevBtn.style.display = 'none';
      if (nextBtn) nextBtn.style.display = 'none';
      if (dotsWrap) dotsWrap.style.display = 'none';
      return;
    }

    var index = 0;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var autoplayDelay = parseInt(carousel.getAttribute('data-autoplay'), 10) || 4500;
    var timer = null;

    // Génère les points de navigation
    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Aller à l\'image ' + (i + 1));
      dot.addEventListener('click', function () { goTo(i); });
      dotsWrap.appendChild(dot);
    });
    var dots = Array.prototype.slice.call(dotsWrap.querySelectorAll('.dot'));

    function render() {
      track.style.transform = 'translateX(-' + (index * 100) + '%)';
      dots.forEach(function (d, i) { d.classList.toggle('active', i === index); });
    }

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      render();
      restartAutoplay();
    }

    function next() { goTo(index + 1); }
    function prev() { goTo(index - 1); }

    function startAutoplay() {
      if (reduceMotion) return;
      stopAutoplay();
      timer = setInterval(next, autoplayDelay);
    }
    function stopAutoplay() {
      if (timer) { clearInterval(timer); timer = null; }
    }
    function restartAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    if (nextBtn) nextBtn.addEventListener('click', function () { next(); });
    if (prevBtn) prevBtn.addEventListener('click', function () { prev(); });

    carousel.addEventListener('mouseenter', stopAutoplay);
    carousel.addEventListener('mouseleave', startAutoplay);
    carousel.addEventListener('focusin', stopAutoplay);
    carousel.addEventListener('focusout', startAutoplay);

    // Glissement tactile (swipe) sur mobile
    var touchStartX = null;
    track.addEventListener('touchstart', function (e) {
      touchStartX = e.touches[0].clientX;
      stopAutoplay();
    }, { passive: true });
    track.addEventListener('touchend', function (e) {
      if (touchStartX === null) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (dx > 40) prev();
      else if (dx < -40) next();
      touchStartX = null;
      startAutoplay();
    });

    render();
    startAutoplay();
  });

});
