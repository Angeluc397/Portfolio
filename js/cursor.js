// cursor.js — curseur personnalisé (point + anneau qui suit avec un léger retard)
// Désactivé sur écrans tactiles et si l'utilisateur préfère moins d'animations.
document.addEventListener('DOMContentLoaded', function () {
  var isFinePointer = window.matchMedia('(pointer: fine)').matches;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!isFinePointer || reduceMotion) return;

  var dot = document.getElementById('cursorDot');
  var ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  document.documentElement.classList.add('has-custom-cursor');

  var mouseX = -100, mouseY = -100;
  var ringX = -100, ringY = -100;
  var visible = false;

  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = 'translate3d(' + mouseX + 'px,' + mouseY + 'px,0)';
    if (!visible) {
      visible = true;
      dot.classList.add('visible');
      ring.classList.add('visible');
    }
  });

  document.addEventListener('mouseleave', function () {
    dot.classList.remove('visible');
    ring.classList.remove('visible');
    visible = false;
  });

  // l'anneau suit avec un léger amorti (effet "élastique")
  function loop() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.transform = 'translate3d(' + ringX + 'px,' + ringY + 'px,0)';
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // grossit sur les éléments interactifs
  var interactiveSelector = 'a, button, .filter-tab, .dot, input, textarea, .theme-toggle';
  document.addEventListener('mouseover', function (e) {
    if (e.target.closest(interactiveSelector)) {
      ring.classList.add('hovering');
      dot.classList.add('hovering');
    }
  });
  document.addEventListener('mouseout', function (e) {
    if (e.target.closest(interactiveSelector)) {
      ring.classList.remove('hovering');
      dot.classList.remove('hovering');
    }
  });

  // effet de clic
  document.addEventListener('mousedown', function () { ring.classList.add('clicking'); });
  document.addEventListener('mouseup', function () { ring.classList.remove('clicking'); });
});
