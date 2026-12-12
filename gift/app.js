/* =============================================================
   a letter for you
   You should not need to edit this file. Everything personal
   is in config.js.
   ============================================================= */
(function () {
  'use strict';

  var C = window.GIFT || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var root = document.documentElement;
  var body = document.body;

  /* ---------- palettes ------------------------------------- */
  var PALETTES = {
    wine: {
      bg: '#3d1420', bg2: '#4b1a27', paper: '#f4e8d2', paper2: '#e6d3b2',
      ink: '#3a1b26', gold: '#c3a45f', wine: '#5b1b2b', seal: '#6d1226'
    },
    midnight: {
      bg: '#0f1a2b', bg2: '#17243a', paper: '#f3ecdb', paper2: '#e2d6bd',
      ink: '#1b2438', gold: '#c9b07a', wine: '#22304a', seal: '#7a2b3a'
    },
    rose: {
      bg: '#4c1f28', bg2: '#5c2931', paper: '#fbeade', paper2: '#f0d8c6',
      ink: '#43242c', gold: '#d2a98d', wine: '#6d3040', seal: '#8a3040'
    },
    sage: {
      bg: '#28362d', bg2: '#31423a', paper: '#f2eedd', paper2: '#e0d9c2',
      ink: '#2b3a32', gold: '#b8a878', wine: '#3b5145', seal: '#6b3a3a'
    }
  };

  function hexToRgb(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }

  function applyPalette() {
    var name = C.palette || 'wine';
    var p = PALETTES[name] || PALETTES.wine;
    var vars = {
      '--bg': p.bg, '--bg-2': p.bg2, '--paper': p.paper, '--paper-2': p.paper2,
      '--ink': p.ink, '--gold': p.gold, '--gold-2': p.gold, '--wine': p.wine, '--seal': p.seal
    };
    Object.keys(C.theme || {}).forEach(function (k) { vars['--' + k] = C.theme[k]; });
    Object.keys(vars).forEach(function (k) { root.style.setProperty(k, vars[k]); });

    var rgb = hexToRgb(vars['--gold']);
    var a = function (v) { return 'rgba(' + rgb.join(',') + ',' + v + ')'; };
    root.style.setProperty('--gold-12', a(0.12));
    root.style.setProperty('--gold-22', a(0.22));
    root.style.setProperty('--gold-40', a(0.40));
    root.style.setProperty('--gold-70', a(0.70));

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', vars['--bg']);
  }

  /* ---------- text ----------------------------------------- */
  function put(id, value) {
    var el = document.getElementById(id);
    if (el && value != null && value !== '') el.textContent = value;
  }

  function clockTime() {
    var d = new Date();
    var h = d.getHours() % 12 || 12;
    var m = d.getMinutes();
    return h + ':' + (m < 10 ? '0' + m : m);
  }

  function fillText() {
    var n = C.notification || {};
    put('clock', n.time || clockTime());
    put('sender', n.sender || 'a little letter');
    put('msgTitle', n.title);
    put('msgSub', n.subtitle);
    put('msgDomain', n.sender || (location.hostname || '').replace(/^www\./, ''));
    put('eyebrow', C.eyebrow);
    put('name', C.name);
    put('birthday', C.birthday);
    put('prompt', n.prompt);

    var s = C.song || {};
    put('songTitle', s.title);
    put('songLabel', s.label);

    var l = C.letter || {};
    put('letterGreeting', l.greeting);
    put('letterSign', l.signature);
    var lb = document.getElementById('letterBody');
    if (lb) {
      lb.innerHTML = '';
      String(l.body || '').split(/\n{2,}/).forEach(function (para) {
        var p = document.createElement('p');
        p.textContent = para.trim();
        p.style.margin = '0 0 12px';
        lb.appendChild(p);
      });
    }
    put('collageTitle', C.collageTitle);
    document.title = C.name ? 'for ' + C.name : 'a letter for you';
  }

  /* ---------- photos --------------------------------------- */
  var photos = (C.photos || []).filter(Boolean);

  function setImg(img, src, alt) {
    if (!img) return;
    if (src) {
      img.src = src;
      img.alt = alt || '';
      img.addEventListener('error', function () { img.style.background = 'linear-gradient(160deg,#e8d6ba,#d3bd9b)'; });
    } else {
      img.style.background = 'linear-gradient(160deg,#e8d6ba,#d3bd9b)';
    }
  }

  function fillPhotos() {
    setImg(document.getElementById('heroPhotoA'), photos[0], '');
    setImg(document.getElementById('heroPhotoB'), photos[1], '');
    var field = document.getElementById('collageField');
    if (!field) return;
    field.innerHTML = '';
    field.style.setProperty('--n', photos.length || 1);
    photos.forEach(function (src, i) {
      var fig = document.createElement('figure');
      fig.className = 'pol';
      var img = document.createElement('img');
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = 'photo ' + (i + 1);
      img.src = src;
      fig.appendChild(img);
      fig.addEventListener('click', function () { openLightbox(src); });
      field.appendChild(fig);
    });
  }

  /* ---------- lightbox ------------------------------------- */
  function openLightbox(src) {
    var lb = document.getElementById('lightbox');
    var im = document.getElementById('lightboxImg');
    if (!lb || !im) return;
    im.src = src;
    lb.hidden = false;
  }
  function closeLightbox() {
    var lb = document.getElementById('lightbox');
    if (lb) lb.hidden = true;
  }

  /* ---------- the message screen --------------------------- */
  var msg = document.getElementById('msg');
  var hero = document.getElementById('hero');
  var env = document.getElementById('env');
  var note = $('.env__note');
  var opened = false;

  function leaveMessage(then) {
    if (!msg || msg.classList.contains('is-leaving')) return;
    msg.classList.add('is-leaving');
    body.classList.remove('locked');
    window.scrollTo(0, 0);
    setTimeout(function () {
      msg.style.display = 'none';
      if (then) then();
    }, 560);
  }

  function openEnvelope(instant) {
    if (opened || !env) return;
    opened = true;
    env.classList.add('is-opening');
    if (instant) {
      env.classList.add('is-open');
      hero.classList.add('is-open');
      if (note) note.classList.add('is-gone');
      return;
    }
    setTimeout(function () { env.classList.add('is-open'); }, 460);
    setTimeout(function () { if (note) note.classList.add('is-gone'); }, 1650);
    setTimeout(function () { hero.classList.add('is-open'); }, 1750);
  }

  function bindMessage() {
    if (!msg) return;
    var go = function () {
      leaveMessage(function () { if (!opened) openEnvelope(); });
    };
    msg.addEventListener('click', go);
    msg.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
    });
    if (env) {
      env.addEventListener('click', function () { openEnvelope(); });
      env.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnvelope(); }
      });
    }
  }

  /* ---------- the song ------------------------------------- */
  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var m = Math.floor(t / 60);
    var s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' + s : s);
  }

  function bindAudio() {
    var audio = document.getElementById('audio');
    var play = document.getElementById('play');
    var track = document.getElementById('track');
    var fill = document.getElementById('trackFill');
    var thumb = document.getElementById('trackThumb');
    var now = document.getElementById('timeNow');
    var end = document.getElementById('timeEnd');
    var cass = document.getElementById('cassette');
    var noteEl = document.getElementById('songNote');
    var src = (C.song || {}).src;

    if (!audio || !play) return;

    if (!src) {
      if (noteEl) noteEl.hidden = false;
      play.disabled = true;
      return;
    }
    audio.src = src;

    audio.addEventListener('loadedmetadata', function () {
      end.textContent = fmt(audio.duration);
    });
    audio.addEventListener('error', function () {
      if (noteEl) noteEl.hidden = false;
      play.disabled = true;
    });
    audio.addEventListener('timeupdate', function () {
      var d = audio.duration || 0;
      var p = d ? (audio.currentTime / d) * 100 : 0;
      if (fill) fill.style.width = p + '%';
      if (thumb) thumb.style.left = p + '%';
      if (now) now.textContent = fmt(audio.currentTime);
      if (track) track.setAttribute('aria-valuenow', Math.round(p));
    });
    audio.addEventListener('play', function () {
      cass.classList.add('is-playing');
      play.setAttribute('aria-label', 'Pause');
    });
    audio.addEventListener('pause', function () {
      cass.classList.remove('is-playing');
      play.setAttribute('aria-label', 'Play');
    });
    audio.addEventListener('ended', function () {
      cass.classList.remove('is-playing');
    });

    play.addEventListener('click', function () {
      if (audio.paused) {
        var p = audio.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        audio.pause();
      }
    });

    function seek(clientX) {
      var r = track.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
      if (audio.duration) audio.currentTime = p * audio.duration;
    }
    var dragging = false;
    track.addEventListener('pointerdown', function (e) {
      dragging = true;
      track.setPointerCapture(e.pointerId);
      seek(e.clientX);
    });
    track.addEventListener('pointermove', function (e) { if (dragging) seek(e.clientX); });
    track.addEventListener('pointerup', function () { dragging = false; });
    track.addEventListener('keydown', function (e) {
      if (!audio.duration) return;
      if (e.key === 'ArrowRight') audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
      if (e.key === 'ArrowLeft') audio.currentTime = Math.max(0, audio.currentTime - 5);
    });
  }

  /* ---------- hearts --------------------------------------- */
  function burst() {
    var btn = document.getElementById('love');
    if (!btn) return;
    var r = btn.getBoundingClientRect();
    for (var i = 0; i < 9; i++) {
      var s = document.createElement('span');
      s.className = 'heart';
      s.textContent = '♥';
      s.style.left = (r.left + r.width * (0.15 + Math.random() * 0.7)) + 'px';
      s.style.top = (r.top + 6) + 'px';
      s.style.fontSize = (11 + Math.random() * 12) + 'px';
      s.style.setProperty('--r', (Math.random() * 60 - 30) + 'deg');
      s.style.animationDelay = (Math.random() * 0.25) + 's';
      document.body.appendChild(s);
      (function (el) { setTimeout(function () { el.remove(); }, 2200); })(s);
    }
  }

  /* ---------- reveal on scroll ----------------------------- */
  function bindReveal() {
    var items = document.querySelectorAll('.section > *, .foot > *');
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(items, function (el) {
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  /* ---------- video ---------------------------------------- */
  function fillVideo() {
    var v = C.video || {};
    var sec = document.getElementById('video');
    var clip = document.getElementById('clip');
    if (!sec || !clip) return;
    if (!v.src) { sec.hidden = true; return; }
    sec.hidden = false;
    clip.src = v.src;
    var cap = document.getElementById('videoCaption');
    if (cap && v.caption) cap.textContent = v.caption;
  }

  /* ---------- preview states (?view=...) ------------------- */
  function applyViewParam() {
    var view = new URLSearchParams(location.search).get('view');
    if (!view) return;
    if (msg) msg.style.display = 'none';
    body.classList.remove('locked');
    openEnvelope(true);
    if (view === 'envelope') {
      // leave it closed so the envelope screen can be seen on its own
      opened = false;
      env.classList.remove('is-opening', 'is-open');
      hero.classList.remove('is-open');
      if (note) note.classList.remove('is-gone');
      return;
    }
    var target = { hero: 'hero', song: 'song', video: 'video', letter: 'letter', collage: 'collage' }[view];
    if (target && view !== 'hero') {
      var el = document.getElementById(target);
      if (el) setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 60);
    }
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- go ------------------------------------------- */
  applyPalette();
  fillText();
  fillPhotos();
  fillVideo();
  bindMessage();
  bindAudio();
  bindReveal();

  var love = document.getElementById('love');
  if (love) love.addEventListener('click', burst);

  var lb = document.getElementById('lightbox');
  if (lb) lb.addEventListener('click', closeLightbox);

  var again = document.getElementById('again');
  if (again) again.addEventListener('click', function () {
    location.href = location.pathname;
  });

  applyViewParam();
})();
