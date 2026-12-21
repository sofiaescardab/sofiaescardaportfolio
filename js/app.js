/* =====================================================================
   Sofía Escarda — Portfolio Nintendo DS
   Todo el contenido vive en content.json (se incrusta en cada página
   al ejecutar tools/publicar.py). Este archivo solo es el funcionamiento.
   ===================================================================== */
(() => {
  'use strict';

  /* ---------------------------------------------------------------
     0. Utilidades
     --------------------------------------------------------------- */
  const C = JSON.parse(document.getElementById('content').textContent);
  const S = C.site;
  const P = C.projects;
  const GAME = (C.game && C.game.enabled) ? C.game : null;   // el juego solo aparece cuando enabled = true
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const mq = q => matchMedia(q).matches;
  // móvil/tablet en vertical → DS vertical recortada. En horizontal, el móvil usa tu DS horizontal original.
  // modo móvil (DS recortada, ficha táctil) solo en el móvil; en tableta y ordenador, por estrecha que sea la ventana, la DS entera
  const MOBILE_Q = '(max-width: 560px) and (pointer: coarse)';   // solo móviles: tabletas y ordenador ven la DS entera
  const isMobile = () => mq(MOBILE_Q);
  const portraitPhone = matchMedia('(orientation: portrait) and (max-width: 760px)');
  const reduced = () => mq('(prefers-reduced-motion: reduce)');
  const finePointer = () => mq('(hover: hover) and (pointer: fine)');

  const el = {
    intro: $('#intro'), introVideo: $('#intro-video'),
    stage: $('#stage'), ds: $('#ds'), top: $('#top'), bottom: $('#bottom'), shell: $('#ds .shell'), hw: $('#hw'),
    library: $('#library'), caseRot: $('#case-rot'), caseEl: $('#case'), slots: $('#slots'), libLabel: $('#lib-label'),
    viewer: $('#viewer'), vBody: $('#viewer-body'), vCount: $('#viewer-count'), vTools: $('#viewer-tools'), vClose: $('#viewer-close'),
    quick: $('#quick'), quickList: $('#quick-list'),
    game: $('#game'), sound: $('#sound'), toast: $('#toast'), lang: $('#lang')
  };

  const state = {
    route: { name: 'home' }, carousel: 0, menuSel: 0, libSel: 0,
    busy: false, caseOpenedOnce: false, introDone: false, kbd: false, gameOpen: false
  };

  /* ---------------------------------------------------------------
     1. Idioma (ES / EN)
     --------------------------------------------------------------- */
  let lang = localStorage.getItem('lang') === 'en' ? 'en' : 'es';
  const UI = {
    es: {
      ideas: 'Ideas', chat: 'CHAT', user: 'Usuario', gb: 'Versión Game Boy', ds: 'Versión DS', mini: 'Minijuego',
      projects: 'Ideas', contact: 'Contacto', tbHome: 'DS', userInfo: 'Información usuario', userInfoShort: 'Sobre mí', readMore: 'Sigue leyendo', prevIdea: 'Anterior', nextIdea: 'Siguiente', allIdeas: 'Todas las ideas', allProjects: 'Todos los proyectos',
      expandVideo: 'Ampliar vídeo', expandBoard: 'Ampliar board', expandImage: 'Ampliar imagen', viewGallery: 'Ver galería',
      info: 'Info', more: 'Más', sound: 'Sonido', play: 'Reproducir vídeo',
      videos: 'Vídeos', videoSoon: 'Vídeo disponible próximamente', imgError: 'Imagen no disponible',
      offline: 'Sin conexión: algunas imágenes o vídeos pueden no cargar',
      writeMe: 'Escríbeme', copyEmail: 'Copiar email', copied: '¡Email copiado!', call: 'Llamar',
      name: 'Nombre', color: 'Color', message: 'Mensaje', role: 'Puesto',
      rotate: 'ASÍ NO SE COGE LA DS', continuePortrait: 'Seguir en vertical',
      skipAnim: 'Pulsa para saltar', notFound: 'Este cartucho no existe', goHome: 'Volver al inicio',
      gameSoon: 'Próximamente', playGame: 'Jugar', backToPortfolio: '<< Volver al portfolio', fullscreen: 'Pantalla completa',
      game: 'Videojuego', gallery: 'Galería', zoomHint: 'Doble clic o pellizca para ampliar', fit: 'Ajustar',
      prev: 'Anterior', next: 'Siguiente', awards: 'Premios', skip: 'Saltar al contenido', open: 'Abrir', about: 'Sobre mí', skipIntro: 'Saltar intro', powerOn: 'Pulsa para encender'
    },
    en: {
      ideas: 'Ideas', chat: 'CHAT', user: 'Profile', gb: 'Game Boy version', ds: 'DS version', mini: 'Minigame',
      projects: 'Ideas', contact: 'Contact', tbHome: 'DS', userInfo: 'User info', userInfoShort: 'About', readMore: 'Keep reading', prevIdea: 'Previous', nextIdea: 'Next', allIdeas: 'All ideas', allProjects: 'All projects',
      expandVideo: 'Expand video', expandBoard: 'Expand board', expandImage: 'Expand image', viewGallery: 'View gallery',
      info: 'Info', more: 'More', sound: 'Sound', play: 'Play video',
      videos: 'Videos', videoSoon: 'Video coming soon', imgError: 'Image not available',
      offline: 'You’re offline: some images or videos may not load',
      writeMe: 'Email me', copyEmail: 'Copy email', copied: 'Email copied!', call: 'Call',
      name: 'Name', color: 'Colour', message: 'Message', role: 'Role',
      rotate: 'THAT’S NOT HOW YOU HOLD A DS', continuePortrait: 'Continue in portrait',
      skipAnim: 'Click or tap to skip', notFound: 'This cartridge doesn’t exist', goHome: 'Back to home',
      gameSoon: 'Coming soon', playGame: 'Play', backToPortfolio: '<< Back to portfolio', fullscreen: 'Full screen',
      game: 'Video game', gallery: 'Gallery', zoomHint: 'Double-click or pinch to zoom', fit: 'Fit',
      prev: 'Previous', next: 'Next', awards: 'Awards', skip: 'Skip to content', open: 'Open', about: 'About me', skipIntro: 'Skip intro', powerOn: 'Press to switch on'
    }
  };
  const t = k => UI[lang][k] ?? UI.es[k] ?? k;
  const tx = v => (v && typeof v === 'object' && !Array.isArray(v)) ? (v[lang] ?? v.es ?? '') : (v ?? '');
  const title = p => (lang === 'en' && p.title_en) ? p.title_en : p.title;
  const agency = p => (lang === 'en' && p.agency_en) ? p.agency_en : p.agency;

  function paintChrome() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(n => { n.textContent = t(n.dataset.i18n); });
    $$('[data-lang]', el.lang).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    const sk = $('.skip-link'); if (sk) sk.textContent = t('skip');
    paintSound();
  }
  $$('[data-lang]', el.lang).forEach(b => b.addEventListener('click', () => {
    if (b.dataset.lang === lang) return;
    lang = b.dataset.lang; localStorage.setItem('lang', lang);
    paintChrome(); sfx('accept');
    rerenderTexts();
  }));

  /* ---------------------------------------------------------------
     2. Sonido (sintetizado, breve y a volumen coherente)
     --------------------------------------------------------------- */
  let soundOn = localStorage.getItem('sound') !== 'off';
  let actx = null, master = null;
  const startup = new Audio(); startup.preload = 'none'; startup.volume = 0.5;
  const CUSTOM = {};
  (C.sound.custom || []).forEach(k => { CUSTOM[k] = `/assets/audio/${k}.mp3`; });
  function audio() {
    if (!actx) {
      try {
        actx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = actx.createDynamicsCompressor();
        master = actx.createGain(); master.gain.value = 0.9;
        master.connect(comp).connect(actx.destination);
      } catch (e) { return null; }
    }
    if (actx.state === 'suspended') actx.resume().catch(() => {});
    return actx;
  }
  let userGesture = false;
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => { userGesture = true; audio(); }, { once: true, passive: true }));
  function tone(f, at, dur, type = 'triangle', vol = 0.06, to) {
    const a = actx, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, at);
    if (to) o.frequency.exponentialRampToValueAtTime(to, at + dur);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(master); o.start(at); o.stop(at + dur + 0.03);
  }
  function noise(at, dur, vol = 0.05, freq = 2400, q = 0.8) {
    const a = actx, len = Math.ceil(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    s.buffer = buf; s.connect(f).connect(g).connect(master); s.start(at);
  }
  /* --- Pruebas de sonido: tres juegos alternativos. Se eligen con ?sonido=tacto | chip | madera (o actual) y se recuerdan --- */
  const SND_Q = new URLSearchParams(location.search).get('sonido');
  if (SND_Q) localStorage.setItem('sndset', SND_Q);
  const SND_SET = localStorage.getItem('sndset') || 'tacto';   // elegido por Sofía (dic 2026)
  // clic físico: transitorio de ruido muy corto + golpe grave (botón de plástico)
  // cada clic varía un pelín de tono, fuerza y duración (como un botón de verdad): nunca suenan dos iguales
  const vary = (x, amt) => x * (1 + (Math.random() * 2 - 1) * amt);
  const tick = (at, freq = 3600, vol = 0.07, len = 0.012) => noise(at, vary(len, 0.2), vary(vol, 0.18), vary(freq, 0.14), vary(1.6, 0.25));
  const thump = (at, f = 150, vol = 0.07, d = 0.05) => { f = vary(f, 0.1); tone(f, at, vary(d, 0.15), 'sine', vary(vol, 0.15), f * vary(0.5, 0.1)); };
  // mazo de madera: fundamental + parcial inarmónico que muere enseguida
  const mallet = (f, at, vol = 0.07, d = 0.22) => { tone(f, at, d, 'sine', vol); tone(f * 3.93, at, 0.035, 'sine', vol * 0.35); noise(at, 0.006, vol * 0.5, f * 4, 1); };
  const sq = (f, at, d = 0.03, vol = 0.028, to) => tone(f, at, d, 'square', vol, to);
  const SETS = {
    tacto: {
      move:   n => tick(n, 4800, 0.045, 0.009),
      accept: n => { tick(n, 3400, 0.08); thump(n, 160, 0.06); tick(n + 0.07, 4200, 0.035, 0.008); },
      back:   n => { tick(n, 2600, 0.07); thump(n, 120, 0.05); },
      press:  n => { tick(n, 3000, 0.08); thump(n, 140, 0.07); tick(n + 0.06, 3800, 0.03, 0.008); },
      insert: n => { noise(n, 0.07, 0.05, 1400, 0.9); tick(n + 0.08, 2800, 0.1, 0.015); thump(n + 0.08, 110, 0.08, 0.07); },
      hinge:  n => noise(n, 0.14, 0.035, 650, 0.6),
      power:  n => { tick(n, 2200, 0.1, 0.018); thump(n, 95, 0.08, 0.09); },
      case:   n => { tick(n, 1800, 0.09, 0.02); thump(n, 200, 0.05, 0.05); },
      gb:     n => { tick(n, 2200, 0.1, 0.018); thump(n, 95, 0.08, 0.09); },
      error:  n => { thump(n, 110, 0.08, 0.07); thump(n + 0.1, 95, 0.08, 0.09); },
      secret: n => [2400, 3000, 3600, 4400].forEach((f, i) => tick(n + i * 0.07, f, 0.06)),
      blow:   n => noise(n, 0.7, 0.07, 700, 0.4)
    },
    chip: {
      move:   n => sq(1320, n, 0.016, 0.02),
      accept: n => { sq(660, n, 0.025); sq(990, n + 0.035, 0.035); },
      back:   n => { sq(990, n, 0.025); sq(660, n + 0.035, 0.035); },
      press:  n => sq(260, n, 0.03, 0.03, 180),
      insert: n => { sq(330, n, 0.03); sq(495, n + 0.05, 0.05); },
      hinge:  n => noise(n, 0.1, 0.03, 900, 0.7),
      power:  n => { sq(523, n, 0.03); sq(784, n + 0.04, 0.03); sq(1046, n + 0.08, 0.07); },
      case:   n => sq(196, n, 0.04, 0.03, 150),
      gb:     n => { sq(523, n, 0.03); sq(1046, n + 0.05, 0.08); },
      error:  n => { sq(147, n, 0.07, 0.03); sq(131, n + 0.09, 0.09, 0.03); },
      secret: n => [523, 659, 784, 1046].forEach((f, i) => sq(f, n + i * 0.05, 0.04)),
      blow:   n => noise(n, 0.7, 0.07, 700, 0.4)
    },
    madera: {
      move:   n => mallet(1175, n, 0.035, 0.08),
      accept: n => { mallet(587, n, 0.06); mallet(880, n + 0.07, 0.055); },
      back:   n => { mallet(880, n, 0.055); mallet(587, n + 0.07, 0.055); },
      press:  n => mallet(330, n, 0.07, 0.12),
      insert: n => { mallet(392, n, 0.06, 0.12); mallet(587, n + 0.09, 0.06); },
      hinge:  n => noise(n, 0.12, 0.03, 700, 0.6),
      power:  n => { mallet(440, n, 0.06); mallet(554, n + 0.08, 0.06); mallet(659, n + 0.16, 0.06, 0.4); },
      case:   n => mallet(262, n, 0.07, 0.14),
      gb:     n => { mallet(440, n, 0.06); mallet(659, n + 0.08, 0.06, 0.3); },
      error:  n => { mallet(220, n, 0.07, 0.14); mallet(196, n + 0.12, 0.07, 0.2); },
      secret: n => [523, 587, 659, 784, 880].forEach((f, i) => mallet(f, n + i * 0.07, 0.05)),
      blow:   n => noise(n, 0.7, 0.07, 700, 0.4)
    }
  };
  function sfx(kind) {
    if (!soundOn || state.gameOpen || !userGesture) return;
    if (CUSTOM[kind]) { const a = new Audio(CUSTOM[kind]); a.volume = 0.55; a.play().catch(() => {}); return; }
    const a = audio(); if (!a || a.state !== 'running') return;
    const n = a.currentTime + 0.005;
    if (ROMPE_SFX[kind]) { ROMPE_SFX[kind](n); return; }
    if (SND_SET !== 'actual' && SETS[SND_SET]) { const fn = SETS[SND_SET][kind]; if (fn) fn(n); return; }
    switch (kind) {
      case 'move':   tone(1975, n, 0.035, 'sine', 0.035); break;
      case 'accept': tone(1318, n, 0.05, 'triangle', 0.05); tone(1975, n + 0.05, 0.08, 'triangle', 0.045); break;
      case 'back':   tone(1568, n, 0.05, 'triangle', 0.045); tone(1046, n + 0.05, 0.08, 'triangle', 0.04); break;
      case 'press':  noise(n, 0.025, 0.05, 3200, 1.2); tone(180, n, 0.04, 'sine', 0.05, 90); break;
      case 'insert': noise(n, 0.05, 0.08, 1800, 1.5); tone(240, n + 0.01, 0.05, 'square', 0.025, 90); noise(n + 0.11, 0.04, 0.09, 2600, 2); tone(160, n + 0.12, 0.06, 'sine', 0.06, 70); break;
      case 'hinge':  noise(n, 0.12, 0.03, 900, 0.7); tone(320, n + 0.05, 0.05, 'triangle', 0.02, 200); break;
      case 'power':  tone(1046, n, 0.07, 'sine', 0.05); tone(1318, n + 0.07, 0.07, 'sine', 0.05); tone(2093, n + 0.14, 0.22, 'sine', 0.045); break;
      case 'case':   noise(n, 0.06, 0.05, 1200, 1); tone(220, n, 0.05, 'triangle', 0.025, 140); break;
      case 'gb':     tone(1046, n, 0.06, 'square', 0.03); tone(2093, n + 0.07, 0.16, 'square', 0.028); break;
      case 'error':  tone(220, n, 0.09, 'square', 0.03); tone(180, n + 0.1, 0.12, 'square', 0.03); break;
      case 'secret': [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, n + i * 0.06, 0.12, 'triangle', 0.04)); break;
      case 'blow':   noise(n, 0.7, 0.07, 700, 0.4); break;
    }
  }
  function paintSound() {
    el.sound.textContent = `${t('sound').toUpperCase()}: ${soundOn ? 'ON' : 'OFF'}`;
    el.sound.setAttribute('aria-pressed', String(soundOn));
  }
  el.sound.addEventListener('click', () => {
    soundOn = !soundOn; localStorage.setItem('sound', soundOn ? 'on' : 'off'); paintSound(); sfx('accept');
    if (!soundOn) startup.pause();
  });

  /* ---------------------------------------------------------------
     3. Geometría de la consola (sobre tus fotos originales)
     Coordenadas en % de cada imagen. Para verlas marcadas: añade ?debug a la URL.
     --------------------------------------------------------------- */
  const SHELL = {
    land: {
      src: '/assets/img/ds.webp',
      dpad: { x: 15.8, y: 64.8, w: 10.4, h: 10.6 },
      btn: { x: [82.7, 58.0], y: [77.8, 62.8], a: [87.0, 62.8], b: [82.7, 67.9] }, btnSize: [4.4, 4.5],
      start: [76.5, 79.5], select: [76.5, 84.8], smallSize: [2.9, 3.0],
      mic: [53.4, 48.7]
    },
    vert: {
      src: '/assets/img/ds-v.webp?v=2',
      dpad: { x: 12.6, y: 64.3, w: 13.8, h: 12.1 },
      btn: { x: [87.0, 57.9], y: [81.25, 62.7], a: [92.9, 62.7], b: [87.1, 67.4] }, btnSize: [5.9, 5.2],
      start: [80.3, 78.2], select: [80.3, 83.2], smallSize: [3.9, 3.4],
      mic: [52.6, 45.6]
    }
  };
  let shellKind = null;
  function hwButton(cls, x, y, w, h, key, label, shell) {
    // cada botón lleva su propio recorte de la foto: al pulsarlo se hunde de verdad
    const l = x - w / 2, tp = y - h / 2;
    const bg = `background-image:url(${shell.src});background-size:${10000 / w}% ${10000 / h}%;background-position:${l / (100 - w) * 100}% ${tp / (100 - h) * 100}%`;
    return `<button type="button" class="hw ${cls}" data-hw="${key}" aria-label="${label}" style="left:${l}%;top:${tp}%;width:${w}%;height:${h}%;${bg}"></button>`;
  }
  function buildHardware() {
    const s = SHELL[shellKind];
    const d = s.dpad;
    const dl = d.x - d.w / 2, dt = d.y - d.h / 2;
    const dbg = `background-image:url(${s.src});background-size:${10000 / d.w}% ${10000 / d.h}%;background-position:${dl / (100 - d.w) * 100}% ${dt / (100 - d.h) * 100}%`;
    const [bw, bh] = s.btnSize, [sw, sh] = s.smallSize;
    el.hw.innerHTML = `
      <div class="dpad" style="left:${dl}%;top:${dt}%;width:${d.w}%;height:${d.h}%"><span class="dpad-face" style="${dbg}"></span>
        <button type="button" class="dp up" data-hw="up" aria-label="↑"></button>
        <button type="button" class="dp down" data-hw="down" aria-label="↓"></button>
        <button type="button" class="dp left" data-hw="left" aria-label="←"></button>
        <button type="button" class="dp right" data-hw="right" aria-label="→"></button>
      </div>
      ${hwButton('round', ...s.btn.x, bw, bh, 'x', 'X', s)}
      ${hwButton('round', ...s.btn.y, bw, bh, 'y', 'Y', s)}
      ${hwButton('round', ...s.btn.a, bw, bh, 'a', 'A', s)}
      ${hwButton('round', ...s.btn.b, bw, bh, 'b', 'B', s)}
      ${hwButton('round small', ...s.start, sw, sh, 'start', 'Start', s)}
      ${hwButton('round small', ...s.select, sw, sh, 'select', 'Select', s)}
      <button type="button" class="mic" data-hw="mic" aria-label="MIC" style="left:${s.mic[0] - 2.4}%;top:${s.mic[1] - 1.6}%;width:4.8%;height:3.2%"></button>`;
  }
  function applyShell() {
    const mobile = isMobile();
    const r = state.route.name;
    const vertical = mobile || r === 'idea' || r === 'game';
    const kind = vertical ? 'vert' : 'land';
    el.ds.classList.toggle('v', vertical);
    el.ds.classList.toggle('crop', mobile && vertical);
    // ventana más ancha que la DS recortada (ordenador estrecho, tableta): la DS completa al mismo tamaño,
    // así sus lados los corta el borde de la ventana y nunca se ve el recorte con blanco al lado
    const full = mobile && vertical && innerWidth > 560;
    el.ds.classList.toggle('crop-full', full);
    document.body.classList.toggle('v-mode', vertical || (mobile && r === 'ideas'));
    document.body.classList.toggle('m-mode', mobile);
    const src = (mobile && vertical && !full) ? '/assets/img/ds-v-m.webp?v=2' : SHELL[kind].src;
    if (!el.shell.getAttribute('src') || !el.shell.src.endsWith(src)) el.shell.src = src;
    if (kind !== shellKind) { shellKind = kind; buildHardware(); }
  }
  addEventListener('resize', () => { applyShell(); fitCaseRot(); if (state.rendered) paintStickers(); });

  /* ---------------------------------------------------------------
     4. Pantallas
     --------------------------------------------------------------- */
  const screen = (target, html, cls = '') => {
    target.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });
    target.innerHTML = `<div class="scr ${cls}">${html}</div>`;
    return target.firstElementChild;
  };
  const nav = (l, c, r) => `<nav class="scr-nav"><span>${l || ''}</span><span>${c || ''}</span><span>${r || ''}</span></nav>`;
  const ICON = {
    expand: '<svg viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges"><path d="M1 1h4v1H2v3H1zM7 1h4v4h-1V2H7zM1 7h1v3h3v1H1zM10 7h1v4H7v-1h3z" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges"><path d="M3 1h1v1h1v1h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1H5v1H4v1H3z" fill="currentColor"/></svg>',
    down: '<svg viewBox="0 0 8 8" aria-hidden="true" shape-rendering="crispEdges"><path d="M3 0h2v4h2v1H6v1H5v1H3V6H2V5H1V4h2z" fill="currentColor"/></svg>',
    ext: '<svg viewBox="0 0 10 10" aria-hidden="true" shape-rendering="crispEdges"><path d="M4 1h5v5H8V3L3 8 2 7l5-5H4z" fill="currentColor"/></svg>'
  };

  /* ---------------------------------------------------------------
     5. Router (direcciones reales y compartibles)
     --------------------------------------------------------------- */
  function parse(path) {
    try { path = decodeURIComponent(path); } catch (e) {}
    path = path.replace(/\/index\.html$/, '/');
    let m;
    if (path === '/' || path === '') return { name: 'home' };
    if (/^\/ideas\/?$/.test(path)) return { name: 'ideas' };
    if ((m = path.match(/^\/idea\/([^/]+)\/?$/))) return P.some(p => p.id === m[1]) ? { name: 'idea', id: m[1] } : { name: 'notfound' };
    if (/^\/usuario\/?$/.test(path)) return { name: 'user' };
    if (/^\/chat\/?$/.test(path)) return { name: 'chat' };
    if (/^\/jugar\/?$/.test(path) && GAME) return { name: 'game', id: GAME.id };
    return { name: 'notfound' };
  }
  let leaving = false;
  // BACK = volver a la página anterior donde estabas (si llegaste desde fuera, va a su sitio lógico)
  const depth = () => (history.state && history.state.d) || 0;
  if (!history.state || typeof history.state.d !== 'number') history.replaceState({ d: 0 }, '', location.pathname + location.search);
  function pushRoute(path) { history.pushState({ d: depth() + 1 }, '', path); }
  function goBack(fallback) {
    if (state.busy) { cancelInsert(); }
    if (depth() > 0) { sfx('back'); history.back(); }
    else go(fallback, { sound: 'back', replace: true });
  }
  function go(path, opts = {}) {
    const url = new URL(path, location.origin);
    if (url.pathname === location.pathname && !opts.force) { if (state.route.name !== 'ideas') render(); return; }
    // salir del estuche abierto hacia otra sección: primero se cierra, como al abrirlo pero al revés
    if (state.route.name === 'ideas' && !/^\/(idea|jugar)\//.test(url.pathname) && el.caseEl.classList.contains('opened') && !reduced()) {
      if (leaving) return; leaving = true;
      if (!opts.silent) sfx(opts.sound || 'accept');
      closeCase().then(() => { leaving = false; go(path, { ...opts, silent: true }); });
      return;
    }
    if (opts.replace) history.replaceState({ d: depth() }, '', url.pathname); else pushRoute(url.pathname);
    if (!opts.silent) sfx(opts.sound || 'accept');
    render();
  }
  // Enlaces antiguos con almohadilla (#/idea/revolut) → dirección real
  if (/^#\/?/.test(location.hash)) {
    const h = location.hash.replace(/^#\/?/, '');
    const map = { '': '/', 'inicio': '/', 'ideas': '/ideas/', 'usuario': '/usuario/', 'chat': '/chat/' };
    const target = map[h] ?? (h.startsWith('idea/') ? `/${h.replace(/\/?$/, '/')}` : '/');
    history.replaceState({ d: 0 }, '', target);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    const href = a.getAttribute('href');
    if (!href.startsWith('/') || href.startsWith('//')) return;
    e.preventDefault();
    if (a.hasAttribute('data-back')) { goBack(href); return; }
    if (state.busy) {
      if (a.closest('.topbar')) { cancelInsert(); el.ds.style.opacity = ''; go(href, { force: true }); return; }
      skipInsert(); return;
    }
    go(href, { sound: a.hasAttribute('data-back') ? 'back' : 'accept' });
  });
  addEventListener('popstate', () => {
    if (state.busy) cancelInsert();
    const r = parse(location.pathname);
    if (state.route.name === 'ideas' && r.name !== 'idea' && r.name !== 'game' && el.caseEl.classList.contains('opened') && !reduced()) {
      closeCase().then(render); return;
    }
    render();
  });

  /* Premios: tus pegatinas, recortadas de tus diseños y pegadas en la tapa de la DS en el mismo sitio.
     Solo en la DS vertical completa (ordenador); en el móvil la DS va recortada y no hay sitio a los lados. */
  const STICKERS = {"education-pays": [{"src": "/assets/img/premios/education-pays-1.webp", "l": 17.969, "t": 11.546, "w": 8.281, "h": 7.314}], "darin": [{"src": "/assets/img/premios/darin-1.webp", "l": 8.49, "t": 3.634, "w": 13.073, "h": 13.293}, {"src": "/assets/img/premios/darin-2.webp", "l": 73.906, "t": 10.488, "w": 14.479, "h": 24.333}, {"src": "/assets/img/premios/darin-3.webp", "l": 11.302, "t": 17.755, "w": 12.917, "h": 10.994}, {"src": "/assets/img/premios/darin-4.webp", "l": 8.125, "t": 30.865, "w": 11.094, "h": 9.614}], "disney-belleza": [{"src": "/assets/img/premios/disney-belleza-1.webp", "l": 71.354, "t": 24.425, "w": 12.917, "h": 11.454}]};
  function paintStickers() {
    const r = state.route;
    const list = r.name === 'idea' && el.ds.classList.contains('v') && !el.ds.classList.contains('crop') ? STICKERS[r.id] : null;
    let layer = $('.stickers', el.ds);
    if (!list) { if (layer) layer.remove(); return; }
    if (layer && layer.dataset.id === r.id) return;
    if (layer) layer.remove();
    layer = document.createElement('div'); layer.className = 'stickers'; layer.dataset.id = r.id; layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = list.map((k, i) => `<img src="${k.src}" alt="" draggable="false" decoding="async" style="left:${k.l}%;top:${k.t}%;width:${k.w}%;height:${k.h}%;--d:${i * 60}ms">`).join('');
    el.shell.after(layer);
  }
  function render() {
    state.rendered = true;
    const r = parse(location.pathname);
    const prev = state.route;
    state.route = r;
    if (el.quick.open) el.quick.close();
    if (el.viewer.open) closeViewer(true);
    if (r.name !== 'game') closeGame();
    if (r.name !== 'idea' && r.name !== 'user') mFicha(null);
    // móvil: cada sección nueva empieza arriba (no hereda el scroll de la ficha anterior)
    if (prev && (prev.name !== r.name || prev.id !== r.id) && document.body.classList.contains('v-mode') && !finePointer()) scrollTo(0, 0);
    switch (r.name) {
      case 'ideas': viewIdeas(prev); break;
      case 'idea': viewProject(r.id); break;
      case 'user': viewUser(); break;
      case 'chat': viewChat(); break;
      case 'game': viewGame(); break;
      case 'notfound': viewNotFound(); break;
      default: viewHome();
    }
    paintStickers();
    setTitle();
    // marca en la barra superior la sección en la que estás
    $$('[data-tb]').forEach(n => n.toggleAttribute('aria-current', n.dataset.tb === r.name || (n.dataset.tb === 'ideas' && r.name === 'idea')));
  }
  function setTitle() {
    const r = state.route, n = S.name;
    const p = r.name === 'idea' && P.find(x => x.id === r.id);
    document.title = p ? `${title(p)}${p.client ? ' — ' + p.client : ''} | ${n}` : ({
      home: `${n} — ${tx(S.role)} · Portfolio`, ideas: `Ideas — ${n}`, user: `${t('about')} — ${n}`,
      chat: `${t('contact')} — ${n}`, game: `${GAME ? GAME.title : ''} — ${n}`, notfound: `${t('notFound')} — ${n}`
    }[r.name] || n);
  }
  function rerenderTexts() {
    const r = state.route;
    if (r.name === 'idea') viewProject(r.id, { keepTop: true });      // el vídeo sigue sonando
    else if (r.name === 'ideas') paintLibLabel(!!$('.slot.sel', el.slots));
    else if (r.name === 'home') {
      MENU.forEach((b, i) => { const l = $(`[data-face="${i}"] .btn-label`, el.bottom); if (l) l.textContent = t(b.key); });
      $$('[data-car]', el.top).forEach(b => b.setAttribute('aria-label', t(+b.dataset.car < 0 ? 'prev' : 'next')));
    }
    else render();
    if (el.quick.open) buildQuick();
    setTitle();
  }
  function showDS() {
    el.library.hidden = true; el.ds.hidden = false;
    el.ds.style.opacity = ''; el.ds.style.visibility = '';
    applyShell();
  }

  /* ---------------------------------------------------------------
     6. Inicio: carrusel de cartuchos + menú
     --------------------------------------------------------------- */
  // Rectángulos de tus botones en la pantalla del menú (% de 409×306); lx = centro del texto
  const MENU = [
    { key: 'ideas', href: '/ideas/', l: 12.96, t: 11.76, w: 74.57, h: 23.53, lx: 56.5 },
    { key: 'chat', href: '/chat/', l: 12.96, t: 37.25, w: 36.67, h: 23.53, lx: 31.1 },
    { key: 'user', href: '/usuario/', l: 51.10, t: 37.25, w: 36.43, h: 23.53, lx: 68.6 },
    // provisional: «Minijuego» en lugar de «Versión Game Boy»; su destino se decide en content.json → minijuego.url
    { key: 'mini', l: 12.96, t: 62.09, w: 74.57, h: 23.53, lx: 58.7 }
  ];
  const ROWS = [[0], [1, 2], [3]];
  const carts = () => P.filter(p => !p.hidden).concat(GAME ? [{ id: GAME.id, title: GAME.title, client: t('game'), cart: `/assets/cart/${GAME.id}.webp`, game: true, slot: GAME.slot }] : []);

  function cart3d(item, { spin = true } = {}) {
    // cuerpo macizo: 15 láminas con la silueta exacta del cartucho entre frente y trasera (sin juntas)
    const slices = Array.from({ length: 15 }, (_, i) => `<i class="slice" style="--i:${i}"></i>`).join('');
    return `<span class="cart3d" style="--img:url('${item.cart}')"><span class="spin${spin ? ' spinning' : ''}">
      ${slices}
      <img class="face front" src="${item.cart}" alt="" decoding="async" draggable="false">
      <img class="face back" src="/assets/cart/_back.webp" alt="" decoding="async" draggable="false">
    </span><span class="cart-shadow"></span></span>`;
  }

  function viewHome() {
    showDS();
    const list = carts();
    state.carousel = ((state.carousel % list.length) + list.length) % list.length;
    const c = list[state.carousel];
    const top = screen(el.top, `
      <div class="carousel" id="carousel">
        <button type="button" class="nav-arrow" data-car="-1" aria-label="${t('prev')}"><img src="/assets/img/flecha-izq.svg" alt=""></button>
        <a class="cart-link" href="${c.game ? '/jugar/' : `/idea/${c.id}/`}" aria-label="${esc(t('open'))}: ${esc(c.client ? c.client + ' — ' : '')}${esc(title(c))}">${cart3d(c)}</a>
        <button type="button" class="nav-arrow" data-car="1" aria-label="${t('next')}"><img src="/assets/img/flecha-der.svg" alt=""></button>
      </div>`, 'scr-carousel ui');
    $$('[data-car]', top).forEach(b => b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); moveCarousel(+b.dataset.car); }));
    $('.cart-link', top).addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); openFromCarousel(); });
    // gestos táctiles en el carrusel
    let sx = null;
    top.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') sx = e.clientX; });
    top.addEventListener('pointerup', e => {
      if (sx == null) return; const dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 36) { e.preventDefault(); moveCarousel(dx < 0 ? 1 : -1); }
    });

    const faces = MENU.map((b, i) => {
      const bg = `background-size:${10000 / b.w}% ${10000 / b.h}%;background-position:${b.l / (100 - b.w) * 100}% ${b.t / (100 - b.h) * 100}%`;
      const label = t(b.key);
      return `<span class="btn-face" data-face="${i}" style="left:${b.l}%;top:${b.t}%;width:${b.w}%;height:${b.h}%;${bg}">
        <span class="btn-label" style="left:${(b.lx - b.l) / b.w * 100}%">${esc(label)}</span></span>`;
    }).join('');
    const hots = MENU.map((b, i) => {
      const st = `left:${b.l}%;top:${b.t}%;width:${b.w}%;height:${b.h}%`;
      const label = t(b.key);
      return b.href
        ? `<a class="hot" href="${b.href}" data-menu="${i}" style="${st}" aria-label="${esc(label)}"></a>`
        : `<button type="button" class="hot" data-menu="${i}" data-mini style="${st}" aria-label="${esc(label)}"></button>`;
    }).join('');
    const bottom = screen(el.bottom, `
      <img class="fill" src="/assets/img/menu-base.png" alt="" draggable="false">
      ${faces}
      <span class="selframe" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      ${hots}`, 'img-scr menu-scr ui');
    $$('.hot', bottom).forEach(h => {
      const i = +h.dataset.menu;
      const face = $(`[data-face="${i}"]`, bottom);
      h.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && state.menuSel !== i) { state.menuSel = i; paintMenuSel(); } });
      h.addEventListener('focus', () => { state.menuSel = i; paintMenuSel(); });
      h.addEventListener('pointerdown', () => face.classList.add('down'));
      ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(ev => h.addEventListener(ev, () => face.classList.remove('down')));
      h.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        if (state.busy) return;
        state.menuSel = i; paintMenuSel();
        face.classList.add('down'); sfx('press');
        setTimeout(() => {
          face.classList.remove('down');
          if (h.hasAttribute('data-mini')) openMini(); else go(h.getAttribute('href'));
        }, 110);
      });
    });
    paintMenuSel();
    prefetchSoon();
  }
  function paintMenuSel() {
    const f = $('.selframe', el.bottom); if (!f) return;
    const b = MENU[state.menuSel];
    Object.assign(f.style, { left: (b.l - 0.7) + '%', top: (b.t - 0.9) + '%', width: (b.w + 1.4) + '%', height: (b.h + 1.8) + '%' });
  }
  let nameTimer = 0;
  function showCartName() {
    const n = $('.cart-name', el.top); if (!n) return;
    const c = carts()[state.carousel];
    n.textContent = c.game ? `${c.title} · ${t('game')}` : `${c.client ? c.client + ' · ' : ''}${title(c)}`;
    n.classList.remove('show'); void n.offsetWidth; n.classList.add('show');
    clearTimeout(nameTimer); nameTimer = setTimeout(() => n.classList.remove('show'), 1700);
  }
  function moveCarousel(d) {
    const link = $('.cart-link', el.top); if (!link || state.busy) return;
    const list = carts();
    state.carousel = (state.carousel + d + list.length) % list.length;
    const c = list[state.carousel];
    sfx('move');
    const arrow = $(`[data-car="${d}"]`, el.top); if (arrow) { arrow.classList.remove('hit'); void arrow.offsetWidth; arrow.classList.add('hit'); }
    // el enlace siempre apunta al cartucho que se está viendo (corrige el error anterior)
    link.setAttribute('href', c.game ? '/jugar/' : `/idea/${c.id}/`);
    link.setAttribute('aria-label', `${t('open')}: ${c.client ? c.client + ' — ' : ''}${title(c)}`);
    $$('.cart3d', link).forEach((o, i, all) => { if (i < all.length - 1) o.remove(); });
    const old = $('.cart3d', link);
    const holder = document.createElement('span'); holder.innerHTML = cart3d(c); const nc = holder.firstElementChild;
    link.appendChild(nc);
    if (!reduced() && old) {
      old.style.position = 'absolute';
      old.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-d * 45}%) scale(.9)`, opacity: 0 }], { duration: 180, easing: 'ease-in', fill: 'forwards' }).finished.then(() => old.remove()).catch(() => {});
      nc.animate([{ transform: `translateX(${d * 45}%) scale(.9)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, delay: 50, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
    } else if (old) old.remove();
  }
  function openFromCarousel() {
    if (state.busy) return;
    const c = carts()[state.carousel];
    const node = $('.cart3d', el.top);
    insertCartridge(c, node ? node.getBoundingClientRect() : null, null);
  }

  /* ---------------------------------------------------------------
     7. Estuche de ideas
     --------------------------------------------------------------- */
  const COLS = [4.3, 26.0, 57.3, 77.8], ROWSY = [7.9, 36.4, 63.5];
  const libItems = () => carts().slice().sort((a, b) => (a.slot[1] - b.slot[1]) || (a.slot[0] - b.slot[0]));
  let libOrder = [];
  function buildLibrary() {
    libOrder = libItems();
    el.slots.innerHTML = libOrder.map((p, i) => `
      <a class="slot${p.game ? ' slot-game' : ''}" href="${p.game ? '/jugar/' : `/idea/${p.id}/`}" data-i="${i}" style="left:${COLS[p.slot[0]]}%;top:${ROWSY[p.slot[1]]}%;--d:${i * 45}ms"
         aria-label="${esc((p.client ? p.client + ': ' : '') + title(p))}">
        <img src="${p.cart}" alt="" decoding="async" draggable="false">
      </a>`).join('');
    $$('.slot', el.slots).forEach(s => {
      s.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        if (state.busy) return;
        insertCartridge(libOrder[+s.dataset.i], $('img', s).getBoundingClientRect(), s);
      });
      s.addEventListener('pointerenter', () => selectSlot(+s.dataset.i, true));
      s.addEventListener('focus', () => selectSlot(+s.dataset.i, true));
      s.addEventListener('pointerleave', () => { if (!state.kbd) { s.classList.remove('sel'); paintLibLabel(false); } });
    });
  }
  function selectSlot(i, silent) {
    if (!libOrder.length) return;
    state.libSel = (i + libOrder.length) % libOrder.length;
    $$('.slot', el.slots).forEach(s => s.classList.toggle('sel', +s.dataset.i === state.libSel));
    paintLibLabel(true);
    if (!silent) sfx('move');
  }
  function paintLibLabel(show) {
    const p = libOrder[state.libSel];
    el.libLabel.innerHTML = show && p ? `${p.game || p.client ? `<b>${esc(p.game ? t('game') : p.client)}</b> ` : ''}${esc(title(p))}${p.year ? ` <span>${esc(p.year)}</span>` : ''}` : '&nbsp;';
  }
  function fitCaseRot() {
    // en móvil vertical el estuche se gira 90° para que los cartuchos sean más grandes
    el.caseRot.classList.toggle('rotated', isMobile() && innerHeight > innerWidth * 1.1);
  }
  async function viewIdeas(prev) {
    el.ds.hidden = true; el.library.hidden = false;
    el.library.getAnimations().forEach(a => a.cancel());
    el.library.style.opacity = '';
    applyShell(); fitCaseRot();
    if (!el.slots.children.length) buildLibrary();
    $$('.slot', el.slots).forEach(s => { s.style.visibility = ''; });
    // si vienes de una idea, el estuche ya está abierto y su cartucho queda marcado
    const fromIdea = prev && (prev.name === 'idea' || prev.name === 'game');
    if (fromIdea) {
      const idx = libOrder.findIndex(p => p.id === prev.id);
      if (idx >= 0) selectSlot(idx, true);
    } else { $$('.slot', el.slots).forEach(s => s.classList.remove('sel')); paintLibLabel(false); }
    caseAnim?.cancel(); caseAnim = null;
    el.caseEl.classList.remove('moving', 'stowing');
    if (fromIdea) { el.caseEl.classList.remove('closed'); el.caseEl.classList.add('opened'); return; }
    // empieza cerrado y se abre solo al llegar (también se puede abrir antes tocándolo, con A o la cruceta)
    el.caseEl.classList.remove('opened'); el.caseEl.classList.add('closed');
    clearTimeout(caseTimer);
    caseTimer = setTimeout(() => { if (state.route.name === 'ideas') openCase(); }, 0);   // sin espera: se abre al llegar
  }
  let caseTimer = 0;

  /* Apertura del estuche: tu animación (recortada, estabilizada y con el fondo fundido a blanco).
     Empieza exactamente en tu foto del estuche cerrado y termina en la del abierto; el cierre es el mismo vídeo al revés.
     Las fotos quedan siempre debajo: si el vídeo tarda o el navegador no lo deja reproducir, nunca se ve un hueco. */
  const CASE_MS = 1333;
  let caseAnim = null;
  const caseVid = { open: $('.anim-open', el.caseEl), close: $('.anim-close', el.caseEl) };
  function warmCase() {
    Object.values(caseVid).forEach(v => { if (v.readyState < 2) { v.preload = 'auto'; try { v.load(); } catch (e) {} } });
    $$('.case-still', el.caseEl).forEach(im => im.decode && im.decode().catch(() => {}));
  }
  function animateLid(open) {
    const v = open ? caseVid.open : caseVid.close;
    el.caseEl.classList.add('moving');
    let done = false, timer = 0, resolveFn;
    const p = new Promise(res => { resolveFn = res; });
    const finish = ok => {
      if (done) return; done = true; clearTimeout(timer);
      v.onended = null;
      el.caseEl.classList.remove('moving');
      if (ok) {
        el.caseEl.classList.remove('closed', 'opened'); el.caseEl.classList.add(open ? 'opened' : 'closed');
        // la foto final ya está debajo y es idéntica al último fotograma: el vídeo se retira dos fotogramas después
        requestAnimationFrame(() => requestAnimationFrame(() => { v.classList.remove('on'); v.pause(); try { v.currentTime = 0; } catch (e) {} }));
      } else { v.classList.remove('on'); v.pause(); }
      if (caseAnim === ctl) caseAnim = null;
      resolveFn(ok);
    };
    const ctl = { cancel: () => finish(false), finished: p };
    caseAnim = ctl;
    if (reduced()) { finish(true); return p; }
    const fallback = () => {
      // sin vídeo: un fundido corto entre tus dos fotos
      const to = $(open ? '.still-open' : '.still-closed', el.caseEl);
      to.style.visibility = 'visible'; to.style.zIndex = '1';
      const end = () => { to.style.visibility = ''; to.style.zIndex = ''; finish(true); };
      to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease' }).finished.then(end, end);
    };
    try { v.currentTime = 0; } catch (e) {}
    v.onended = () => finish(true);
    const start = () => {
      if (done) return;
      const pr = v.play();
      const show = () => { if (!done) v.classList.add('on'); };
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(show); else v.addEventListener('playing', show, { once: true });
      timer = setTimeout(() => finish(true), CASE_MS + 1500);    // red de seguridad
      if (pr && pr.catch) pr.catch(() => { if (!done) { clearTimeout(timer); v.classList.remove('on'); fallback(); } });
    };
    if (v.readyState >= 2) start();
    else {
      // aún no está listo: espera un instante muy corto; si no llega, fundido entre las fotos
      const ready = () => { clearTimeout(t0); start(); };
      const t0 = setTimeout(() => { v.removeEventListener('canplay', ready); if (!done) fallback(); }, 350);
      v.addEventListener('canplay', ready, { once: true });
      warmCase();
    }
    return p;
  }
  function openCase() {
    if (state.route.name !== 'ideas' || caseAnim || el.caseEl.classList.contains('opened')) return;
    sfx('case');
    animateLid(true).then(ok => { if (ok) state.caseOpenedOnce = true; });
  }
  function closeCase() {
    // al salir del estuche: los cartuchos se recogen y la tapa se cierra (la apertura al revés)
    if (!el.caseEl.classList.contains('opened') || reduced()) return Promise.resolve();
    sfx('case');
    el.caseEl.classList.add('stowing');
    return animateLid(false).then(ok => { el.caseEl.classList.remove('stowing'); return ok; });   // los cartuchos se recogen mientras baja la tapa, sin pausa
  }
  el.caseEl.addEventListener('click', e => { if (!el.caseEl.classList.contains('opened') && !e.target.closest('.slot')) openCase(); });

  /* ---------------------------------------------------------------
     8. Insertar el cartucho → DS cerrada → se abre → se enciende
     Saltable (clic / tecla), cancelable (Atrás) y sin duplicarse.
     --------------------------------------------------------------- */
  const CART_TO_DS = 35 / 133;               // ancho real de un cartucho respecto a la DS
  let insertRun = null;
  function cleanupInsert() {
    if (!insertRun) return;
    const run = insertRun; insertRun = null;
    run.nodes.forEach(n => n.remove());
    run.anims.forEach(a => { try { a.cancel(); } catch (e) {} });
    removeEventListener('pointerdown', run.skipHandler, true);
    removeEventListener('keydown', run.skipHandler, true);
    el.library.getAnimations().forEach(a => a.cancel());
    el.ds.getAnimations().forEach(a => a.cancel());
    el.ds.style.visibility = ''; el.ds.style.opacity = ''; el.ds.classList.remove('booting', 'blank');
    el.stage.style.zIndex = ''; el.stage.style.position = ''; el.stage.style.pointerEvents = '';
    if (run.slot) run.slot.style.visibility = '';
    const cn = $('.cart3d', el.top); if (cn) cn.style.visibility = '';
    state.busy = false;
  }
  function cancelInsert() { if (insertRun) { insertRun.cancelled = true; cleanupInsert(); } }
  function skipInsert() {
    if (!insertRun || insertRun.skipping) return;
    const run = insertRun; run.skipping = true;
    cleanupInsert();
    if (location.pathname !== run.target) pushRoute(run.target);
    render(); window.scrollTo({ top: 0 }); powerOn();
  }
  function powerOn() {
    el.ds.classList.remove('power-on'); void el.ds.offsetWidth;
    el.ds.classList.add('power-on'); sfx('power');
    setTimeout(() => el.ds.classList.remove('power-on'), 700);
  }
  /* Insertar un cartucho (igual desde el inicio y desde el estuche):
     1) si estás en el estuche, se cierra; 2) aparece la DS con las pantallas en blanco;
     3) el cartucho baja desde lo alto de la ventana y entra por detrás de la consola;
     4) al encajar, las pantallas pasan de vacías a la idea. Saltable y cancelable. */
  async function insertCartridge(item, fromRect, slotEl) {
    const target = item.game ? '/jugar/' : `/idea/${item.id}/`;
    if (state.busy) return;                                   // pulsar varias veces no duplica nada
    if (reduced()) { go(target); return; }
    state.busy = true;
    sfx('accept');
    const run = insertRun = { target, nodes: [], anims: [], slot: slotEl, cancelled: false, skipping: false };
    const A = (n, kf, o) => { const an = n.animate(kf, o); run.anims.push(an); return an; };
    const alive = () => insertRun === run && !run.cancelled && !run.skipping;
    run.skipHandler = e => {
      if (e.type === 'keydown' && ['Shift', 'Meta', 'Control', 'Alt', 'Tab'].includes(e.key)) return;
      if (e.target.closest && e.target.closest('.topbar, .sound')) return;
      e.preventDefault(); e.stopPropagation(); skipInsert();
    };
    setTimeout(() => { if (alive()) { addEventListener('pointerdown', run.skipHandler, true); addEventListener('keydown', run.skipHandler, true); } }, 150);

    // 0) el cartucho sale de su hueco (o de la pantalla), se levanta hacia ti y se va por arriba
    const fromCase = state.route.name === 'ideas';
    if (fromRect && fromRect.width) {
      const up = document.createElement('div'); up.className = 'fly-cart lift';
      up.innerHTML = cart3d(item, { spin: false });
      Object.assign(up.style, { left: fromRect.left + 'px', top: fromRect.top + 'px', width: fromRect.width + 'px', height: fromRect.height + 'px', perspective: '900px' });
      document.body.append(up); run.nodes.push(up);
      if (slotEl) slotEl.style.visibility = 'hidden';
      const carNode = !slotEl && $('.cart3d', el.top);
      // el cartucho del carrusel sale con el mismo giro que tenía en ese instante (sin saltos)
      const spinFrom = carNode ? getComputedStyle($('.spin', carNode)).transform : 'none';
      if (carNode) { $('.spin', up).style.transform = spinFrom; carNode.style.visibility = 'hidden'; }
      const out = -(fromRect.top + fromRect.height * 1.25);              // hasta salir por el borde superior
      await A(up, [
        { transform: 'translateY(0) scale(1)', filter: 'drop-shadow(0 1px 1px rgba(0,0,0,.3))' },
        { transform: 'translateY(-6%) scale(1.07)', filter: 'drop-shadow(0 14px 12px rgba(0,0,0,.24))' }
      ], { duration: 200, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).finished.catch(() => {});
      if (!alive()) return;
      A($('.spin', up), [{ transform: spinFrom === 'none' ? 'rotateX(0deg)' : spinFrom }, { transform: 'rotateX(16deg)' }], { duration: 520, easing: 'ease-in', fill: 'forwards' });
      const rise = A(up, [
        { transform: 'translateY(-6%) scale(1.07)', filter: 'drop-shadow(0 14px 12px rgba(0,0,0,.24))' },
        { transform: `translateY(${out}px) scale(1.07)`, filter: 'drop-shadow(0 22px 18px rgba(0,0,0,.18))' }
      ], { duration: 520, easing: 'cubic-bezier(.5,0,.75,.4)', fill: 'forwards' });
      // mientras sube, el estuche empieza a cerrarse
      if (fromCase && el.caseEl.classList.contains('opened')) await wait(260);
      else await rise.finished.catch(() => {});
      if (!alive()) return;
    }
    // 1) el estuche se cierra
    if (fromCase && el.caseEl.classList.contains('opened')) {
      await closeCase(); if (!alive()) return;
    }
    // 2) la DS de la idea aparece en su sitio, con las pantallas vacías
    el.ds.classList.add('blank');
    if (location.pathname !== target) pushRoute(target);
    render(); window.scrollTo({ top: 0 });
    el.ds.classList.add('blank');
    const shown = A(el.ds, [{ opacity: 0 }, { opacity: 1 }], { duration: fromCase ? 320 : 180, easing: 'ease-out', fill: 'forwards' });
    await shown.finished.catch(() => {}); if (!alive()) return;
    const D = el.ds.getBoundingClientRect();

    // 3) el cartucho baja desde arriba del todo y se mete por detrás de la consola (a su tamaño real)
    const cw = D.width * CART_TO_DS, ch = cw * 562 / 520;
    const fly = document.createElement('div'); fly.className = 'fly-cart drop';
    fly.innerHTML = cart3d(item, { spin: false });
    // capas: barra superior (30) < cartucho (35) < consola (40): pasa por delante de todo y solo la DS lo tapa
    Object.assign(fly.style, { left: (D.left + D.width / 2 - cw / 2) + 'px', top: (-ch * 1.15) + 'px', width: cw + 'px', height: ch + 'px', perspective: '900px', zIndex: '35' });
    if (getComputedStyle(el.stage).position === 'static') el.stage.style.position = 'relative';
    el.stage.style.zIndex = '40'; el.stage.style.pointerEvents = 'none';
    document.body.append(fly); run.nodes.push(fly);
    $('.spin', fly).style.transform = 'rotateY(180deg) rotateX(14deg)';   // entra de espaldas, por la ranura trasera
    const endY = D.top + ch * 0.55 + ch * 1.15;                           // ya oculto detrás de la consola
    await A(fly, [
      { transform: 'translateY(0)' },
      { transform: `translateY(${endY * 0.93}px)`, offset: 0.86 },
      { transform: `translateY(${endY}px)` }
    ], { duration: 900, easing: 'cubic-bezier(.45,.02,.65,1)', fill: 'forwards' }).finished.catch(() => {});
    if (!alive()) return;
    sfx('insert');
    A(el.ds, [{ transform: 'translateY(0)' }, { transform: 'translateY(.3%)' }, { transform: 'translateY(0)' }], { duration: 140, easing: 'ease-out' });
    await wait(160); if (!alive()) return;

    // 4) las pantallas pasan de vacías (blanco) a la idea, sin fundido a negro
    el.ds.classList.remove('blank');
    $$('.screen > *', el.ds).forEach(n => n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' }));
    sfx('power');
    cleanupInsert();
  }

  /* ---------------------------------------------------------------
     9. Páginas de campaña
     --------------------------------------------------------------- */
  function viewProject(id, opts = {}) {
    const i = P.findIndex(p => p.id === id);
    if (i < 0) return viewNotFound();
    showDS();
    const p = P[i];
    // orden al pasar de idea en idea con << >> (el de tu antigua web); las que no están en la lista van al final
    const ORDER = ['darin', 'revolut', 'ultimate-skincare', 'education-pays', 'squeeze-it', 'jungle', 'disney-belleza', 'ecoembes', 'direccion-de-arte'];
    const NAV = ORDER.map(id => P.find(x => x.id === id)).filter(Boolean).concat(P.filter(x => !ORDER.includes(x.id))).filter(x => !x.hidden);
    const j = NAV.indexOf(P[i]);
    const prev = j < 0 ? NAV[NAV.length - 1] : NAV[(j - 1 + NAV.length) % NAV.length], next = j < 0 ? NAV[0] : NAV[(j + 1) % NAV.length];
    const m = p.media;
    if (m.type === 'videos' && el.top.dataset.id !== id) state.vid = m.start || 0;

    if (!opts.keepTop || el.top.dataset.id !== id || !$('.scr-media', el.top)) {
      el.top.dataset.id = id;
      const navHtml = nav(
        `<a href="/idea/${prev.id}/" aria-label="${t('prev')}: ${esc(title(prev))}">&lt;&lt;</a>`,
        `<a href="/ideas/" data-back>BACK</a>`,
        `<a href="/idea/${next.id}/" aria-label="${t('next')}: ${esc(title(next))}">&gt;&gt;</a>`);
      let media = '';
      if (m.type === 'video' || m.type === 'videos') {
        const cm = curMedia(p);
        media = `<button class="poster-btn${cm.vertical ? ' vert' : ''}" type="button" data-play aria-label="${t('play')}: ${esc(title(p))}${m.type === 'videos' ? ' — ' + esc(tx(cm.label)) : ''}">
          <img src="${cm.poster}" alt="${esc(title(p))} — ${esc(p.client)}" decoding="async" fetchpriority="high"></button>`;
      } else if (m.type === 'board') {
        media = `<button class="poster-btn" type="button" data-zoom aria-label="${t('expandBoard')}">${ZOOM_ICO}<img src="${m.src}" alt="Board — ${esc(title(p))}" decoding="async" fetchpriority="high"></button>`;
      } else if (m.type === 'images') {
        media = `<button class="poster-btn" type="button" data-zoom aria-label="${t('expandImage')}">${ZOOM_ICO}<img src="${m.images[0].src}" alt="${esc(tx(m.images[0].alt))}" decoding="async"></button>`;
      }
      if (m.type === 'gallery') {
        // dirección de arte: composición a pantalla completa con el mismo sistema que la de abajo
        screen(el.top, `<img class="fill" src="${m.cover}" alt="${esc(title(p))}" draggable="false">${navHtml}
          <button class="hot dire-open" type="button" data-zoom style="left:0;top:14%;width:100%;height:86%" aria-label="${t('viewGallery')}"></button>
          <span class="dire-ico" style="left:10.69%;top:17.0%">${ZOOM_ICO}</span>`, 'img-scr user-top dire-top');
        $('.dire-open', el.top).addEventListener('click', e => openGallery(e.currentTarget));
      } else {
        const vmenu = m.type === 'videos' ? `<div class="vid-menu" role="group" aria-label="${t('videos')}">${m.items.map((it, k) =>
          `<button type="button" data-vid="${k}" aria-pressed="${k === (state.vid || 0)}">${esc(tx(it.label))}</button>`).join('')}</div>` : '';
        screen(el.top, `${navHtml}<div class="media-box">${media}</div>${vmenu}`, 'scr-media ui');
        bindTop(p);
      }
    }

    if (m.type === 'gallery') {
      screen(el.bottom, `
        <img class="fill" src="${m.collage}" alt="${esc(title(p))}" draggable="false">
        <a class="hot hot-vis" style="left:10.63%;top:20.38%;width:35.42%;height:25.45%" href="/idea/disney-belleza/" aria-label="Disney — Donde habita la belleza"></a>
        <a class="hot hot-vis" style="left:48.65%;top:20.38%;width:40.71%;height:25.45%" href="/idea/squeeze-it/" aria-label="Squeeze it, goodbye zit"></a>
        <button class="hot hot-vis" style="left:10.63%;top:49.3%;width:78.74%;height:30.32%" type="button" data-zoom aria-label="${t('viewGallery')}"></button>`, 'img-scr');
      $('[data-zoom]', el.bottom).addEventListener('click', e => openGallery(e.currentTarget));
    } else {
      const meta = [p.client && `<span class="m-client">${esc(p.client)}</span>`, agency(p) && `<span>${esc(agency(p))}</span>`, p.year && `<span>${esc(p.year)}</span>`].filter(Boolean).join('');
      const credits = p.credits.map(c => `<div class="credit"><dt>${esc(c.role)}</dt><dd>${c.names.map(esc).join('<br>')}</dd></div>`).join('');
      // premios agrupados por festival: el festival en DS, debajo medalla y categoría
      const awardLine = a => { const [m, ...rest] = tx(a).split(' · '); return `<li>${rest.length ? `<span class="aw-medal">${esc(m)}</span> <b>${esc(rest.join(' · '))}</b>` : `<b>${esc(m)}</b>`}</li>`; };
      // móvil: resumen por festival («x1 oro», «x2 plata»…), en el orden en que aparecen
      const awardSum = items => { const c = []; items.forEach(a => { const m = tx(a).split(' · ')[0].toLocaleLowerCase(lang); let o = c.find(x => x.m === m); if (!o) c.push(o = { m, n: 0 }); o.n++; }); return `<ul class="aw-sum">${c.map(o => `<li>x${o.n} ${esc(o.m)}</li>`).join('')}</ul>`; };
      const fests = []; (p.awards || []).forEach(a => { const f = a.festival || ''; let g = fests.find(x => x.f === f); if (!g) fests.push(g = { f, items: [] }); g.items.push(a); });
      // por importancia: dentro de cada festival, de oro a shortlist; los festivales, por su mejor premio y luego por cuántos
      const RANK = ['grand prix', 'oro', 'plata', 'bronce', 'shortlist'];
      const rank = a => { const k = RANK.indexOf((a.es || '').split(' · ')[0].toLocaleLowerCase('es')); return k < 0 ? RANK.length : k; };
      const PRESTIGE = ['El Ojo de Iberoamérica', 'El Sol', 'FIAP', 'AD Social Media Awards'];
      const pr = f => { const k = PRESTIGE.indexOf(f); return k < 0 ? PRESTIGE.length : k; };
      fests.forEach(g => g.items.sort((x, y) => rank(x) - rank(y)));
      const score = g => RANK.map((_, k) => g.items.filter(a => rank(a) === k).length);
      fests.sort((x, y) => { const a = score(x), b = score(y); for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return b[k] - a[k]; return pr(x.f) - pr(y.f); });
      const awards = fests.length ? `<h2 class="sub">${t('awards')}</h2><div class="awards">${fests.map(g => `<div class="aw-fest">${g.f ? `<h3>${esc(g.f)}</h3>` : ''}<ul class="aw-full">${g.items.map(awardLine).join('')}</ul>${awardSum(g.items)}</div>`).join('')}</div>` : '';
      const link = m.link ? `<p class="ext-link"><a href="${esc(m.link.url)}" target="_blank" rel="noopener">${esc(m.link.label)}</a></p>` : '';
      const note = p.note ? `<p class="note">${linkify(tx(p.note), m.link)}</p>` : '';
      const b = screen(el.bottom, `<article class="info" tabindex="0" aria-label="${esc(title(p))}">
        <h1>${esc(title(p))}</h1>
        <p class="meta">${meta}</p>
        ${paras(tx(p.text))}
        ${link}
        ${credits ? `<dl class="credits">${credits}</dl>` : ''}${awards}${note}
      </article>
      <button type="button" class="m-more" aria-label="${t('readMore')}">${t('readMore')} &darr;</button>`, 'scr-text ui');
      watchScroll($('.info', b), b);
      $('.m-more', b).addEventListener('click', () => { const f = $('#m-ficha'); if (f) f.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); });
      // móvil en vertical: la ficha completa, cómoda de leer, debajo de la consola (con scroll natural)
      mFicha(`<article class="mf-body">
        <h2 class="mf-title">${esc(title(p))}</h2>
        <p class="meta">${meta}</p>
        ${paras(tx(p.text))}
        ${link}
        ${credits ? `<dl class="credits">${credits}</dl>` : ''}${awards}${note}
      </article>
      <nav class="mf-nav" aria-label="${t('allIdeas')}">
        <a href="/idea/${prev.id}/">&lt;&lt; ${t('prevIdea')}</a>
        <a href="/ideas/" data-back>${t('allIdeas')}</a>
        <a href="/idea/${next.id}/">${t('nextIdea')} &gt;&gt;</a>
      </nav>`);
    }
    setTitle();
  }
  // texto de la idea: cada línea en blanco del content.json separa un párrafo
  const paras = s => (s || '').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean).map(x => `<p class="body">${esc(x)}</p>`).join('');
  function mFicha(html) {
    let f = $('#m-ficha');
    if (!html) { if (f) f.remove(); return; }
    if (!f) { f = document.createElement('section'); f.id = 'm-ficha'; f.className = 'm-ficha'; el.ds.after(f); }
    f.innerHTML = html;
  }
  const ZOOM_ICO = `<img class="zoom-ico" src="/assets/img/ampliar.png" alt="" aria-hidden="true" width="18" height="18" draggable="false">`;
  function linkify(text, link) {
    let s = esc(text);
    if (link) s = s.replace(esc(link.label), `<a href="${esc(link.url)}" target="_blank" rel="noopener">${esc(link.label)}</a>`);
    return s;
  }
  function bindTop(p) {
    const play = $('[data-play]', el.top);
    if (play) play.addEventListener('click', () => startVideo(p));
    $$('.vid-menu [data-vid]', el.top).forEach(b => b.addEventListener('click', () => pickVideo(p, +b.dataset.vid)));
    $$('.media-box [data-zoom]', el.top).forEach(b => b.addEventListener('click', () => openMedia(p, b)));
  }
  function curMedia(p) { const m = p.media; return m.type === 'videos' ? m.items[Math.min(state.vid || 0, m.items.length - 1)] : m; }
  // cambia de pieza en el menú de vídeos: para la que sonaba y arranca la elegida
  function pickVideo(p, k) {
    if (k === (state.vid || 0) && $('video.case-video', el.top)) return;
    state.vid = k; sfx('move');
    const box = $('.media-box', el.top), cm = curMedia(p);
    $$('video', box).forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });
    box.innerHTML = `<button class="poster-btn${cm.vertical ? ' vert' : ''}" type="button" data-play aria-label="${t('play')}: ${esc(title(p))} — ${esc(tx(cm.label))}"><img src="${cm.poster}" alt="" decoding="async"></button>`;
    $('[data-play]', box).addEventListener('click', () => startVideo(p));
    $$('.vid-menu [data-vid]', el.top).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.vid === k)));
    startVideo(p, false, true);
  }
  function watchScroll(sc, wrap) {
    if (!sc) return;
    const upd = () => wrap.classList.toggle('more', sc.scrollHeight - sc.scrollTop - sc.clientHeight > 6);
    sc.addEventListener('scroll', upd, { passive: true }); requestAnimationFrame(upd); setTimeout(upd, 400);
  }

  /* ---------------------------------------------------------------
     10. Vídeos: solo se descargan al darle a play; uno cada vez
     --------------------------------------------------------------- */
  function embedSrc(url) {
    const yt = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
    const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
    if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    if (vm) return `https://player.vimeo.com/video/${vm[1]}?autoplay=1&byline=0&title=0&portrait=0${vm[2] ? '&h=' + vm[2] : ''}`;
    return null;
  }
  function mediaMessage(box, msg) {
    $('.media-msg', box)?.remove();
    const n = document.createElement('p'); n.className = 'media-msg'; n.textContent = msg; box.appendChild(n);
  }
  function startVideo(p, thenExpand, quiet) {
    const m = curMedia(p), box = $('.media-box', el.top), btn = $('[data-play]', box);
    if (!box || !btn) return null;
    if (!quiet) sfx('accept');
    const em = m.embed && embedSrc(m.embed);
    if (em) {
      const f = document.createElement('iframe');
      f.className = 'embed'; f.src = em; f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = title(p);
      btn.replaceWith(f); return f;
    }
    if (!m.src) { mediaMessage(box, t('videoSoon')); sfx('error'); return null; }
    const v = document.createElement('video');
    v.className = 'case-video' + (m.vertical ? ' vert' : ''); v.controls = true; v.playsInline = true; v.preload = 'metadata'; v.poster = m.poster; v.src = m.src;
    v.setAttribute('controlslist', 'nodownload');
    v.addEventListener('error', () => {
      if (v.classList.contains('in-viewer')) closeViewer(true);
      const b2 = btn; v.replaceWith(b2);
      mediaMessage(box, navigator.onLine ? t('videoSoon') : t('offline')); sfx('error');
    }, { once: true });
    btn.replaceWith(v);
    v.play().catch(() => {});
    return v;
  }
  // nunca dos vídeos a la vez
  document.addEventListener('play', e => {
    $$('video').forEach(v => { if (v !== e.target && v !== el.introVideo && !v.paused) v.pause(); });
    startup.pause();
  }, true);

  /* ---------------------------------------------------------------
     11. Visor ampliado: vídeo, boards (zoom real), imágenes y galería
     --------------------------------------------------------------- */
  const V = { mode: null, items: [], index: 0, scale: 1, fit: 1, max: 1, x: 0, y: 0, nat: { w: 1, h: 1 }, video: null, placeholder: null, opener: null, fromGrid: false, gridScroll: 0 };
  function openViewerShell(mode, opener) {
    V.mode = mode; el.viewer.dataset.mode = mode;
    if (!el.viewer.open) { V.opener = opener || document.activeElement; el.viewer.showModal(); sfx('accept'); stylus.attach(el.viewer); }
  }
  function closeViewer(silent) {
    if (!el.viewer.open) return;
    if (V.video && V.placeholder) {           // el vídeo vuelve a su pantalla y sigue donde iba
      V.placeholder.replaceWith(V.video); V.video.classList.remove('in-viewer');
    }
    V.video = null; V.placeholder = null;
    el.viewer.close();
    el.vBody.innerHTML = ''; el.vTools.innerHTML = ''; el.vCount.textContent = '';
    stylus.attach(document.body);
    if (!silent) sfx('back');
    const o = V.opener; V.opener = null;
    if (o && document.contains(o)) o.focus({ preventScroll: true });
  }
  el.vClose.addEventListener('click', () => { if (V.mode === 'single' && V.fromGrid) showGrid(); else closeViewer(); });
  el.viewer.addEventListener('cancel', e => { e.preventDefault(); if (V.mode === 'single' && V.fromGrid) showGrid(); else closeViewer(); });

  function openMedia(p, opener) {
    const m = p.media;
    if (m.type === 'video' || m.type === 'videos') return expandVideo(p, opener);
    if (m.type === 'board') return openSingle([{ src: m.src, w: m.w, h: m.h, alt: `Board — ${title(p)}` }], 0, opener);
    if (m.type === 'images') return openSingle(m.images.map(im => ({ ...im, alt: tx(im.alt) })), 0, opener);
    if (m.type === 'gallery') return openGallery(opener);
  }
  function expandVideo(p, opener) {
    const box = $('.media-box', el.top);
    let v = $('video.case-video', box), iframe = $('iframe.embed', box);
    if (!v && !iframe) {                       // aún no estaba sonando: arranca y amplía
      const node = startVideo(p); if (!node) return;
      if (node.tagName === 'VIDEO') v = node; else iframe = node;
    }
    openViewerShell('video', opener);
    el.vCount.textContent = title(p);
    if (v) {
      V.placeholder = document.createElement('div'); V.placeholder.className = 'video-placeholder';
      v.replaceWith(V.placeholder); V.video = v; v.classList.add('in-viewer');
      el.vBody.innerHTML = ''; el.vBody.appendChild(v);
      if (v.paused && v.readyState > 0) v.play().catch(() => {});
    } else if (iframe) {
      V.placeholder = document.createElement('div'); V.placeholder.className = 'video-placeholder';
      iframe.replaceWith(V.placeholder); V.video = iframe;
      el.vBody.innerHTML = '<div class="embed-big"></div>'; $('.embed-big', el.vBody).appendChild(iframe);
    }
  }

  // --- imagen individual con zoom real (rueda, doble clic, pellizco, arrastre) ---
  function openSingle(items, index, opener, fromGrid) {
    openViewerShell('single', opener);
    V.items = items; V.index = index; V.fromGrid = !!fromGrid;
    el.vBody.innerHTML = `<div class="zoom-stage" id="zstage"><img class="zoom-img" id="zimg" alt="" draggable="false"></div>
      ${items.length > 1 ? `<button type="button" class="v-arrow v-prev" aria-label="${t('prev')}">&lt;&lt;</button><button type="button" class="v-arrow v-next" aria-label="${t('next')}">&gt;&gt;</button>` : ''}
      <p class="zoom-hint">${t('zoomHint')}</p>`;
    el.vTools.innerHTML = `<button type="button" data-vt="out" aria-label="−">−</button><button type="button" data-vt="fit">${t('fit')}</button><button type="button" data-vt="in" aria-label="+">+</button>`;
    $$('[data-vt]', el.vTools).forEach(b => b.addEventListener('click', () => {
      const a = b.dataset.vt;
      if (a === 'fit') zoomTo(V.fit); else zoomTo(V.scale * (a === 'in' ? 1.6 : 1 / 1.6));
    }));
    $('.v-prev', el.vBody)?.addEventListener('click', () => stepSingle(-1));
    $('.v-next', el.vBody)?.addEventListener('click', () => stepSingle(1));
    bindZoom();
    loadSingle();
  }
  function stepSingle(d) { if (V.items.length < 2) return; V.index = (V.index + d + V.items.length) % V.items.length; sfx('move'); loadSingle(d); }
  function loadSingle(dir) {
    const it = V.items[V.index], img = $('#zimg'); if (!img) return;
    el.vCount.textContent = V.items.length > 1 ? `${V.index + 1} / ${V.items.length}` : '';
    $('.media-msg', el.vBody)?.remove();
    img.alt = it.alt || '';
    img.classList.add('loading');
    const done = () => {
      img.classList.remove('loading');
      fitImage();
      if (!reduced()) img.animate([{ opacity: 0, translate: `${(dir || 0) * 24}px 0` }, { opacity: 1, translate: '0 0' }], { duration: 220, easing: 'ease-out' });
    };
    img.onload = done;
    img.onerror = () => { img.classList.remove('loading'); el.vBody.insertAdjacentHTML('beforeend', `<p class="media-msg">${t('imgError')}</p>`); };
    img.src = it.full || it.src;
    if (img.complete && img.naturalWidth) done();
  }
  function fitImage() {
    const img = $('#zimg'), st = $('#zstage'); if (!img || !st || !img.naturalWidth) return;
    const r = st.getBoundingClientRect();
    V.nat = { w: img.naturalWidth, h: img.naturalHeight };
    V.fit = Math.min(r.width / V.nat.w, r.height / V.nat.h, 1);
    V.max = Math.max(V.fit, 1);                      // como máximo, el tamaño real de la imagen (no se inventa resolución)
    V.scale = V.fit; V.x = 0; V.y = 0; applyZoom();
    $('.zoom-hint', el.vBody)?.classList.toggle('show', V.max > V.fit * 1.15);
    $$('[data-vt]', el.vTools).forEach(b => { b.disabled = V.max <= V.fit * 1.01; });
  }
  function applyZoom() {
    const img = $('#zimg'), stEl = $('#zstage'); if (!img || !stEl) return;
    const st = stEl.getBoundingClientRect();
    const w = V.nat.w * V.scale, h = V.nat.h * V.scale;
    const mx = Math.max(0, (w - st.width) / 2), my = Math.max(0, (h - st.height) / 2);
    V.x = Math.min(mx, Math.max(-mx, V.x)); V.y = Math.min(my, Math.max(-my, V.y));
    img.style.width = V.nat.w + 'px'; img.style.height = V.nat.h + 'px';
    img.style.transform = `translate(-50%, -50%) translate(${V.x}px, ${V.y}px) scale(${V.scale})`;
    stEl.classList.toggle('zoomed', V.scale > V.fit * 1.01);
  }
  function zoomTo(s, cx, cy) {
    const stEl = $('#zstage'); if (!stEl) return;
    const st = stEl.getBoundingClientRect();
    const ns = Math.min(V.max, Math.max(V.fit, s));
    if (cx != null) {                                 // mantiene bajo el puntero el punto en el que haces zoom
      const px = cx - (st.left + st.width / 2) - V.x, py = cy - (st.top + st.height / 2) - V.y;
      V.x -= px * (ns / V.scale - 1); V.y -= py * (ns / V.scale - 1);
    }
    V.scale = ns; applyZoom();
  }
  function bindZoom() {
    const st = $('#zstage');
    const pts = new Map(); let last = null, pinch = null, moved = false, tap = 0, swipe = null;
    const toggle = (x, y) => zoomTo(V.scale > V.fit * 1.05 ? V.fit : V.max, x, y);
    let touchZoomAt = 0;
    st.addEventListener('dblclick', e => { if (Date.now() - touchZoomAt < 600) return; toggle(e.clientX, e.clientY); });
    st.addEventListener('wheel', e => { e.preventDefault(); zoomTo(V.scale * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX, e.clientY); }, { passive: false });
    st.addEventListener('pointerdown', e => {
      st.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      last = { x: e.clientX, y: e.clientY }; swipe = { x: e.clientX, y: e.clientY }; moved = false;
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: V.scale, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; }
    });
    st.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; zoomTo(pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, pinch.cx, pinch.cy); moved = true; return; }
      if (last && V.scale > V.fit * 1.01) { V.x += e.clientX - last.x; V.y += e.clientY - last.y; applyZoom(); moved = true; }
      if (last) last = { x: e.clientX, y: e.clientY };
    });
    const up = e => {
      if (swipe && !moved && pts.size === 1 && V.scale <= V.fit * 1.01 && V.items.length > 1 && e.pointerType !== 'mouse') {
        const dx = e.clientX - swipe.x; if (Math.abs(dx) > 50) { stepSingle(dx < 0 ? 1 : -1); moved = true; }
      }
      if (e.pointerType !== 'mouse' && !moved) { const n = Date.now(); if (n - tap < 300) { toggle(e.clientX, e.clientY); touchZoomAt = n; tap = 0; } else tap = n; }
      pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { last = null; swipe = null; }
    };
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', e => { pts.delete(e.pointerId); pinch = null; });
  }
  addEventListener('resize', () => { if (el.viewer.open && V.mode === 'single') fitImage(); });

  // --- galería de dirección de arte (orden y filas en content.json) ---
  const galleryItems = () => C.gallery.flat().map(g => ({ id: g.id, src: `/assets/img/galeria/${g.id}.webp`, full: `/assets/img/galeria/full/${g.id}.webp`, w: g.w, h: g.h, alt: tx(g.alt) }));
  function openGallery(opener) { V.gridScroll = 0; openViewerShell('grid', opener); showGrid(); }
  function showGrid() {
    V.mode = 'grid'; el.viewer.dataset.mode = 'grid'; V.fromGrid = false;
    const gp = P.find(p => p.media.type === 'gallery');
    el.vCount.textContent = gp ? title(gp) : t('gallery');
    el.vTools.innerHTML = '';
    let n = 0;
    el.vBody.innerHTML = `<div class="gallery">${C.gallery.map(row => `<div class="g-row${row.length > 1 ? ' pair' : ''}">${row.map(g => {
      const i = n++;
      return `<button type="button" class="g-item" data-g="${i}" style="flex:${(g.w / g.h).toFixed(4)} 1 0;--r:${(g.w / g.h).toFixed(4)}" aria-label="${esc(tx(g.alt))}">
        <img src="/assets/img/galeria/${g.id}.webp" alt="${esc(tx(g.alt))}" loading="lazy" decoding="async" width="${g.w}" height="${g.h}"></button>`;
    }).join('')}</div>`).join('')}</div>`;
    requestAnimationFrame(() => { el.vBody.scrollTop = V.gridScroll || 0; });
    $$('.g-item', el.vBody).forEach(b => b.addEventListener('click', () => {
      V.gridScroll = el.vBody.scrollTop;
      openSingle(galleryItems(), +b.dataset.g, b, true);
    }));
  }

  /* ---------------------------------------------------------------
     12. Usuario (ficha de jugadora DS) y Chat (PictoChat)
     --------------------------------------------------------------- */
  function viewUser() {
    showDS();
    screen(el.top, `
      <img class="fill cover" src="/assets/img/usuario-top.webp" alt="${esc(S.name)}" draggable="false">
      ${nav('', '<a href="/" data-back>BACK</a>', '')}`, 'img-scr user-top');
    screen(el.bottom, `<div class="about" tabindex="0">${tx(S.about).map(x => `<p>${esc(x)}</p>`).join('')}</div>`, 'scr-profile ui');
    mFicha(`<article class="mf-body mf-about"><h2 class="mf-title">${esc(S.name)}</h2>${tx(S.about).map(x => `<p class="body">${esc(x)}</p>`).join('')}<p class="mf-mail"><a href="/chat/">${t('contact')} &gt;&gt;</a></p></article>`);
  }
  function viewChat() {
    showDS();
    screen(el.top, `
      ${nav('', '<a href="/" data-back>BACK</a>', '')}
      <a class="chat-top" href="mailto:${esc(S.email)}" aria-label="${t('writeMe')}: ${esc(S.email)}">
        <img class="chat-bubbles" src="/assets/img/chat-top.png" alt="" draggable="false">
        <img class="chat-hand" src="/assets/img/mano.png" alt="" draggable="false">
      </a>`, 'scr-chat ui');
    const tel = S.phone.replace(/\s/g, '');
    const b = screen(el.bottom, `
      <img class="fill" src="/assets/img/${lang === 'en' ? 'chat-ds-en' : 'chat-ds'}.webp" alt="" draggable="false">
      <a class="hot pc-line" style="left:31%;top:8%;width:66%;height:14%" href="tel:${tel}" aria-label="${t('call')}: ${esc(S.phone)}"><span class="pc-text">${esc(S.phone)}</span></a>
      <a class="hot pc-line" style="left:9%;top:29%;width:76%;height:15%" href="mailto:${esc(S.email)}" aria-label="${t('writeMe')}: ${esc(S.email)}"><span class="pc-text">${esc(S.email)}</span></a>
      <button type="button" class="pc-copy">${t('copyEmail')}</button>`, 'img-scr chat-scr');
    $('.pc-copy', b).addEventListener('click', async e => {
      const btn = e.currentTarget;
      let ok = false;
      try { await navigator.clipboard.writeText(S.email); ok = true; } catch (err) {
        const ta = document.createElement('textarea'); ta.value = S.email; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove();
      }
      if (!ok) { toast(S.email); return; }
      btn.textContent = t('copied'); btn.classList.add('ok'); sfx('accept'); toast(`${t('copied')} ${S.email}`);
      setTimeout(() => { btn.textContent = t('copyEmail'); btn.classList.remove('ok'); }, 2200);
    });
  }

  /* ---------------------------------------------------------------
     13. Videojuego (cartucho especial) y 404
     --------------------------------------------------------------- */
  function viewGame() {
    if (!GAME) return viewNotFound();
    showDS();
    screen(el.top, `${nav('', '<a href="/ideas/" data-back>BACK</a>', '')}
      <div class="media-box"><img class="game-cover" src="/assets/cart/${GAME.id}.webp" alt="${esc(GAME.title)}" draggable="false"></div>`, 'scr-media ui');
    const b = screen(el.bottom, `<article class="info game-info">
      <h1>${esc(GAME.title)}</h1><p class="meta"><span class="m-client">${t('game')}</span><span>${esc(S.name)}</span></p>
      <p class="body">${esc(tx(GAME.text))}</p>
      ${GAME.available ? `<button type="button" class="ds-btn big" id="play-game">${t('playGame')} &gt;&gt;</button>` : `<p class="soon">${t('gameSoon')}</p>`}
    </article>`, 'scr-text ui');
    $('#play-game', b)?.addEventListener('click', openGame);
  }
  function openGame() {
    if (!GAME || !GAME.available) return;
    openGameLayer(GAME.url, GAME.title);
  }
  function openGameLayer(url, name) {
    sfx('power'); state.gameOpen = true;
    $$('video').forEach(v => v.pause()); startup.pause();
    if (!$('iframe', el.game)) el.game.insertAdjacentHTML('beforeend', `<iframe src="${esc(url)}" title="${esc(name)}" allow="fullscreen; autoplay" allowfullscreen></iframe>`);
    el.game.hidden = false; document.body.classList.add('game-open');
    stylus.frame($('iframe', el.game));
  }
  function closeGame() {
    if (el.game.hidden) return;
    el.game.hidden = true; document.body.classList.remove('game-open');
    $('iframe', el.game)?.remove(); state.gameOpen = false; stylus.frame(null); stylus.hide(false);
  }
  $('#game-fs').addEventListener('click', () => { const f = $('iframe', el.game); (f?.requestFullscreen || f?.webkitRequestFullscreen)?.call(f); });
  function viewNotFound() {
    showDS();
    screen(el.top, `<div class="big-msg"><p>${t('notFound')}</p></div>`, 'ui');
    screen(el.bottom, `<div class="big-msg"><a class="ds-btn" href="/">${t('goHome')} &gt;&gt;</a></div>`, 'ui');
  }

  /* ---------------------------------------------------------------
     14. Acceso rápido a todos los proyectos
     --------------------------------------------------------------- */
  function buildQuick() {
    el.quickList.innerHTML = carts().map(p => `<li><a href="${p.game ? '/jugar/' : `/idea/${p.id}/`}">
      <img src="${p.cart}" alt="" loading="lazy" decoding="async"><span class="q-client">${esc(p.game ? t('game') : (p.client || ''))}</span><span class="q-title">${esc(title(p))}</span><span class="q-year">${esc(p.year || '')}</span></a></li>`).join('');
  }
  // «Proyectos» (barra superior) lleva directamente al estuche; el listado rápido queda en el código por si se quiere recuperar
  $('#quick-close').addEventListener('click', () => el.quick.close());
  el.quick.addEventListener('close', () => stylus.attach(document.body));
  el.quick.addEventListener('click', e => { if (e.target === el.quick) el.quick.close(); });

  /* ---------------------------------------------------------------
     15. Modo Game Boy (solo la interfaz: tus campañas siempre en color)
     --------------------------------------------------------------- */
  function setGB(on, animate) {
    document.body.classList.toggle('gb', on);
    localStorage.setItem('gb', on ? '1' : '0');
    $$('[data-gb]').forEach(b => b.setAttribute('aria-pressed', String(on)));
    if (animate && !reduced()) {
      el.ds.classList.remove('gb-switch'); void el.ds.offsetWidth; el.ds.classList.add('gb-switch');
      setTimeout(() => el.ds.classList.remove('gb-switch'), 650);
    }
  }
  /* ---------------------------------------------------------------
     15b. Minijuego «Rompe lo que puedas»
     La propia web se convierte en el juego: la DS sube y se encoge un poco, aparece una barra abajo
     y cada trozo de la página (consola, pantallas, botones) es un bloque que se rompe en píxeles de su color.
     Nada de la web se toca: un lienzo encima tapa con blanco lo que se rompe. Al salir se quita y todo queda igual.
     --------------------------------------------------------------- */
  const ROMPE_TX = {
    es: { start: 'Rompe lo que puedas.', lost: 'Bueno, tampoco estaban tan mal las campañas.', won: 'Enhorabuena. Te has cargado mi porfolio.',
          again: 'Volver a jugar', back: 'Volver al porfolio', score: 'Puntos', lives: 'Vidas', best: 'Récord', exit: 'Salir' },
    en: { start: 'Break what you can.', lost: 'Well, the campaigns weren’t that bad.', won: 'Congratulations. You’ve wrecked my portfolio.',
          again: 'Play again', back: 'Back to portfolio', score: 'Score', lives: 'Lives', best: 'Best', exit: 'Exit' }
  };
  const rt = k => (ROMPE_TX[lang] || ROMPE_TX.es)[k];
  // sonidos retro breves (onda cuadrada y ruido), con un pelín de variación como los de la web
  const ROMPE_SFX = {
    rpad:  n => { const f = vary(330, 0.04); tone(f, n, 0.045, 'square', 0.03); tone(f * 2, n + 0.012, 0.03, 'square', 0.012); },
    rwall: n => tone(vary(880, 0.05), n, 0.02, 'square', 0.014),
    rbrick: n => { const f = vary(620 + Math.min(rompe?.combo || 0, 6) * 70, 0.03); tone(f, n, 0.05, 'square', 0.026, f * 0.55); noise(n, 0.05, 0.05, vary(2600, 0.2), 0.9); },
    rlose: n => { [392, 311, 233].forEach((f, i) => tone(f, n + i * 0.11, 0.12, 'square', 0.03, f * 0.9)); noise(n + 0.3, 0.18, 0.03, 500, 0.6); },
    rwin:  n => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, n + i * 0.07, 0.09, 'square', 0.024)),
    rover: n => [262, 247, 220, 196].forEach((f, i) => tone(f, n + i * 0.13, 0.14, 'square', 0.026)),
    rgo:   n => { tone(523, n, 0.04, 'square', 0.022); tone(784, n + 0.05, 0.06, 'square', 0.022); }
  };
  const BEST_KEY = 'rompe.best';
  let rompe = null;

  function openRompe() {
    if (rompe || state.busy) return;
    const R = rompe = {
      on: true, score: 0, lives: 3, best: +(localStorage.getItem(BEST_KEY) || 0), combo: 0,
      bricks: [], parts: [], broken: [], phase: 'intro', keys: { l: false, r: false }, raf: 0, last: 0,
      saved: { tr: el.ds.style.transform, to: el.ds.style.transformOrigin, tn: el.ds.style.transition, sx: scrollX, sy: scrollY }
    };
    sfx('rgo');
    scrollTo(0, 0);
    document.documentElement.classList.add('rompe-on');
    stylus.hide(true);
    // lienzo, marcador y mensajes (con la letra y los colores de la web)
    R.cv = document.createElement('canvas'); R.cv.className = 'rompe-cv'; R.cv.setAttribute('aria-hidden', 'true');
    R.hud = document.createElement('div'); R.hud.className = 'rompe-hud';
    R.hud.innerHTML = `<div class="rh-left"><span>${esc(rt('score'))} <b class="rh-score">0</b></span><span>${esc(rt('lives'))} <b class="rh-lives"></b></span><span>${esc(rt('best'))} <b class="rh-best"></b></span></div><button type="button" class="rh-exit">${esc(rt('exit'))}</button>`;
    R.msg = document.createElement('div'); R.msg.className = 'rompe-msg'; R.msg.setAttribute('role', 'status');
    document.body.append(R.cv, R.hud, R.msg);
    R.ctx = R.cv.getContext('2d');
    R.hud.querySelector('.rh-exit').addEventListener('click', () => closeRompe());
    paintHud();
    // entrada: ratón, dedo y teclado (el teclado de la web queda en pausa mientras se juega)
    R.onMove = e => { if (R.geo) R.target = e.clientX; };
    R.onDown = e => { if (R.geo) R.target = e.clientX; if (R.phase === 'ready') launch(); };
    R.onKey = e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const down = e.type === 'keydown';
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') R.keys.l = down;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') R.keys.r = down;
      else if (down && e.key === 'Escape') closeRompe();
      else if (down && (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp')) {
        if (R.phase === 'ready') launch();
        else if (R.phase === 'end' && document.activeElement && R.msg.contains(document.activeElement)) return;   // Enter normal en los botones del final
        else if (R.phase === 'end') restartRompe();
      } else if (e.key === 'Tab' && R.phase === 'end') return;
      e.preventDefault(); e.stopImmediatePropagation();
    };
    R.cv.addEventListener('pointermove', R.onMove);
    R.cv.addEventListener('pointerdown', R.onDown);
    addEventListener('keydown', R.onKey, true); addEventListener('keyup', R.onKey, true);
    R.onResize = () => { clearTimeout(R.rz); R.rz = setTimeout(relayout, 140); };
    addEventListener('resize', R.onResize);
    R.onVis = () => { R.last = 0; };
    document.addEventListener('visibilitychange', R.onVis);
    // la DS sube y se encoge para dejar sitio a la barra
    layout(true).then(() => { if (rompe !== R) return; buildBricks(); placeBall(); showMsg(rt('start')); R.phase = 'ready'; R.readyAt = performance.now(); });
    R.raf = requestAnimationFrame(loop);
  }

  // geometría: todo se calcula a partir del tamaño real de la ventana
  function geometry() {
    const W = innerWidth, H = innerHeight;
    const hudH = rompe.hud.getBoundingClientRect().height || 44;
    const unit = Math.min(W, H);
    const bottom = Math.max(54, H * 0.085) + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sb')) || 0);
    const padY = H - bottom;
    const zoneTop = hudH + 6, zoneH = (padY - zoneTop) * 0.6;
    return {
      W, H, hudH, padY, zoneTop, zoneH,
      ballR: Math.max(3.5, Math.min(7, unit * 0.0085)),
      padW: Math.max(70, Math.min(200, W * 0.17)), padH: Math.max(5, Math.min(9, unit * 0.009)),
      speed0: (padY - zoneTop) / 1.2      // cruza el campo en ~1,2 s, en cualquier pantalla
    };
  }
  function layout(animate) {
    const R = rompe, g = R.geo = geometry();
    const dpr = Math.min(2, devicePixelRatio || 1);
    R.cv.width = Math.round(g.W * dpr); R.cv.height = Math.round(g.H * dpr); R.dpr = dpr;
    R.cv.style.width = g.W + 'px'; R.cv.style.height = g.H + 'px';
    // medir la DS sin transformar y llevarla a la franja de arriba
    el.ds.style.transition = 'none'; el.ds.style.transform = R.saved.tr; el.ds.style.transformOrigin = '0 0';
    const r0 = el.ds.getBoundingClientRect();
    const s = Math.min(1, g.zoneH / r0.height, (g.W * 0.96) / r0.width);
    const tx = (g.W - r0.width * s) / 2 - r0.left, ty = g.zoneTop - r0.top;
    const to = `translate(${tx}px, ${ty}px) scale(${s})`;
    R.dsBox = { x: r0.left + tx, y: g.zoneTop, w: r0.width * s, h: r0.height * s };
    // campo de juego: en pantallas anchas, una columna alrededor de la DS (si no, la pelota se pierde por los lados)
    const fw = Math.min(g.W, Math.max(g.H * 0.9, R.dsBox.w * 1.5));
    g.fx0 = (g.W - fw) / 2; g.fx1 = g.fx0 + fw; g.framed = fw < g.W - 4;
    g.padW = Math.max(70, Math.min(200, fw * 0.17));
    if (R.px == null) R.px = g.W / 2;
    R.px = Math.max(g.fx0 + g.padW / 2, Math.min(g.fx1 - g.padW / 2, R.px)); R.target = R.px;
    if (!animate || reduced()) { el.ds.style.transform = to; return Promise.resolve(); }
    void el.ds.offsetWidth;
    el.ds.style.transition = 'transform .42s cubic-bezier(.2,.8,.2,1)'; el.ds.style.transform = to;
    R.intro = performance.now();
    return wait(440);
  }
  function relayout() {
    const R = rompe; if (!R) return;
    // lo roto se guarda en coordenadas relativas a la DS: al cambiar de tamaño se rompe lo mismo
    const b = R.dsBox, rel = R.bricks.filter(k => k.dead).map(k => ({ x: (k.x + k.w / 2 - b.x) / b.w, y: (k.y + k.h / 2 - b.y) / b.h }));
    layout(false);
    buildBricks();
    const nb = R.dsBox;
    rel.forEach(p => { const x = nb.x + p.x * nb.w, y = nb.y + p.y * nb.h; const k = R.bricks.find(q => !q.dead && x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (k) k.dead = true; });
    R.parts = [];
    if (R.phase === 'play' || R.phase === 'ready') { placeBall(); R.phase = 'ready'; R.readyAt = performance.now(); }
    if (R.phase === 'end') positionMsg();
    checkWin();
  }

  /* Bloques: la DS se divide en una rejilla; cada celda toma los colores reales de lo que hay debajo
     (la foto de la consola, la imagen de la pantalla, el texto o el fondo de cada botón). */
  const imgCache = new WeakMap();
  function pixelsOf(img) {
    let c = imgCache.get(img);
    if (c !== undefined) return c;
    try {
      const nw = img.naturalWidth || img.videoWidth || img.width, nh = img.naturalHeight || img.videoHeight || img.height;
      if (!nw || !nh) throw 0;
      const k = Math.min(1, 900 / Math.max(nw, nh)), w = Math.max(1, Math.round(nw * k)), h = Math.max(1, Math.round(nh * k));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
      c = { w, h, nw, nh, d: g.getImageData(0, 0, w, h).data };
    } catch (e) { c = null; }
    imgCache.set(img, c); return c;
  }
  function sampleImage(node, x, y) {
    const p = pixelsOf(node); if (!p) return [40, 40, 40, 255];
    const r = node.getBoundingClientRect(), fit = getComputedStyle(node).objectFit;
    let bw = r.width, bh = r.height, ox = 0, oy = 0;
    if (fit === 'contain' || fit === 'cover') {
      const k = fit === 'contain' ? Math.min(r.width / p.nw, r.height / p.nh) : Math.max(r.width / p.nw, r.height / p.nh);
      bw = p.nw * k; bh = p.nh * k; ox = (r.width - bw) / 2; oy = (r.height - bh) / 2;
    }
    const u = (x - r.left - ox) / bw, v = (y - r.top - oy) / bh;
    if (u < 0 || v < 0 || u >= 1 || v >= 1) return null;
    const i = (Math.floor(v * p.h) * p.w + Math.floor(u * p.w)) * 4;
    return [p.d[i], p.d[i + 1], p.d[i + 2], p.d[i + 3]];
  }
  const parseRGB = s => { const m = s.match(/[\d.]+/g); return m ? [+m[0], +m[1], +m[2], m[3] == null ? 1 : +m[3]] : null; };
  function colorAt(x, y) {
    for (const n of document.elementsFromPoint(x, y)) {
      if (n === document.body || n === document.documentElement || n === el.stage) return null;
      if (n.closest && (n.closest('.rompe-cv, .rompe-hud, .rompe-msg, .sound, .topbar, .stylus'))) continue;
      const tag = n.tagName;
      if (tag === 'IMG' || tag === 'VIDEO' || tag === 'CANVAS') {
        const c = sampleImage(n, x, y);
        if (c && c[3] > 110) return `rgb(${c[0]},${c[1]},${c[2]})`;
        continue;
      }
      const cs = getComputedStyle(n);
      if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      const hasText = [...n.childNodes].some(t => t.nodeType === 3 && t.textContent.trim());
      if (hasText) return cs.color;
      const bg = parseRGB(cs.backgroundColor);
      if (bg && bg[3] > 0.15) return cs.backgroundColor;
    }
    return null;
  }
  function buildBricks() {
    const R = rompe, b = R.dsBox;
    // ~95 bloques (rectangulares, como en el juego clásico) para que la partida sea corta
    const A = (b.w * b.h) / 95, bw0 = Math.sqrt(A * 2);
    const cols = Math.max(4, Math.round(b.w / bw0)), rows = Math.max(4, Math.round(b.h / (bw0 / 2)));
    const cw = b.w / cols, ch = b.h / rows, SX = 5, SY = 3;
    document.documentElement.classList.add('rompe-probe');      // durante la medición, todo dentro de la DS responde a elementsFromPoint
    R.cv.style.display = 'none';
    const bricks = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = b.x + i * cw, y = b.y + j * ch, cols6 = [];
      let hits = 0;
      for (let v = 0; v < SY; v++) for (let u = 0; u < SX; u++) {
        const c = colorAt(x + (u + 0.5) * cw / SX, y + (v + 0.5) * ch / SY);
        cols6.push(c); if (c) hits++;
      }
      if (hits >= SX * SY * 0.4) bricks.push({ x, y, w: cw, h: ch, i, j, cols: cols6.map(c => lighten(c)), dead: false });
    }
    // la sombra de la consola va con los bloques de abajo: si no, al romperlo todo quedaría una raya gris suelta
    const at = new Set(bricks.map(k => k.i + ',' + k.j));
    bricks.forEach(k => { let jj = k.j + 1; while (jj < rows && !at.has(k.i + ',' + jj)) { k.h += ch; jj++; } });
    R.cv.style.display = '';
    document.documentElement.classList.remove('rompe-probe');
    R.bricks = bricks; R.cell = { SX, SY };
  }
  // el blanco de pantallas y botones se ve en gris claro al volar (si no, desaparecería sobre el fondo)
  function lighten(c) {
    if (!c) return null;
    const v = parseRGB(c); if (!v) return c;
    const L = (0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2]) / 255;
    return L > 0.93 ? '#d6d6d6' : `rgb(${v[0] | 0},${v[1] | 0},${v[2] | 0})`;
  }

  function placeBall() {
    const R = rompe, g = R.geo;
    R.ball = { x: R.px, y: g.padY - g.ballR - 1, vx: 0, vy: 0, stuck: true };
    R.speed = g.speed0;
  }
  function launch() {
    const R = rompe, g = R.geo; if (!R.ball) return;
    const a = (-90 + (Math.random() * 2 - 1) * 28) * Math.PI / 180;
    R.ball.vx = Math.cos(a) * R.speed; R.ball.vy = Math.sin(a) * R.speed; R.ball.stuck = false;
    R.phase = 'play'; R.combo = 0; hideMsg(); sfx('rpad');
  }
  function paintHud() {
    const R = rompe; if (!R) return;
    R.hud.querySelector('.rh-score').textContent = R.score;
    R.hud.querySelector('.rh-lives').textContent = Math.max(0, R.lives);
    R.hud.querySelector('.rh-best').textContent = Math.max(R.best, R.score);
  }
  function positionMsg() {
    const R = rompe, g = R.geo, b = R.dsBox;
    const top = b.y + b.h, mid = (top + g.padY) / 2;
    R.msg.style.top = `${mid}px`;
  }
  function showMsg(text, buttons) {
    const R = rompe; positionMsg();
    R.msg.innerHTML = `<p>${esc(text)}</p>${buttons ? `<div class="rm-btns"><button type="button" class="ds-btn" data-r="again">${esc(rt('again'))}</button><button type="button" class="ds-btn" data-r="back">${esc(rt('back'))}</button></div>` : ''}`;
    R.msg.classList.add('on'); R.msg.classList.toggle('end', !!buttons);
    if (buttons) {
      R.msg.querySelector('[data-r="again"]').addEventListener('click', restartRompe);
      R.msg.querySelector('[data-r="back"]').addEventListener('click', () => closeRompe());
      if (state.kbd) R.msg.querySelector('[data-r="again"]').focus({ preventScroll: true });
    }
  }
  function hideMsg() { rompe.msg.classList.remove('on', 'end'); }

  function shatter(k) {
    const R = rompe, { SX, SY } = R.cell, pw = k.w / SX, ph = k.h / SY;
    // cada muestra de color se parte en 2×2 píxeles que saltan y caen
    for (let v = 0; v < SY; v++) for (let u = 0; u < SX; u++) {
      const c = k.cols[v * SX + u]; if (!c) continue;
      for (let q = 0; q < 4; q++) {
        if (R.parts.length > 1600) R.parts.shift();
        const x = k.x + u * pw + (q & 1) * pw / 2, y = k.y + v * ph + (q >> 1) * ph / 2;
        const sz = Math.max(2, Math.round(Math.min(pw, ph) / 2));
        R.parts.push({ x, y, s: sz, c, vx: (Math.random() * 2 - 1) * 90 + (x - (k.x + k.w / 2)) * 3, vy: -60 - Math.random() * 160, life: 0.7 + Math.random() * 0.5 });
      }
    }
  }
  function hitBrick(k) {
    const R = rompe;
    k.dead = true; shatter(k);
    R.combo = Math.min(R.combo + 1, 6);
    R.score += 10 * R.combo; paintHud();
    R.speed = Math.min(R.geo.speed0 * 2.1, R.speed * 1.012);
    sfx('rbrick');
    checkWin();
  }
  function checkWin() {
    const R = rompe;
    if (R.phase !== 'end' && R.bricks.length && R.bricks.every(k => k.dead)) endRompe(true);
  }
  function endRompe(won) {
    const R = rompe; R.phase = 'end'; R.ball = null;
    if (R.score > R.best) { R.best = R.score; try { localStorage.setItem(BEST_KEY, String(R.score)); } catch (e) {} }
    paintHud();
    sfx(won ? 'rwin' : 'rover');
    showMsg(rt(won ? 'won' : 'lost'), true);
  }
  function restartRompe() {
    const R = rompe; if (!R) return;
    R.score = 0; R.lives = 3; R.combo = 0; R.parts = [];
    R.bricks.forEach(k => { k.dead = false; });
    paintHud(); placeBall(); hideMsg();
    showMsg(rt('start')); R.phase = 'ready'; R.readyAt = performance.now(); sfx('rgo');
  }

  function step(dt) {
    const R = rompe, g = R.geo;
    // barra: sigue al ratón o al dedo; con flechas, a velocidad constante
    if (R.keys.l || R.keys.r) R.target = R.px + (R.keys.r - R.keys.l) * g.W * 1.3 * dt;
    if (R.target != null) R.px += (R.target - R.px) * Math.min(1, dt * 22);
    R.px = Math.max(g.fx0 + g.padW / 2, Math.min(g.fx1 - g.padW / 2, R.px));
    // partículas
    for (const p of R.parts) { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
    R.parts = R.parts.filter(p => p.life > 0 && p.y < g.H + 20);
    const B = R.ball; if (!B) return;
    if (B.stuck) {
      B.x = R.px; B.y = g.padY - g.ballR - 1;
      if (R.phase === 'ready' && performance.now() - R.readyAt > 1600) launch();   // sale sola: no hace falta saber nada
      return;
    }
    // avance en pasos cortos (nunca atraviesa un bloque aunque vaya rápida)
    const dist = Math.hypot(B.vx, B.vy) * dt, n = Math.max(1, Math.ceil(dist / (g.ballR * 0.8)));
    for (let s = 0; s < n && R.ball; s++) sub(dt / n);
  }
  function sub(dt) {
    const R = rompe, g = R.geo, B = R.ball, r = g.ballR;
    B.x += B.vx * dt; B.y += B.vy * dt;
    if (B.x < g.fx0 + r) { B.x = g.fx0 + r; B.vx = Math.abs(B.vx); sfx('rwall'); }
    if (B.x > g.fx1 - r) { B.x = g.fx1 - r; B.vx = -Math.abs(B.vx); sfx('rwall'); }
    if (B.y < g.hudH + r) { B.y = g.hudH + r; B.vy = Math.abs(B.vy); sfx('rwall'); }
    // barra: el ángulo depende de dónde toca (y un poco de azar para que ninguna partida se repita)
    const top = g.padY - g.padH / 2;
    if (B.vy > 0 && B.y + r >= top && B.y - r <= top + g.padH && Math.abs(B.x - R.px) <= g.padW / 2 + r) {
      const off = Math.max(-1, Math.min(1, (B.x - R.px) / (g.padW / 2)));
      const a = (off * 62 + (Math.random() * 2 - 1) * 5) * Math.PI / 180;
      R.speed = Math.min(g.speed0 * 2.1, R.speed * 1.02);
      B.vx = Math.sin(a) * R.speed; B.vy = -Math.cos(a) * R.speed; B.y = top - r;
      R.combo = 0; sfx('rpad'); return;
    }
    if (B.y - r > g.H) {     // se cae: una vida menos
      R.lives--; paintHud(); sfx('rlose');
      if (R.lives <= 0) { endRompe(false); return; }
      placeBall(); R.speed = Math.max(g.speed0, R.speed * 0.85); R.phase = 'ready'; R.readyAt = performance.now() - 700;
      return;
    }
    for (const k of R.bricks) {
      if (k.dead) continue;
      const cx = Math.max(k.x, Math.min(B.x, k.x + k.w)), cy = Math.max(k.y, Math.min(B.y, k.y + k.h));
      const dx = B.x - cx, dy = B.y - cy;
      if (dx * dx + dy * dy > r * r) continue;
      // rebota por el lado con menos penetración
      const ox = Math.min(B.x + r - k.x, k.x + k.w - (B.x - r)), oy = Math.min(B.y + r - k.y, k.y + k.h - (B.y - r));
      if (ox < oy) B.vx = B.x < k.x + k.w / 2 ? -Math.abs(B.vx) : Math.abs(B.vx);
      else B.vy = B.y < k.y + k.h / 2 ? -Math.abs(B.vy) : Math.abs(B.vy);
      // pequeña variación y nunca demasiado horizontal
      const sp = R.speed; let ang = Math.atan2(B.vy, B.vx) + (Math.random() * 2 - 1) * 0.035;
      B.vx = Math.cos(ang) * sp; B.vy = Math.sin(ang) * sp;
      if (Math.abs(B.vy) < sp * 0.32) { B.vy = Math.sign(B.vy || 1) * sp * 0.32; B.vx = Math.sign(B.vx) * Math.sqrt(sp * sp - B.vy * B.vy); }
      hitBrick(k);
      break;
    }
  }
  function draw() {
    const R = rompe, g = R.geo, x = R.ctx, d = R.dpr;
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, g.W, g.H);
    // lo roto desaparece: queda el blanco de la página
    x.fillStyle = '#fff';
    for (const k of R.bricks) if (k.dead) x.fillRect(Math.floor(k.x) - 0.5, Math.floor(k.y) - 0.5, Math.ceil(k.w) + 1.5, Math.ceil(k.h) + 1.5);
    if (g.framed) {   // los bordes del campo: dos líneas finas, del gris de las líneas de la web
      x.fillStyle = '#c9c9c9';
      x.fillRect(Math.round(g.fx0) - 1, g.hudH + 4, 1, g.H - g.hudH - 8); x.fillRect(Math.round(g.fx1), g.hudH + 4, 1, g.H - g.hudH - 8);
    }
    for (const p of R.parts) { x.globalAlpha = Math.min(1, p.life * 2.2); x.fillStyle = p.c; x.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
    x.globalAlpha = 1;
    // la barra entra desde abajo al empezar
    const k = R.intro ? Math.min(1, (performance.now() - R.intro) / 420) : 1, e = 1 - Math.pow(1 - k, 3);
    const py = g.padY + (1 - e) * (g.H - g.padY + 20);
    x.fillStyle = '#98a641';
    x.fillRect(Math.round(R.px - g.padW / 2), Math.round(py - g.padH / 2), Math.round(g.padW), Math.round(g.padH));
    x.fillStyle = 'rgba(0,0,0,.18)';
    x.fillRect(Math.round(R.px - g.padW / 2), Math.round(py + g.padH / 2) - 1, Math.round(g.padW), 1);
    if (R.ball) {
      const s = Math.round(g.ballR * 2);
      x.fillStyle = '#161616'; x.fillRect(Math.round(R.ball.x - g.ballR), Math.round(R.ball.y - g.ballR), s, s);
    }
  }
  function loop(t) {
    const R = rompe; if (!R) return;
    const dt = R.last ? Math.min(1 / 30, (t - R.last) / 1000) : 0; R.last = t;
    if (R.geo && R.bricks) { if (R.phase === 'play' || R.phase === 'ready' || R.phase === 'end') step(dt); draw(); }
    R.raf = requestAnimationFrame(loop);
  }
  function closeRompe() {
    const R = rompe; if (!R) return;
    rompe = null; cancelAnimationFrame(R.raf); clearTimeout(R.rz);
    removeEventListener('keydown', R.onKey, true); removeEventListener('keyup', R.onKey, true);
    removeEventListener('resize', R.onResize); document.removeEventListener('visibilitychange', R.onVis);
    R.cv.remove(); R.hud.remove(); R.msg.remove();
    // la DS vuelve exactamente a su sitio
    el.ds.style.transition = reduced() ? 'none' : 'transform .32s cubic-bezier(.2,.8,.2,1)';
    el.ds.style.transform = R.saved.tr;
    setTimeout(() => { el.ds.style.transition = R.saved.tn; el.ds.style.transformOrigin = R.saved.to; if (!el.ds.style.transform) el.ds.removeAttribute('style'); }, 360);
    document.documentElement.classList.remove('rompe-on', 'rompe-probe');
    stylus.hide(false);
    scrollTo(R.saved.sx, R.saved.sy);
    sfx('back');
  }
  Object.defineProperty(window, '__rompe', { get: () => rompe });   // solo para las pruebas automáticas
  // si se navega a otra sección mientras se juega (atrás del navegador), el juego se cierra solo
  addEventListener('popstate', () => { if (rompe) closeRompe(); }, true);

  // «Minijuego»: de momento sin destino (solo suena y se hunde). Cuando haya enlace, va en content.json → minijuego.url
  // «Minijuego»: la propia web se convierte en el juego (sección 15b). La antigua videollamada queda en /juego/ sin enlazar.
  function openMini() { openRompe(); }
  function toggleGB() { const on = !document.body.classList.contains('gb'); sfx(on ? 'gb' : 'power'); setGB(on, true); }
  setGB(false);                                   // la versión Game Boy queda apagada mientras el botón sea «Minijuego»

  /* ---------------------------------------------------------------
     16. Botones físicos y teclado (sincronizados)
     --------------------------------------------------------------- */
  function pressVisual(key) {
    if (['up', 'down', 'left', 'right'].includes(key)) {
      const d = $('.dpad', el.hw); if (!d) return;
      d.dataset.dir = key; clearTimeout(d._t); d._t = setTimeout(() => { delete d.dataset.dir; }, 150);
      return;
    }
    const b = $(`[data-hw="${key}"]`, el.hw); if (!b) return;
    b.classList.add('pressed'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('pressed'), 150);
  }
  function press(k) {
    if (state.busy) { skipInsert(); return; }
    secretFeed(k);
    if (el.viewer.open) {
      if (k === 'b') { if (V.mode === 'single' && V.fromGrid) showGrid(); else closeViewer(); }
      else if ((k === 'left' || k === 'right') && V.mode === 'single') stepSingle(k === 'left' ? -1 : 1);
      else if (k === 'a' && V.mode === 'single') zoomTo(V.scale > V.fit * 1.05 ? V.fit : V.max);
      return;
    }
    if (el.quick.open) { if (k === 'b') el.quick.close(); return; }
    const r = state.route.name;
    // en el estuche, la primera pulsación de la cruceta solo marca el cartucho actual (no se salta ninguno)
    if (r === 'ideas' && !el.caseEl.classList.contains('opened') && ['a', 'left', 'right', 'up', 'down'].includes(k)) { openCase(); return; }
    if (r === 'ideas' && ['left', 'right', 'up', 'down'].includes(k) && !$('.slot.sel', el.slots)) { selectSlot(state.libSel); return; }
    switch (k) {
      case 'left': case 'right': {
        const d = k === 'left' ? -1 : 1;
        if (r === 'home') moveCarousel(d);
        else if (r === 'ideas') selectSlot(state.libSel + d);
        else if (r === 'idea') { const i = P.findIndex(p => p.id === state.route.id); go(`/idea/${P[(i + d + P.length) % P.length].id}/`, { sound: 'move' }); }
        break;
      }
      case 'up': case 'down': {
        const d = k === 'up' ? -1 : 1;
        if (r === 'home') {
          const row = ROWS.findIndex(rw => rw.includes(state.menuSel));
          const col = ROWS[row].indexOf(state.menuSel);
          const nr = (row + d + ROWS.length) % ROWS.length;
          state.menuSel = ROWS[nr][Math.min(col, ROWS[nr].length - 1)]; paintMenuSel(); sfx('move');
        } else if (r === 'ideas') {
          const cur = libOrder[state.libSel]?.slot || [0, 0];
          const same = libOrder.map((p, i) => ({ p, i })).filter(o => o.p.slot[1] === cur[1] + d)
            .sort((a, b) => Math.abs(a.p.slot[0] - cur[0]) - Math.abs(b.p.slot[0] - cur[0]));
          if (same.length) selectSlot(same[0].i);
        } else {
          const sc = $('.info, .about', el.bottom); if (sc) sc.scrollBy({ top: d * 80, behavior: reduced() ? 'auto' : 'smooth' });
        }
        break;
      }
      case 'a': {
        if (r === 'home') $(`[data-menu="${state.menuSel}"]`, el.bottom)?.click();
        else if (r === 'ideas') $(`.slot[data-i="${state.libSel}"]`, el.slots)?.click();
        else if (r === 'idea') $('[data-play], [data-zoom]', el.top)?.click();
        else if (r === 'game') $('#play-game')?.click();
        break;
      }
      case 'b':
        if (r !== 'home' || depth() > 0) goBack(r === 'idea' || r === 'game' ? '/ideas/' : '/');
        break;
      case 'x': if (r === 'home') openFromCarousel(); else if (r !== 'ideas') go('/ideas/'); break;   // en el inicio inserta el cartucho del carrusel
      case 'y': go('/usuario/'); break;
      case 'start': go('/', { sound: 'back' }); break;
      case 'select': break;
      case 'mic': blow(); break;
    }
  }
  el.hw.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-hw]'); if (!b) return;
    e.preventDefault(); sfx('press');
    const k = b.dataset.hw;
    if (b.closest('.dpad')) { const d = $('.dpad', el.hw); d.dataset.dir = k; } else b.classList.add('pressed');
  });
  const releaseHw = () => { const d = $('.dpad', el.hw); if (d) delete d.dataset.dir; $$('.hw.pressed', el.hw).forEach(b => b.classList.remove('pressed')); };
  el.hw.addEventListener('pointerup', releaseHw); el.hw.addEventListener('pointerleave', releaseHw);
  el.hw.addEventListener('click', e => { const b = e.target.closest('[data-hw]'); if (b) press(b.dataset.hw); });
  const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Enter: 'a', z: 'a', Z: 'a', a: 'a', A: 'a', Escape: 'b', Backspace: 'b', b: 'b', B: 'b', x: 'x', X: 'x', y: 'y', Y: 'y', s: 'start', S: 'start', g: 'select', G: 'select' };
  document.addEventListener('keydown', e => {
    if (el.intro && !el.intro.hidden) { if (e.key === 'Escape') { e.preventDefault(); finishIntro(false); } return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tg = e.target instanceof Element ? e.target : document.body;
    if (tg.closest('input, textarea, video, iframe, [contenteditable]')) return;
    if (el.viewer.open && V.mode === 'single' && ['+', '=', '-', '0'].includes(e.key)) {
      e.preventDefault(); zoomTo(e.key === '0' ? V.fit : V.scale * (e.key === '-' ? 1 / 1.6 : 1.6)); return;
    }
    const k = KEYS[e.key]; if (!k) return;
    if (e.key === 'Enter' && tg.matches('a, button')) return;            // Enter normal en enlaces y botones
    if (e.key === 'Escape' && (el.viewer.open || el.quick.open)) return;      // los diálogos ya lo gestionan
    if ((k === 'up' || k === 'down') && tg.closest('.info, .about, .viewer, .quick')) return;
    state.kbd = true; document.body.classList.add('kbd');
    e.preventDefault(); pressVisual(k); press(k);
  });
  addEventListener('pointerdown', () => { state.kbd = false; document.body.classList.remove('kbd'); }, true);

  /* ---------------------------------------------------------------
     17. Easter eggs (dos, discretos)
     --------------------------------------------------------------- */
  // 1) Código Konami: ↑ ↑ ↓ ↓ ← → ← → B A (teclado o cruceta)
  const KONAMI = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a'];
  let kpos = 0;
  function secretFeed(k) {
    kpos = (k === KONAMI[kpos]) ? kpos + 1 : (k === KONAMI[0] ? 1 : 0);
    if (kpos === KONAMI.length) { kpos = 0; setTimeout(showSecret, 60); }
  }
  function showSecret() {
    sfx('secret');
    const box = document.createElement('div'); box.className = 'secret'; box.setAttribute('role', 'status');
    box.innerHTML = `<p>${esc(tx(S.secret))}</p>`;
    (el.ds.hidden ? document.body : el.top).appendChild(box);
    setTimeout(() => box.classList.add('out'), 5200); setTimeout(() => box.remove(), 5800);
  }
  // 2) Soplar al micrófono, como en los juegos de DS: pulsa «MIC» en la bisagra
  function blow() {
    sfx('blow');
    el.ds.classList.remove('blown'); void el.ds.offsetWidth; el.ds.classList.add('blown');
    setTimeout(() => el.ds.classList.remove('blown'), 1400);
  }

  /* ---------------------------------------------------------------
     18. Lápiz de DS a tamaño real (solo con ratón)
     --------------------------------------------------------------- */
  const stylus = (() => {
    const api = { attach() {}, hide() {}, frame() {} };
    if (!finePointer()) return api;
    const SP = { src: '/assets/img/stylus-real.webp', size: 1100, tip: 60, length: 1193.6, ratio: 87.5 / 133 };
    const pen = new Image(); pen.src = SP.src; pen.alt = ''; pen.className = 'stylus off'; pen.setAttribute('aria-hidden', 'true'); pen.decoding = 'async';
    document.body.appendChild(pen);
    document.documentElement.classList.add('custom-cursor');
    let x = -999, y = -999, scale = 0.4, raf = 0, down = false, forced = false, inside = false, frameW = null;
    const dsWidth = () => {
      if (frameW) { const w = frameW(); if (w) return w; }
      if (!el.ds.hidden && el.ds.offsetWidth) {
        const w = el.ds.getBoundingClientRect().width;
        if (!el.ds.classList.contains('v')) return w;
        return el.ds.classList.contains('crop') ? w * 1891 / 1120 : w * 1891 / 1920;
      }
      return Math.min(innerWidth * 0.94, innerHeight * 0.94 * 1014 / 990, 1100);
    };
    const draw = () => {
      raf = 0;
      const tip = SP.tip * scale;
      pen.style.transformOrigin = `${tip}px ${tip}px`;
      pen.style.transform = `translate3d(${x - tip}px, ${y - tip}px, 0)${down ? ' rotate(-3deg) translate(0.6px, 0.8px)' : ''}`;
    };
    const size = () => { scale = dsWidth() * SP.ratio / SP.length; pen.style.width = SP.size * scale + 'px'; draw(); };
    const move = e => {
      if (e.pointerType && e.pointerType !== 'mouse') { pen.classList.add('off'); return; }
      x = e.clientX; y = e.clientY; inside = true;
      const tg = e.target;
      const media = !!(tg && tg.closest && tg.closest('video, iframe'));
      pen.classList.toggle('off', media || forced);
      document.documentElement.classList.toggle('native-cursor', media);
      if (!raf) raf = requestAnimationFrame(draw);
    };
    addEventListener(('onpointerrawupdate' in window) ? 'pointerrawupdate' : 'pointermove', move, { passive: true });
    if ('onpointerrawupdate' in window) addEventListener('pointermove', e => { if (e.target !== (move._t)) { move._t = e.target; move(e); } }, { passive: true });
    addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { down = true; draw(); } }, true);
    addEventListener('pointerup', () => { down = false; draw(); }, true);
    document.documentElement.addEventListener('mouseleave', () => { inside = false; pen.classList.add('off'); });
    addEventListener('blur', () => pen.classList.add('off'));
    addEventListener('resize', size);
    new MutationObserver(size).observe(el.ds, { attributes: true, attributeFilter: ['class', 'hidden'] });
    api.attach = parent => { parent.appendChild(pen); size(); };
    api.hide = v => { forced = v; pen.classList.toggle('off', v); document.documentElement.classList.toggle('custom-cursor', !v); };
    /* Minijuego: el mismo lápiz que en toda la web. Se oculta el lápiz propio del juego y este sigue
       al puntero dentro del juego, con el tamaño medido sobre la DS del juego. */
    api.frame = f => {
      frameW = null;
      if (!f) { size(); return; }
      const hook = () => {
        let d, w;
        try { d = f.contentDocument; w = f.contentWindow; } catch (e) { return; }
        if (!d || !w || d.__penHooked) return; d.__penHooked = true;
        const st = d.createElement('style');
        st.textContent = '#stylus{display:none!important} html,body,*{cursor:none!important}';
        (d.head || d.documentElement).appendChild(st);
        const fwd = e => {
          if (e.pointerType && e.pointerType !== 'mouse') { pen.classList.add('off'); return; }
          const r = f.getBoundingClientRect(); x = r.left + e.clientX; y = r.top + e.clientY; inside = true;
          pen.classList.toggle('off', forced);
          if (!raf) raf = requestAnimationFrame(draw);
        };
        w.addEventListener('pointermove', fwd, { passive: true });
        w.addEventListener('pointerdown', e => { fwd(e); if (e.pointerType === 'mouse') { down = true; draw(); } }, true);
        w.addEventListener('pointerup', () => { down = false; draw(); }, true);
        d.documentElement.addEventListener('mouseleave', () => pen.classList.add('off'));
        w.addEventListener('resize', size);
        frameW = () => { const ds = d.getElementById('ds'); return ds ? ds.getBoundingClientRect().width : 0; };
        size();
      };
      f.addEventListener('load', hook);
      if (f.contentDocument && f.contentDocument.readyState === 'complete' && f.contentDocument.URL !== 'about:blank') hook();
    };
    size();
    return api;
  })();

  /* ---------------------------------------------------------------
     19. Avisos, conexión y carga inteligente
     --------------------------------------------------------------- */
  let toastT = 0;
  function toast(msg) {
    el.toast.textContent = msg; el.toast.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.toast.classList.remove('show'), 2600);
  }
  addEventListener('offline', () => toast(t('offline')));
  document.addEventListener('error', e => {
    const im = e.target;
    if (im && im.tagName === 'IMG' && !im.dataset.failed) { im.dataset.failed = '1'; im.classList.add('img-failed'); }
  }, true);
  let prefetched = false;
  function prefetchSoon() {
    // cuando el navegador está libre, adelanta lo más probable: estuche, cartuchos y la DS vertical
    if (prefetched) return; prefetched = true;
    // los vídeos del estuche, cuando la intro ya ha terminado (no compiten con ella)
    const warmLater = () => state.introDone ? warmCase() : setTimeout(warmLater, 800); warmLater();
    const list = ['/assets/img/estuche-abierto.webp', '/assets/img/estuche-cerrado.webp', SHELL.vert.src, '/assets/cart/_back.webp', ...carts().map(c => c.cart)];
    const run = () => { list.forEach((src, i) => setTimeout(() => { const im = new Image(); im.decoding = 'async'; im.src = src; }, i * 80)); };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 4000 }); else setTimeout(run, 2000);
  }

  /* ---------------------------------------------------------------
     20. Intro: vídeo → la consola real, sin saltos
     Nunca deja a nadie atrapado: si el vídeo no arranca o falla, entra directo.
     --------------------------------------------------------------- */
  // Caja de la foto de la DS (ds.webp, 1014×990) dentro del último fotograma del vídeo, medida por registro de imagen.
  const VID_DS = { l: 0.2239, t: 0.0630, w: 0.5605, h: 0.9173, vw: 1864, vh: 1112 };
  /* Coloca el vídeo de modo que su último fotograma caiga exactamente sobre la DS de la web:
     al terminar no se mueve nada, solo cambia el interior de las pantallas. */
  function alignIntro() {
    const v = el.introVideo; if (!v || !el.intro || el.intro.hidden) return false;
    if (alignIntro.anim) { alignIntro.anim.cancel(); alignIntro.anim = null; }
    const crop = el.ds.classList.contains('crop');
    if (el.ds.hidden || (el.ds.classList.contains('v') && !crop)) { v.classList.remove('aligned'); v.removeAttribute('style'); return false; }
    const R = el.ds.getBoundingClientRect();
    let w, h, l, tp;
    if (crop) {
      // móvil vertical: la DS del vídeo se acerca hasta que su pantalla de arriba coincide con la de la DS vertical
      const Wd = 0.775 * R.width / 0.402, Hd = Wd * 990 / 1014;
      const dl = R.left + 0.5005 * R.width - 0.493 * Wd, dt = R.top + 0.231 * R.height - 0.224 * Hd;
      w = Wd / VID_DS.w; h = w * VID_DS.vh / VID_DS.vw; l = dl - VID_DS.l * w; tp = dt - VID_DS.t * h;
    } else { w = R.width / VID_DS.w; h = w * VID_DS.vh / VID_DS.vw; l = R.left - VID_DS.l * w; tp = R.top - VID_DS.t * h; }
    // posición de partida: en el móvil vertical, el vídeo cubre TODA la pantalla (sus bordes quedan fuera: nunca se ve un corte),
    // centrado en la DS; en el resto, el vídeo completo, centrado y sin cortar
    let fw, fh, fl, ft;
    if (crop) {
      fh = innerHeight; fw = fh * VID_DS.vw / VID_DS.vh;
      if (fw < innerWidth) { fw = innerWidth; fh = fw * VID_DS.vh / VID_DS.vw; }
      fl = Math.min(0, Math.max(innerWidth - fw, innerWidth / 2 - (VID_DS.l + VID_DS.w / 2) * fw)); ft = (innerHeight - fh) / 2;
    } else { fw = Math.min(innerWidth, innerHeight * VID_DS.vw / VID_DS.vh); fh = fw * VID_DS.vh / VID_DS.vw; fl = (innerWidth - fw) / 2; ft = (innerHeight - fh) / 2; }
    const fits = !crop && l >= -1 && tp >= -1 && l + w <= innerWidth + 1 && tp + h <= innerHeight + 1;
    if (fits) { Object.assign(v.style, { left: l + 'px', top: tp + 'px', width: w + 'px', height: h + 'px', transformOrigin: '0 0', transform: '' }); v.classList.add('aligned'); return true; }
    Object.assign(v.style, { left: fl + 'px', top: ft + 'px', width: fw + 'px', height: fh + 'px', transformOrigin: '0 0', transform: '' });
    v.classList.add('aligned');
    // y solo si la animación funciona de verdad, se acerca en el último segundo y medio hasta encajar con la DS
    // (si el móvil tiene «reducir movimiento» o el navegador no anima, se queda entero: nunca se corta)
    if (reduced() || !v.animate) return true;
    const to = `translate(${l - fl}px, ${tp - ft}px) scale(${w / fw})`;
    if (v.ended) { v.style.transform = to; return true; }
    const d = v.duration || 5.04, startAt = Math.max(0, d - 1.8), total = (startAt + 1.5) * 1000;
    const anim = v.animate([{ transform: 'none', easing: 'linear' }, { transform: 'none', offset: startAt * 1000 / total, easing: 'cubic-bezier(.45,0,.55,1)' }, { transform: to }], { duration: total, fill: 'forwards' });
    anim.currentTime = Math.min(total, v.currentTime * 1000);
    if (v.paused) anim.pause();
    alignIntro.anim = anim;
    return true;
  }
  // la aproximación sigue al vídeo: si se para o se retrasa, se para con él
  function syncIntroAnim() {
    const v = el.introVideo, a = alignIntro.anim; if (!v || !a) return;
    a.currentTime = Math.min(a.effect.getTiming().duration, v.currentTime * 1000);
    if (v.paused) a.pause(); else a.play();
  }
  addEventListener('resize', () => { if (el.intro && !el.intro.hidden) alignIntro(); });
  let introWatch = 0;
  function finishIntro(fromVideo) {
    if (state.introDone) return; state.introDone = true;
    sessionStorage.setItem('intro', '1');
    clearTimeout(introWatch);
    if (!state.rendered) render();
    const v = el.introVideo;
    const intro = el.intro;
    if (fromVideo && !reduced() && el.introVideo.classList.contains('aligned') && alignIntro()) {
      // la consola del vídeo y la de la web están en el mismo sitio y con el mismo color:
      // el vídeo se funde y solo cambia lo que hay dentro de las pantallas
      intro.classList.add('out', 'match');
      sfx('power');
    } else {
      intro.classList.add('out', 'fast');
      if (!el.ds.hidden) powerOn();
    }
    document.body.classList.remove('in-intro');
    setTimeout(() => { intro.hidden = true; v.pause(); v.removeAttribute('src'); v.load(); }, 700);
  }
  /* Móvil vertical: la DS de la interfaz aparece exactamente sobre la DS del vídeo (misma pantalla de arriba)
     y crece hasta su sitio. Es una imagen completa: nunca se ve el borde del vídeo. */
  function growFromVideo(v) {
    const vr = v.getBoundingClientRect(), ds = el.ds.getBoundingClientRect(), ui = el.top.getBoundingClientRect();
    const db = { l: vr.left + VID_DS.l * vr.width, t: vr.top + VID_DS.t * vr.height, w: VID_DS.w * vr.width, h: VID_DS.h * vr.height };
    const vs = { l: db.l + 0.292 * db.w, t: db.t + 0.078 * db.h, w: 0.402 * db.w };       // pantalla de arriba de la DS del vídeo
    const s = vs.w / ui.width;
    el.ds.style.transformOrigin = `${ui.left - ds.left}px ${ui.top - ds.top}px`;
    el.ds.animate([
      { transform: `translate(${vs.l - ui.left}px, ${vs.t - ui.top}px) scale(${s})`, opacity: 0 },
      { transform: `translate(${vs.l - ui.left}px, ${vs.t - ui.top}px) scale(${s})`, opacity: 1, offset: 0.3 },
      { transform: 'none', opacity: 1 }
    ], { duration: 1100, easing: 'cubic-bezier(.5,0,.2,1)' });
  }
  const INTRO_SRC = '/assets/video/opening.mp4#t=0.001';
  /* «Pulsa para encender»: la DS espera en su funda (primer fotograma del vídeo) hasta que la persona toca.
     Ese toque es lo que permite al navegador reproducir el sonido de apertura. */
  function armIntro() {
    const v = el.introVideo;
    v.src = INTRO_SRC; v.preload = 'auto'; alignIntro();
    const hint = document.createElement('button');
    hint.type = 'button'; hint.className = 'intro-start'; hint.textContent = t('powerOn');
    el.intro.appendChild(hint);
    const go = e => {
      if (e && e.target && e.target.closest && e.target.closest('.intro-skip')) return;
      if (e && e.type === 'keydown' && (e.key === 'Escape' || e.key === 'Tab' || e.metaKey || e.ctrlKey)) return;
      el.intro.removeEventListener('click', go); removeEventListener('keydown', go);
      hint.remove();
      userGesture = true; audio();
      // desbloquea el sonido dentro del propio gesto (Safari lo exige) y lo deja listo para la campana
      if (soundOn) {
        startup.src = '/assets/audio/startup.mp3'; startup.muted = true;
        const pr = startup.play(); const back = () => { startup.pause(); startup.muted = false; startup.currentTime = C.sound.chime.from; };
        if (pr && pr.then) pr.then(back, () => { startup.muted = false; }); else back();
      }
      startIntro();
    };
    el.intro.addEventListener('click', go);
    addEventListener('keydown', go);
    requestAnimationFrame(() => hint.focus({ preventScroll: true }));
  }
  function startIntro() {
    if (state.introStarted) return; state.introStarted = true;
    $('.rotate', el.intro)?.remove();
    const v = el.introVideo;
    alignIntro();
    // no arranca hasta que el navegador calcula que puede llegar al final SIN pararse (mientras, se ve tu frame de la funda)
    let started = false;
    const giveUp = setTimeout(() => { if (!started) finishIntro(false); }, 14000);  // red lentísima: entra directo
    const begin = src => {
      if (started || state.introDone) return; started = true; clearTimeout(giveUp);
      if (src) v.src = src;
      const go = () => {
        v.addEventListener('error', () => finishIntro(false), { once: true });
        v.addEventListener('ended', () => setTimeout(() => finishIntro(true), 350), { once: true });
        v.addEventListener('playing', syncIntroAnim);
        ['pause', 'waiting', 'seeked'].forEach(ev => v.addEventListener(ev, syncIntroAnim));
        // red de seguridad: si aun así se quedara parado mucho rato, entra al portfolio
        let lastT = -1, still = 0;
        const guard = setInterval(() => {
          if (state.introDone || v.ended) { clearInterval(guard); return; }
          if (v.currentTime === lastT) { still++; if (still === 3) v.play().catch(() => {}); if (still >= 12) { clearInterval(guard); finishIntro(false); } }
          else { still = 0; lastT = v.currentTime; }
        }, 500);
        // campana de la DS justo cuando la consola se abre (si el navegador deja reproducir sonido)
        const ch = C.sound.chime; let rang = false;
        v.addEventListener('timeupdate', () => {
          if (rang || !soundOn || v.currentTime < ch.atVideoSecond) return; rang = true;
          if (!startup.getAttribute('src')) startup.src = '/assets/audio/startup.mp3';
          startup.muted = false; startup.currentTime = ch.from;
          startup.play().catch(() => {});
          const stop = () => { if (startup.currentTime >= ch.to) { startup.pause(); startup.removeEventListener('timeupdate', stop); } };
          startup.addEventListener('timeupdate', stop);
        });
        alignIntro();
        v.play().catch(() => finishIntro(false));
      };
      go();
    };
    v.preload = 'auto';
    if (!v.getAttribute('src')) v.src = INTRO_SRC;
    if (v.readyState >= 4) begin(); else v.addEventListener('canplaythrough', () => begin(), { once: true });
    v.addEventListener('error', () => finishIntro(false), { once: true });
  }
  /* Móvil en vertical: tu pantalla «Así no se coge la DS» invita a girarlo.
     Quien prefiera no girarlo tiene una opción pequeña para seguir en vertical (se recuerda en la sesión). */
  let gate = null;
  function rotateGate(onDone) {
    const need = () => false;   // móvil: nunca se bloquea pidiendo girar (la DS abierta es vertical; en vertical sus pantallas son el doble de grandes)
    const close = () => { if (!gate) return; gate.remove(); gate = null; document.body.classList.remove('gated'); const f = onDone; onDone = null; f && f(); };
    if (!need()) { onDone && onDone(); return; }
    if (!gate) {
      gate = document.createElement('div'); gate.className = 'rotate-gate'; gate.setAttribute('role', 'dialog'); gate.setAttribute('aria-label', t('rotate'));
      gate.innerHTML = `<p class="rot-text">${esc(t('rotate'))}</p><div class="rot-phone" aria-hidden="true"><span></span></div>
        <button type="button" class="rot-small">${esc(t('continuePortrait'))}</button>`;
      document.body.appendChild(gate); document.body.classList.add('gated');
      $('.rot-small', gate).addEventListener('click', () => { sessionStorage.setItem('portraitOK', '1'); audio(); close(); });
    }
    const onTurn = () => { if (!portraitPhone.matches) { portraitPhone.removeEventListener('change', onTurn); close(); } };
    portraitPhone.addEventListener('change', onTurn);
  }
  // si vuelves a ponerlo en vertical sin haber elegido «seguir en vertical», te lo vuelve a proponer
  portraitPhone.addEventListener('change', () => { if (portraitPhone.matches && state.introDone && !gate) rotateGate(); });

  function setupIntro() {
    const deep = location.pathname !== '/';
    if (sessionStorage.getItem('intro') || deep || navigator.connection?.saveData) {
      el.intro.remove(); el.intro = null; state.introDone = true; render(); rotateGate(); return;
    }
    el.intro.hidden = false; document.body.classList.add('in-intro');
    render();                                   // el menú se carga detrás del vídeo: al terminar no hay esperas ni saltos
    el.intro.insertAdjacentHTML('beforeend', `<button type="button" class="intro-skip">${esc(t('skipIntro'))}</button>`);
    $('.intro-skip', el.intro).addEventListener('click', () => finishIntro(false));
    el.introVideo.poster = '/assets/img/intro-poster.webp';   // tu frame del PSD mientras carga
    rotateGate(() => startIntro());             // la intro arranca sola (en vertical, primero invita a girar)
  }

  /* ---------------------------------------------------------------
     21. Arranque
     --------------------------------------------------------------- */
  paintChrome();
  applyShell();
  if (new URLSearchParams(location.search).has('debug')) document.body.classList.add('debug');
  document.body.classList.remove('booting-page');
  setupIntro();
})();
