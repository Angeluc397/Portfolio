// background.js — fond animé "réseau de points reliés" fixe sur toute la page
document.addEventListener('DOMContentLoaded', function () {
  var canvas = document.getElementById('netCanvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);
  var nodes = [];
  var mouse = { x: null, y: null, active: false };
  var rafId = null;
  var running = true;

  function isDark() {
    return document.documentElement.classList.contains('dark');
  }

  // Couleurs distinctes par thème : en mode clair il faut un contraste bien plus
  // marqué (traits/points plus foncés et plus opaques) pour rester visible sur fond blanc.
  function themeColor() {
    return isDark()
      ? { node: '103,232,249', link: '34,211,238', nodeAlpha: 0.55, linkAlpha: 0.32 }
      : { node: '8,116,150', link: '14,116,144', nodeAlpha: 0.65, linkAlpha: 0.34 };
  }

  function countForViewport() {
    var base = Math.round((W * H) / 17000);
    return Math.max(40, Math.min(base, 150));
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    initNodes();
  }

  function initNodes() {
    var target = countForViewport();
    nodes = [];
    for (var i = 0; i < target; i++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.24,
        vy: (Math.random() - 0.5) * 0.24,
        r: 1.3 + Math.random() * 1.5
      });
    }
  }

  function step() {
    ctx.clearRect(0, 0, W, H);
    var colors = themeColor();
    var linkDist = Math.max(120, Math.min(W, H) * 0.13);

    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
      n.x = Math.max(0, Math.min(W, n.x));
      n.y = Math.max(0, Math.min(H, n.y));

      if (mouse.active) {
        var dx = mouse.x - n.x, dy = mouse.y - n.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 140 && dist > 0) {
          n.x -= (dx / dist) * 0.3;
          n.y -= (dy / dist) * 0.3;
        }
      }
    }

    for (var a = 0; a < nodes.length; a++) {
      for (var b = a + 1; b < nodes.length; b++) {
        var na = nodes[a], nb = nodes[b];
        var ddx = na.x - nb.x, ddy = na.y - nb.y;
        var d = Math.sqrt(ddx * ddx + ddy * ddy);
        if (d < linkDist) {
          var op = (1 - d / linkDist) * colors.linkAlpha;
          ctx.strokeStyle = 'rgba(' + colors.link + ',' + op.toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(na.x, na.y);
          ctx.lineTo(nb.x, nb.y);
          ctx.stroke();
        }
      }
    }

    for (var k = 0; k < nodes.length; k++) {
      var nd = nodes[k];
      ctx.beginPath();
      ctx.arc(nd.x, nd.y, nd.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + colors.node + ',' + colors.nodeAlpha + ')';
      ctx.fill();
    }

    if (running) rafId = requestAnimationFrame(step);
  }

  function start() {
    if (rafId || reduceMotion) return;
    running = true;
    rafId = requestAnimationFrame(step);
  }
  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('mousemove', function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  });
  window.addEventListener('mouseleave', function () { mouse.active = false; });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });

  // redessine immédiatement quand on change de thème (clair/sombre)
  var themeObserver = new MutationObserver(function () {
    if (reduceMotion) step();
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  if (reduceMotion) {
    step(); // une seule image statique, pas d'animation continue
  } else {
    start();
  }
});
