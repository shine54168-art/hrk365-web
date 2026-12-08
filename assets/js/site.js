/* HRK365 — site behaviour: language, nav, reveal, accordion */
(function () {
  'use strict';

  /* ---- nav: shadow, hide-on-scroll-down, progress bar ---- */
  var nav = document.querySelector('.nav');
  if (nav) {
    var bar = nav.querySelector('.nav__progress');
    var lastY = window.scrollY, ticking = false;
    var onScroll = function () {
      var y = window.scrollY;
      nav.classList.toggle('is-stuck', y > 8);
      var hide = y > lastY && y > 260 && !document.body.classList.contains('menu-open') && !nav.querySelector('.is-open');
      if (Math.abs(y - lastY) > 6) nav.classList.toggle('is-hidden', hide);
      if (y < 120) nav.classList.remove('is-hidden');
      if (bar) {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
      }
      lastY = y; ticking = false;
    };
    onScroll();
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    nav.addEventListener('focusin', function () { nav.classList.remove('is-hidden'); });
  }

  /* ---- mobile menu ---- */
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.mobile a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('menu-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') document.body.classList.remove('menu-open');
  });

  /* ---- mobile accordion ---- */
  document.querySelectorAll('.m-toggle').forEach(function (b) {
    b.addEventListener('click', function () {
      var it = b.closest('.m-item');
      var open = it.classList.toggle('is-open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ---- desktop dropdowns: keyboard support ---- */
  document.querySelectorAll('.has-sub > a').forEach(function (a) {
    a.addEventListener('focus', function () { a.parentNode.classList.add('is-open'); });
    a.parentNode.addEventListener('focusout', function (e) {
      if (!a.parentNode.contains(e.relatedTarget)) a.parentNode.classList.remove('is-open');
    });
  });

  /* ---- accordion ---- */
  document.querySelectorAll('.acc__q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.parentNode;
      var open = item.classList.toggle('is-open');
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ---- reveal on scroll ---- */
  var items = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('revealed'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('revealed'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    var seen = new Map();
    items.forEach(function (el) {
      var p = el.parentNode, n = seen.get(p) || 0;
      seen.set(p, n + 1);
      el.style.transitionDelay = (Math.min(n, 5) * 90) + 'ms';
      io.observe(el);
    });
  }

  /* ---- contact form without a backend: compose an email instead ---- */
  var mailForm = document.querySelector('form[data-mailto]');
  if (mailForm) {
    mailForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(mailForm);
      var get = function (k) { return (d.get(k) || '').toString().trim(); };
      var subject = (get('topic') || 'Enquiry') + ' — ' + (get('company') || get('name') || '');
      var lines = [
        'Name: ' + get('name'),
        'Company: ' + get('company'),
        'Email: ' + get('email'),
        'Phone: ' + get('phone'),
        'Topic: ' + get('topic'),
        '',
        get('message')
      ];
      window.location.href = 'mailto:' + mailForm.dataset.mailto +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\n'));
    });
  }

  /* ---- card spotlight follows the pointer ---- */
  document.querySelectorAll('.card').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---- hero "talent network": copper nodes that link up and lean toward the pointer ---- */
  var cv = document.querySelector('.hero__net');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, nodes = [], mouse = null, raf = 0, visible = true;
    var still = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    var cols = ['184,95,68', '200,127,81', '139,51,64', '227,169,119'];
    var size = function () {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.max(22, Math.min(64, W * H / 15000)));
      nodes = [];
      for (var i = 0; i < n; i++) nodes.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28,
        r: 1.6 + Math.random() * 2.2, c: cols[i % cols.length]
      });
    };
    var draw = function () {
      ctx.clearRect(0, 0, W, H);
      var L = Math.min(150, Math.max(100, W / 9));
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        if (!still) {
          a.x += a.vx; a.y += a.vy;
          if (a.x < -10 || a.x > W + 10) a.vx *= -1;
          if (a.y < -10 || a.y > H + 10) a.vy *= -1;
          if (mouse) {
            var dx = mouse.x - a.x, dy = mouse.y - a.y, d = Math.sqrt(dx * dx + dy * dy);
            if (d < 190 && d > 1) { a.x += dx / d * .55; a.y += dy / d * .55; }
          }
        }
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j], ex = a.x - b.x, ey = a.y - b.y, dd = Math.sqrt(ex * ex + ey * ey);
          if (dd < L) {
            ctx.strokeStyle = 'rgba(' + a.c + ',' + (0.34 * (1 - dd / L)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(' + a.c + ',.85)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.2832); ctx.fill();
      }
    };
    var loop = function () { draw(); raf = (visible && !document.hidden && !still) ? requestAnimationFrame(loop) : 0; };
    var start = function () { if (!raf && !still) raf = requestAnimationFrame(loop); };
    size(); draw();
    var hero = cv.closest('.hero');
    hero.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    hero.addEventListener('pointerleave', function () { mouse = null; });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); draw(); }, 150); });
    document.addEventListener('visibilitychange', start);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); }).observe(hero);
    }
    start();
  }

  /* ---- interactive market map ---- */
  document.querySelectorAll('[data-map]').forEach(function (root) {
    var info = JSON.parse(root.querySelector('[data-map-info]').textContent);
    var panel = root.querySelector('.map__panel');
    var order = Object.keys(info), cur = null, auto = null, touched = false;
    var q = function (sel) { return root.querySelector(sel); };
    var show = function (k) {
      if (!info[k]) return;
      cur = k;
      root.querySelectorAll('[data-m],[data-chip],[data-lbl]').forEach(function (el) {
        var on = (el.getAttribute('data-m') || el.getAttribute('data-chip') || el.getAttribute('data-lbl')) === k;
        el.classList.toggle('is-active', on);
      });
      var d = info[k];
      q('[data-role]').textContent = d.role;
      q('[data-name]').textContent = d.name;
      q('[data-text]').textContent = d.text;
      var m = q('[data-mail]');
      if (d.mail) { m.href = 'mailto:' + d.mail; m.textContent = d.mail; m.style.display = ''; }
      else { m.style.display = 'none'; }
      panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
    };
    var stop = function () { touched = true; if (auto) { clearInterval(auto); auto = null; } };
    root.querySelectorAll('[data-m]').forEach(function (el) {
      var k = el.getAttribute('data-m');
      el.addEventListener('mouseenter', function () { stop(); show(k); });
      el.addEventListener('focus', function () { stop(); show(k); });
      el.addEventListener('click', function () { stop(); show(k); });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stop(); show(k); } });
    });
    root.querySelectorAll('[data-chip]').forEach(function (el) {
      el.addEventListener('click', function () { stop(); show(el.getAttribute('data-chip')); });
    });
    show('taiwan');
    if (!window.matchMedia('(prefers-reduced-motion:reduce)').matches && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting && !touched && !auto) {
          auto = setInterval(function () { show(order[(order.indexOf(cur) + 1) % order.length]); }, 3200);
        } else if (!en[0].isIntersecting && auto) { clearInterval(auto); auto = null; }
      }, { threshold: .4 }).observe(root);
    }
  });

  /* ---- year ---- */
  document.querySelectorAll('.js-year').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();

