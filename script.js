
/* ══════════════════════════════════════════════════════════
   CONFIG — edit these values
   ══════════════════════════════════════════════════════════ */
var WEDDING = {
  couple: 'Harsh & Ayushi',
  /* Wedding ceremony: 26 January 2027, 09:00 AM IST (UTC+05:30) */
  target: new Date('2027-01-26T09:00:00+05:30'),
  hashtag: '#HarshWedsAyushi'
};

/* ─────────── Icons ─────────── */
function drawIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}
drawIcons();
document.addEventListener('DOMContentLoaded', drawIcons);
document.addEventListener('alpine:initialized', function () { setTimeout(drawIcons, 50); });

/* ─────────── Reveal on scroll ─────────── */
function initReveal() {
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(items, function (el) { el.classList.add('is-visible'); });
    return;
  }
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  Array.prototype.forEach.call(items, function (el) { obs.observe(el); });
}
function revealHero() {
  var heroItems = document.querySelectorAll('#hero .reveal');
  Array.prototype.forEach.call(heroItems, function (el) { el.classList.add('is-visible'); });
}
initReveal();

/* ─────────── Background music ─────────── */
var startMusic = function () {};
(function () {
  var audio = document.getElementById('bg-audio');
  var toggle = document.getElementById('music-toggle');
  var ring = document.getElementById('music-ring');
  var playing = false;
  var pending = false;
  var resumeWhenForeground = false;
  var musicTracks = [
    'American Authors - Best Day Of My Life (Lyrics).mp3',
    'Lyrical Dupatta Tera Nau Rang Da Partner Salman Khan, Govinda, Katrina, Lara Dutta.mp3',
    'Maahi Ve Full Video - Kal Ho Naa Ho Shah Rukh Khan Saif Ali Preity Udit Narayan Karan J.mp3',
    'Tenu Leke (Full Song) Salaam-E-Ishq Salman Khan, Rimi Sen, Priyanka Chopra.mp3'
  ];

  function chooseTrackForThisLoad() {
    var previousIndex = -1;
    try {
      var storedIndex = localStorage.getItem('wedding-invitation-track-index');
      if (storedIndex !== null) previousIndex = parseInt(storedIndex, 10);
    }
    catch (error) { /* Storage can be unavailable in private browsing. */ }

    if (!Number.isInteger(previousIndex) || previousIndex < -1 || previousIndex >= musicTracks.length) {
      previousIndex = -1;
    }
    var nextIndex = (previousIndex + 1) % musicTracks.length;
    audio.setAttribute('src', encodeURI(musicTracks[nextIndex]));
    try { localStorage.setItem('wedding-invitation-track-index', String(nextIndex)); }
    catch (error) { /* The rotation still works for this page load. */ }
  }

  function hasSource() {
    return !!(audio.getAttribute('src') || '').trim();
  }

  function setIcon(name) {
    var glyph = toggle.querySelector('i, svg');
    if (glyph) {
      glyph.outerHTML = '<i data-lucide="' + name + '" class="w-[18px] h-[18px]"></i>';
      drawIcons();
    }
  }

  function updatePlayingUI(isPlaying) {
    playing = isPlaying;
    if (isPlaying) {
      ring.className = 'absolute inset-0 rounded-full border border-gold-500/70 animate-ping';
      setIcon('volume-2');
    } else {
      ring.className = 'absolute inset-0 rounded-full border border-gold-500/0 transition-all duration-500';
      setIcon('music');
    }
  }

  function removeGestureFallback() {
    document.removeEventListener('pointerdown', retryOnGesture);
    document.removeEventListener('touchstart', retryOnGesture);
    document.removeEventListener('keydown', retryOnGesture);
    document.removeEventListener('wheel', retryOnGesture);
  }

  function retryOnGesture(event) {
    if (document.hidden) return;
    if (event.target && event.target.closest && event.target.closest('#music-toggle')) return;
    if ((!playing && !pending) || resumeWhenForeground) { play(); }
  }

  function play() {
    if (!hasSource()) return;
    if (document.hidden) {
      resumeWhenForeground = true;
      return;
    }
    if (playing || pending) return;
    audio.volume = 0.35;
    var p;
    try { p = audio.play(); }
    catch (error) { updatePlayingUI(false); return; }
    if (p && typeof p.then === 'function') {
      pending = true;
      p.then(function () {
        pending = false;
        if (audio.paused || document.hidden) {
          updatePlayingUI(false);
          if (resumeWhenForeground) installGestureFallback();
          return;
        }
        resumeWhenForeground = false;
        updatePlayingUI(true);
        removeGestureFallback();
      }).catch(function () {
        pending = false;
        updatePlayingUI(false);
        if (resumeWhenForeground) installGestureFallback();
      });
      return;
    }
    resumeWhenForeground = false;
    updatePlayingUI(true);
    removeGestureFallback();
  }

  function pause() {
    audio.pause();
    pending = false;
    updatePlayingUI(false);
  }

  function pauseForBackground() {
    resumeWhenForeground = resumeWhenForeground || playing || pending || !audio.paused;
    if (resumeWhenForeground) pause();
  }

  function resumeInForeground() {
    if (!resumeWhenForeground || document.hidden) return;
    play();
  }

  function installGestureFallback() {
    document.addEventListener('pointerdown', retryOnGesture, { passive: true });
    document.addEventListener('touchstart', retryOnGesture, { passive: true });
    document.addEventListener('keydown', retryOnGesture);
    document.addEventListener('wheel', retryOnGesture, { passive: true });
  }

  toggle.addEventListener('click', function () {
    resumeWhenForeground = false;
    if (!hasSource()) {
      toggle.setAttribute('title', 'Add a music file to the <audio> src to enable sound');
      toggle.classList.add('ring-1', 'ring-gold-500/60');
      setTimeout(function () { toggle.classList.remove('ring-1', 'ring-gold-500/60'); }, 1500);
      return;
    }
    if (playing || pending) { pause(); } else { play(); }
  });

  installGestureFallback();
  chooseTrackForThisLoad();
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pauseForBackground();
    else resumeInForeground();
  });
  window.addEventListener('pageshow', resumeInForeground);
  startMusic = function () { if (hasSource()) { play(); } };
  startMusic();
})();

