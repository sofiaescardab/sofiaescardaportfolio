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
    es: { start: 'Rompe lo que puedas.', lost: 'Bueno, tampoco estaban tan mal las campañas.', won: 'Grats por cargarte mi porfolio. Maja. O majo.', wonTop: '¡Gracias por romper mi portfolio!\nVuelve a intentarlo cuando quieras :)',
          again: 'Volver a jugar', back: 'Volver al porfolio', score: 'Puntos', lives: 'Vidas', best: 'Récord', exit: 'Salir' },
    en: { start: 'Break what you can.', lost: 'Well, the campaigns weren’t that bad.', won: 'Grats on wrecking my portfolio. Nice one.', wonTop: 'Thanks for breaking my portfolio!\nTry again whenever you like :)',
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
  /* Tres versiones de prueba sobre el menú tal cual: ?rompe=1 píxel · 2 rotura · 3 error. Se recuerda la elegida.
     Nada se mueve: un lienzo encima pinta el daño (blanco, grietas, fallos) sobre la interfaz real. */
  const RV_Q = new URLSearchParams(location.search).get('rompe');
  if (/^[1-5]$/.test(RV_Q || '')) localStorage.setItem('rompe.v', RV_Q);
  let rompe = null;

  // sonidos del juego, del mismo estilo «Tacto» que la web (clics y golpes físicos)
  Object.assign(ROMPE_SFX, {
    rpad:  n => { tick(n, 2600, 0.07, 0.012); thump(n, 130, 0.06, 0.05); },
    rwall: n => tick(n, 4200, 0.035, 0.008),
    rpix:  n => { tick(n, vary(3800, 0.15), 0.06, 0.01); tick(n + 0.025, vary(5200, 0.15), 0.03, 0.006); },
    rcrack: n => { tick(n, 2000, 0.09, 0.02); thump(n, 210, 0.05, 0.04); },
    rbreak: n => { noise(n, 0.09, 0.09, 1500, 0.8); tick(n + 0.01, 3000, 0.08, 0.02); thump(n, 95, 0.08, 0.08); [0.06, 0.11, 0.17].forEach(d => tick(n + d, vary(4600, 0.2), 0.03, 0.006)); },
    rdrop: n => tick(n, vary(3200, 0.25), 0.025, 0.007),
    rglitch: n => { const f = vary(140, 0.3); tone(f, n, 0.06, 'square', 0.02, f * vary(2.5, 0.4)); noise(n, 0.05, 0.05, vary(5000, 0.3), 3); tick(n + 0.04, 1800, 0.05, 0.01); },
    rlose: n => { thump(n, 120, 0.09, 0.1); thump(n + 0.14, 90, 0.09, 0.14); },
    rwin:  n => [0, 0.08, 0.16, 0.24].forEach((d, i) => tick(n + d, 2400 + i * 700, 0.07, 0.012)),
    rover: n => { thump(n, 110, 0.09, 0.12); thump(n + 0.16, 80, 0.09, 0.18); },
    rgo:   n => { tick(n, 3000, 0.06, 0.01); tick(n + 0.07, 4200, 0.05, 0.008); }
  });

  function openRompe() {
    if (rompe || state.busy) return;
    const R = rompe = {
      v: +(localStorage.getItem('rompe.v') || 5) >= 4 ? 1 : +(localStorage.getItem('rompe.v') || 5), scr: +(localStorage.getItem('rompe.v') || 5) >= 4, topOnly: (localStorage.getItem('rompe.v') || '5') === '5', score: 0, lives: 3, best: +(localStorage.getItem(BEST_KEY) || 0), combo: 0,
      parts: [], frags: [], fx: [], cracks: [], erased: [], phase: 'intro', keys: { l: false, r: false }, raf: 0, last: 0, sy: scrollY
    };
    sfx('rgo');
    document.documentElement.classList.add('rompe-on');
    document.documentElement.classList.toggle('rompe-min', R.topOnly);   // pantalla de arriba: sin marcador ni textos
    stylus.hide(true);
    R.cv = document.createElement('canvas'); R.cv.className = 'rompe-cv'; R.cv.setAttribute('aria-hidden', 'true');
    R.hud = document.createElement('div'); R.hud.className = 'rompe-hud';
    R.hud.innerHTML = `<div class="rh-left"><span>${esc(rt('score'))} <b class="rh-score">0</b></span><span>${esc(rt('lives'))} <b class="rh-lives"></b></span><span>${esc(rt('best'))} <b class="rh-best"></b></span></div><div class="rh-msg" role="status"></div><button type="button" class="rh-exit">${esc(rt('exit'))}</button>`;
    document.body.append(R.cv, R.hud);
    R.ctx = R.cv.getContext('2d');
    R.hud.querySelector('.rh-exit').addEventListener('click', () => rebuild(closeRompe));
    paintHud();
    R.onMove = e => { R.target = e.clientX; if (R.topOnly && e.pointerType === 'mouse') R.cv.style.cursor = exitAt(e) ? 'pointer' : 'none'; };
    // tocar «Minijuego» otra vez te saca: lo roto sube y se recompone
    // salidas: la barra de arriba sigue funcionando, y tocar fuera de la DS (o «Minijuego» otra vez) te saca
    const inside = (e, r) => r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    const exitAt = e => {
      if (!R.topOnly) return null;
      const link = [...document.querySelectorAll('.topbar a, .topbar button')].find(n => n.offsetParent !== null && inside(e, n.getBoundingClientRect()));
      if (link) return () => { closeRompe(); link.click(); };
      const mb = $('.hot[data-menu="3"]', el.bottom);
      if (mb && inside(e, mb.getBoundingClientRect())) return closeRompe;
      const sh = e.pointerType === 'mouse' ? el.top.getBoundingClientRect() : el.shell.getBoundingClientRect();   // con ratón, todo lo que no es la pantalla de arriba; con el dedo, fuera de la DS
      if (!inside(e, { left: sh.left, right: sh.right, top: sh.top, bottom: sh.bottom })) return closeRompe;
      return null;
    };
    R.onDown = e => {
      const go = exitAt(e);
      if (go && e.pointerType === 'mouse') { rebuild(go); return; }
      // con el dedo, salir es un toque corto; si arrastras para mover la barra, no sales
      R.tap = go ? { x: e.clientX, y: e.clientY, t: performance.now(), go } : null;
      R.target = e.clientX; if (R.phase === 'ready') launch();
    };
    R.onUp = e => {
      const q = R.tap; R.tap = null;
      if (q && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 12 && performance.now() - q.t < 350) rebuild(q.go);
    };
    R.onKey = e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const down = e.type === 'keydown';
      if (e.key === 'ArrowLeft') R.keys.l = down;
      else if (e.key === 'ArrowRight') R.keys.r = down;
      else if (down && e.key === 'Escape') rebuild(closeRompe);
      else if (down && (e.key === ' ' || e.key === 'ArrowUp')) { if (R.phase === 'ready') launch(); }
      else if (e.key === 'Enter' || e.key === 'Tab') { if (R.phase === 'end') return; }
      e.preventDefault(); e.stopImmediatePropagation();
    };
    R.cv.addEventListener('pointermove', R.onMove);
    R.cv.addEventListener('pointerdown', R.onDown);
    R.cv.addEventListener('pointerup', R.onUp);
    addEventListener('keydown', R.onKey, true); addEventListener('keyup', R.onKey, true);
    R.onResize = () => { clearTimeout(R.rz); R.rz = setTimeout(() => { if (rompe === R) build(); }, 160); };
    addEventListener('resize', R.onResize);
    R.onVis = () => { R.last = 0; };
    document.addEventListener('visibilitychange', R.onVis);
    R.raf = requestAnimationFrame(loop);
    build().then(() => { if (rompe !== R) return; placeBall(); if (!R.topOnly) showMsg(rt('start')); R.phase = 'ready'; R.readyAt = performance.now(); R.intro = performance.now(); });
  }

  /* --- Copia de la interfaz en un lienzo (para saber qué es sólido y de qué color es cada píxel) --- */
  const loadImg = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  const isTarget = n => n.closest && (n.closest('.cart3d') || n.closest('.nav-arrow'));
  async function snapshotUI(W, H, dpr, bgOnly) {
    const cv = document.createElement('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const x = cv.getContext('2d', { willReadFrequently: true }); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const vis = n => { const cs = getComputedStyle(n); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05 ? cs : null; };
    const drawText = (n, cs) => {
      x.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; x.fillStyle = cs.color; x.textBaseline = 'middle';
      for (const t of n.childNodes) {
        if (t.nodeType !== 3) continue;
        const s = t.textContent, re = /\S+/g; let m;
        while ((m = re.exec(s))) {
          const rg = document.createRange(); rg.setStart(t, m.index); rg.setEnd(t, m.index + m[0].length);
          const r = rg.getClientRects()[0]; if (!r || !r.width) continue;
          const w = cs.textTransform === 'uppercase' ? m[0].toUpperCase() : m[0];
          x.fillText(w, r.left, r.top + r.height / 2);
        }
      }
    };
    const drawBox = async (n, cs, r) => {
      const bg = cs.backgroundColor; if (bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) { x.fillStyle = bg; x.fillRect(r.left, r.top, r.width, r.height); }
      const u = cs.backgroundImage.match(/url\("?([^")]+)"?\)/);
      if (u && !n.classList.contains('hw') && !n.classList.contains('dpad-face')) { const im = await loadImg(u[1]); if (im) { try { if (/100%/.test(cs.backgroundSize)) x.drawImage(im, r.left, r.top, r.width, r.height); else { x.fillStyle = x.createPattern(im, 'repeat'); x.save(); x.translate(r.left, r.top); x.fillRect(0, 0, r.width, r.height); x.restore(); } } catch (e) {} } }
      ['Top', 'Right', 'Bottom', 'Left'].forEach(sd => {
        const bw = parseFloat(cs[`border${sd}Width`]); if (!bw || cs[`border${sd}Style`] === 'none') return;
        x.fillStyle = cs[`border${sd}Color`];
        if (sd === 'Top') x.fillRect(r.left, r.top, r.width, bw); else if (sd === 'Bottom') x.fillRect(r.left, r.bottom - bw, r.width, bw);
        else if (sd === 'Left') x.fillRect(r.left, r.top, bw, r.height); else x.fillRect(r.right - bw, r.top, bw, r.height);
      });
    };
    const drawMedia = (n, r) => {
      try {
        const nw = n.naturalWidth || n.videoWidth || n.width, nh = n.naturalHeight || n.videoHeight || n.height; if (!nw || !nh) return;
        const fit = getComputedStyle(n).objectFit; let w = r.width, h = r.height, ox = 0, oy = 0;
        if (fit === 'contain' || fit === 'cover') { const k = fit === 'contain' ? Math.min(r.width / nw, r.height / nh) : Math.max(r.width / nw, r.height / nh); w = nw * k; h = nh * k; ox = (r.width - w) / 2; oy = (r.height - h) / 2; }
        x.save(); x.beginPath(); x.rect(r.left, r.top, r.width, r.height); x.clip(); x.drawImage(n, r.left + ox, r.top + oy, w, h); x.restore();
      } catch (e) {}
    };
    // 1) pantallas (debajo de la carcasa) · 2) la foto de la consola · 3) los textos de la barra
    for (const scr of [el.top, el.bottom]) {
      const sr = scr.getBoundingClientRect(); if (!sr.width) continue;
      x.save(); x.beginPath(); x.rect(sr.left, sr.top, sr.width, sr.height); x.clip();
      for (const n of [scr, ...scr.querySelectorAll('*')]) {
        const cs = vis(n); if (!cs) continue;
        const r = n.getBoundingClientRect(); if (!r.width || !r.height) continue;
        if (n.tagName === 'svg' || n.closest('svg') || (bgOnly && isTarget(n))) continue;
        if (n.classList.contains('slice')) {   // el canto del cartucho: su silueta en el gris de cada lámina
          const u = (cs.getPropertyValue('--img') || getComputedStyle(n.closest('.cart3d')).getPropertyValue('--img')).match(/url\(['"]?([^'")]+)/), im = u && await loadImg(u[1]);
          if (im) { const o = document.createElement('canvas'); o.width = Math.max(1, Math.ceil(r.width)); o.height = Math.max(1, Math.ceil(r.height)); const ox = o.getContext('2d'); ox.drawImage(im, 0, 0, o.width, o.height); ox.globalCompositeOperation = 'source-in'; ox.fillStyle = cs.backgroundColor; ox.fillRect(0, 0, o.width, o.height); x.drawImage(o, r.left, r.top, r.width, r.height); }
          continue;
        }
        if (n.classList.contains('face')) {
          const sp = n.closest('.spin'), m = sp && new DOMMatrix(getComputedStyle(sp).transform === 'none' ? undefined : getComputedStyle(sp).transform);
          if (m && (m.m33 >= 0) !== n.classList.contains('front')) continue;
        }
        if (n.classList.contains('cart-shadow')) {
          x.save(); const k = x.createRadialGradient(0, 0, 0, 0, 0, 1); k.addColorStop(0, `rgba(0,0,0,${.28 * +cs.opacity})`); k.addColorStop(1, 'rgba(0,0,0,0)');
          x.translate(r.left + r.width / 2, r.top + r.height / 2); x.scale(r.width / 2, r.height / 2); x.fillStyle = k; x.beginPath(); x.arc(0, 0, 1, 0, Math.PI * 2); x.fill(); x.restore(); continue;
        }
        if (n.tagName === 'IMG' || n.tagName === 'VIDEO' || n.tagName === 'CANVAS') { drawMedia(n, r); continue; }
        await drawBox(n, cs, r); drawText(n, cs);
      }
      x.restore();
    }
    const sh = el.shell.getBoundingClientRect(); if (sh.width && el.shell.complete) x.drawImage(el.shell, sh.left, sh.top, sh.width, sh.height);
    $$('.topbar a, .topbar button, .topbar span').forEach(n => { const cs = vis(n); if (cs && n.offsetParent !== null) drawText(n, cs); });
    return cv;
  }

  async function build() {
    const R = rompe, W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
    const hudH = Math.max(40, R.hud.getBoundingClientRect().height);
    const unit = Math.min(W, H); let c = R.v === 1 ? Math.max(8, Math.min(16, Math.round(unit * 0.017))) : Math.max(4, Math.min(9, Math.round(unit * 0.0095)));   // en Píxel, píxeles grandes
    const g = R.geo = {
      W, H, dpr, hudH, c, cols: Math.ceil(W / c), rows: Math.ceil(H / c),
      padY: H - hudH - Math.max(10, H * 0.016),
      ballR: Math.max(3, Math.min(5.5, unit * 0.0065)),
      padW: Math.max(70, Math.min(160, W * 0.13)), padH: Math.max(3, Math.min(5, unit * 0.005)),
      fL: 0, fR: W, fT: 0, fB: H, inset: 0
    };
    // versión «solo pantallas»: el campo son las dos pantallas de la DS; la bisagra se cruza por detrás
    if (R.scr) {
      const a = el.top.getBoundingClientRect(), b = el.bottom.getBoundingClientRect(), sw = Math.min(a.width, b.width);
      g.scr = R.topOnly ? [a] : [a, b]; g.fL = Math.max(a.left, b.left); g.fR = Math.min(a.right, b.right); g.fT = a.top; g.fB = R.topOnly ? a.bottom : b.bottom;
      g.c = Math.max(8, Math.round(sw * (R.topOnly ? 0.04 : 0.028))); g.cols = Math.ceil(W / g.c); g.rows = Math.ceil(H / g.c);
      g.ballR = Math.max(3.3, Math.min(6.6, sw * 0.0161)); g.padW = Math.max(44, sw * 0.22); g.padH = Math.max(3.15, Math.min(4.2, sw * 0.0126));
      const last = R.topOnly ? a : b;
      g.padY = last.bottom - g.padH - Math.max(6, last.height * 0.05);
      g.inset = Math.round(sw * 0.05);
      g.mob = isMobile(); g.wL = g.fL + (g.mob ? g.inset : 0); g.wR = g.fR - (g.mob ? g.inset : 0);
    }
    if (g.wL == null) { g.wL = g.fL; g.wR = g.fR; }
    c = g.c; g.speed0 = g.scr ? Math.max((g.padY - g.fT) / 1.743, 184) * (g.mob ? 0.95 : 1) : (g.padY - g.fT) / 2.1;   // en las pantallas, el campo es pequeño: más vivo                    // más lento y tranquilo al empezar
    R.cv.width = Math.round(W * dpr); R.cv.height = Math.round(H * dpr); R.cv.style.width = W + 'px'; R.cv.style.height = H + 'px';
    R.snap = await snapshotUI(W, H, dpr); if (rompe !== R) return;
    R.snapD = R.snap.getContext('2d').getImageData(0, 0, R.snap.width, R.snap.height).data;
    // pantalla de arriba: el fondo se queda; solo se rompen el cartucho, su sombra y las flechas
    R.bg = null;
    if (R.topOnly) { R.bg = await snapshotUI(W, H, dpr, true); if (rompe !== R) return; R.bgD = R.bg.getContext('2d').getImageData(0, 0, R.bg.width, R.bg.height).data; }
    // rejilla de sólidos: una celda es interfaz si la copia tiene algo pintado ahí
    const sol = new Uint8Array(g.cols * g.rows); let total = 0;
    for (let j = 0; j < g.rows; j++) for (let i = 0; i < g.cols; i++) {
      if ((j + 1) * c > g.padY - g.padH * 2) continue;          // la franja de la barra queda libre
      if (g.scr && !g.scr.some(s => i * c >= s.left && (i + 1) * c <= s.right && j * c >= s.top && (j + 1) * c <= s.bottom)) continue;
      let on = 0;
      for (const [u, v] of (R.topOnly ? [[0.1, 0.1], [0.5, 0.1], [0.9, 0.1], [0.1, 0.5], [0.5, 0.5], [0.9, 0.5], [0.1, 0.9], [0.5, 0.9], [0.9, 0.9]] : [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]])) if (R.topOnly ? snapDiff(i * c + u * c, j * c + v * c) : g.scr ? snapInk(i * c + u * c, j * c + v * c) : snapA(i * c + u * c, j * c + v * c) > 14) on++;
      if (on >= (R.topOnly ? 1 : 2)) { sol[j * g.cols + i] = 1; total++; }
    }
    // las flechas cuentan enteras (son finas y la copia no siempre coincide al píxel)
    const vis = sol.slice(); R.vis = vis; R.leftVis = total;
    // y todo el espacio que ocupan el cartucho (con su canto y su trasera), su sombra y las flechas: así nunca queda un resto que no se pueda tirar
    if (R.topOnly) $$('.nav-arrow img, .cart3d .spin, .cart3d .face, .cart3d .slice, .cart-shadow', el.top).forEach(n => { const r = n.getBoundingClientRect(); if (!r.width) return;
      for (let j = Math.floor((r.top - 1) / c); j <= Math.floor((r.bottom + 1) / c); j++) for (let i = Math.floor((r.left - 1) / c); i <= Math.floor((r.right + 1) / c); i++)
        if (!sol[j * g.cols + i] && (j + 1) * c <= g.padY - g.padH * 2 && (n.tagName === 'IMG' || [-1, 0, 1].some(a => [-1, 0, 1].some(b => vis[(j + a) * g.cols + i + b])))) { sol[j * g.cols + i] = 1; total++; } });
    R.sol = sol; R.total = total; R.left = total;
    R.dmg = document.createElement('canvas'); R.dmg.width = R.cv.width; R.dmg.height = R.cv.height;
    R.dx = R.dmg.getContext('2d'); R.dx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R.cracks = []; R.frags = []; R.fx = []; R.parts = [];
    // al cambiar de tamaño se vuelve a romper lo que ya estaba roto (en coordenadas de la consola)
    const ds = el.ds.getBoundingClientRect(); R.dsR = ds;
    const old = R.erased; R.erased = []; R.cells = []; R.rise = null; R.pile = {};
    old.forEach(p => { const X = ds.left + p.u * ds.width, Y = ds.top + p.v * ds.height; eraseCell(Math.floor(X / c), Math.floor(Y / c), true); });
    R.hitR = Math.max(R.topOnly ? 1.6 : 0, Math.sqrt(total * 0.9 / ({ 1: 55, 2: 30, 3: 55 }[R.v]) / Math.PI));   // tamaño de cada impacto: partidas cortas en cualquier pantalla
    if (R.px == null) R.px = (g.fL + g.fR) / 2;
    R.px = Math.max(g.fL + g.inset + g.padW / 2, Math.min(g.fR - g.inset - g.padW / 2, R.px)); R.target = R.px;
    if (R.ball) { placeBall(); if (R.phase === 'play') { R.phase = 'ready'; R.readyAt = performance.now(); } }
  }
  const snapA = (x, y) => { const R = rompe, d = R.geo.dpr, i = (Math.round(y * d) * R.snap.width + Math.round(x * d)) * 4; return R.snapD[i + 3] || 0; };
  const snapC = (x, y) => { const R = rompe, d = R.geo.dpr, X = Math.min(R.snap.width - 1, Math.max(0, Math.round(x * d))), Y = Math.min(R.snap.height - 1, Math.max(0, Math.round(y * d))), i = (Y * R.snap.width + X) * 4, D = R.snapD;
    if (D[i + 3] < 14) return null; if (D[i + 3] < 120) return 'rgb(222,222,222)'; const L = 0.299 * D[i] + 0.587 * D[i + 1] + 0.114 * D[i + 2]; return L > 240 ? '#dadada' : `rgb(${D[i]},${D[i + 1]},${D[i + 2]})`; };
  // en las pantallas, el fondo blanco no cuenta: solo lo que tiene dibujo
  const snapDiff = (x, y) => { const R = rompe, d = R.geo.dpr, i = (Math.round(y * d) * R.snap.width + Math.round(x * d)) * 4, A = R.snapD, B = R.bgD; return Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 5; };
  const snapInk = (x, y) => { const R = rompe, d = R.geo.dpr, i = (Math.round(y * d) * R.snap.width + Math.round(x * d)) * 4, D = R.snapD; return D[i + 3] > 100 && (D[i] + D[i + 1] + D[i + 2]) / 3 < 228; };
  const solidAt = (i, j) => { const g = rompe.geo; return i >= 0 && j >= 0 && i < g.cols && j < g.rows && rompe.sol[j * g.cols + i] === 1; };
  function eraseCell(i, j, quiet) {
    const R = rompe, g = R.geo; if (!solidAt(i, j)) return false;
    R.sol[j * g.cols + i] = 0; R.left--; if (R.vis && R.vis[j * g.cols + i]) { R.vis[j * g.cols + i] = 0; R.leftVis--; }
    if (R.bg) { const d = g.dpr; R.dx.drawImage(R.bg, i * g.c * d, j * g.c * d, g.c * d, g.c * d, i * g.c, j * g.c, g.c, g.c); }   // debajo queda el fondo de la pantalla
    else { R.dx.fillStyle = '#fff'; R.dx.fillRect(i * g.c - 0.5, j * g.c - 0.5, g.c + 1, g.c + 1); }
    R.cells.push([i, j]);
    const ds = R.dsR; R.erased.push({ u: ((i + 0.5) * g.c - ds.left) / ds.width, v: ((j + 0.5) * g.c - ds.top) / ds.height });
    return true;
  }

  /* --- Versión 1 · PÍXEL: un círculo exacto de píxeles, con borde tramado, se deshace en polvo de sus colores --- */
  const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hitPixel(x, y) {
    const R = rompe, g = R.geo, c = g.c, r = R.hitR * (0.85 + Math.random() * 0.3), ci = x / c, cj = y / c;
    let n = 0;
    for (let j = Math.floor(cj - r); j <= cj + r; j++) for (let i = Math.floor(ci - r); i <= ci + r; i++) {
      const d = Math.hypot(i + 0.5 - ci, j + 0.5 - cj) / r; if (d > 1) continue;
      if (d > 0.72 && (BAYER4[(j & 3) * 4 + (i & 3)] + 0.5) / 16 < (d - 0.72) / 0.28) continue;   // borde tramado
      if (!solidAt(i, j)) continue;
      // como en el vídeo de referencia: cada píxel, del tamaño exacto de la rejilla, se suelta y cae entero, sin desvanecerse
      const col = R.topOnly && !snapDiff(i * c + c / 2, j * c + c / 2) ? null : snapC(i * c + c / 2, j * c + c / 2);
      if (col && R.parts.length < 6000) R.parts.push({ i, j, x: i * c, y: j * c, s: c, c: col, vx: (i * c + c / 2 - x) * 1.6 + (Math.random() * 2 - 1) * 45, vy: -110 - Math.random() * 120, g: 1250, a: 0, va: (Math.random() * 2 - 1) * 7, life: R.topOnly ? 1.1 : 9, life0: R.topOnly ? 1.1 : 0 });
      eraseCell(i, j); n++;
    }
    if (!R.mute) sfx('rpix'); return n;
  }
  /* --- Versión 2 · ROTURA: primero se agrieta; al segundo golpe salen trozos con la textura real que caen, giran y rebotan --- */
  function hitBreak(x, y) {
    const R = rompe, g = R.geo;
    const k = R.cracks.find(q => Math.hypot(q.x - x, q.y - y) < q.r * 0.9 && !q.broken);
    if (!k) {
      const r = R.hitR * g.c * (0.9 + Math.random() * 0.3), cr = { x, y, r, lines: [] };
      const n = 5 + (Math.random() * 3 | 0), dx = R.dx;
      for (let a = 0; a < n; a++) {
        let ang = (a / n) * Math.PI * 2 + Math.random() * 0.6, px = x, py = y; const pts = [[px, py]];
        const L = r * (0.55 + Math.random() * 0.45), steps = 4;
        for (let s = 0; s < steps; s++) { ang += (Math.random() - 0.5) * 0.7; px += Math.cos(ang) * L / steps; py += Math.sin(ang) * L / steps; pts.push([px, py]); }
        cr.lines.push(pts);
      }
      // la grieta: una línea oscura con un filo claro, como el plástico al partirse
      [['rgba(255,255,255,.75)', 1], ['rgba(20,20,20,.62)', 0]].forEach(([col, off]) => {
        dx.strokeStyle = col; dx.lineWidth = 1; dx.beginPath();
        cr.lines.forEach(p => { dx.moveTo(p[0][0] + off, p[0][1] + off); p.forEach(q => dx.lineTo(q[0] + off, q[1] + off)); });
        dx.stroke();
      });
      R.cracks.push(cr); sfx('rcrack'); return 0;
    }
    k.broken = true;
    // la zona agrietada se parte en cuñas irregulares
    const n = 5 + (Math.random() * 3 | 0), ang = [], rad = [];
    for (let a = 0; a < n; a++) { ang.push((a / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.5); rad.push(k.r * (0.85 + Math.random() * 0.35)); }
    const radAt = t => { t = (t + Math.PI * 2) % (Math.PI * 2); for (let a = 0; a < n; a++) { const a0 = ang[a], a1 = a + 1 < n ? ang[a + 1] : ang[0] + Math.PI * 2; const tt = t < a0 ? t + Math.PI * 2 : t; if (tt >= a0 && tt < a1) { const f = (tt - a0) / (a1 - a0); return rad[a] * (1 - f) + rad[(a + 1) % n] * f; } } return rad[0]; };
    const c = g.c, d = g.dpr;
    for (let a = 0; a < n; a++) {
      const a1 = a + 1 < n ? ang[a + 1] : ang[0] + Math.PI * 2, mid = (ang[a] + a1) / 2;
      const poly = [[k.x, k.y], [k.x + Math.cos(ang[a]) * rad[a], k.y + Math.sin(ang[a]) * rad[a]], [k.x + Math.cos(mid) * radAt(mid), k.y + Math.sin(mid) * radAt(mid)], [k.x + Math.cos(a1) * rad[(a + 1) % n], k.y + Math.sin(a1) * rad[(a + 1) % n]]];
      const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), bx = Math.floor(Math.min(...xs)), by = Math.floor(Math.min(...ys)), bw = Math.ceil(Math.max(...xs)) - bx + 1, bh = Math.ceil(Math.max(...ys)) - by + 1;
      const f = document.createElement('canvas'); f.width = Math.max(1, bw * d); f.height = Math.max(1, bh * d);
      const fx = f.getContext('2d'); fx.scale(d, d); fx.beginPath(); poly.forEach((p, i) => fx[i ? 'lineTo' : 'moveTo'](p[0] - bx, p[1] - by)); fx.closePath(); fx.clip();
      fx.drawImage(R.snap, bx * d, by * d, bw * d, bh * d, 0, 0, bw, bh);
      fx.drawImage(R.dmg, bx * d, by * d, bw * d, bh * d, 0, 0, bw, bh);          // con su grieta
      // solo cuenta lo que aún era interfaz (no el blanco de un trozo ya roto)
      const cx = xs.reduce((s, v) => s + v) / 4, cy = ys.reduce((s, v) => s + v) / 4, out = Math.atan2(cy - k.y, cx - k.x);
      R.frags.push({ cv: f, w: bw, h: bh, ox: cx - bx, oy: cy - by, x: cx, y: cy, vx: Math.cos(out) * (60 + Math.random() * 140), vy: Math.sin(out) * 80 - 140 - Math.random() * 120, a: 0, va: (Math.random() - 0.5) * 12, life: 2.2, bounces: 0 });
    }
    let m = 0;
    const r0 = Math.max(...rad);
    for (let j = Math.floor((k.y - r0) / c); j <= (k.y + r0) / c; j++) for (let i = Math.floor((k.x - r0) / c); i <= (k.x + r0) / c; i++) {
      const X = (i + 0.5) * c - k.x, Y = (j + 0.5) * c - k.y; if (Math.hypot(X, Y) <= radAt(Math.atan2(Y, X)) && eraseCell(i, j)) m++;
    }
    // y el hueco: blanco limpio donde estaba la pieza
    R.dx.save(); R.dx.beginPath(); for (let t = 0; t <= 64; t++) { const a = t / 64 * Math.PI * 2, rr = radAt(a); R.dx[t ? 'lineTo' : 'moveTo'](k.x + Math.cos(a) * rr, k.y + Math.sin(a) * rr); } R.dx.fillStyle = '#fff'; R.dx.fill(); R.dx.restore();
    sfx('rbreak'); return m;
  }
  /* --- Versión 3 · ERROR: franjas que se desplazan, se desdoblan en color y pierden información --- */
  function hitGlitch(x, y) {
    const R = rompe, g = R.geo, c = g.c, d = g.dpr;
    const rowsN = Math.max(2, Math.round(R.hitR * 0.7)), half = R.hitR * 1.6;
    const j0 = Math.floor(y / c) - (rowsN >> 1);
    let n = 0;
    for (let j = j0; j < j0 + rowsN; j++) {
      // cada fila se corta a una longitud distinta: el texto pierde letras y las imágenes se deshacen en líneas
      const a = x / c - half * (0.4 + Math.random() * 0.9), b = x / c + half * (0.4 + Math.random() * 0.9);
      const y0 = j * c, X0 = Math.floor(a) * c, wpx = (Math.ceil(b) - Math.floor(a)) * c;
      if (wpx > 0 && R.fx.length < 60) {
        const strip = document.createElement('canvas'); strip.width = Math.max(1, wpx * d); strip.height = Math.max(1, c * d);
        const sx = strip.getContext('2d'); sx.drawImage(R.snap, X0 * d, y0 * d, wpx * d, c * d, 0, 0, wpx * d, c * d);
        R.fx.push({ cv: strip, x: X0, y: y0, w: wpx, h: c, t: 0, dur: 0.22 + Math.random() * 0.2, shift: (Math.random() < 0.5 ? -1 : 1) * (c * (1 + Math.random() * 4)) });
      }
      for (let i = Math.floor(a); i < Math.ceil(b); i++) if (eraseCell(i, j)) n++;
      // a veces queda un resto: una línea fina de la interfaz, desplazada para siempre
      if (Math.random() < 0.45) {
        const off = (Math.random() < 0.5 ? -1 : 1) * c * (1 + Math.random() * 3), hh = Math.max(1, Math.round(c / 3)), yy = y0 + Math.floor(Math.random() * (c - hh));
        R.dx.drawImage(R.snap, X0 * d, yy * d, wpx * d, hh * d, X0 + off, yy, wpx, hh);
      }
    }
    R.glitchUntil = performance.now() + 140;          // un parpadeo general de la interfaz
    if (!R.mute) sfx('rglitch'); return n;
  }

  function placeBall() {
    const R = rompe, g = R.geo;
    R.ball = { x: R.px, y: g.padY - g.ballR - 1, vx: 0, vy: 0, stuck: true };
    R.speed = g.speed0;
  }
  function launch() {
    const R = rompe; if (!R.ball) return;
    const a = (-90 + (Math.random() * 2 - 1) * 28) * Math.PI / 180;
    R.ball.vx = Math.cos(a) * R.speed; R.ball.vy = Math.sin(a) * R.speed; R.ball.stuck = false;
    R.phase = 'play'; R.combo = 0; hideMsg(); sfx('rpad');
  }
  function paintHud() {
    const R = rompe; if (!R) return;
    R.hud.querySelector('.rh-score').textContent = R.score;
    R.hud.querySelector('.rh-lives').innerHTML = [0, 1, 2].map(k => `<i class="${k < R.lives ? 'on' : ''}"></i>`).join('');
    R.hud.querySelector('.rh-best').textContent = Math.max(R.best, R.score);
  }
  function showMsg(text, buttons) {
    const R = rompe, m = R.hud.querySelector('.rh-msg');
    m.innerHTML = `<span>${esc(text)}</span>${buttons ? `<button type="button" class="rh-link" data-r="again">${esc(rt('again'))}</button><button type="button" class="rh-link" data-r="back">${esc(rt('back'))}</button>` : ''}`;
    // en «solo pantallas» el mensaje va dentro de la pantalla de abajo
    const g = R.geo; m.style.bottom = buttons && g && g.scr ? `calc(100% + ${Math.round(g.H - g.hudH - (g.scr[g.scr.length - 1].top + g.scr[g.scr.length - 1].height * 0.62))}px)` : '';
    R.hud.classList.add('msg'); R.hud.classList.toggle('end', !!buttons);
    if (buttons) {
      m.querySelector('[data-r="again"]').addEventListener('click', () => rebuild(restartRompe));
      m.querySelector('[data-r="back"]').addEventListener('click', () => rebuild(closeRompe));
    }
  }
  function hideMsg() { rompe.hud.classList.remove('msg', 'end'); }
  function scoreHit(n) {
    const R = rompe;
    R.combo = Math.min(R.combo + 1, 6);
    R.score += Math.max(1, Math.round(n / 3)) * R.combo; paintHud();
    R.speed = Math.min(R.geo.speed0 * 1.6, R.speed * 1.006);
    // pantalla de arriba: solo acaba cuando ya no queda nada a la vista
    if (R.phase === 'play' && (R.topOnly ? R.leftVis <= 0 : R.left <= R.total * 0.1)) endRompe(true);
  }
  function endRompe(won) {
    const R = rompe; R.phase = 'end'; R.ball = null; R.endAt = performance.now(); R.lost = !won;
    R.winText = won && R.topOnly ? rt('wonTop') : null;   // al ganar: una sola frase en la pantalla vacía
    if (won && R.v === 1) {   // lo que queda se desploma de golpe, de abajo arriba, píxel a píxel
      const g = R.geo, c = g.c;
      // sin restos: cualquier celda con algo dibujado (sombra suave, letras finas) también se va
      if (!g.scr) { R.dx.fillStyle = '#fff'; R.dx.fillRect(0, 0, g.W, g.H); }   // la página queda en blanco del todo
      const anyInk = (i, j) => [0.15, 0.5, 0.85].some(u => [0.15, 0.5, 0.85].some(v => snapA((i + u) * c, (j + v) * c) > 0));
      const inScr = (i, j) => g.scr.some(s => (i + 0.5) * c >= s.left && (i + 0.5) * c <= s.right && (j + 0.5) * c >= s.top && (j + 0.5) * c <= s.bottom);
      for (let j = g.rows - 1; j >= 0; j--) for (let i = 0; i < g.cols; i++) if (R.topOnly ? solidAt(i, j) : g.scr ? (solidAt(i, j) || inScr(i, j)) : anyInk(i, j)) {
        const col = g.scr && !R.topOnly && !snapInk(i * c + c / 2, j * c + c / 2) ? null : snapC(i * c + c / 2, j * c + c / 2);
        if (!R.topOnly) { R.dx.fillStyle = '#fff'; R.dx.fillRect(i * c - 0.5, j * c - 0.5, c + 1, c + 1); }   // las pantallas quedan en blanco
        if (col) R.parts.push({ i, j, x: i * c, y: j * c, s: c, c: col, vx: 0, vy: 0, g: 900, life: 9, wait: (g.rows - j) * 0.012 + Math.random() * 0.08 });
        eraseCell(i, j);
      }
    }
    if (R.score > R.best) { R.best = R.score; try { localStorage.setItem(BEST_KEY, String(R.score)); } catch (e) {} }
    paintHud(); sfx(won ? 'rwin' : 'rover');
    // el mensaje llega cuando ya se ha caído todo
    // pantalla de arriba: sin textos; al acabar (tercera vida o todo roto) se recompone y sales
    setTimeout(() => { if (rompe === R && R.phase === 'end') { if (R.topOnly) rebuild(closeRompe); else showMsg(rt(won ? 'won' : 'lost'), true); } }, R.topOnly ? (won ? 5300 : 500) : won ? 1400 : 300);
  }
  function rebuild(then) {
    const R = rompe; if (!R || R.phase === 'rebuild') return;
    if (!R.cells || !R.cells.length || !R.snap) { then(); return; }
    const from = new Map(R.parts.filter(p => p.i != null).map(p => [p.j * 100000 + p.i, p]));
    R.phase = 'rebuild'; R.ball = null; R.lost = false; R.winText = null; R.parts = []; R.pile = {}; hideMsg();
    const g = R.geo, now = performance.now(), n = R.cells.length;
    R.rise = R.cells.map(([i, j]) => { const p = from.get(j * 100000 + i);
      return { i, j, x0: p ? p.x : i * g.c + (Math.random() * 2 - 1) * g.c * 3, y0: p ? p.y : Math.min(g.fB - g.c, j * g.c + g.c * (3 + Math.random() * 5)), r0: p ? p.a || 0 : (Math.random() * 2 - 1) * 2.5, a0: p ? 1 : 0, t0: now + Math.random() * 300, dur: 650 + Math.random() * 250, done: false }; });
    R.riseEnd = now + 450 + 780 + 60; R.riseThen = then;
    sfx('rgo');
  }
  async function restartRompe() {
    const R = rompe; if (!R) return;
    R.score = 0; R.lives = 3; R.combo = 0; R.mute = false; R.lost = false; R.rise = null; R.erased = []; R.parts = []; R.frags = []; R.fx = [];
    await build(); if (rompe !== R) return;
    paintHud(); placeBall(); hideMsg(); if (!R.topOnly) showMsg(rt('start')); R.phase = 'ready'; R.readyAt = performance.now(); sfx('rgo');
  }

  function step(dt) {
    const R = rompe, g = R.geo;
    if (R.keys.l || R.keys.r) R.target = R.px + (R.keys.r - R.keys.l) * (g.fR - g.fL) * 1.3 * dt;
    if (R.target != null) R.px += (R.target - R.px) * Math.min(1, dt * 16);
    R.px = Math.max(g.fL + g.inset + g.padW / 2, Math.min(g.fR - g.inset - g.padW / 2, R.px));
    for (const p of R.parts) {
      if (p.rest) continue;
      if (p.wait > 0) { p.wait -= dt; continue; }
      p.vy += p.g * dt; p.vx *= 1 - 1.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.va) p.a += p.va * dt;
      p.life -= dt;
    }
    R.parts = R.parts.filter(p => p.rest || (p.life > 0 && p.y < g.H + 10));
    // trozos con gravedad: caen, giran y rebotan en el suelo (la línea del marcador)
    const floor = g.H - g.hudH;
    for (const f of R.frags) {
      f.vy += 1500 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt; f.life -= dt;
      if (f.y > floor - 4 && f.vy > 0 && f.bounces < 3) { f.y = floor - 4; f.vy *= -0.32; f.vx *= 0.7; f.va *= 0.6; f.bounces++; if (Math.abs(f.vy) > 60) sfx('rdrop'); }
    }
    R.frags = R.frags.filter(f => f.life > 0 && f.y < g.H + 200);
    for (const e of R.fx) e.t += dt;
    R.fx = R.fx.filter(e => e.t < e.dur);
    const B = R.ball; if (!B) return;
    if (B.stuck) {
      B.x = R.px; B.y = g.padY - g.ballR - 1;
      if (R.phase === 'ready' && performance.now() - R.readyAt > 1600) launch();
      return;
    }
    const dist = Math.hypot(B.vx, B.vy) * dt, n = Math.max(1, Math.ceil(dist / (g.ballR * 0.7)));
    for (let s = 0; s < n && R.ball && !R.ball.stuck; s++) if (sub(dt / n)) break;
  }
  function sub(dt) {
    const R = rompe, g = R.geo, B = R.ball, r = g.ballR, c = g.c;
    const ox = B.x, oy = B.y;
    B.x += B.vx * dt; B.y += B.vy * dt;
    if (B.x < g.wL + r) { B.x = g.wL + r; B.vx = Math.abs(B.vx); sfx('rwall'); }
    if (B.x > g.wR - r) { B.x = g.wR - r; B.vx = -Math.abs(B.vx); sfx('rwall'); }
    if (B.y < g.fT + r) { B.y = g.fT + r; B.vy = Math.abs(B.vy); sfx('rwall'); }
    const top = g.padY - g.padH / 2;
    if (B.vy > 0 && B.y + r >= top && oy + r <= top + g.padH + 2 && Math.abs(B.x - R.px) <= g.padW / 2 + r) {
      const off = Math.max(-1, Math.min(1, (B.x - R.px) / (g.padW / 2)));
      const a = (off * 62 + (Math.random() * 2 - 1) * 5) * Math.PI / 180;
      R.speed = Math.min(g.speed0 * 1.6, R.speed * 1.01);
      B.vx = Math.sin(a) * R.speed; B.vy = -Math.cos(a) * R.speed; B.y = top - r;
      R.combo = 0; sfx('rpad'); return false;
    }
    if (B.y - r > g.fB) {
      R.lives--; paintHud(); sfx('rlose');
      if (R.lives <= 0) { endRompe(false); return true; }
      placeBall(); R.speed = Math.max(g.speed0, R.speed * 0.85); R.phase = 'ready'; R.readyAt = performance.now() - 700;
      return true;
    }
    // ¿toca interfaz? (celdas bajo la pelota)
    const hit = (X, Y) => { for (let j = Math.floor((Y - r) / c); j <= Math.floor((Y + r) / c); j++) for (let i = Math.floor((X - r) / c); i <= Math.floor((X + r) / c); i++) if (solidAt(i, j)) return [i, j]; return null; };
    const h = hit(B.x, B.y); if (!h) return false;
    const hx = hit(B.x, oy), hy = hit(ox, B.y);
    if (hx && !hy) B.vx = -B.vx; else if (hy && !hx) B.vy = -B.vy; else { B.vx = -B.vx; B.vy = -B.vy; }
    B.x = ox; B.y = oy;
    const sp = R.speed, ang = Math.atan2(B.vy, B.vx) + (Math.random() * 2 - 1) * 0.04;
    B.vx = Math.cos(ang) * sp; B.vy = Math.sin(ang) * sp;
    if (Math.abs(B.vy) < sp * 0.3) { B.vy = Math.sign(B.vy || -1) * sp * 0.3; B.vx = Math.sign(B.vx || 1) * Math.sqrt(sp * sp - B.vy * B.vy); }
    const X = (h[0] + 0.5) * c, Y = (h[1] + 0.5) * c;
    const n = R.v === 2 ? hitBreak(X, Y) : R.v === 3 ? hitGlitch(X, Y) : hitPixel(X, Y);
    scoreHit(n || 1);
    return true;
  }
  function draw() {
    const R = rompe, g = R.geo, x = R.ctx, d = g.dpr, now = performance.now();
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, R.cv.width, R.cv.height);
    // parpadeo de error: unos bloques de la interfaz se copian desplazados durante un instante
    if (R.v === 3 && R.glitchUntil > now) {
      for (let k = 0; k < 5; k++) {
        const h = g.c * (1 + Math.random() * 3), y = Math.random() * (g.padY - h), w = g.W * (0.2 + Math.random() * 0.5), X = Math.random() * (g.W - w);
        x.drawImage(R.snap, X * d, y * d, w * d, h * d, (X + (Math.random() - 0.5) * g.c * 4) * d, y * d, w * d, h * d);
      }
    }
    x.drawImage(R.dmg, 0, 0);
    if (g.scr) { x.save(); x.beginPath(); g.scr.forEach(s => x.rect(s.left * d, s.top * d, s.width * d, s.height * d)); x.clip(); }
    x.setTransform(d, 0, 0, d, 0, 0);
    // franjas corruptas: saltan de sitio y se desdoblan en rojo y cian antes de desaparecer
    for (const e of R.fx) {
      const jump = Math.floor(e.t * 25) % 2 ? e.shift : -e.shift * 0.4;
      x.globalAlpha = 1 - e.t / e.dur;
      x.drawImage(e.cv, e.x + jump, e.y, e.w, e.h);
      x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(255,0,80,.5)'; x.fillRect(e.x + jump + 2, e.y, e.w, e.h);
      x.fillStyle = 'rgba(0,200,255,.35)'; x.fillRect(e.x + jump - 2, e.y, e.w, Math.max(1, e.h / 2)); x.globalCompositeOperation = 'source-over';
    }
    x.globalAlpha = 1;
    for (const f of R.frags) {
      x.globalAlpha = Math.min(1, f.life * 2); x.save(); x.translate(f.x, f.y); x.rotate(f.a);
      x.shadowColor = 'rgba(0,0,0,.18)'; x.shadowBlur = 4; x.shadowOffsetY = 2;
      x.drawImage(f.cv, -f.ox, -f.oy, f.w, f.h); x.restore();
    }
    x.globalAlpha = 1;
    for (const p of R.parts) {
      x.globalAlpha = p.life0 ? Math.min(1, Math.max(0, p.life / (p.life0 * 0.55))) : 1; x.fillStyle = p.c;   // opaco al principio, se desvanece al final
      if (p.a) { x.save(); x.translate(p.x + p.s / 2, p.y + p.s / 2); x.rotate(p.a); x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); x.restore(); }
      else x.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
    x.globalAlpha = 1;
    // barra y pelota (entran desde abajo)
    const k0 = R.intro ? Math.min(1, (now - R.intro) / 380) : 0, e = 1 - Math.pow(1 - k0, 3);
    // al terminar, la barra se retira hacia abajo
    const out = R.phase === 'end' ? Math.min(1, (now - R.endAt) / 350) : 0;
    const py = g.padY + Math.max(1 - e, out) * (g.fB - g.padY + 20);
    x.fillStyle = R.v === 1 ? (g.scr ? '#b4b4b4' : '#161616') : '#98a641';
    if (R.v === 1) { x.beginPath(); x.roundRect(R.px - g.padW / 2, py - g.padH / 2, g.padW, g.padH, g.padH / 2); x.fill(); }
    else if (R.v === 2) { x.beginPath(); x.roundRect(R.px - g.padW / 2, py - g.padH / 2, g.padW, g.padH, g.padH / 2); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(R.px - g.padW / 2 + g.padH / 2, py - g.padH / 2 + 1, g.padW - g.padH, 1); }
    else x.fillRect(Math.round(R.px - g.padW / 2), Math.round(py - g.padH / 2), Math.round(g.padW), Math.round(g.padH));
    if (R.ball && e > 0) {
      const B = R.ball;
      if (R.v !== 3) { x.fillStyle = g.scr ? '#86933a' : '#161616'; x.beginPath(); x.arc(B.x, B.y, g.ballR, 0, Math.PI * 2); x.fill(); }
      else {
        const s = Math.round(g.ballR * 2);
        if (R.v === 3) { x.fillStyle = 'rgba(255,0,80,.55)'; x.fillRect(Math.round(B.x - g.ballR) - 2, Math.round(B.y - g.ballR), s, s); x.fillStyle = 'rgba(0,200,255,.55)'; x.fillRect(Math.round(B.x - g.ballR) + 2, Math.round(B.y - g.ballR), s, s); }
        x.fillStyle = '#161616'; x.fillRect(Math.round(B.x - g.ballR), Math.round(B.y - g.ballR), s, s);
      }
    }
    if (R.rise) {
      const c = g.c;
      for (const q of R.rise) {
        const k = (now - q.t0) / q.dur; if (k < 0) continue;
        if (k >= 1) { if (!q.done) { q.done = true; R.dx.clearRect(q.i * c - 0.5, q.j * c - 0.5, c + 1, c + 1); } continue; }
        const ey = 1 - Math.pow(1 - k, 3), ex = 1 - Math.pow(1 - k, 2), y = q.y0 + (q.j * c - q.y0) * ey, xx = q.x0 + (q.i * c - q.x0) * ex, rot = q.r0 * (1 - ey);
        x.globalAlpha = q.a0 ? 1 : Math.min(1, k * 3.5);   // aparecen dentro de la pantalla, desde el fondo, y suben a su sitio
        x.save(); x.translate(xx + c / 2, y + c / 2); x.rotate(rot); x.drawImage(R.snap, q.i * c * d, q.j * c * d, c * d, c * d, -c / 2, -c / 2, c, c); x.restore();
        x.globalAlpha = 1;
      }
    }
    if (R.winText && g.scr) {
      const s = g.scr[0], k = Math.min(1, Math.max(0, (now - R.endAt - 150) / 150)), fs = Math.max(11, Math.round(s.width * 0.045));
      x.globalAlpha = k; x.fillStyle = '#161616'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `${fs}px ${getComputedStyle(document.querySelector('.topbar') || document.body).fontFamily}`;
      const ls = R.winText.split('\n'); ls.forEach((l, i) => x.fillText(l, s.left + s.width / 2, s.top + s.height / 2 + (i - (ls.length - 1) / 2) * fs * 1.5)); x.globalAlpha = 1; x.textAlign = 'start';
    }
    // al perder, la pantalla se vela en blanco para que el mensaje se lea; lo que sobrevive se intuye debajo
    if (R.lost && g.scr && !R.topOnly) { x.fillStyle = `rgba(255,255,255,${0.9 * Math.min(1, (now - R.endAt) / 300)})`; g.scr.forEach(s => x.fillRect(s.left, s.top, s.width, s.height)); }
    if (g.scr) x.restore();
  }
  function loop(t) {
    const R = rompe; if (!R) return;
    const dt = R.last ? Math.min(1 / 30, (t - R.last) / 1000) : 0; R.last = t;
    if (R.geo && R.sol) { step(dt); draw(); }
    if (R.rise && R.phase === 'rebuild' && t >= R.riseEnd) { const f = R.riseThen; R.rise = null; R.dx.save(); R.dx.setTransform(1, 0, 0, 1, 0, 0); R.dx.clearRect(0, 0, R.dmg.width, R.dmg.height); R.dx.restore(); R.cells = []; R.erased = []; f(); }
    R.raf = requestAnimationFrame(loop);
  }
  function closeRompe() {
    const R = rompe; if (!R) return;
    rompe = null; cancelAnimationFrame(R.raf); clearTimeout(R.rz);
    removeEventListener('keydown', R.onKey, true); removeEventListener('keyup', R.onKey, true);
    removeEventListener('resize', R.onResize); document.removeEventListener('visibilitychange', R.onVis);
    R.cv.remove(); R.hud.remove();
    document.documentElement.classList.remove('rompe-on', 'rompe-min');
    stylus.hide(false);
    sfx('back');
  }
  Object.defineProperty(window, '__rompe', { get: () => rompe });   // solo para las pruebas automáticas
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
  // en el móvil, la misma intro más ligera (1,4 MB en vez de 2,5): arranca antes con datos móviles
  const INTRO_SRC = (isMobile() ? '/assets/video/opening-m.mp4' : '/assets/video/opening.mp4') + '#t=0.001';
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
    // listo cuando puede llegar al final sin pararse (o ya está todo descargado)
    const ready = () => v.readyState >= 4 || (v.duration > 0 && v.buffered.length && v.buffered.end(v.buffered.length - 1) >= v.duration - 0.2);
    const check = () => { if (ready()) begin(); };
    ['canplaythrough', 'progress', 'canplay', 'loadeddata'].forEach(ev => v.addEventListener(ev, check));
    // si ya se puede empezar pero el navegador no termina de confirmarlo, empieza igual a los 3 s (el vigilante cubre los parones)
    v.addEventListener('canplay', () => setTimeout(() => begin(), 3000), { once: true });
    v.addEventListener('error', () => finishIntro(false), { once: true });
    check();
    // iPhone: Safari no descarga el vídeo hasta que se le da al play. Se arranca en silencio y se para al momento
    // (se sigue viendo la funda) para que cargue; si el móvil no deja reproducir (ahorro de batería), entra directo.
    if (!started) {
      const kick = v.play();
      if (kick && kick.then) kick.then(() => { if (!started) { v.pause(); v.currentTime = 0; } check(); }, () => { if (!started && !state.introDone) finishIntro(false); });
    }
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