/* ---- interactive engagement flow (/process/) ---- */
(function () {
  'use strict';
  document.querySelectorAll('.flow').forEach(function (flow) {
    var nodes = Array.prototype.slice.call(flow.querySelectorAll('.flow__node'));
    var cards = Array.prototype.slice.call(flow.querySelectorAll('.flow__card'));
    var fill = flow.querySelector('.flow__fill');
    var track = flow.querySelector('.flow__track');
    var prev = flow.querySelector('.flow__prev');
    var next = flow.querySelector('.flow__next');
    var now = flow.querySelector('.flow__now');
    if (!nodes.length || !cards.length) return;
    var cur = 0;

    function fillTo(i) {
      if (!fill || !track) return;
      var vertical = window.matchMedia('(max-width:860px)').matches;
      var dot = nodes[i].querySelector('.flow__dot');
      var tr = track.getBoundingClientRect();
      var dr = dot.getBoundingClientRect();
      if (vertical) {
        var pctV = ((dr.top + dr.height / 2 - tr.top) / tr.height) * 100;
        fill.style.setProperty('--fillv', Math.max(0, Math.min(100, pctV)) + '%');
      } else {
        var line = flow.querySelector('.flow__line').getBoundingClientRect();
        var pct = ((dr.left + dr.width / 2 - line.left) / line.width) * 100;
        fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
      }
    }

    function go(i, focusCard) {
      cur = Math.max(0, Math.min(nodes.length - 1, i));
      nodes.forEach(function (n, j) {
        n.classList.toggle('is-active', j === cur);
        n.classList.toggle('is-done', j < cur);
        n.setAttribute('aria-selected', j === cur ? 'true' : 'false');
      });
      cards.forEach(function (c, j) { c.hidden = j !== cur; });
      if (now) now.textContent = ('0' + (cur + 1)).slice(-2);
      if (prev) prev.disabled = cur === 0;
      if (next) next.disabled = cur === nodes.length - 1;
      fillTo(cur);
      if (focusCard) cards[cur].focus({ preventScroll: true });
    }

    nodes.forEach(function (n) {
      n.addEventListener('click', function () { go(parseInt(n.dataset.step, 10)); });
    });
    if (prev) prev.addEventListener('click', function () { go(cur - 1); });
    if (next) next.addEventListener('click', function () { go(cur + 1); });
    flow.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(cur + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(cur - 1); }
    });
    window.addEventListener('resize', function () { fillTo(cur); });
    /* first paint after fonts/layout settle */
    setTimeout(function () { go(0); }, 60);
  });
})();

(function () {
  var l = document.querySelector('.lang');
  if (!l) return;
  var b = l.querySelector('.lang__btn');
  function set(o) { l.classList.toggle('is-open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  b.addEventListener('click', function (e) { e.stopPropagation(); set(!l.classList.contains('is-open')); });
  document.addEventListener('click', function (e) { if (!l.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
})();