/* ─────────── Full-page letter intro ───────────
   Scroll lifts the full-screen envelope's upper flap, then draws out the letter.
   The sequence reverses naturally when a guest scrolls back up.             */
(function () {
  var intro = document.getElementById('intro');
  var letterIntro = document.getElementById('letter-intro');
  var envelopeFlap = document.getElementById('envelope-flap');
  var envelopeFront = document.getElementById('envelope-front');
  var letterCard = document.getElementById('letter-card');
  var letterMonogram = document.getElementById('letter-monogram');
  var openButton = document.getElementById('open-letter');
  var hint = document.getElementById('scroll-hint');
  var heroInner = document.getElementById("hero-inner");
  var veil = document.getElementById("reveal-veil");
  var nav = document.getElementById('topnav');
  var bar = document.getElementById('progress');
  if (!intro || !letterIntro || !envelopeFlap || !letterCard) { return; }

  /* The hero's staged reveal: each half arrives from its own side, then the
     rule and countdown rise. Safe to drive from scroll — the hero is pinned
     while this runs, so these transforms are the only motion involved and
     cannot lag behind a scroll they are trying to cancel. */
  var harsh = document.getElementById('hero-harsh');
  var ayushi = document.getElementById('hero-ayushi');
  var heroAmp = document.getElementById('hero-amp');
  var heroRule = document.getElementById('hero-rule');
  var heroCd = document.getElementById('hero-cd');

  var ANIM_SPAN = 0.60; /* more runway gives the flap and letter reveal a slower, gentler pace */
  var HERO_FROM = 0.84; /* hero starts this small and grows to 1 */
  var SLIDE = 70;       /* px each portrait travels in from its side */

  var heroShown = false;
  var queued = false;
  var isOpen = false;

  nav.classList.add('nav-hidden');
  if (bar) { bar.classList.add('nav-hidden'); }

  /* The envelope should always be closed on arrival, so suppress the browser's
     scroll restoration on reload — unless the guest came in on a deep link
     such as #schedule, which we honour. */
  if (!window.location.hash) {
    if ('scrollRestoration' in history) { history.scrollRestoration = 'manual'; }
    window.scrollTo(0, 0);
    window.addEventListener('load', function () { window.scrollTo(0, 0); });
  }

  function clamp(v, min, max) { return v < min ? min : (v > max ? max : v); }
  /* Normalised progress of one phase within the overall sequence */
  function phase(p, from, to) { return clamp((p - from) / (to - from), 0, 1); }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  /* Scroll offset at which the letter entrance is fully open */
  function openedAt() {
    return (intro.offsetHeight - window.innerHeight) * ANIM_SPAN;
  }

  function render() {
    queued = false;

    var span = openedAt();
    var p = span > 0 ? clamp(window.scrollY / span, 0, 1) : 1;

    /* 1 — hinge the full-width upper flap open */
    var flapProgress = easeInOut(phase(p, 0.02, 0.62));
    envelopeFlap.style.transform = 'rotateX(' + (-180 * flapProgress).toFixed(1) + 'deg)';

    /* 2 — bring the letter up from the envelope pocket */
    var sheetProgress = easeInOut(phase(p, 0.3, 0.88));
    letterCard.style.transform = 'translateY(' + (6 - 20 * sheetProgress).toFixed(1) + '%) scale(' + (0.98 + 0.02 * sheetProgress).toFixed(3) + ')';
    letterCard.style.opacity = String(phase(p, 0.22, 0.48));
    if (sheetProgress > 0.42) { letterCard.style.zIndex = '6'; }
    else { letterCard.style.zIndex = '2'; }
    if (letterMonogram) {
      var monogramProgress = easeInOut(phase(p, 0.02, 0.32));
      var monogramScale = 1 + 1.6 * monogramProgress;
      var monogramLift = 180 * monogramProgress;
      letterMonogram.style.opacity = (1 - monogramProgress).toFixed(3);
      letterMonogram.style.transform = 'translate(-50%,calc(-50% - ' + monogramLift.toFixed(1) + 'px)) scale(' + monogramScale.toFixed(3) + ')';
    }
    if (envelopeFront) { envelopeFront.style.opacity = String(1 - 0.28 * sheetProgress); }
    letterIntro.style.opacity = String(1 - phase(p, 0.9, 1));

    /* 4 — the hero comes forward as the letter reveals it */
    var hp = easeInOut(phase(p, 0.1, 1));
    heroInner.style.transform = 'scale(' + (HERO_FROM + (1 - HERO_FROM) * hp) + ')';
    veil.style.opacity = String(1 - phase(p, 0.2, 0.95));

    hint.style.opacity = String(1 - phase(p, 0, 0.16));

    /* Once open, drop the overlay out of the paint path entirely */
    if (p >= 1 && !isOpen) { isOpen = true; letterIntro.classList.add('letter-open'); }
    else if (p < 1 && isOpen) { isOpen = false; letterIntro.classList.remove('letter-open'); }

    if (p > 0.78) {
      nav.classList.remove('nav-hidden');
      if (bar) { bar.classList.remove('nav-hidden'); }
    } else {
      nav.classList.add('nav-hidden');
      if (bar) { bar.classList.add('nav-hidden'); }
    }

    /* 5 — the hero introduces itself, one half at a time.
       `t` runs 0 → 1 across the whole time the hero is pinned, and `cover` is
       the point where the next card starts sliding over it. Expressing the
       stages as fractions of `cover` keeps them in order at every runway
       length, so the countdown always lands before the scratch card arrives. */
    var span = intro.offsetHeight - window.innerHeight;
    var t = span > 0 ? clamp(window.scrollY / span, 0, 1) : 1;
    var cover = span > 0 ? 1 - window.innerHeight / span : 1;
    var stage = function (from, to) {
      return easeInOut(phase(t, from * cover, to * cover));
    };

    /* Starts at 0.50 of `cover`, which is comfortably past ANIM_SPAN — no half
       of the couple should begin arriving while the envelope still hides them. */
    var pHarsh = stage(0.50, 0.67);
    var pAyushi = stage(0.67, 0.83);
    var pRest = stage(0.84, 0.98);

    if (harsh) {
      harsh.style.opacity = pHarsh.toFixed(3);
      harsh.style.transform = 'translate3d(' + (-SLIDE * (1 - pHarsh)).toFixed(1) + 'px,0,0)';
    }
    if (ayushi) {
      ayushi.style.opacity = pAyushi.toFixed(3);
      ayushi.style.transform = 'translate3d(' + (SLIDE * (1 - pAyushi)).toFixed(1) + 'px,0,0)';
    }
    /* The ampersand only means anything once there are two people to join, so
       it waits for Ayushi to land rather than hanging in an empty hero. */
    if (heroAmp) {
      var pAmp = stage(0.80, 0.91);
      heroAmp.style.opacity = pAmp.toFixed(3);
      heroAmp.style.transform = 'scale(' + (0.7 + 0.3 * pAmp).toFixed(3) + ')';
    }

    if (heroRule) { heroRule.style.opacity = pRest.toFixed(3); }
    if (heroCd) {
      heroCd.style.opacity = pRest.toFixed(3);
      heroCd.style.transform = 'translate3d(0,' + (26 * (1 - pRest)).toFixed(1) + 'px,0)';
    }

    if (!heroShown && p > 0.55) { heroShown = true; revealHero(); }
  }

  function onScroll() {
    if (!queued) { queued = true; window.requestAnimationFrame(render); }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('orientationchange', onScroll);
  render();

  /* The opening prompt also works as a tap target on touch screens. */
  function enterSite() {
    window.scrollTo({ top: Math.ceil(openedAt()) + 2, behavior: 'smooth' });
  }
  if (openButton) { openButton.addEventListener('click', enterSite); }

  /* Let other scripts (the nav logo link) jump straight to the open state */
  window.__introOpenedAt = openedAt;
})();

/* ─────────── Scratch to reveal the date ───────────
   The date is real text in the DOM underneath; the canvas on top is only a
   foil, marked aria-hidden, so screen readers and anyone who never scratches
   still get the information. Erasing uses destination-out compositing, and the
   foil clears itself once enough of it is gone.                              */
(function () {
  var wrap = document.getElementById('scratch-wrap');
  var canvas = document.getElementById('scratch-canvas');
  var button = document.getElementById('scratch-reveal');
  var done = document.getElementById('scratch-done');
  var sparkles = document.getElementById('date-sparkles');
  if (!wrap || !canvas || !canvas.getContext) { return; }

  var ctx = canvas.getContext('2d', { willReadFrequently: true });
  var revealed = false;
  var drawing = false;
  var last = null;
  var sinceCheck = 0;
  var RADIUS = 26;

  function paintFoil() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = wrap.clientWidth;
    var h = wrap.clientHeight;
    if (!w || !h) { return; }

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);

    var g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#9c6f52');
    g.addColorStop(0.24, '#d8a5a2');
    g.addColorStop(0.48, '#fff0d7');
    g.addColorStop(0.72, '#c99a50');
    g.addColorStop(1, '#9c6f52');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    /* brushed-foil striping */
    ctx.strokeStyle = 'rgba(255,255,255,.10)';
    ctx.lineWidth = 1;
    for (var x = -h; x < w; x += 7) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(8,40,29,.72)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var label = Math.round(Math.min(13, Math.max(10, w * 0.028)));
    ctx.font = '300 ' + label + 'px Jost, system-ui, sans-serif';
    ctx.letterSpacing = '4px';
    ctx.fillText('SWIPE TO REVEAL', w / 2, h / 2 - label);
    ctx.font = '300 ' + Math.round(label * 0.85) + 'px Jost, system-ui, sans-serif';
    ctx.fillText('◆ ◆ ◆', w / 2, h / 2 + label * 1.4);
  }

  function pointFromEvent(e) {
    var r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function erase(from, to) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = RADIUS * 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(to.x, to.y, RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }

  /* Sampled rather than exhaustive — every 16th pixel is plenty to know when
     roughly half the foil is gone, and it keeps the check off the hot path. */
  function clearedFraction() {
    var data;
    try { data = ctx.getImageData(0, 0, canvas.width, canvas.height).data; }
    catch (err) { return 0; }
    var gone = 0, total = 0;
    for (var i = 3; i < data.length; i += 4 * 16) {
      if (data[i] < 24) { gone++; }
      total++;
    }
    return total ? gone / total : 0;
  }

  function reveal() {
    if (revealed) { return; }
    revealed = true;
    canvas.classList.add('cleared');
    wrap.classList.add('revealed');
    if (done) { done.classList.add('shown'); }
    if (button) {
      button.textContent = 'Revealed with love';
      button.disabled = true;
    }
    if (sparkles && !sparkles.childElementCount) {
      var colors = ['#C9A227', '#E9C7C2', '#F4E9CE', '#D88D97'];
      for (var i = 0; i < 24; i++) {
        var particle = document.createElement('span');
        var angle = (Math.PI * 2 * i) / 24;
        var distance = 52 + (i % 4) * 18;
        particle.className = 'date-sparkle';
        particle.textContent = i % 3 === 0 ? '✧' : '✦';
        particle.style.setProperty('--sparkle-x', (Math.cos(angle) * distance) + 'px');
        particle.style.setProperty('--sparkle-y', (Math.sin(angle) * distance * .68) + 'px');
        particle.style.setProperty('--sparkle-color', colors[i % colors.length]);
        particle.style.setProperty('--sparkle-size', (12 + (i % 4) * 5) + 'px');
        particle.style.setProperty('--sparkle-delay', ((i % 6) * 22) + 'ms');
        sparkles.appendChild(particle);
      }
    }
  }

  function start(e) {
    if (revealed) { return; }
    drawing = true;
    last = pointFromEvent(e);
    erase(last, last);
    if (canvas.setPointerCapture && e.pointerId !== undefined) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
    e.preventDefault();
  }

  function move(e) {
    if (!drawing || revealed) { return; }
    var p = pointFromEvent(e);
    erase(last, p);
    last = p;
    e.preventDefault();

    if (++sinceCheck >= 8) {
      sinceCheck = 0;
      if (clearedFraction() > 0.45) { reveal(); }
    }
  }

  function stop() {
    if (!drawing) { return; }
    drawing = false;
    if (!revealed && clearedFraction() > 0.4) { reveal(); }
  }

  canvas.addEventListener('pointerdown', start);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);
  canvas.addEventListener('pointerleave', stop);
  if (button) { button.addEventListener('click', reveal); }

  /* Paint whenever the box actually has a size. At parse time it has none, and
     it changes again when the fonts land and on resize — so watch the box
     rather than guessing the moment. Never repaint a card already scratched. */
  var painted = { w: 0, h: 0 };
  function repaintIfResized() {
    if (revealed) { return; }
    var w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) { return; }
    if (w === painted.w && h === painted.h) { return; }
    painted.w = w; painted.h = h;
    paintFoil();
  }

  repaintIfResized();
  if (window.ResizeObserver) { new ResizeObserver(repaintIfResized).observe(wrap); }
  window.addEventListener('resize', repaintIfResized);
  window.addEventListener('orientationchange', repaintIfResized);
  window.addEventListener('load', repaintIfResized);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { painted.w = 0; repaintIfResized(); });
  }
  /* Belt and braces: the box has no size at parse time, and a ResizeObserver
     needs the rendering pipeline to be running to deliver anything. These
     retries stop as soon as the foil is on. */
  [120, 400, 1000, 2200].forEach(function (ms) {
    setTimeout(function () { if (!painted.w) { repaintIfResized(); } }, ms);
  });
})();

