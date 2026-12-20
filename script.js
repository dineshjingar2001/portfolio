(function () {
  'use strict';

  var root = document.documentElement;
  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Dark / Light Mode Toggle
     ------------------------------------------------------------------------ */
  var themeToggle = document.getElementById('theme-toggle');

  function getTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
    if (persist) {
      try {
        localStorage.setItem('theme', theme);
      } catch (e) {
        // Ignore storage errors in restricted browsing contexts
      }
    }
  }

  applyTheme(getTheme(), false);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = getTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      if (typeof redrawCanvasIfStatic === 'function') {
        redrawCanvasIfStatic();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  var menuToggle = document.getElementById('menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');

  function setMenuOpen(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileNav.hidden = !open;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 768) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Active Section Highlight & Scroll Reveal
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    root.classList.add('js-ready');
    var revealItems = document.querySelectorAll('.reveal');
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  var navLinks = document.querySelectorAll('.site-nav a');
  var sections = document.querySelectorAll('main section[id]');

  if (navLinks.length && sections.length && 'IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var activeId = entry.target.id;
            navLinks.forEach(function (link) {
              var isMatch = link.getAttribute('href') === '#' + activeId;
              link.classList.toggle('is-active', isMatch);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach(function (sec) {
      navObserver.observe(sec);
    });
  }

  /* ------------------------------------------------------------------------
     4. Subtle Hero Canvas: CO2 & N2 Drifting Between Graphene Oxide Layers
     ------------------------------------------------------------------------ */
  var canvas = document.getElementById('go-canvas');
  var redrawCanvasIfStatic = null;

  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var width = 0;
    var height = 0;
    var dpr = 1;
    var molecules = [];
    var oxideSites = [];
    var rafId = null;
    var heroVisible = true;
    var lastTime = 0;

    function getCanvasPalette() {
      var dark = getTheme() === 'dark';
      return {
        layerLine: dark ? 'rgba(45, 212, 191, 0.24)' : 'rgba(13, 148, 136, 0.22)',
        layerNode: dark ? 'rgba(94, 234, 212, 0.34)' : 'rgba(15, 118, 110, 0.28)',
        oxideBond: dark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(100, 116, 139, 0.26)',
        oxideAtom: dark ? 'rgba(251, 113, 133, 0.55)' : 'rgba(225, 29, 72, 0.45)',
        hydrogenAtom: dark ? 'rgba(241, 245, 249, 0.5)' : 'rgba(100, 116, 139, 0.42)',
        co2Bond: dark ? 'rgba(148, 163, 184, 0.42)' : 'rgba(71, 85, 105, 0.34)',
        co2Carbon: dark ? 'rgba(203, 213, 225, 0.72)' : 'rgba(51, 65, 85, 0.62)',
        co2Oxygen: dark ? 'rgba(251, 113, 133, 0.78)' : 'rgba(225, 29, 72, 0.65)',
        n2Bond: dark ? 'rgba(96, 165, 250, 0.45)' : 'rgba(37, 99, 235, 0.38)',
        n2Atom: dark ? 'rgba(96, 165, 250, 0.76)' : 'rgba(37, 99, 235, 0.62)'
      };
    }

    function getLayerBounds() {
      var narrow = width < 640;
      var topY = height * (narrow ? 0.065 : 0.11);
      var bottomY = height * (narrow ? 0.935 : 0.89);
      return {
        topY: topY,
        bottomY: bottomY,
        channelTop: topY + 32,
        channelBottom: bottomY - 32
      };
    }

    function initScene() {
      var rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(300, Math.floor(rect.width));
      height = Math.max(360, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var bounds = getLayerBounds();
      var channelTop = bounds.channelTop;
      var channelBottom = bounds.channelBottom;

      // Oxygen functional groups attached to top & bottom GO layers
      oxideSites = [];
      var spacing = 44;
      var cols = Math.ceil(width / spacing) + 2;
      for (var i = 0; i < cols; i++) {
        if ((i * 7 + 3) % 4 === 0) {
          oxideSites.push({
            x: i * spacing + 14,
            layer: 'top',
            isHydroxyl: i % 2 === 0,
            phase: i * 0.9
          });
        }
        if ((i * 5 + 1) % 4 === 0) {
          oxideSites.push({
            x: i * spacing + 28,
            layer: 'bottom',
            isHydroxyl: i % 3 !== 0,
            phase: i * 1.15
          });
        }
      }

      // Create CO2 and N2 molecules drifting in the interlayer space
      var targetCount = Math.max(14, Math.min(28, Math.round(width / 52)));
      molecules = [];
      for (var m = 0; m < targetCount; m++) {
        var isCO2 = m % 2 === 0;
        var yNorm = 0.08 + ((m * 0.381966) % 0.84); // Golden-ratio vertical spread
        molecules.push({
          type: isCO2 ? 'CO2' : 'N2',
          x: ((m + 0.5) / targetCount) * (width + 80) - 40,
          y: channelTop + yNorm * (channelBottom - channelTop),
          vx: isCO2 ? (14 + (m % 5) * 2.8) : (20 + (m % 5) * 3.6),
          vyAmp: isCO2 ? 6.5 : 4.5,
          vyFreq: 0.45 + (m % 4) * 0.18,
          phase: m * 1.37,
          angle: (m * 0.72) % (Math.PI * 2),
          vAngle: ((m % 2 === 0 ? 1 : -1) * (0.18 + (m % 3) * 0.09)),
          scale: 0.88 + (m % 3) * 0.14
        });
      }
    }

    function drawGrapheneLayer(yCenter, isTop, time, palette) {
      var hexStep = 28;
      var amp = 7;
      var count = Math.ceil(width / hexStep) + 3;

      ctx.save();
      ctx.strokeStyle = palette.layerLine;
      ctx.fillStyle = palette.layerNode;
      ctx.lineWidth = 1.2;

      // Subtle double-row carbon honeycomb edge view
      for (var row = 0; row < 2; row++) {
        var rowOffset = row === 0 ? -amp * 0.9 : amp * 0.9;
        ctx.beginPath();
        for (var i = -1; i <= count; i++) {
          var x = i * hexStep;
          var zig = (i % 2 === 0 ? -1 : 1) * (amp * 0.55);
          var y = yCenter + rowOffset + zig;
          if (i === -1) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();

        // Carbon nodes
        for (var j = 0; j <= count; j++) {
          var nx = j * hexStep;
          var nzig = (j % 2 === 0 ? -1 : 1) * (amp * 0.55);
          var ny = yCenter + rowOffset + nzig;
          ctx.beginPath();
          ctx.arc(nx, ny, 2, 0, Math.PI * 2);
          ctx.fill();

          // Cross-rungs forming hexagonal cells
          if (row === 0 && j % 2 === 0) {
            ctx.beginPath();
            ctx.moveTo(nx, ny);
            ctx.lineTo(nx, yCenter + amp * 0.9 + nzig);
            ctx.stroke();
          }
        }
      }

      // Draw protruding oxygen / hydroxyl functional groups on the inner face
      var dir = isTop ? 1 : -1;
      for (var k = 0; k < oxideSites.length; k++) {
        var site = oxideSites[k];
        if ((isTop && site.layer !== 'top') || (!isTop && site.layer !== 'bottom')) {
          continue;
        }
        var sway = Math.sin(time * 0.9 + site.phase) * 1.6;
        var baseY = yCenter + dir * (amp * 1.25);
        var ox = site.x + sway;
        var oy = baseY + dir * 13;

        ctx.strokeStyle = palette.oxideBond;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(site.x, baseY);
        ctx.lineTo(ox, oy);
        ctx.stroke();

        ctx.fillStyle = palette.oxideAtom;
        ctx.beginPath();
        ctx.arc(ox, oy, 3.2, 0, Math.PI * 2);
        ctx.fill();

        if (site.isHydroxyl) {
          var hx = ox + 5.5;
          var hy = oy + dir * 4.5;
          ctx.strokeStyle = palette.oxideBond;
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(hx, hy);
          ctx.stroke();

          ctx.fillStyle = palette.hydrogenAtom;
          ctx.beginPath();
          ctx.arc(hx, hy, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }

    function drawMolecule(mol, palette) {
      ctx.save();
      ctx.translate(mol.x, mol.y);
      ctx.rotate(mol.angle);
      ctx.scale(mol.scale, mol.scale);

      if (mol.type === 'CO2') {
        // Linear O=C=O
        ctx.strokeStyle = palette.co2Bond;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-11, -1.1);
        ctx.lineTo(11, -1.1);
        ctx.moveTo(-11, 1.1);
        ctx.lineTo(11, 1.1);
        ctx.stroke();

        ctx.fillStyle = palette.co2Oxygen;
        ctx.beginPath();
        ctx.arc(-11, 0, 3.4, 0, Math.PI * 2);
        ctx.arc(11, 0, 3.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = palette.co2Carbon;
        ctx.beginPath();
        ctx.arc(0, 0, 4.1, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Diatomic N2
        ctx.strokeStyle = palette.n2Bond;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-5.5, 0);
        ctx.lineTo(5.5, 0);
        ctx.stroke();

        ctx.fillStyle = palette.n2Atom;
        ctx.beginPath();
        ctx.arc(-5.5, 0, 3.4, 0, Math.PI * 2);
        ctx.arc(5.5, 0, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    function renderFrame(dt, elapsedSec) {
      var palette = getCanvasPalette();
      ctx.clearRect(0, 0, width, height);

      var bounds = getLayerBounds();
      var topY = bounds.topY;
      var bottomY = bounds.bottomY;
      var channelTop = bounds.channelTop;
      var channelBottom = bounds.channelBottom;

      drawGrapheneLayer(topY, true, elapsedSec, palette);
      drawGrapheneLayer(bottomY, false, elapsedSec, palette);

      for (var i = 0; i < molecules.length; i++) {
        var mol = molecules[i];
        if (dt > 0) {
          mol.x += mol.vx * dt;
          mol.y += Math.sin(elapsedSec * mol.vyFreq + mol.phase) * mol.vyAmp * dt;
          mol.angle += mol.vAngle * dt;

          if (mol.x > width + 36) {
            mol.x = -36;
          }
          if (mol.y < channelTop) {
            mol.y = channelTop + 2;
          } else if (mol.y > channelBottom) {
            mol.y = channelBottom - 2;
          }
        }
        drawMolecule(mol, palette);
      }
    }

    function tick(timestamp) {
      if (!heroVisible || document.hidden) {
        rafId = null;
        return;
      }
      if (!lastTime) lastTime = timestamp;
      var dt = Math.min((timestamp - lastTime) / 1000, 0.05);
      lastTime = timestamp;

      renderFrame(dt, timestamp / 1000);
      rafId = window.requestAnimationFrame(tick);
    }

    function startAnimation() {
      if (prefersReducedMotion) {
        renderFrame(0, 1.2);
        return;
      }
      if (!rafId && heroVisible && !document.hidden) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    }

    redrawCanvasIfStatic = function () {
      if (prefersReducedMotion) {
        renderFrame(0, 1.2);
      }
    };

    initScene();
    startAnimation();

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        initScene();
        if (prefersReducedMotion) {
          renderFrame(0, 1.2);
        }
      }, 150);
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        startAnimation();
      }
    });

    if ('IntersectionObserver' in window) {
      var heroEl = document.getElementById('top');
      if (heroEl) {
        var heroObserver = new IntersectionObserver(
          function (entries) {
            heroVisible = entries[0] ? entries[0].isIntersecting : true;
            if (heroVisible) {
              startAnimation();
            }
          },
          { threshold: 0.01 }
        );
        heroObserver.observe(heroEl);
      }
    }
  }
})();