/* ─────────── Countdown ─────────── */
(function () {
  var wrap = document.getElementById('countdown');
  var note = document.getElementById('cd-note');
  var heroCountdown = document.getElementById('hero-cd');
  if (!wrap) { return; }

  var units = [
    { key: 'days',  label: 'Days' },
    { key: 'hours', label: 'Hours' },
    { key: 'mins',  label: 'Minutes' },
    { key: 'secs',  label: 'Seconds' }
  ];

  wrap.innerHTML = units.map(function (u) {
    return '<div class="cd-box glass rounded-sm px-2.5 sm:px-5 py-4 sm:py-5">' +
             '<div class="cd-num font-serif text-3xl sm:text-5xl text-gold-100" data-cd="' + u.key + '">--</div>' +
             '<div class="mt-1.5 font-sans text-[.5rem] sm:text-[.58rem] tracking-[.24em] uppercase text-gold-200/60">' + u.label + '</div>' +
           '</div>';
  }).join('');

  var cells = {};
  units.forEach(function (u) { cells[u.key] = wrap.querySelector('[data-cd="' + u.key + '"]'); });

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  var timer = setInterval(tick, 1000);

  function tick() {
    var diff = WEDDING.target.getTime() - Date.now();

    if (diff <= 0) {
      wrap.innerHTML = '<div class="countdown-finished">It’s the day!</div>';
      if (heroCountdown) {
        heroCountdown.classList.add('is-complete');
        var label = heroCountdown.querySelector('.hero-cd-label');
        if (label) { label.textContent = 'The celebration starts today'; }
      }
      if (note) { note.innerHTML = '<span class="couple-names">Harsh &amp; Ayushi</span> are getting married today!'; }
      clearInterval(timer);
      return;
    }

    var s = Math.floor(diff / 1000);
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600);
    var m = Math.floor((s % 3600) / 60);

    cells.days.textContent = d < 100 ? pad(d) : String(d);
    cells.hours.textContent = pad(h);
    cells.mins.textContent = pad(m);
    cells.secs.textContent = pad(s % 60);

    note.textContent = d > 1
      ? d + ' days until we say "I do"'
      : 'Almost time — the celebrations begin!';
  }

  tick();
})();

/* ─────────── Card deck: each card recedes as the next covers it ───────────
   Coverage is measured from the NEXT card's top edge: 0 while it is still
   below the fold, 1 once it has fully covered this one. The covered card
   scales back and dims, so the stack reads as depth rather than a swap.
   The active card (coverage 0) is left with no transform at all, so it never
   becomes a containing block for the fixed modals inside it.               */
(function () {
  var deck = document.getElementById('deck');
  if (!deck) { return; }

  var cards = Array.prototype.slice.call(deck.querySelectorAll('.card'));
  var dims = cards.map(function (card) {
    var d = document.createElement('div');
    d.className = 'card-dim';
    card.appendChild(d);
    return d;
  });

  var slots = cards.map(function (c) { return c.parentElement; });
  var queued = false;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Document-space top of each slot. Cached, because reading offsetTop inside
     the scroll loop — after having just written transforms — forces a synchronous
     layout on every card, every frame. That thrash is what makes the stack
     stutter. Re-measured only when the layout can actually have changed. */
  var tops = [];
  function measure() {
    var deckTop = deck.offsetTop;
    var vh = window.innerHeight;
    for (var i = 0; i < slots.length; i++) {
      tops[i] = deckTop + slots[i].offsetTop;
      /* Sticky offset per card: 0 for anything that fits the screen, negative
         for anything taller, so a tall card scrolls fully past before it pins
         with its bottom at the foot of the viewport. CSS alone cannot express
         this — `top` percentages resolve against the containing block, not the
         element — so it is computed here and set once per layout. */
      var over = vh - cards[i].offsetHeight;
      cards[i].style.top = (over < 0 ? Math.round(over) : 0) + 'px';
    }
  }

  /* Promote a card to its own layer only while it is actually moving, then let
     it go. Left on permanently, will-change would make every card a containing
     block and break the fixed modals inside them. */
  var promoted = [];
  function promote(i, on) {
    if (promoted[i] === on) { return; }
    promoted[i] = on;
    cards[i].style.willChange = on ? 'transform, opacity' : '';
  }

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function smoothstep(t) { return t * t * (3 - 2 * t); }

  function render() {
    queued = false;
    var vh = window.innerHeight;
    var scrolled = window.scrollY;

    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];

      /* Where this card's top edge WOULD be with no transform applied. Derived
         from the cached offsets rather than getBoundingClientRect, which would
         include the transform we are about to overwrite and feed the animation
         back into itself. */
      var natural = tops[i] - scrolled;

      /* How far this card has arrived: 0 while its top is still a screen away,
         1 once it has reached the top of the viewport. */
      var rawEntry = i === 0 ? 1 : 1 - natural / vh;
      var rawCov = (i + 1 < cards.length) ? 1 - (tops[i + 1] - scrolled) / vh : 0;
      var entry = clamp01(rawEntry);
      var cov = clamp01(rawCov);

      /* Promote once, just before the card starts arriving, and let go only
         once the next card has fully covered it — never in between.
         A tall card keeps scrolling through itself long after its entry
         finishes (the schedule runs on for another 1100px on a phone), so
         toggling will-change on arrival-then-rest tore its layer down and
         rebuilt it mid-scroll. That is a full re-raster of the heaviest card
         on the page, twice, right around its transition. */
      var inPlay = rawEntry > -0.35 && rawCov < 1.35;

      if (entry <= 0) {
        /* Still below the fold and not yet arriving. Leave it completely
           untouched — transforming and promoting every card that has not shown
           up yet leaves a stack of full-screen compositor layers being blended
           on every frame, which is what makes the scroll stutter. */
        promote(i, inPlay);
        card.style.transform = "";
        card.style.opacity = "";
        card.style.pointerEvents = "";
        dims[i].style.opacity = "0";
        continue;
      }

      if (entry < 1) {
        /* Arriving: grow forward out of the depth and fade in.
           Deliberately NOT translated. Its position comes from the browser's
           own scrolling and sticky handling, which is driven by the compositor
           and never lags. Holding it in place with a scroll-derived translate
           means the transform lands a frame after the scroll it is meant to
           cancel, and the card visibly shudders by the scroll delta on every
           frame — the faster the scroll, the worse the judder. Scale and
           opacity can lag a frame without anyone seeing it; position cannot. */
        var e = smoothstep(entry);
        promote(i, true);
        /* Opacity finishes ahead of the movement: the card is solid for the
           last quarter of its arrival, so the one behind stops showing through
           well before the motion settles. The scale keeps running to the end. */
        card.style.opacity = Math.min(1, e / 0.72).toFixed(3);
        card.style.transform = reduced ? '' : 'scale(' + (0.82 + 0.18 * e).toFixed(4) + ')';
        dims[i].style.opacity = '0';
        /* Semi-transparent but overlapping the card beneath, so it must not
           swallow clicks meant for it. */
        card.style.pointerEvents = 'none';
        continue;
      }

      card.style.opacity = '';
      card.style.pointerEvents = '';

      if (cov === 0) {
        /* Front of the stack — no transform and no will-change at all, so it
           never becomes a containing block for the fixed modals inside it. */
        promote(i, inPlay);
        card.style.transform = "";
        dims[i].style.opacity = "0";
        continue;
      }

      /* Being covered: settle back into the stack. Once fully covered it stops
         moving, so it does not need a compositor layer any more — only cards
         actually in motion stay promoted. */
      var c = smoothstep(cov);
      promote(i, inPlay);
      card.style.transform = reduced ? '' : 'scale(' + (1 - 0.06 * c).toFixed(4) + ')';
      dims[i].style.opacity = (0.6 * c).toFixed(3);
    }
  }

  function onScroll() {
    if (!queued) { queued = true; window.requestAnimationFrame(render); }
  }

  function remeasure() { measure(); onScroll(); }

  measure();
  render();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', remeasure);
  window.addEventListener('orientationchange', remeasure);
  window.addEventListener('load', remeasure);
  /* Card heights change when the schedule tabs switch, which moves every slot
     below it — re-measure rather than animating against stale offsets. */
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { measure(); onScroll(); });
    cards.forEach(function (c) { ro.observe(c); });
  }
})();

/* ─────────── Scroll effects: progress bar + section parallax ───────────
   One rAF-coalesced pass handles both. Parallax layers are oversized in CSS
   so their drift never exposes an edge, and it is switched off on phones and
   for reduced-motion, where the reveal transitions carry the motion alone.  */
(function () {
  var bar = document.getElementById('progress');
  var layers = Array.prototype.slice.call(document.querySelectorAll('.par[data-par]'));
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var queued = false;
  var parallaxOn = false;
  var scrollable = 0;

  function setMode() {
    parallaxOn = !reduced && window.innerWidth >= 768;
    if (!parallaxOn) {
      layers.forEach(function (el) { el.style.transform = ''; });
    }
    scrollable = document.documentElement.scrollHeight - window.innerHeight;
  }

  function render() {
    queued = false;

    if (bar) {
      /* scrollable is cached — reading scrollHeight here would force a layout
         on every frame, right after the deck has written its transforms. */
      var read = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = 'scaleX(' + read.toFixed(4) + ')';
    }

    if (!parallaxOn) { return; }

    var mid = window.innerHeight / 2;
    for (var i = 0; i < layers.length; i++) {
      var el = layers[i];
      var rect = el.getBoundingClientRect();
      /* skip anything well off-screen */
      if (rect.bottom < -200 || rect.top > window.innerHeight + 200) { continue; }
      var factor = parseFloat(el.getAttribute('data-par')) || 0;
      var offset = -((rect.top + rect.height / 2) - mid) * factor;
      /* capped below each layer's oversize so an edge can never show */
      if (offset > 100) { offset = 100; } else if (offset < -100) { offset = -100; }
      el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
    }
  }

  function onScroll() {
    if (!queued) { queued = true; window.requestAnimationFrame(render); }
  }

  setMode();
  render();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { setMode(); onScroll(); });
  window.addEventListener("orientationchange", function () { setMode(); onScroll(); });
  window.addEventListener("load", function () { setMode(); onScroll(); });
})();

/* ─────────── Falling petals ─────────── */
(function () {
  var host = document.getElementById('petals');
  if (!host) { return; }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }

  var count = window.innerWidth < 640 ? 7 : 12;
  for (var i = 0; i < count; i++) {
    var p = document.createElement('span');
    var size = 6 + Math.random() * 10;
    p.className = 'petal';
    p.style.left = (Math.random() * 100) + 'vw';
    p.style.width = size + 'px';
    p.style.height = (size * 0.72) + 'px';
    p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
    p.style.animationDuration = (11 + Math.random() * 13) + 's';
    p.style.animationDelay = (-Math.random() * 20) + 's';
    host.appendChild(p);
  }
})();

/* ─────────── Sticky nav ─────────── */
(function () {
  var nav = document.getElementById('topnav');
  function onScroll() {
    if (window.scrollY > 40) { nav.classList.add('scrolled'); }
    else { nav.classList.remove('scrolled'); }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ─────────── Share links ─────────── */
(function () {
  var url = window.location.href;

  var msg =
    'You are invited! ❤️\n\n' +
    'Harsh & Ayushi are getting married!\n' +
    '📅 Wedding celebrations: 24–26 January 2027\n' +
    '🕘 Wedding Ceremony: 26 Jan, 09:00 AM onwards\n' +
    '📍 Mahadev Banquet Hall, Botad, Gujarat\n' +
    '🗺️ Location map: https://maps.app.goo.gl/T9D3Msex4oh7a5kZ6\n\n' +
    'View our wedding invitation here:\n' + url + '\n\n' +
    WEDDING.hashtag;

  var wa = document.getElementById('wa-share');
  if (wa) { wa.href = 'https://wa.me/?text=' + encodeURIComponent(msg); }

  var copyBtn = document.getElementById('copy-link');
  var copyNote = document.getElementById('copy-note');
  var original = 'Share this page anywhere';

  function done() {
    copyNote.textContent = 'Link copied to clipboard ✓';
    copyNote.classList.add('text-gold-300');
    setTimeout(function () {
      copyNote.textContent = original;
      copyNote.classList.remove('text-gold-300');
    }, 2200);
  }

  function fallback() {
    var t = document.createElement('textarea');
    t.value = url;
    t.style.position = 'fixed';
    t.style.opacity = '0';
    document.body.appendChild(t);
    t.select();
    try { document.execCommand('copy'); done(); }
    catch (e) { copyNote.textContent = url; }
    document.body.removeChild(t);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, fallback);
      } else {
        fallback();
      }
    });
  }
})();

/* ─────────── Smooth anchor scrolling with sticky-nav offset ─────────── */
document.addEventListener('click', function (e) {
  var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
  if (!a) { return; }
  var id = a.getAttribute('href');
  if (!id || id === '#') { return; }
  var el = document.querySelector(id);
  if (!el) { return; }
  e.preventDefault();

  /* The hero lives inside the sticky intro runway, so its offset is the top
     of the page — where the envelope is still closed. Send "back to top" links
     to the point where the letter has just finished opening instead. */
  var intro = document.getElementById('intro');
  if (intro && intro.contains(el) && typeof window.__introOpenedAt === 'function') {
    window.scrollTo({ top: Math.ceil(window.__introOpenedAt()) + 2, behavior: 'smooth' });
    return;
  }

  /* Cards are pinned, so the right landing point is the top of their slot —
     where the card is fully on screen and nothing covers it yet. */
  var slot = el.classList.contains('card') ? el.parentElement : null;
  if (slot && slot.classList.contains('slot')) {
    window.scrollTo({ top: slot.offsetTop, behavior: 'smooth' });
    return;
  }

  var top = el.getBoundingClientRect().top + window.scrollY - 62;
  window.scrollTo({ top: top, behavior: 'smooth' });
});
