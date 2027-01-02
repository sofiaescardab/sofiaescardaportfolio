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
    viewer: $('#viewer'), vBody: $('#viewer-body'), vCount: $('#viewer-count'), vTools: $('#viewer-tools'), back: $('#tb-back'),
    quick: $('#quick'), quickList: $('#quick-list'),
    game: $('#game'), sound: $('#sound'), toast: $('#toast'), lang: $('#lang')
  };

  const state = {
    route: { name: 'home' }, carousel: 0, menuSel: 0, libSel: 0,
    busy: false, introDone: false, kbd: false, gameOpen: false
  };

  /* ---------------------------------------------------------------
     1. Idioma (ES / EN)
     --------------------------------------------------------------- */
  /* El inglés tiene su propia dirección (/en/…) para que los buscadores lo encuentren. Por dentro, la web trabaja siempre con la ruta sin «/en». */
  const plain = p => p.replace(/^\/en(?=\/|$)/, '') || '/', here = () => plain(location.pathname);
  let lang = location.pathname !== here() || localStorage.getItem('lang') === 'en' ? 'en' : 'es';
  const withLang = p => (lang === 'en' ? '/en' : '') + plain(p);
  const UI = {
    es: {
      ideas: 'Ideas', chat: 'Chat', user: 'Usuario', gb: 'Versión Game Boy', ds: 'Versión DS', mini: 'Minijuego',
      projects: 'Ideas', contact: 'Contacto', tbHome: 'DS', userInfo: 'Información usuario', userInfoShort: 'Sobre mí', readMore: 'Sigue leyendo', prevIdea: 'Anterior', nextIdea: 'Siguiente', allIdeas: 'Todas las ideas', allProjects: 'Todos los proyectos',
      expandVideo: 'Ampliar vídeo', expandBoard: 'Ampliar board', expandImage: 'Ampliar imagen', viewGallery: 'Ver galería',
      info: 'Info', more: 'Más', sound: 'Sonido', play: 'Reproducir vídeo',
      videos: 'Vídeos', videoSoon: 'Vídeo disponible próximamente', imgError: 'Imagen no disponible',
      offline: 'Sin conexión: algunas imágenes o vídeos pueden no cargar',
      writeMe: 'Escríbeme', voicePlay: 'Escuchar la presentación', voicePause: 'Pausar la voz', newTab: 'se abre en otra pestaña', call: 'Llamar',
      name: 'Nombre', color: 'Color', message: 'Mensaje', role: 'Puesto',
      rotate: 'ASÍ NO SE COGE LA DS', continuePortrait: 'Seguir en vertical',
      skipAnim: 'Pulsa para saltar', notFound: 'Este cartucho no existe', goHome: 'Volver al inicio',
      gameSoon: 'Próximamente', playGame: 'Jugar', backToPortfolio: '<< Volver al portfolio', fullscreen: 'Pantalla completa',
      game: 'Videojuego', gallery: 'Galería', zoomHint: 'Doble clic o pellizca para ampliar', fit: 'Ajustar',
      prev: 'Anterior', next: 'Siguiente', awards: 'Premios', skip: 'Saltar al contenido', open: 'Abrir', about: 'Sobre mí', career: 'Trayectoria y premios', skipIntro: 'Saltar intro', powerOn: 'Pulsa para encender'
    },
    en: {
      ideas: 'Ideas', chat: 'Chat', user: 'Profile', gb: 'Game Boy version', ds: 'DS version', mini: 'Minigame',
      projects: 'Ideas', contact: 'Contact', tbHome: 'DS', userInfo: 'User info', userInfoShort: 'About', readMore: 'Keep reading', prevIdea: 'Previous', nextIdea: 'Next', allIdeas: 'All ideas', allProjects: 'All projects',
      expandVideo: 'Expand video', expandBoard: 'Expand board', expandImage: 'Expand image', viewGallery: 'View gallery',
      info: 'Info', more: 'More', sound: 'Sound', play: 'Play video',
      videos: 'Videos', videoSoon: 'Video coming soon', imgError: 'Image not available',
      offline: 'You’re offline: some images or videos may not load',
      writeMe: 'Email me', voicePlay: 'Listen to the introduction', voicePause: 'Pause the voice', newTab: 'opens in a new tab', call: 'Call',
      name: 'Name', color: 'Colour', message: 'Message', role: 'Role',
      rotate: 'THAT’S NOT HOW YOU HOLD A DS', continuePortrait: 'Continue in portrait',
      skipAnim: 'Click or tap to skip', notFound: 'This cartridge doesn’t exist', goHome: 'Back to home',
      gameSoon: 'Coming soon', playGame: 'Play', backToPortfolio: '<< Back to portfolio', fullscreen: 'Full screen',
      game: 'Video game', gallery: 'Gallery', zoomHint: 'Double-click or pinch to zoom', fit: 'Fit',
      prev: 'Previous', next: 'Next', awards: 'Awards', skip: 'Skip to content', open: 'Open', about: 'About me', career: 'Career and awards', skipIntro: 'Skip intro', powerOn: 'Press to switch on'
    }
  };
  const t = k => UI[lang][k] ?? UI.es[k] ?? k;
  const tx = v => (v && typeof v === 'object' && !Array.isArray(v)) ? (v[lang] ?? v.es ?? '') : (v ?? '');
  const title = p => (lang === 'en' && p.title_en) ? p.title_en : p.title;
  // «Art direction» se escribe siempre así, sin pasar a mayúsculas
  const titleHtml = p => p.media && p.media.type === 'gallery' ? `<span class="tal-cual">${esc(title(p))}</span>` : esc(title(p));
  // cartucho con rótulo propio en inglés: cambia solo en toda la web al cambiar de idioma
  P.forEach(p => { if (p.cart_en) { const es = p.cart; Object.defineProperty(p, 'cart', { get: () => lang === 'en' ? p.cart_en : es }); } });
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
    history.replaceState(history.state, '', withLang(location.pathname) + location.search);
    paintChrome(); sfx('accept');
    rerenderTexts();
  }));

  /* ---------------------------------------------------------------
     2. Sonido (sintetizado, breve y a volumen coherente)
     --------------------------------------------------------------- */
  let soundOn = localStorage.getItem('sound') !== 'off';
  let actx = null, master = null;
  /* Encendido de la DS: va grabado DENTRO de los vídeos de inicio (tools/intro_sonido.py), en el instante en que se enciende el piloto.
     Suena como el sonido de cualquier vídeo: solo ahí y nunca después. */
  const startup = {
    paint() { const v = el.introVideo; if (!v) return; v.removeAttribute('muted'); v.volume = 1; v.muted = !soundOn; },
    pause() { if (el.introVideo) el.introVideo.muted = true; }
  };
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
  // en iPhone el permiso de sonido llega al levantar el dedo, no al apoyarlo
  const unlock = e => {
    userGesture = true; const a = audio(); if (!a) return;
    const go = () => { if (a.state !== 'running') return; ['pointerup', 'touchend', 'click', 'keydown'].forEach(ev => removeEventListener(ev, unlock, true)); };
    if (a.state === 'running') go(); else a.resume().then(go, () => {});
  };
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, unlock, { capture: true, passive: true }));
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
    if (!state.introDone) startup.paint(); if (!soundOn) { startup.pause(); voz.pause(); }
  });

  /* ---------------------------------------------------------------
     3. Geometría de la consola (sobre tus fotos originales)
     Coordenadas en % de cada imagen. Para verlas marcadas: añade ?debug a la URL.
     --------------------------------------------------------------- */
  const SHELL = {
    land: {
      src: '/assets/img/ds.webp?v=e6dadb96',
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
    // ordenador y tableta: siempre la misma foto, en el mismo sitio y al mismo tamaño en todas las secciones
    const vertical = mobile;
    const kind = vertical ? 'vert' : 'land';
    el.ds.classList.toggle('v', vertical);
    el.ds.classList.toggle('crop', mobile && vertical);
    // ventana más ancha que la DS recortada (ordenador estrecho, tableta): la DS completa al mismo tamaño,
    // así sus lados los corta el borde de la ventana y nunca se ve el recorte con blanco al lado
    const full = mobile && vertical && innerWidth > 560;
    el.ds.classList.toggle('crop-full', full);
    document.body.classList.toggle('v-mode', mobile);
    document.body.classList.toggle('m-mode', mobile);
    const src = (mobile && vertical && !full) ? '/assets/img/ds-v-m.webp?v=65197071' : SHELL[kind].src;
    if (!el.shell.getAttribute('src') || !el.shell.src.endsWith(src)) el.shell.src = src;
    if (kind !== shellKind) { shellKind = kind; buildHardware(); }
  }
  // títulos de pantallas pequeñas: el tamaño más cercano que encaja en la rejilla de la letra (1/16 del cuerpo = píxeles reales enteros)
  function fitType() {
    const d = devicePixelRatio || 1; if (!Number.isInteger(d)) return;
    [['--t-m', 24], ['--t-s', 21.333]].forEach(([k, v]) => document.documentElement.style.setProperty(k, Math.max(1, Math.floor(v * d / 16 + .49)) * 16 / d + 'px'));
  }
  fitType(); addEventListener('resize', fitType);
  addEventListener('resize', () => { applyShell(); fitCaseRot(); fitAbout(); if (state.rendered) paintStickers(); });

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
    if (/^\/trayectoria\/?$/.test(path)) return { name: 'career' };
    if (/^\/chat\/?$/.test(path)) return { name: 'chat' };
    if (/^\/jugar\/?$/.test(path) && GAME) return { name: 'game', id: GAME.id };
    return { name: 'notfound' };
  }
  // BACK = volver a la página anterior donde estabas (si llegaste desde fuera, va a su sitio lógico)
  const depth = () => (history.state && history.state.d) || 0;
  if (!history.state || typeof history.state.d !== 'number') history.replaceState({ d: 0 }, '', withLang(location.pathname) + location.search);
  else if (location.pathname !== withLang(location.pathname)) history.replaceState(history.state, '', withLang(location.pathname) + location.search);
  function pushRoute(path) { history.pushState({ d: depth() + 1 }, '', withLang(path)); }
  let slide = null, slideOk = false;           // paso entre la DS y el estuche; slideOk: solo al pulsar en la web (no al cargar ni con el gesto de volver del navegador)
  function goBack(fallback) {
    if (state.busy) { cancelInsert(); }
    if (depth() > 0) { sfx('back'); slideOk = true; history.back(); }
    else go(fallback, { sound: 'back', replace: true });
  }
  function go(path, opts = {}) {
    const url = new URL(path, location.origin);
    if (plain(url.pathname) === here() && !opts.force) { if (state.route.name !== 'ideas') render(); return; }
    if (opts.replace) history.replaceState({ d: depth() }, '', withLang(url.pathname)); else pushRoute(url.pathname);
    if (!opts.silent) sfx(opts.sound || 'accept');
    slideOk = true;
    render();
  }
  // Enlaces antiguos con almohadilla (#/idea/revolut) → dirección real
  if (/^#\/?/.test(location.hash)) {
    const h = location.hash.replace(/^#\/?/, '');
    const map = { '': '/', 'inicio': '/', 'ideas': '/ideas/', 'usuario': '/usuario/', 'chat': '/chat/' };
    const target = map[h] ?? (h.startsWith('idea/') ? `/${h.replace(/\/?$/, '/')}` : '/');
    history.replaceState({ d: 0 }, '', withLang(target));
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    const href = a.getAttribute('href');
    if (!href.startsWith('/') || href.startsWith('//')) return;
    e.preventDefault();
    if (a.hasAttribute('data-back')) { if (el.viewer.open) viewerBack(); else goBack(href); return; }
    if (state.busy) {
      if (a.closest('.topbar')) { cancelInsert(); el.ds.style.opacity = ''; go(href, { force: true }); return; }
      skipInsert(); return;
    }
    go(href, { sound: a.hasAttribute('data-back') ? 'back' : 'accept' });
  });
  addEventListener('popstate', () => {
    if (state.busy) cancelInsert();
    if (location.pathname !== withLang(location.pathname)) history.replaceState(history.state, '', withLang(location.pathname) + location.search);
    render();
  });

  /* Premios: tus pegatinas, recortadas de tus diseños y pegadas en la tapa de la DS en el mismo sitio.
     Solo en la DS vertical completa (ordenador); en el móvil la DS va recortada y no hay sitio a los lados. */
  const STICKERS = {"education-pays": [{"src": "/assets/img/premios/education-pays-1.webp?v=79b8b4ff", "l": 17.969, "t": 11.546, "w": 8.281, "h": 7.314}], "darin": [{"src": "/assets/img/premios/darin-1.webp?v=0b3694a6", "l": 8.49, "t": 3.634, "w": 13.073, "h": 13.293}, {"src": "/assets/img/premios/darin-2.webp?v=d81d5269", "l": 73.906, "t": 10.488, "w": 14.479, "h": 24.333}, {"src": "/assets/img/premios/darin-3.webp?v=1e07c75f", "l": 11.302, "t": 17.755, "w": 12.917, "h": 10.994}, {"src": "/assets/img/premios/darin-4.webp?v=363f1245", "l": 8.125, "t": 30.865, "w": 11.094, "h": 9.614}], "disney-belleza": [{"src": "/assets/img/premios/disney-belleza-1.webp?v=9f4cf942", "l": 71.354, "t": 24.425, "w": 12.917, "h": 11.454}]};
  /* En el móvil, igual que en ordenador: solo dentro de cada idea. Una por esquina de la pantalla de arriba, con el logo y el recuento
     de medallas (las genera tools/premios_movil.py desde content.json). */
  const STICKERS_M = {"darin": [{"es": {"src": "/assets/img/premios/m-darin-ojo-es.webp?v=a71c9f31", "l": 1.282, "t": 1.982, "w": 28.974}, "en": {"src": "/assets/img/premios/m-darin-ojo-en.webp?v=69de9bec", "l": 1.282, "t": 1.982, "w": 28.675}}, {"es": {"src": "/assets/img/premios/m-darin-fiap-es.webp?v=bb471f9d", "l": 65.598, "t": 1.97, "w": 33.12}, "en": {"src": "/assets/img/premios/m-darin-fiap-en.webp?v=2a3745c0", "l": 67.393, "t": 1.993, "w": 31.325}}, {"es": {"src": "/assets/img/premios/m-darin-sol-es.webp?v=44ba8ee4", "l": 1.282, "t": 37.362, "w": 25.855}, "en": {"src": "/assets/img/premios/m-darin-sol-en.webp?v=838b09b2", "l": 1.282, "t": 37.362, "w": 26.795}}, {"es": {"src": "/assets/img/premios/m-darin-adsm-es.webp?v=77633e94", "l": 73.034, "t": 37.704, "w": 25.684}, "en": {"src": "/assets/img/premios/m-darin-adsm-en.webp?v=e1ff4cd7", "l": 72.094, "t": 37.704, "w": 26.624}}], "education-pays": [{"es": {"src": "/assets/img/premios/m-education-pays-ojo-es.webp?v=1ffc6d3b", "l": 1.282, "t": 1.982, "w": 12.308}, "en": {"src": "/assets/img/premios/m-education-pays-ojo-en.webp?v=1ffc6d3b", "l": 1.282, "t": 1.982, "w": 12.308}}], "disney-belleza": [{"es": {"src": "/assets/img/premios/m-disney-belleza-ojo-es.webp?v=5fa8640a", "l": 1.282, "t": 1.982, "w": 28.504}, "en": {"src": "/assets/img/premios/m-disney-belleza-ojo-en.webp?v=5fa8640a", "l": 1.282, "t": 1.982, "w": 28.504}}]};
  function paintStickers() {
    const r = state.route;
    const crop = el.ds.classList.contains('crop');
    const list = el.ds.hidden || r.name !== 'idea' ? null : crop ? (STICKERS_M[r.id] || []).map(k => k[lang]) : STICKERS[r.id];
    let layer = $('.stickers', el.ds);
    if (!list || !list.length) { if (layer) layer.remove(); return; }
    const key = (crop ? 'm:' : 'd:') + (crop ? list.map(k => k.src).join() : r.id);   // si son las mismas, no se vuelven a pegar
    if (layer && layer.dataset.id === key) return;
    if (layer) layer.remove();
    layer = document.createElement('div'); layer.className = 'stickers' + (crop ? ' mini' : ''); layer.dataset.id = key; layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = list.map((k, i) => `<img src="${k.src}" alt="" draggable="false" decoding="async" style="left:${k.l}%;top:${k.t}%;width:${k.w}%;${k.h ? `height:${k.h}%;` : ''}--d:${i * 60}ms">`).join('');
    el.shell.after(layer);
  }
  function render() {
    state.rendered = true;
    const r = parse(here());
    const prev = state.route;
    const cut = !!slide; endSlide();            // si se interrumpe un deslizamiento, se pasa directamente
    // entre la consola y el estuche, en los dos sentidos: se deslizan los dos juntos
    const can = slideOk && !cut && prev && !reduced();
    const from = can && r.name === 'ideas' && prev.name !== 'ideas' && !el.ds.hidden ? el.ds.getBoundingClientRect() : null;
    const back = can && r.name !== 'ideas' && prev.name === 'ideas' && !el.library.hidden ? el.library.getBoundingClientRect() : null;
    slideOk = false;
    state.route = r;
    if (el.quick.open) el.quick.close();
    if (el.viewer.open) closeViewer(true);
    if (r.name !== 'game') closeGame();
    if (r.name !== 'ideas') playCarts();         // fuera del estuche, sus vídeos se paran
    voz.stop();                                  // al salir de «Sobre mí» o cambiar de idioma, la voz se corta
    if (r.name !== 'idea' && r.name !== 'user' && r.name !== 'career') mFicha(null);
    // móvil: cada sección nueva empieza arriba (no hereda el scroll de la ficha anterior)
    if (prev && (prev.name !== r.name || prev.id !== r.id) && document.body.classList.contains('v-mode') && !finePointer()) scrollTo(0, 0);
    switch (r.name) {
      case 'ideas': viewIdeas(prev, from); break;
      case 'idea': viewProject(r.id); break;
      case 'user': viewUser(); break;
      case 'career': viewCareer(); break;
      case 'chat': viewChat(); break;
      case 'game': viewGame(); break;
      case 'notfound': viewNotFound(); break;
      default: viewHome();
    }
    if (back && !el.ds.hidden) slideSwap(false, back);
    if (!slide || back) paintStickers();               // mientras la DS sale, conserva sus pegatinas
    setTitle();
    // Back vive en el menú de arriba: en Inicio no hay adónde volver y se oculta sin mover nada
    el.back.classList.toggle('off', r.name === 'home'); el.back.setAttribute('href', r.name === 'career' ? '/usuario/' : r.name === 'idea' || r.name === 'game' ? '/ideas/' : '/');
    // marca en la barra superior la sección en la que estás
    $$('[data-tb]').forEach(n => n.toggleAttribute('aria-current', n.dataset.tb === r.name || (n.dataset.tb === 'ideas' && r.name === 'idea') || (n.dataset.tb === 'user' && r.name === 'career')));
  }
  function setTitle() {
    const r = state.route, n = S.name;
    const p = r.name === 'idea' && P.find(x => x.id === r.id);
    const seo = C.seo && C.seo[here().replace(/\/?$/, '/')];                 // el mismo título que ven los buscadores
    if (seo && r.name !== 'notfound') { document.title = seo[lang]; return; }
    document.title = p ? `${title(p)}${p.client ? ' — ' + p.client : ''} | ${n}` : ({
      home: `${n} — ${tx(S.role)} · Portfolio`, ideas: `Ideas — ${n}`, user: `${t('about')} — ${n}`,
      chat: `${t('contact')} — ${n}`, game: `${GAME ? GAME.title : ''} — ${n}`, notfound: `${t('notFound')} — ${n}`
    }[r.name] || n);
  }
  function rerenderTexts() {
    const r = state.route;
    if (el.viewer.open) {                                               // cambio de idioma con el visor abierto
      if (V.mode === 'grid') { V.gridScroll = el.vBody.scrollTop; showGrid(); }
      else if (V.mode === 'video') closeViewer(true);
      else { const f = $('[data-vt="fit"]', el.vTools), h = $('.zoom-hint', el.vBody); if (f) f.textContent = t('fit'); if (h) h.textContent = t('zoomHint'); }
    }
    if (r.name === 'idea') {
      const p = P.find(x => x.id === r.id);
      if (p && mediaByLang(p)) {                                        // el vídeo tiene versión en cada idioma: se cambia, y si estaba sonando sigue la otra
        const box = $('.media-box', el.top), on = !!(box && $('video, iframe', box)), at = $('video.loop-top', el.top)?.currentTime || 0, big = $('video.loop-big', el.vBody);
        if (p.media.type === 'loop') {                                  // el board en vídeo (Jungle) sigue por el mismo punto en el otro idioma, también ampliado
          const now = big ? big.currentTime : at;
          viewProject(r.id); const v = $('video.loop-top', el.top); if (v) v.currentTime = now;
          if (big) { V.items = [{ ...V.items[0], loop: curMedia(p) }]; $('#zimg').innerHTML = loopHTML(curMedia(p), 'loop-big'); $('video.loop-big', el.vBody).currentTime = now; }
          playLoop(); if (el.quick.open) buildQuick(); return;
        }
        $$('video', el.top).forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });
        viewProject(r.id); if (on) startVideo(p, false, true);
      } else viewProject(r.id, { keepTop: true });                      // el vídeo sigue sonando
    }
    else if (r.name === 'ideas') { paintCarts(); paintLibLabel(!!$('.slot.sel', el.slots)); }
    else if (r.name === 'home') {
      $$('.hot.px-btn', el.bottom).forEach(h => { h.dataset.label = t(MENU[+h.dataset.menu].key); h.setAttribute('aria-label', h.dataset.label); });
      PXM.paint(true);
      const cc = carts()[state.carousel], cn = $('.cart3d', el.top);
      if (cc && cc.cart_en && cn) { cn.style.setProperty('--img', `url('${cc.cart}')`); $('.front', cn).src = cc.cart; }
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
  // Botones del menú; cell = columna, fila y ancho en casillas de la cuadrícula · raya = fondo rayado, como en el diseño
  const MENU = [
    { key: 'ideas', href: '/ideas/', cell: '0,0,4', raya: true },
    { key: 'chat', href: '/chat/', cell: '0,1,2' },
    { key: 'user', href: '/usuario/', cell: '2,1,2' },
    { key: 'mini', cell: '0,2,4' }                       // su destino: la web se convierte en el juego (sección 15b)
  ];
  const ROWS = [[0], [1, 2], [3]];
  const carts = () => P.filter(p => !p.hidden).concat(GAME ? [{ id: GAME.id, title: GAME.title, client: t('game'), cart: `/assets/cart/${GAME.id}.webp`, game: true, slot: GAME.slot }] : []);

  function cart3d(item, { spin = true } = {}) {
    // cuerpo macizo: 15 láminas con la silueta exacta del cartucho entre frente y trasera (sin juntas)
    const slices = Array.from({ length: 15 }, (_, i) => `<i class="slice" style="--i:${i}"></i>`).join('');
    return `<span class="cart3d" style="--img:url('${item.cart}')"><span class="spin${spin ? ' spinning' : ''}">
      ${slices}
      <img class="face front" src="${item.cart}" alt="" decoding="async" draggable="false">
      <img class="face back" src="/assets/cart/_back.webp?v=fc864844" alt="" decoding="async" draggable="false">
      <i class="cart-shadow"></i>
    </span></span>`;
  }

  /* ---------------------------------------------------------------
     5b. Menú de la DS dibujado píxel a píxel (Inicio y Contacto)
     No hay imagen de fondo: se dibuja a la medida exacta de cada pantalla. Todo —rayado, cuadrícula, bordes, tramados,
     iconos, selector y letra— usa el mismo «píxel de DS» (u), que siempre ocupa un número entero de píxeles reales.
     --------------------------------------------------------------- */
  const PXM = (() => {
    const INK = '#0c0c0c', FRAME = '#7b7b7b', TONES = ['#ffffff', '#f0f0f0', '#e1e1e1', '#d2d2d2', '#c3c3c3'];
    const lerp = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
    const pen = (cv, cols, rows, t) => {
      cv.width = cols * t; cv.height = rows * t;
      const x = cv.getContext('2d');
      return (i, j, w, h, c) => { x.fillStyle = c; x.fillRect(i * t, j * t, w * t, h * t); };
    };
    const box = (R, x, y, w, h, c) => { R(x, y, w, 1, c); R(x, y + h - 1, w, 1, c); R(x, y, 1, h, c); R(x + w - 1, y, 1, h, c); };
    // figura con contorno cerrado de un píxel
    const shape = (R, x, y, w, h, inside, fill, edge) => {
      const on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && inside(i, j);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on(i, j)) {
        const e = edge && !(on(i - 1, j) && on(i + 1, j) && on(i, j - 1) && on(i, j + 1));
        R(x + i, y + j, 1, 1, e ? edge : fill(i, j));
      }
    };
    const round = (w, h, r) => (i, j) => { const a = Math.min(i, w - 1 - i), b = Math.min(j, h - 1 - j); return !(a < r && b < r && (r - a - .5) ** 2 + (r - b - .5) ** 2 > r * r); };
    const disc = d => (i, j) => (i - (d - 1) / 2) ** 2 + (j - (d - 1) / 2) ** 2 <= (d / 2) ** 2 - .1;
    // degradado de la DS: bandas lisas unidas por una franja en damero
    const dither = (R, x, y, w, h) => {
      for (let j = 0; j < h; j++) {
        const v = j / Math.max(1, h - 1) * (TONES.length - 1), k = Math.min(TONES.length - 2, Math.floor(v)), f = v - k;
        R(x, y + j, w, 1, TONES[f > .68 ? k + 1 : k]);
        if (f > .32 && f <= .68) for (let i = j % 2; i < w; i += 2) R(x + i, y + j, 1, 1, TONES[k + 1]);
      }
    };
    const ICON = {
      ideas(R, cx, cy, P) {
        const n = Math.round(P * .39), h = Math.round(n * .78), x = cx - (n >> 1), y = cy - (h >> 1), t1 = Math.round(n * .36), t2 = Math.max(2, Math.round(n * .11)), bw = Math.round(n * .84), jt = Math.round(n * .26), sk = Math.round(n * .15), hh = h - 1 - jt;
        shape(R, x, y, n, h, (i, j) => (i <= t1 || j >= t2) && i <= bw, (i, j) => (j === 1 && i < t1) || (j === t2 + 1 && i >= t1) ? '#ffd257' : '#f0a02c', '#4a3212');
        const L = j => Math.round(sk * (1 - j / hh)), T = j => n - 1 - Math.round(sk * j / hh);
        shape(R, x, y + jt, n, h - jt, (i, j) => i >= L(j) && i <= T(j), (i, j) => j === 1 ? '#fff1b4' : j === hh - 1 || i >= T(j) - 1 ? '#f2b63c' : '#ffdc69', '#3a270e');
      },
      mini(R, cx, cy, P) {
        const b = Math.max(4, Math.round(P * .092)), q = Math.max(3, Math.round(b * .74)), k = b / 7, z = v => Math.round(v * k), W = 4 * b + 1, H = 3 * q + 1 + z(17), x = cx - (W >> 1), y = cy - (H >> 1), K = '#2b261e';
        const brick = (c, r, a, hi) => { R(x + c * b, y + r * q, b + 1, q + 1, K); R(x + c * b + 1, y + r * q + 1, b - 1, q - 1, a); R(x + c * b + 1, y + r * q + 1, b - 1, 1, hi); };
        for (let c = 0; c < 4; c++) brick(c, 0, '#f09f27', '#ffd257');
        [0, 1, 3].forEach(c => brick(c, 1, '#ffd966', '#fff1b4')); brick(0, 2, '#86933a', '#aebb58');
        const m = Math.max(3, z(4)), bit = (i, j) => { R(x + i, y + j, m, m, K); R(x + i + 1, y + j + 1, m - 2, m - 2, '#ffd257'); };
        bit(z(16), 2 * q + 2); bit(z(16) + m + 1, 2 * q + 2 + Math.max(1, z(2)));
        const d = Math.max(5, z(7)) | 1, by = 3 * q + 2, pw = 2 * b + (b >> 1) + 1, ph = Math.max(4, z(5));
        shape(R, x + (W >> 1) - (d >> 1), y + by, d, d, disc(d), (i, j) => i + j < d * .7 ? '#aebb58' : '#86933a', K);
        R(x + z(24), y + by + 1, Math.max(1, z(2)), Math.max(1, z(2)), '#f09f27');
        const px = x + ((W - pw) >> 1), py = y + H - ph; R(px, py, pw, ph, K); R(px + 1, py + 1, pw - 2, ph - 2, '#b4b4b4'); R(px + 1, py + 1, pw - 2, 1, '#dcdcdc');
      },
      // los dos iconos pequeños apoyan justo en la línea inferior del botón: comparten borde, sin solaparse
      chat(R, rx, by, P) {
        const w = Math.round(P * .27) | 1, h = Math.round(P * .48), x = rx - w - 4, y = by - h + 1, K = '#242628', r = Math.max(3, Math.round(w * .24)), top = Math.max(4, Math.round(h * .17)), bot = Math.max(6, Math.round(h * .19));
        shape(R, x - 1, y - 1, w + 2, h + 1, (i, j) => j > h - 2 ? true : round(w + 2, h * 2, r + 1)(i, j), () => '#ffffff');
        shape(R, x, y, w, h, round(w, h, r), (i, j) => j === 1 ? '#b9bbbd' : '#8d9092', K);
        R(x + 1, y + top - 1, w - 2, h - top - bot + 2, K); R(x + 2, y + top, w - 4, h - top - bot, '#ffffff'); R(x + 3, y + top + 1, w - 6, h - top - bot - 2, '#eceeef');
        const sp = Math.max(3, Math.round(w * .34)) | 1; R(x + ((w - sp) >> 1), y + 2, sp, 1, K);
        R(x + (w >> 1) - 1, y + h - bot + 2, 3, bot - 4, '#f4f5f6');
        R(x - 1, by, w + 2, 1, INK);
      },
      user(R, rx, by, P) {
        const w = Math.round(P * .34) | 1, h = Math.round(P * .41), x = rx - w - 2, y = by - h + 1, W = '#ffffff';
        R(x - 1, y - 1, w + 2, h, W); R(x, y, w, h, INK); R(x + 1, y + 1, w - 2, h - 2, W); R(x + 2, y + 2, w - 4, h - 3, '#dadada');
        const bw = (w - 6) | 1, bh = Math.round(h * .4), bx = x + ((w - bw) >> 1), byy = y + h - bh - 1, d = Math.min(h - bh - 5, Math.round(w * .42)) | 1, hx = x + ((w - d) >> 1), hy = byy - d - 1 + (byy - d - 1 > y + 2 ? 0 : 1);
        shape(R, bx, byy, bw, bh + 1, round(bw, (bh + 1) * 2, Math.max(2, Math.round(bw * .24))), () => W, INK);
        shape(R, hx, hy, d, d, disc(d), () => W, INK);
        const arm = Math.max(2, Math.round(bw * .22)), al = Math.max(2, Math.round(bh * .45)); R(bx + arm, y + h - 1 - al, 1, al, INK); R(bx + bw - 1 - arm, y + h - 1 - al, 1, al, INK);
      }
    };
    // cuadrícula en píxeles de DS: mismas proporciones del diseño; las casillas, pares, para que el rayado encaje siempre igual
    function measure(scr, menu) {
      const cs = getComputedStyle(scr), w = parseFloat(cs.width), h = parseFloat(cs.height), dpr = window.devicePixelRatio || 1;
      if (!(w > 40 && h > 40)) return null;
      const t = Math.max(1, Math.round(h * dpr * .073 / 16)), even = v => 2 * Math.round(v / 2);
      const N = w * dpr / t, M = h * dpr / t, PX = even(N * .1901), PY = even(M * .2539);
      const x0 = Math.round(N * .5037) - 2 * PX, y0 = menu ? Math.round(M * .4918 - PY * 1.5) : Math.round(M / 2) - PY;
      return { t, dpr, W: Math.round(w * dpr), H: Math.round(h * dpr), cols: Math.ceil(N), rows: Math.ceil(M), PX, PY, x0, y0, P: Math.min(PX, PY), css: v => v * t / dpr, key: [t, dpr, N.toFixed(2), M.toFixed(2)].join() };
    }
    function grid(cv, g) {
      const R = pen(cv, g.cols, g.rows, g.t), mod = (a, n) => ((a % n) + n) % n;
      R(0, 0, g.cols, g.rows, '#ffffff');
      for (let y = 0; y < g.rows; y++) if (mod(y - g.y0, 2) === 0) R(0, y, g.cols, 1, '#d8d8d8');
      const xs = [], ys = [];
      for (let x = 0; x < 5; x++) xs.push(g.x0 + x * g.PX);
      for (let y = mod(g.y0, g.PY); y < g.rows; y += g.PY) ys.push(y);
      xs.forEach(x => { R(x - 1, 0, 3, g.rows, '#ffffff'); R(x, 0, 1, g.rows, '#a6a6a6'); });
      ys.forEach(y => { R(0, y - 1, g.cols, 3, '#ffffff'); });
      xs.forEach(x => R(x, 0, 1, g.rows, '#a6a6a6'));
      ys.forEach(y => { R(0, y, g.cols, 1, '#a6a6a6'); xs.forEach(x => R(x - 1, y - 1, 3, 3, '#979797')); });
    }
    function face(cv, g, kind, w, h, striped) {
      const R = pen(cv, w, h, g.t), wide = w > 3 * g.PX;
      R(0, 0, w, h, INK); R(1, 1, w - 2, h - 2, '#ffffff');
      if (!kind) {                                                       // LinkedIn e Instagram: el rectángulo solo con la palabra, sin icono
        R(2, 2, w - 4, h - 4, '#fcfcfc');
        if (striped) for (let j = 3; j < h - 3; j++) R(3, j, w - 6, 1, j % 2 ? '#ffffff' : '#dedede');
        box(R, 2, 2, w - 4, h - 4, FRAME); return { c: w / 2 };
      }
      if (!wide) { dither(R, 2, 2, w - 4, h - 4); ICON[kind](R, w - 1, h - 1, g.P); return { c: w / 2 }; }
      let b = Math.round(g.PY * .72); if ((h - 4 - b) % 2) b--;
      const m = (h - 4 - b) / 2, sep = 2 + m + b + m;
      dither(R, 2, 2, sep - 2, h - 4);
      R(2 + m, 2 + m, b, b, '#fcfcfc');
      for (let j = 0; j < b; j++) { const c = lerp([124, 152, 168], [72, 100, 120], j / (b - 1)); if (j === 0 || j === b - 1) R(2 + m, 2 + m + j, b, 1, c); else { R(2 + m, 2 + m + j, 1, 1, c); R(1 + m + b, 2 + m + j, 1, 1, c); } }
      const fw = w - 2 - sep, fh = h - 4;
      R(sep, 2, fw, fh, '#fcfcfc');
      if (striped) for (let j = 3; j < h - 3; j++) R(sep + 1, j, fw - 2, 1, j % 2 ? '#ffffff' : '#dedede');
      box(R, sep, 2, fw, fh, FRAME);
      ICON[kind](R, 2 + m + (b >> 1), 2 + m + (b >> 1), g.P);
      return { c: sep + fw / 2 };
    }
    // letra de la DS (16 píxeles por cuerpo): se lee el mapa de píxeles de la propia fuente y se dibuja sin suavizado
    // los píxeles de la tipografía DS van aquí escritos (avance + pares columna-fila): el menú nunca depende de cuándo carga la fuente
    const GLYPHS = {"0":"656667647874878884979894a6a8a4b5b8b4c5c8c4d8d5e6e7e","1":"346565758595a5b5c5d5e","2":"6465666768788895a6a7a4b4c4d4e5e6e7e8e","3":"6465666768788895a6a7a8b8c8d4e5e6e7e","4":"746864787488849894a8a5b6b7b8b9b8c8d8e","5":"646566676864748494a5a6a7a8b8c8d4e5e6e7e","6":"65666764748494a5a6a7a4b8b4c8c4d8d5e6e7e","7":"646566676868788796a6b6c6d6e","8":"65666764787488849895a6a7a4b8b4c8c4d8d5e6e7e","9":"65666764787488849895a6a7a8a8b8c8d5e6e7e","A":"66667587859795a7a4b5b6b7b8b4c8c4d8d4e8e","B":"6465666764787488849894a5a6a7a4b8b4c8c4d8d4e5e6e7e","C":"6566676864748494a4b4c4d5e6e7e8e","D":"6465666764787488849894a8a4b8b4c8c4d8d4e5e6e7e","E":"5465666764748494a5a6a7a4b4c4d4e5e6e7e","F":"5465666764748494a5a6a7a4b4c4d4e","G":"6566676864748494a6a7a8a4b8b4c8c4d8d5e6e7e","H":"646864787488849894a5a6a7a8a4b8b4c8c4d8d4e8e","I":"2464748494a4b4c4d4e","J":"5767778797a7b7c7d4e5e6e","K":"646864777487849694a5a4b6b4c7c4d7d4e8e","L":"5464748494a4b4c4d4e5e6e7e","M":"64686478748587888495979894a6a8a4b6b8b4c8c4d8d4e8e","N":"646864757874858884969894a6a8a4b7b8b4c7c8c4d8d4e8e","O":"65666764787488849894a8a4b8b4c8c4d8d5e6e7e","P":"6465666764787488849894a5a6a7a4b4c4d4e","Q":"65666764787488849894a8a4b8b4c8c4d6d8d5e6e7e7f8f","R":"6465666764787488849894a5a6a7a4b7b4c7c4d8d4e8e","S":"55666764748495a6a7b7c7d4e5e6e","T":"646566676866768696a6b6c6d6e","U":"646864787488849894a8a4b8b4c8c4d8d5e6e7e","V":"646864787488859795a7a5b7b5c7c6d6e","W":"6468647874868884969894a6a8a4b6b8b5c7c5d7d5e7e","X":"646864787587859796a5b7b5c7c4d8d4e8e","Y":"646864787587859796a6b6c6d6e","Z":"5465666767768695a6a5b5c4d4e5e6e7e","a":"6495969798a5b6b7b8b4c8c4d8d5e6e7e8e","b":"6464748495969794a8a4b8b4c8c4d8d4e5e6e7e","c":"6596979894a4b4c4d5e6e7e8e","d":"6868788596979894a8a4b8b4c8c4d8d5e6e7e8e","e":"65969794a8a4b5b6b7b8b4c4d5e6e7e8e","f":"566765758495969795a5b5c5d5e","g":"6596979894a8a4b8b4c8c5d6d7d8d8e4f5f6f7f","h":"6464748495969794a8a4b8b4c8c4d8d4e8e","i":"247494a4b4c4d4e","j":"467696a6b6c6d6e4f5f","k":"546474849794a6a4b5b4c6c4d7d4e7e","l":"3464748494a4b4c4d5e","m":"84959697989994a7aaa4b7bab4c7cac4d7dad4e7eae","n":"6495969794a8a4b8b4c8c4d8d4e8e","o":"65969794a8a4b8b4c8c4d8d5e6e7e","p":"6495969794a8a4b8b4c8c4d5d6d7d4e4f","q":"6596979894a8a4b8b4c8c5d6d7d8d8e8f","r":"54969794a5a4b4c4d4e","s":"55969794a5b6b7c7d4e5e6e","t":"55758495969795a5b5c5d6e7e","u":"649894a8a4b8b4c8c4d8d5e6e7e8e","v":"649894a8a5b7b5c7c6d6e","w":"649894a6a8a4b6b8b4c6c8c5d7d5e7e","x":"649895a7a6b6c5d7d4e8e","y":"649894a8a5b7b5c7c6d6e4f5f","z":"649596979897a6b5c4d4e5e6e7e8e","Á":"6645567587859795a7a4b5b6b7b8b4c8c4d8d4e8e","É":"564554757677748494a5a6a7a4b4c4d4e5e6e7e","Í":"354454748494a4b4c4d4e","Ó":"67465576777488849894a8a4b8b4c8c4d8d5e6e7e","Ú":"674654787488849894a8a4b8b4c8c4d8d5e6e7e","Ü":"655754787488849894a8a4b8b4c8c4d8d5e6e7e","Ñ":"647874858884959894a6a8a4b6b8b4c7c8c4d7d8d4e8e","á":"67667495969798a5b6b7b8b4c8c4d8d5e6e7e8e","é":"676675969794a8a4b5b6b7b8b4c4d5e6e7e8e","í":"35647494a4b4c4d4e","ó":"676675969794a8a4b8b4c8c4d8d5e6e7e","ú":"6776849894a8a4b8b4c8c4d8d5e6e7e8e","ü":"6577749894a8a4b8b4c8c4d8d5e6e7e8e","ñ":"666865777495969794a8a4b8b4c8c4d8d4e8e","ç":"79859994a5a4b5b4c5cac5d6d9d6e7e8e6g7g8g8h","à":"66677495969798a5b6b7b8b4c8c4d8d5e6e7e8e","è":"656675969794a8a4b5b6b7b8b4c4d5e6e7e8e","ò":"656675969794a8a4b8b4c8c4d8d5e6e7e","ï":"44767595a5b5c5d5e","Ç":"55666764748494a4b4c5d6d7d6e5f",".":"24e",",":"35e4f",":":"2484c",";":"3585c4d","-":"64b5b6b7b8b","+":"6696a4b5b6b7b8b6c6d","/":"4666768595a5b4c4d4e","@":"86676865797487888a8496989a94a6a8aaa4b6b8bab4c7c8c9c5d6e7e8e9e","&":"7665777587859796a5b7b9b4c8c4d8d5e6e7e9e","¡":"24647494a4b4c4d4e","!":"2464748494a4b4d4e","¿":"56667696a5b4c4d5e6e7e","?":"54656667778695a5b5d5e","(":"4665758494a4b5c5d6e",")":"4465758696a6b5c5d4e","'":"24647","·":"24b"};
    const maps = {};
    function glyph(c) {
      if (maps[c]) return maps[c];
      const d = GLYPHS[c] || '4', px = []; for (let i = 1; i < d.length; i += 2) px.push([parseInt(d[i], 36) - 4, parseInt(d[i + 1], 36) - 15]);
      return (maps[c] = { px, adv: parseInt(d[0], 36) });
    }
    // la letra de los botones mide siempre lo mismo que la del menú de arriba, en cualquier pantalla (y en píxeles enteros)
    function label(cv, g, txt, cx, h) {
      const x = cv.getContext('2d'), t = g.t, f = Math.max(1, Math.round(parseFloat(getComputedStyle($('.topbar')).fontSize) * g.dpr / 16)), gl = [...txt].map(glyph);
      let W = 0, l = 99, r = -99; gl.forEach(c => { c.px.forEach(([i]) => { l = Math.min(l, W + i); r = Math.max(r, W + i); }); W += c.adv; });
      let X = Math.round(cx * t - (r - l + 1) * f / 2) - l * f; const Y = Math.round((h * t - 9 * f) / 2) + 9 * f; x.fillStyle = '#141414';   // centrado por lo que se ve de la letra
      gl.forEach(c => { c.px.forEach(([i, j]) => x.fillRect(X + i * f, Y + j * f, f, f)); X += c.adv * f; });
    }
    // todo el menú es un solo dibujo: cuadrícula, botones, letra y marco de selección comparten los mismos píxeles
    function draw(root) {
      const g = root._g, cv = $('.px-bg', root), x = cv.getContext('2d'), t = g.t;
      x.drawImage(root._grid, 0, 0);
      root._btn.forEach(b => {
        if (!b.n.classList.contains('down')) { x.drawImage(b.cv, b.x * t, b.y * t); return; }
        x.drawImage(b.cv, b.x * t, (b.y + 1) * t); x.fillStyle = 'rgba(0,0,0,.13)'; x.fillRect(b.x * t, (b.y + 1) * t, b.w * t, b.h * t);   // pulsado: baja un píxel y se oscurece
      });
      // el marco azul cubre justo el hueco y el borde del botón: cuatro esquinas idénticas y a la misma distancia
      const [l, u, w, h] = root._at.map(Math.round), arm = Math.round(g.P * .19), R = (i, j, a, b) => x.fillRect(i * t, j * t, a * t, b * t);
      x.fillStyle = root._navy;
      for (const X of [l, l + w - arm]) for (const Y of [u, u + h - 2]) R(X, Y, arm, 2);
      for (const X of [l, l + w - 2]) for (const Y of [u, u + h - arm]) R(X, Y, 2, arm);
    }
    // las dos pantallas empiezan y acaban en un píxel entero: con decimales, el navegador recoloca o difumina las líneas
    function snap() {
      if (slide || el.ds.hidden) return;
      const r = devicePixelRatio || 1, q = Number.isInteger(r) ? 1 : r, dn = v => Math.floor(v * q + .02) / q, up = v => Math.ceil(v * q - .02) / q;
      for (const s of [el.top, el.bottom]) {
        ['left', 'top', 'width', 'height'].forEach(k => { s.style[k] = ''; });
        const d = el.ds.getBoundingClientRect(), b = s.getBoundingClientRect(); if (!b.width) continue;
        const l = dn(b.left), u = dn(b.top + scrollY) - scrollY;
        Object.assign(s.style, { left: l - d.left + 'px', top: u - d.top + 'px', width: up(b.right) - l + 'px', height: up(b.bottom + scrollY) - scrollY - u + 'px' });
      }
    }
    function paint(force) {
      snap();
      for (const [scr, menu] of [[el.bottom, true], [el.top, false]]) {
        const root = $('.px-menu', scr); if (!root) continue;
        const g = measure(scr, menu); if (!g || (!force && root._key === g.key)) continue;
        root._key = g.key; root._g = g;
        const cv = $('.px-bg', root); cv.width = g.W; cv.height = g.H; root._navy = getComputedStyle(root).getPropertyValue('--navy').trim() || '#17375e';
        grid(root._grid = document.createElement('canvas'), g);
        root._btn = $$('.px-btn', root).map(n => {
          const [c, r, span] = n.dataset.cell.split(',').map(Number), x = g.x0 + c * g.PX + 2, y = g.y0 + r * g.PY + 2, w = span * g.PX - 3, h = g.PY - 3, cv = document.createElement('canvas');
          const f = face(cv, g, n.dataset.icon, w, h, n.hasAttribute('data-raya'));
          label(cv, g, n.dataset.label, f.c, h);
          Object.assign(n.style, { left: g.css(x) + 'px', top: g.css(y) + 'px', width: g.css(w) + 'px', height: g.css(h) + 'px' });   // zona que se pulsa
          return { n, cv, x, y, w, h };
        });
        root._sel = Math.min(menu ? state.menuSel : root._sel || 0, root._btn.length - 1);
        const b = root._btn[root._sel]; root._at = b ? [b.x - 1, b.y - 1, b.w + 2, b.h + 2] : [0, 0, 0, 0];
        cancelAnimationFrame(root._raf); draw(root);
      }
    }
    function select(i, scr) {
      const root = $('.px-menu', scr), b = root && root._btn && root._btn[i]; if (!b) return;
      if (root._sel === i) { draw(root); return; }
      root._sel = i; cancelAnimationFrame(root._raf);
      const from = root._at.slice(), to = [b.x - 1, b.y - 1, b.w + 2, b.h + 2], t0 = performance.now();
      const run = () => { const k = Math.min(1, (performance.now() - t0) / 80); root._at = from.map((v, j) => v + (to[j] - v) * k); draw(root); if (k < 1 && root.isConnected) root._raf = requestAnimationFrame(run); };
      run();
    }
    const press = (n, on) => { n.classList.toggle('down', on); const root = n.closest('.px-menu'); if (root && root._btn) draw(root); };
    let q = 0; const later = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => { if (!slide) paint(); }); };
    addEventListener('resize', later);
    if (window.ResizeObserver) { const ro = new ResizeObserver(later); ro.observe(el.top); ro.observe(el.bottom); }
    return { paint, select, press };
  })();

  function viewHome() {
    showDS();
    const list = carts();
    state.carousel = ((state.carousel % list.length) + list.length) % list.length;
    const c = list[state.carousel];
    const top = screen(el.top, `
      <h1 class="sr-only">${esc(S.name)} — ${lang === 'en' ? 'Creative art director in Madrid' : 'Directora de arte creativa en Madrid'}</h1>
      <div class="carousel" id="carousel">
        <button type="button" class="nav-arrow" data-car="-1" aria-label="${t('prev')}"><img src="/assets/img/flecha-izq.svg?v=119c6107" alt=""></button>
        <a class="cart-link" href="${c.game ? '/jugar/' : `/idea/${c.id}/`}" aria-label="${esc(t('open'))}: ${esc(c.client ? c.client + ' — ' : '')}${esc(title(c))}">${cart3d(c)}</a>
        <button type="button" class="nav-arrow" data-car="1" aria-label="${t('next')}"><img src="/assets/img/flecha-der.svg?v=0d4092dc" alt=""></button>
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

    const hots = MENU.map((b, i) => {
      const at = `class="hot px-btn" data-menu="${i}" data-cell="${b.cell}" data-icon="${b.key}" data-label="${esc(t(b.key))}"${b.raya ? ' data-raya' : ''} aria-label="${esc(t(b.key))}"`;
      return b.href ? `<a ${at} href="${b.href}"></a>` : `<button type="button" ${at} data-mini></button>`;
    }).join('');
    const bottom = screen(el.bottom, `<canvas class="px-bg" aria-hidden="true"></canvas>${hots}`, 'img-scr menu-scr px-menu ui');
    PXM.paint();
    $$('.hot', bottom).forEach(h => {
      const i = +h.dataset.menu;
      h.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && state.menuSel !== i) { state.menuSel = i; paintMenuSel(); } });
      h.addEventListener('focus', () => { state.menuSel = i; paintMenuSel(); });
      h.addEventListener('pointerdown', () => PXM.press(h, true));
      ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(ev => h.addEventListener(ev, () => PXM.press(h, false)));
      h.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        if (state.busy) return;
        state.menuSel = i; paintMenuSel();
        PXM.press(h, true); sfx('press');
        setTimeout(() => {
          PXM.press(h, false);
          if (h.hasAttribute('data-mini')) openMini(); else go(h.getAttribute('href'));
        }, 110);
      });
    });
    paintMenuSel();
    prefetchSoon();
  }
  function paintMenuSel() {
    PXM.select(state.menuSel, el.bottom);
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
  const COLS = [4.35, 26.1, 56.7, 78.2], ROWSY = [7.95, 35.9, 63.85];   // cada cartucho, centrado en su hueco del estuche y sin tocar al de al lado
  const libItems = () => carts().slice().sort((a, b) => (a.slot[1] - b.slot[1]) || (a.slot[0] - b.slot[0]));
  let libOrder = [];
  /* Cada cartucho lleva en su pegatina un fragmento en bucle de su proyecto (assets/cart/vivo). El vídeo va debajo de un marco
     con el hueco exacto de la imagen (assets/cart/marco), y debajo de todo queda siempre el cartucho original.
     Solo se mueven con el estuche a la vista. */
  const LIVE = new Set(['darin', 'revolut', 'education-pays', 'ecoembes', 'ultimate-skincare', 'disney-belleza', 'squeeze-it', 'jungle', 'direccion-de-arte']);
  const frameOf = p => p.cart.replace('/assets/cart/', '/assets/cart/marco/');
  const liveOK = () => !reduced() && !navigator.connection?.saveData;
  function loadCarts() {
    if (!liveOK()) return;
    $$('video', el.slots).forEach(v => { if (!v.getAttribute('src')) { v.preload = 'auto'; v.src = `/assets/cart/vivo/${isMobile() ? 'm-' : ''}${v.dataset.id}.mp4`; } });
  }
  function playCarts() {
    const on = liveOK() && !document.hidden && state.route.name === 'ideas';
    if (on) loadCarts();
    $$('video', el.slots).forEach(v => { if (on) { if (v.paused) v.play().catch(() => {}); } else v.pause(); });
  }
  document.addEventListener('visibilitychange', playCarts);
  addEventListener('pointerup', () => { if (state.route.name === 'ideas') playCarts(); }, { passive: true });   // si el móvil no los dejó arrancar solos (ahorro de batería), empiezan al primer toque
  function paintCarts() {
    $$('.slot', el.slots).forEach(s => { const p = libOrder[+s.dataset.i]; s.setAttribute('aria-label', (p.client ? p.client + ': ' : '') + title(p)); if (p.cart_en) { $('.base', s).src = p.cart; const f = $('.frame', s); if (f) f.src = frameOf(p); } });
  }
  // el cartucho que sale volando conserva el fotograma que se estaba viendo
  function freezeFace(up, slotEl) {
    const c = slotEl && $('.cart.live', slotEl); if (!c) return;
    const v = $('video', c), f = $('.frame', c), b = $('.base', c), k = document.createElement('canvas'); k.width = 520; k.height = 562; k.className = 'face front';
    try {
      const g = k.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, 520, 562);
      const s = Math.max(434 / v.videoWidth, 362 / v.videoHeight), w = 434 / s, h = 362 / s;
      g.drawImage(v, (v.videoWidth - w) / 2, (v.videoHeight - h) / 2, w, h, 43.5, 102, 434, 362); g.drawImage(f, 0, 0, 520, 562);
      $('.front', up).replaceWith(k);
    } catch (e) {}
  }
  function buildLibrary() {
    libOrder = libItems();
    el.slots.innerHTML = libOrder.map((p, i) => `
      <a class="slot${p.game ? ' slot-game' : ''}" href="${p.game ? '/jugar/' : `/idea/${p.id}/`}" data-i="${i}" style="left:${COLS[p.slot[0]]}%;top:${ROWSY[p.slot[1]]}%;--d:${i * 45}ms"
         aria-label="${esc((p.client ? p.client + ': ' : '') + title(p))}">
        <span class="cart"><img class="base" src="${p.cart}" alt="" decoding="async" draggable="false">${LIVE.has(p.id) ? `<video muted loop playsinline disablepictureinpicture preload="none" tabindex="-1" aria-hidden="true" data-id="${p.id}"></video><img class="frame" src="${frameOf(p)}" alt="" decoding="async" draggable="false">` : ''}</span>
      </a>`).join('');
    $$('video', el.slots).forEach(v => {
      v.muted = v.defaultMuted = true;
      const on = () => v.parentNode.classList.add('live');              // solo se enseña cuando ya hay imagen en movimiento: nunca un hueco negro
      v.addEventListener('playing', () => v.requestVideoFrameCallback ? v.requestVideoFrameCallback(on) : on());
      v.addEventListener('error', () => v.parentNode.classList.remove('live'));
    });
    $$('.slot', el.slots).forEach(s => {
      s.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        if (state.busy) return;
        insertCartridge(libOrder[+s.dataset.i], $('.base', s).getBoundingClientRect(), s);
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
    el.libLabel.innerHTML = show && p ? `${p.game || p.client ? `<b>${esc(p.game ? t('game') : p.client)}</b> ` : ''}${titleHtml(p)}${p.year ? ` <span>${esc(p.year)}</span>` : ''}` : '&nbsp;';
  }
  function fitCaseRot() {
    // en móvil vertical el estuche se gira 90° para que los cartuchos sean más grandes
    el.caseRot.classList.toggle('rotated', isMobile() && innerHeight > innerWidth * 1.1);
  }
  /* La DS y el estuche se mueven juntos, como una sola tira: la misma distancia, a la vez y con la misma curva.
     Ordenador y tableta: a Ideas todo va hacia la izquierda; al volver, hacia la derecha.
     Móvil: a Ideas todo sube (el estuche viene por debajo de la DS); al volver, todo baja. */
  const SLIDE_MS = 900;
  const PIN = ['position', 'left', 'top', 'width', 'height', 'margin'];
  function slideSwap(toCase, from) {           // from: dónde estaba lo que se va, medido antes de cambiar de pantalla
    const out = toCase ? el.ds : el.library, inn = toCase ? el.library : el.ds, v = isMobile();
    out.hidden = false;
    Object.assign(out.style, { position: 'fixed', left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px', margin: '0' });
    out.classList.add('leaving'); el.stage.classList.add('sliding');
    const box = el.ds.getBoundingClientRect(), d = Math.ceil(v ? Math.max(innerHeight, box.bottom) : Math.max(innerWidth, box.right));
    const k = toCase ? -d : d, at = n => ({ transform: v ? `translate3d(0,${n}px,0)` : `translate3d(${n}px,0,0)` });
    const o = { duration: SLIDE_MS, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' };
    const anims = [out.animate([at(0), at(k)], o), inn.animate([at(-k), at(0)], o)];
    const me = slide = { anims, out, toCase };
    return Promise.all(anims.map(a => a.finished)).then(() => { if (slide === me) { endSlide(); return true; } return false; }, () => false);
  }
  function endSlide() {
    if (!slide) return;
    const { anims, out, toCase } = slide; slide = null;
    out.hidden = true;
    anims.forEach(a => a.cancel());
    PIN.forEach(k => { out.style[k] = ''; });
    out.classList.remove('leaving'); el.stage.classList.remove('sliding');
    if (toCase) { stopTop(); paintStickers(); } else PXM.paint();
  }
  // con el estuche delante no puede seguir sonando el vídeo de la idea
  function stopTop() {
    if (!$('video, iframe', el.top)) return;
    $$('video', el.top).forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });
    el.top.innerHTML = '';
  }
  async function viewIdeas(prev, from) {
    el.ds.hidden = !from; el.library.hidden = false; setTimeout(() => warmMedia(), 400);
    $$('video', el.top).forEach(v => v.pause());
    if (!from) stopTop();
    el.library.getAnimations().forEach(a => a.cancel());
    el.library.style.opacity = '';
    applyShell(); fitCaseRot();
    if (!el.slots.children.length) buildLibrary(); else paintCarts();
    loadCarts();
    $$('.slot', el.slots).forEach(s => { s.style.visibility = ''; });
    // si vienes de una idea, el estuche ya está abierto y su cartucho queda marcado
    const fromIdea = prev && (prev.name === 'idea' || prev.name === 'game');
    if (fromIdea) {
      const idx = libOrder.findIndex(p => p.id === prev.id);
      if (idx >= 0) selectSlot(idx, true);
    } else { $$('.slot', el.slots).forEach(s => s.classList.remove('sel')); paintLibLabel(false); }
    // el estuche está siempre abierto, sin animación (Sofía, dic 2026)
    if (from) slideSwap(true, from);
    playCarts();
  }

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
    if (here() !== run.target) pushRoute(run.target);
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
      up.innerHTML = cart3d(item, { spin: false }); freezeFace(up, slotEl);
      if (slotEl) $('.back', up).style.display = 'none';                 // sale de cara: en Safari la trasera se colaba por delante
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
      // mientras sube, el estuche empieza a irse
      if (fromCase) await wait(260);
      else await rise.finished.catch(() => {});
      if (!alive()) return;
    }
    // 1) el estuche se desvanece, abierto
    if (fromCase) {
      await A(el.library, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {}); if (!alive()) return;
    }
    // 2) la DS de la idea aparece en su sitio, con las pantallas vacías.
    //    Si ya estaba a la vista (Inicio), la consola no se toca: solo se vacían las pantallas
    if (!fromCase) {
      await Promise.all($$('.screen > *', el.ds).map(n => A(n, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-out', fill: 'forwards' }).finished)).catch(() => {});
      if (!alive()) return;
    }
    el.ds.classList.add('blank');
    if (here() !== target) pushRoute(target);
    render(); window.scrollTo({ top: 0 });
    el.ds.classList.add('blank');
    PXM.paint();                                                          // pantallas en píxel entero antes de que se vea nada
    if (fromCase) { await A(el.ds, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {}); if (!alive()) return; }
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
      let media = '';
      if (m.type === 'video' || m.type === 'videos') {
        const cm = curMedia(p);
        media = `<button class="poster-btn${cm.vertical ? ' vert' : ''}" type="button" data-play aria-label="${t('play')}: ${esc(title(p))}${m.type === 'videos' ? ' — ' + esc(tx(cm.label)) : ''}">
          <img src="${cm.poster}" alt="${esc(title(p))} — ${esc(p.client)}" decoding="sync" fetchpriority="high"></button>`;
      } else if (m.type === 'board') {
        media = `<button class="poster-btn" type="button" data-zoom aria-label="${t('expandBoard')}"><img src="${m.src}" alt="Board — ${esc(title(p))}" decoding="sync" fetchpriority="high"></button>`;
      } else if (m.type === 'images') {
        media = `<button class="poster-btn" type="button" data-zoom aria-label="${t('expandImage')}"><img src="${m.images[0].src}" alt="${esc(tx(m.images[0].alt))}" decoding="sync"></button>`;
      }
      if (m.type === 'loop') {
        media = `<button class="poster-btn loop-btn" type="button" data-zoom aria-label="${t('expandVideo')}">${loopHTML(curMedia(p), 'loop-top')}</button>`;
      }
      if (m.type === 'gallery') {
        // dirección de arte: el conjunto va en la misma caja que los boards y los vídeos (mismos aires)
        media = `<button class="poster-btn conjunto" type="button" data-zoom aria-label="${t('viewGallery')}"><img src="${m.cover}" alt="${esc(title(p))}" decoding="sync" fetchpriority="high"></button>`;
      }
      {
        // como en una sala: la pieza centrada, con el mismo margen en todas las ideas; flechas a los lados para pasar de idea; posición solo si hay varias piezas
        const n = m.type === 'videos' ? m.items.length : 1;
        const arrow = (d, f, k) => `<button type="button" class="pz-arrow ${f}" data-pz="${d}" aria-label="${t(k)}${n > 1 ? '' : ': ' + esc(title(d < 0 ? prev : next))}"><img src="${d < 0 ? '/assets/img/flecha1-izq.svg?v=638af5b4' : '/assets/img/flecha1-der.svg?v=7bb1fca8'}" alt="" draggable="false"></button>`;
        screen(el.top, `<div class="media-box">${media}</div>${zoomBtn({ board: 'expandBoard', images: 'expandImage', gallery: 'viewGallery' }[m.type] || 'expandVideo')}${arrow(-1, 'izq', 'prev')}${arrow(1, 'der', 'next')}${n > 1 ? `<p class="pz-pos" aria-live="polite">${piecePos(state.vid || 0, n)}</p>` : ''}`, 'scr-media ui');
        bindTop(p, prev, next);
        if (m.type === 'loop') playLoop();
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
  // «ampliar»: siempre en la esquina superior izquierda de la pantalla, en el margen blanco (nunca sobre la pieza), con el mismo píxel que las flechas
  const zoomBtn = k => `<button type="button" class="pz-zoom" data-ampliar aria-label="${t(k)}"><svg viewBox="0 0 7 7" aria-hidden="true" shape-rendering="crispEdges"><path d="M0 0h2v1H1v1H0zM5 0h2v2H6V1H5zM0 5h1v1h1v1H0zM6 5h1v2H5V6h1z" fill="#cfcfcf"/></svg></button>`;
  function linkify(text, link) {
    let s = esc(text);
    if (link) s = s.replace(esc(link.label), `<a href="${esc(link.url)}" target="_blank" rel="noopener">${esc(link.label)}</a>`);
    return s;
  }
  const piecePos = (k, n) => `${String(k + 1).padStart(2, '0')}/${String(n).padStart(2, '0')}`;
  function bindTop(p, prev, next) {
    const play = $('[data-play]', el.top);
    if (play) play.addEventListener('click', () => startVideo(p));
    $$('[data-pz]', el.top).forEach(b => b.addEventListener('click', () => {
      // recorrido continuo: primero las piezas de la idea (si tiene varias) y, al acabar, la idea siguiente o la anterior
      const d = +b.dataset.pz, k = (state.vid || 0) + d;
      if (p.media.type === 'videos' && k >= 0 && k < p.media.items.length) pickVideo(p, k);
      else go(`/idea/${(d < 0 ? prev : next).id}/`, { sound: 'move' });
    }));
    $('[data-ampliar]', el.top).addEventListener('click', e => openMedia(p, e.currentTarget));
    $$('.media-box [data-zoom]', el.top).forEach(b => b.addEventListener('click', () => openMedia(p, b)));
  }
  /* Board con vídeo en bucle (Jungle): arranca solo y sin sonido. Los rótulos van encima en una imagen a 4K, para que se lean nítidos
     también al ampliar. Si el móvil no lo deja arrancar (ahorro de batería), queda el primer fotograma y empieza al primer toque. */
  const loopHTML = (m, cls) => `<span class="loop"><video class="${cls}" muted loop playsinline disablepictureinpicture preload="auto" tabindex="-1" aria-hidden="true" poster="${m.poster}" src="${isMobile() ? m.srcMobile : m.src}"></video><img src="${m.plate}" alt="${esc(tx(m.alt))}" decoding="sync" draggable="false"></span>`;
  function playLoop() {
    const big = $('video.loop-big', el.vBody), v = $('video.loop-top', el.top);
    if (document.hidden) return;
    if (big) { big.muted = true; if (big.paused) big.play().catch(() => {}); return; }
    if (!v || state.gameOpen || reduced() || state.route.name !== 'idea') return;
    v.muted = true; if (v.paused) v.play().catch(() => {});
  }
  document.addEventListener('visibilitychange', playLoop);
  addEventListener('pointerup', playLoop, { passive: true });
  // cada pieza puede llevar su versión oficial en otro idioma (content.json → "en": { "embed": … })
  function curMedia(p) { const m = p.media, it = m.type === 'videos' ? m.items[Math.min(state.vid || 0, m.items.length - 1)] : m; return it[lang] && typeof it[lang] === 'object' ? { ...it, ...it[lang] } : it; }
  const mediaByLang = p => (p.media.items || [p.media]).some(it => it.en && typeof it.en === 'object');
  // cambia de pieza en el menú de vídeos: para la que sonaba y arranca la elegida
  function pickVideo(p, k) {
    if (k === (state.vid || 0) && $('video.case-video', el.top)) return;
    state.vid = k; sfx('move');
    const box = $('.media-box', el.top), cm = curMedia(p);
    $$('video', box).forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });
    box.innerHTML = `<button class="poster-btn${cm.vertical ? ' vert' : ''}" type="button" data-play aria-label="${t('play')}: ${esc(title(p))} — ${esc(tx(cm.label))}"><img src="${cm.poster}" alt="" decoding="sync"></button>`;
    $('[data-play]', box).addEventListener('click', () => startVideo(p));
    const pos = $('.pz-pos', el.top); if (pos) pos.textContent = piecePos(k, p.media.items.length);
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
    if (e.target === el.introVideo) return;                            // el de inicio lleva su propio sonido
    if (e.target.closest && e.target.closest('.slots')) return;        // los de los cartuchos van todos a la vez y sin sonido
    $$('video').forEach(v => { if (v !== e.target && v !== el.introVideo && !v.closest('.slots') && !v.paused) v.pause(); });
    startup.pause();
  }, true);

  /* ---------------------------------------------------------------
     11. Visor ampliado: vídeo, boards (zoom real), imágenes y galería
     --------------------------------------------------------------- */
  const V = { mode: null, items: [], index: 0, scale: 1, fit: 1, max: 1, x: 0, y: 0, nat: { w: 1, h: 1 }, video: null, placeholder: null, opener: null, fromGrid: false, gridScroll: 0 };
  // el menú de arriba está siempre: al abrir un visor pasa a su capa, y al cerrarlo vuelve a su sitio
  const topbar = $('#topbar'), topbarHome = document.createComment('menú');
  topbar.before(topbarHome);
  function menuIn(layer) { if (layer) layer.prepend(topbar); else topbarHome.after(topbar); }
  function openViewerShell(mode, opener) {
    V.mode = mode; el.viewer.dataset.mode = mode;
    if (!el.viewer.open) { V.opener = opener || document.activeElement; el.viewer.showModal(); el.viewer.focus({ preventScroll: true }); sfx('accept'); menuIn(el.viewer); stylus.attach(el.viewer); }
  }
  function closeViewer(silent) {
    if (!el.viewer.open) return;
    const big = $('video.loop-big', el.vBody), small = $('video.loop-top', el.top);
    if (big) { if (small && big.readyState > 0) small.currentTime = big.currentTime; big.pause(); }
    if (V.video && V.placeholder) {           // el vídeo vuelve a su pantalla y sigue donde iba
      V.placeholder.replaceWith(V.video); V.video.classList.remove('in-viewer');
    }
    V.video = null; V.placeholder = null;
    menuIn(null); el.viewer.close();
    el.vBody.innerHTML = ''; el.vTools.innerHTML = ''; el.vCount.textContent = '';
    stylus.attach(document.body);
    playLoop();
    if (!silent) sfx('back');
    const o = V.opener; V.opener = null;
    if (o && document.contains(o)) o.focus({ preventScroll: true });
  }
  // el marco de foco, solo para quien navega con el tabulador
  addEventListener('keydown', e => { if (e.key === 'Tab') document.documentElement.classList.add('con-tab'); }, true);
  addEventListener('pointerdown', () => document.documentElement.classList.remove('con-tab'), true);
  function viewerBack() { if (V.mode === 'single' && V.fromGrid) showGrid(); else closeViewer(); }
  el.viewer.addEventListener('cancel', e => { e.preventDefault(); if (V.mode === 'single' && V.fromGrid) showGrid(); else closeViewer(); });

  function openMedia(p, opener) {
    const m = p.media;
    if (m.type === 'video' || m.type === 'videos') return expandVideo(p, opener);
    if (m.type === 'board') return openSingle([{ src: m.src, w: m.w, h: m.h, alt: `Board — ${title(p)}` }], 0, opener);
    if (m.type === 'loop') return openSingle([{ loop: curMedia(p), w: m.w, h: m.h }], 0, opener);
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
    el.vCount.textContent = '';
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
    el.vBody.innerHTML = `<div class="zoom-stage" id="zstage">${items[index].loop ? `<div class="zoom-img" id="zimg">${loopHTML(items[index].loop, 'loop-big')}</div>` : '<img class="zoom-img" id="zimg" alt="" draggable="false">'}</div>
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
    if (it.loop) {                                   // el vídeo ampliado sigue donde iba el de la pantalla
      const v = $('video', img), s = $('video.loop-top', el.top);
      if (s && s.currentTime) v.currentTime = s.currentTime;
      fitImage(); playLoop(); return;
    }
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
    const img = $('#zimg'), st = $('#zstage'); if (!img || !st) return;
    const it = V.items[V.index], nw = it.loop ? it.w : img.naturalWidth, nh = it.loop ? it.h : img.naturalHeight; if (!nw) return;
    const r = st.getBoundingClientRect();
    V.nat = { w: nw, h: nh };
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
  const galleryItems = () => C.gallery.flat().map(g => ({ id: g.id, src: `/assets/img/galeria/${g.id}.webp?v=cb14f4cf`, full: `/assets/img/galeria/full/${g.id}.webp?v=cb14f4cf`, w: g.w, h: g.h, alt: tx(g.alt) }));
  function openGallery(opener) { V.gridScroll = 0; openViewerShell('grid', opener); showGrid(); }
  function showGrid() {
    V.mode = 'grid'; el.viewer.dataset.mode = 'grid'; V.fromGrid = false;
    el.vCount.textContent = '';
    el.vTools.innerHTML = '';
    let n = 0;
    el.vBody.innerHTML = `<div class="gallery">${C.gallery.map(row => `<div class="g-row${row.length > 1 ? ' pair' : ''}">${row.map(g => {
      const i = n++;
      return `<button type="button" class="g-item" data-g="${i}" style="flex:${(g.w / g.h).toFixed(4)} 1 0;--r:${(g.w / g.h).toFixed(4)}" aria-label="${esc(tx(g.alt))}">
        <img src="/assets/img/galeria/${g.id}.webp?v=cb14f4cf" srcset="/assets/img/galeria/${g.id}.webp?v=cb14f4cf ${Math.round(g.w * Math.min(1, 1100 / Math.max(g.w, g.h)))}w, /assets/img/galeria/full/${g.id}.webp?v=cb14f4cf ${g.w}w" sizes="${row.length > 1 ? '(max-width: 640px) 94vw, 50vw' : '(max-width: 640px) 94vw, 75vw'}" alt="${esc(tx(g.alt))}" loading="lazy" decoding="async" width="${g.w}" height="${g.h}"></button>`;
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
  /* Trayectoria y premios (/trayectoria/): para quien busca el nombre de Sofía. El texto lo escribe tools/publicar.py con los datos de content.json */
  function viewCareer() {
    showDS();
    screen(el.top, `<img class="fill cover" src="/assets/img/usuario-top.webp?v=160723f2" alt="${esc(S.name)}" draggable="false">`, 'img-scr user-top');
    const b = screen(el.bottom, `<article class="info career" tabindex="0">${C.career[lang]}</article><button type="button" class="m-more" aria-label="${t('readMore')}">${t('readMore')} &darr;</button>`, 'scr-text ui');
    watchScroll($('.info', b), b);
    $('.m-more', b).addEventListener('click', () => { const f = $('#m-ficha'); if (f) f.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); });
    mFicha(`<article class="mf-body career">${C.career[lang].replace('<h1>', '<h2 class="mf-title">').replace('</h1>', '</h2>')}</article>`);
  }
  function viewUser() {
    showDS();
    const has = voz.available();
    screen(el.top, `
      <h1 class="sr-only">${esc(S.name)} — ${t('about')}</h1>
      <img class="fill cover" src="/assets/img/usuario-top.webp?v=160723f2" alt="${esc(S.name)}" draggable="false">
      ${has ? '<svg class="boca" viewBox="0 0 1536 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true" shape-rendering="crispEdges"><path/></svg>' : ''}
      ${has ? nav('', '', '<button type="button" class="voz"></button>') : ''}`, 'img-scr user-top');
    screen(el.bottom, `<div class="about" tabindex="0">${tx(S.about).map(x => `<p>${esc(x)}</p>`).join('')}<p><a href="/trayectoria/">${t('career')}</a></p></div>`, 'scr-profile ui');
    mFicha(`<article class="mf-body mf-about"><h2 class="mf-title">${esc(S.name)}</h2>${tx(S.about).map(x => `<p class="body">${esc(x)}</p>`).join('')}<p class="mf-mail"><a href="/trayectoria/">${t('career')} &gt;&gt;</a></p><p class="mf-mail"><a href="/chat/">${t('contact')} &gt;&gt;</a></p></article>`);
    fitAbout(); document.fonts?.ready.then(fitAbout);
    if (has) voz.mount();
  }
  /* El texto se reparte por toda la pantalla: mismo aire arriba que abajo en cualquier tamaño. Primero crece el interlineado y,
     si aún sobra sitio, la letra (solo a tamaños en los que la fuente cae en píxeles enteros). Si no cabe, se queda como estaba. */
  function fitAbout() {
    const a = $('.scr-profile .about', el.bottom); if (!a) return;
    const set = (k, v) => a.style.setProperty(k, v), clear = () => ['--read', '--read-lh', '--p-gap'].forEach(k => a.style.setProperty(k, ''));
    clear();
    const P = $$('p', a), K = P.length - 1, box = a.parentNode, top = parseFloat(getComputedStyle(box).paddingTop), H = box.clientHeight - 2 * top, d = devicePixelRatio || 1;
    if (K < 1 || H <= 0) return;
    const lines = fs => { set('--read', fs + 'px'); set('--read-lh', '100px'); return P.reduce((n, p) => n + Math.round(p.getBoundingClientRect().height / 100), 0); };
    const step = Number.isInteger(d) ? 16 / d : 16;
    let best = null;
    for (let fs = 16; fs <= 48; fs += step) {
      const n = lines(fs), lh = Math.floor(H / (n + K * .65));
      if (lh < fs * 1.06) break;                                          // esta letra ya no cabe
      best = { fs, n, lh: Math.min(lh, Math.round(fs * 1.5)) };
      if (lh <= fs * 1.42) break;                                         // llena la pantalla con un interlineado natural
    }
    clear(); if (!best) return;
    set('--read', best.fs + 'px'); set('--read-lh', best.lh + 'px'); set('--p-gap', Math.floor((H - best.n * best.lh) / K) + 'px');
  }

  /* Presentación con tu voz, como la de un personaje de videojuego.
     Se activa sola en cuanto existan assets/audio/voz-es.mp3 y voz-en.mp3 (tools/publicar.py las detecta).
     Mientras no estén, no aparece nada: nunca se sustituye por una voz genérica.
     La boca es una forma de píxeles que cambia de tamaño con el volumen real del audio en cada instante. */
  const voz = (() => {
    const files = S.voice || {};
    // cuadrados de 8 px sobre los labios del retrato (coordenadas de la foto, 1536×1080)
    const MOUTH = ['', 'M576 640h40v8h-40z', 'M576 632h40v24h-40z', 'M576 624h40v8h8v24h-8v8h-40z', 'M576 616h32v8h16v40h-16v8h-32z'];
    const ICO = { play: 'M0 5h3v6H0zM3 4h2v8H3zM5 2h2v12H5zM10 5h2v6h-2zM13 3h2v10h-2z', pause: 'M3 2h4v12H3zM9 2h4v12H9z' };
    let au = null, an = null, buf = null, raf = 0, cur = '', peak = .05, last = 0, wantsRest = false;
    const url = () => files[lang] || '';
    function graph() {
      if (au) return true;
      if (!audio()) return false;
      au = new Audio(); au.preload = 'auto';
      const src = actx.createMediaElementSource(au);
      // tratamiento ligero, inspirado en Los Sims: un punto más agudo y con más presencia, siempre inteligible
      au.playbackRate = au.defaultPlaybackRate = 1.05; ['preservesPitch', 'webkitPreservesPitch', 'mozPreservesPitch'].forEach(k => { if (k in au) au[k] = false; });
      const hp = actx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 170;
      const pk = actx.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 2300; pk.Q.value = .9; pk.gain.value = 4;
      const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7800;
      an = actx.createAnalyser(); an.fftSize = 1024; buf = new Uint8Array(an.fftSize);
      src.connect(hp).connect(pk).connect(lp).connect(an).connect(master);
      au.addEventListener('ended', () => { au.currentTime = 0; paint(); });
      ['play', 'pause'].forEach(ev => au.addEventListener(ev, paint));
      au.addEventListener('error', () => { mouth(0); paint(); });
      return true;
    }
    const playing = () => !!au && !au.paused && !au.ended;
    function mouth(k) { const p = $('.boca path', el.top); if (p && p.dataset.k !== String(k)) { p.dataset.k = k; p.setAttribute('d', MOUTH[k]); } }
    function tick(now) {
      raf = 0; if (!playing()) { mouth(0); return; }
      raf = requestAnimationFrame(tick);
      if (now - last < 70) return; last = now;                             // a saltos, como un sprite
      an.getByteTimeDomainData(buf);
      let e = 0; for (const v of buf) { const d = (v - 128) / 128; e += d * d; }
      e = Math.sqrt(e / buf.length); peak = Math.max(.03, peak * .996, e);
      const x = e / peak; mouth(x < .12 ? 1 : x < .34 ? 2 : x < .62 ? 3 : 4);
    }
    function paint() {
      const b = $('.voz', el.top), on = playing();
      if (b) { b.setAttribute('aria-label', t(on ? 'voicePause' : 'voicePlay')); b.setAttribute('aria-pressed', String(on)); b.innerHTML = `<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${on ? ICO.pause : ICO.play}"/></svg>`; }
      if (on && !raf) raf = requestAnimationFrame(tick);
      if (!on) mouth(0);
    }
    function play() {
      if (!url() || !graph()) return;
      if (cur !== url()) { cur = url(); au.src = cur; peak = .05; }
      au.play().then(paint, paint);
    }
    function pause() { if (au) au.pause(); }
    function stop() { if (!au) return; au.pause(); try { au.currentTime = 0; } catch (e) {} }
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
    return {
      available: () => !!url(), playing, pause, stop,
      mount() {
        paint();
        $('.voz', el.top).addEventListener('click', e => { e.stopPropagation(); playing() ? pause() : play(); });
        if (soundOn && userGesture && !playing()) play();                 // al entrar, se presenta sola (si el sonido está activado)
      }
    };
  })();
  function viewChat() {
    showDS();
    screen(el.top, `<h1 class="sr-only">${t('contact')} — ${esc(S.name)}</h1>
      <canvas class="px-bg" aria-hidden="true"></canvas>
      <nav class="redes">${(S.links || []).slice(0, 2).map((k, i) => `<a class="red px-btn" data-cell="0,${i},4" data-raya data-label="${esc(k.label)}" href="${esc(k.url)}" target="_blank" rel="noopener" aria-label="${esc(k.label)}: ${esc(k.handle)} (${t('newTab')})"></a>`).join('')}</nav>`, 'img-scr px-menu ui');
    PXM.paint();
    $$('.red', el.top).forEach((a, i) => {
      const pick = () => PXM.select(i, el.top);
      a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { pick(); sfx('move'); } });
      a.addEventListener('focus', pick);
      a.addEventListener('pointerdown', () => { pick(); PXM.press(a, true); });
      ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(ev => a.addEventListener(ev, () => PXM.press(a, false)));
      a.addEventListener('click', () => sfx('accept'));
    });
    const tel = S.phone.replace(/\s/g, '');
    screen(el.bottom, `
      <img class="fill" src="/assets/img/${lang === 'en' ? 'chat-ds-en' : 'chat-ds'}.webp" alt="" draggable="false">
      <a class="hot pc-line" style="left:31%;top:8%;width:66%;height:14%" href="tel:${tel}" aria-label="${t('call')}: ${esc(S.phone)}"><span class="pc-text">${esc(S.phone)}</span></a>
      <a class="hot pc-line" style="left:9%;top:29%;width:76%;height:15%" href="mailto:${esc(S.email)}" aria-label="${t('writeMe')}: ${esc(S.email)}"><span class="pc-text">${esc(S.email)}</span></a>`, 'img-scr chat-scr');
  }

  /* ---------------------------------------------------------------
     13. Videojuego (cartucho especial) y 404
     --------------------------------------------------------------- */
  function viewGame() {
    if (!GAME) return viewNotFound();
    showDS();
    screen(el.top, `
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
    $('iframe', el.game)?.remove(); state.gameOpen = false; stylus.frame(null); stylus.hide(false); playLoop();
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
  el.quick.addEventListener('close', () => { if (!el.viewer.open) menuIn(null); });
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
    R.onMove = e => {
      if (R.tap) {                                                          // un toque para salir no mueve la barra; si arrastras, sí
        if (Math.hypot(e.clientX - R.tap.x, e.clientY - R.tap.y) < 12) return;
        R.tap = null; if (R.phase === 'ready') launch();
      }
      R.target = e.clientX; if (R.topOnly && e.pointerType === 'mouse') R.cv.style.cursor = exitAt(e) ? 'pointer' : 'none';
    };
    // tocar «Minijuego» otra vez te saca: lo roto sube y se recompone
    // salidas: la barra de arriba sigue funcionando, y tocar fuera de la DS (o «Minijuego» otra vez) te saca
    const inside = (e, r) => r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    const exitAt = e => {
      if (!R.topOnly) return null;
      const link = [...document.querySelectorAll('.topbar a, .topbar button')].find(n => n.offsetParent !== null && inside(e, n.getBoundingClientRect()));
      if (link) return () => { closeRompe(); link.click(); };
      const mb = $('.hot[data-menu="3"]', el.bottom);
      if (mb && inside(e, mb.getBoundingClientRect())) return closeRompe;
      if (e.pointerType !== 'mouse' && inside(e, el.bottom.getBoundingClientRect())) return closeRompe;      // con el dedo, un toque en cualquier punto de la pantalla de abajo
      const sh = e.pointerType === 'mouse' ? el.top.getBoundingClientRect() : el.shell.getBoundingClientRect();   // con ratón, todo lo que no es la pantalla de arriba; con el dedo, fuera de la DS
      if (!inside(e, { left: sh.left, right: sh.right, top: sh.top, bottom: sh.bottom })) return closeRompe;
      return null;
    };
    R.onDown = e => {
      const go = exitAt(e);
      if (go && e.pointerType === 'mouse') { rebuild(go); return; }
      // con el dedo, salir es un toque corto; si arrastras para mover la barra, no sales
      R.tap = go ? { x: e.clientX, y: e.clientY, t: performance.now(), go } : null;
      if (go) return;
      R.target = e.clientX; if (R.phase === 'ready') launch();
    };
    R.onUp = e => {
      const q = R.tap; R.tap = null;
      if (q && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 12 && performance.now() - q.t < 700) {
        // el mismo toque no puede abrir además lo que hay debajo en el menú
        const mute = c => { if (Math.hypot(c.clientX - e.clientX, c.clientY - e.clientY) < 30) { c.preventDefault(); c.stopImmediatePropagation(); off(); } }, off = () => removeEventListener('click', mute, true);
        addEventListener('click', mute, true); setTimeout(off, 450);
        rebuild(q.go);
      }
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
    R.onResize = () => { clearTimeout(R.rz); R.rz = setTimeout(() => {
      if (rompe !== R || R.phase === 'end' || R.phase === 'rebuild') return;
      const q = el.ds.getBoundingClientRect(), o = R.dsR;
      if (o && !R.building && innerWidth === R.geo.W && [q.left - o.left, q.top - o.top, q.width - o.width, q.height - o.height].every(v => Math.abs(v) < 0.6)) return;   // la DS no se ha movido
      build();
    }, 160); };
    addEventListener('resize', R.onResize);
    R.onVis = () => { R.last = 0; };
    document.addEventListener('visibilitychange', R.onVis);
    R.raf = requestAnimationFrame(loop);
    build().then(() => { if (rompe !== R) return; placeBall(); if (!R.topOnly) showMsg(rt('start')); R.phase = 'ready'; R.readyAt = performance.now(); R.intro = performance.now(); });
  }

  /* --- Copia de la interfaz en un lienzo (para saber qué es sólido y de qué color es cada píxel) --- */
  const loadImg = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  const isTarget = n => n.closest && (n.closest('.cart3d') || n.closest('.nav-arrow'));
  /* Copia exacta del cartucho en su giro: proyecta cada cara, lámina y sombra con las mismas matrices y perspectiva que la web.
     Así cada pieza es idéntica al cartucho real y, al encajar, no cambia de imagen. */
  async function drawCart(x, dpr, cart) {
    const sp = $('.spin', cart), css = getComputedStyle(cart), P = parseFloat(css.perspective) || 700, W = parseFloat(css.width), H = parseFloat(css.height), b = cart.getBoundingClientRect();
    const mat = v => new DOMMatrix(!v || v === 'none' ? undefined : v), S = mat(getComputedStyle(sp).transform), ox = b.left + b.width / 2, oy = b.top + b.height / 2;
    const draw = [];
    for (const n of sp.children) {
      const cs = getComputedStyle(n); if (cs.display === 'none') continue;
      const w = parseFloat(cs.width), h = parseFloat(cs.height), M = mat(cs.transform), cx = n.offsetLeft + w / 2 - W / 2, cy = n.offsetTop + h / 2 - H / 2;
      const T0 = S.multiply(new DOMMatrix().translate(cx, cy)).multiply(M);
      const at = (u, v, dz = 0) => { const T = dz ? T0.translate(0, 0, dz) : T0, X = (u - 0.5) * w, Y = (v - 0.5) * h, z = T.m13 * X + T.m23 * Y + T.m43, k = P / (P - z); return [(ox + (T.m11 * X + T.m21 * Y + T.m41) * k) * dpr, (oy + (T.m12 * X + T.m22 * Y + T.m42) * k) * dpr]; };
      const [p, q, r] = [at(0, 0), at(1, 0), at(0, 1)], facing = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0;
      const face = n.classList.contains('face'), shadow = n.classList.contains('cart-shadow');
      if (face && !facing) continue;
      draw.push({ n, cs, w, h, at, face, shadow, z: T0.m43, d: M.m43 });
    }
    draw.sort((a, c) => c.shadow - a.shadow || a.z - c.z);
    // el cartucho se dibuja mucho más grande y se reduce después: bordes lisos y detalle limpio también de canto
    let K = 4; while (K > 1 && Math.max(b.width, b.height) * dpr * K > 1800) K /= 2;
    const mg = Math.ceil(b.height * 0.2 * dpr), X0 = Math.floor(b.left * dpr) - mg, Y0 = Math.floor(b.top * dpr) - mg, BW = Math.ceil(b.width * dpr) + 2 * mg, BH = Math.ceil(b.height * dpr) + 2 * mg;
    const big = document.createElement('canvas'); big.width = BW * K; big.height = BH * K; const X = big.getContext('2d');
    // reduce a la mitad tantas veces como haga falta: así no se pierden líneas finas en ningún navegador
    const shrink = (im, w, h) => {
      let iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
      for (;;) {
        const nw = Math.max(w, Math.ceil(iw / 2)), nh = Math.max(h, Math.ceil(ih / 2)), o = document.createElement('canvas'); o.width = nw; o.height = nh;
        const c = o.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, nw, nh); if (nw === w && nh === h) return o; im = o; iw = nw; ih = nh;
      }
    };
    const tex = (im, w, h, tint, dark) => {
      const o = shrink(im, Math.max(1, Math.round(w)), Math.max(1, Math.round(h))), c = o.getContext('2d');
      if (tint || dark) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = tint || `rgba(0,0,0,${dark})`; c.fillRect(0, 0, o.width, o.height); }
      return o;
    };
    const up = (e, dz) => (u, v) => { const q = e.at(u, v, dz); return [(q[0] - X0) * K, (q[1] - Y0) * K]; };
    const len = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1]);
    const fitTex = (im, e, tint, dark) => { const f = up(e), W2 = Math.max(len(f(0, 0), f(1, 0)), len(f(0, 1), f(1, 1))), H2 = Math.max(len(f(0, 0), f(0, 1)), len(f(1, 0), f(1, 1))); return tex(im, Math.min(im.naturalWidth, Math.max(8, W2)), Math.min(im.naturalHeight, Math.max(8, H2)), tint, dark); };
    // malla de triángulos (cada uno se pasa medio píxel del siguiente para que no queden juntas)
    const mesh = (o, at, N) => {
      const tri = (A, B, C, a, c, e) => {                      // a, c, e: puntos en pantalla · A, B, C: en la textura
        const D = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
        const f = i => [((c[i] - a[i]) * (C[1] - A[1]) - (e[i] - a[i]) * (B[1] - A[1])) / D, ((e[i] - a[i]) * (B[0] - A[0]) - (c[i] - a[i]) * (C[0] - A[0])) / D];
        const [m, k] = f(0), [l, t] = f(1), gx = (a[0] + c[0] + e[0]) / 3, gy = (a[1] + c[1] + e[1]) / 3;
        X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.beginPath();
        [a, c, e].forEach((p, i) => { const L = Math.hypot(p[0] - gx, p[1] - gy) || 1, Q = p[0] + (p[0] - gx) / L * 1.2, Y = p[1] + (p[1] - gy) / L * 1.2; if (i) X.lineTo(Q, Y); else X.moveTo(Q, Y); });
        X.clip(); X.setTransform(m, l, k, t, a[0] - m * A[0] - k * A[1], a[1] - l * A[0] - t * A[1]); X.drawImage(o, 0, 0); X.restore();
      };
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const u = i / N, v = j / N, U = (i + 1) / N, V2 = (j + 1) / N, t = (a, c) => [a * o.width, c * o.height];
        tri(t(u, v), t(U, v), t(u, V2), at(u, v), at(U, v), at(u, V2)); tri(t(U, V2), t(u, V2), t(U, v), at(U, V2), at(u, V2), at(U, v));
      }
    };
    // la sombra es translúcida: se calcula píxel a píxel, sin solapes
    const soft = (o, at) => {
      const c = [at(0, 0), at(1, 0), at(1, 1), at(0, 1)], L = Math.floor(Math.min(...c.map(p => p[0]))), T = Math.floor(Math.min(...c.map(p => p[1]))), w = Math.ceil(Math.max(...c.map(p => p[0]))) - L, h = Math.ceil(Math.max(...c.map(p => p[1]))) - T;
      if (w < 1 || h < 1 || w * h > 4e6) return;
      const [a, q, r, e] = c, sx = a[0] - q[0] + r[0] - e[0], sy = a[1] - q[1] + r[1] - e[1], d1x = q[0] - r[0], d1y = q[1] - r[1], d2x = e[0] - r[0], d2y = e[1] - r[1], D = d1x * d2y - d2x * d1y; if (!D) return;
      const g = (sx * d2y - d2x * sy) / D, k = (d1x * sy - sx * d1y) / D, m = new DOMMatrix([q[0] - a[0] + g * q[0], q[1] - a[1] + g * q[1], 0, g, e[0] - a[0] + k * e[0], e[1] - a[1] + k * e[1], 0, k, 0, 0, 1, 0, a[0], a[1], 0, 1]).inverse();
      const src = o.getContext('2d').getImageData(0, 0, o.width, o.height).data, t = document.createElement('canvas'); t.width = w; t.height = h; const tc = t.getContext('2d'), out = tc.createImageData(w, h), Z = out.data;
      for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) {
        const px = X + L + 0.5, py = y + T + 0.5, W2 = m.m14 * px + m.m24 * py + m.m44, u = (m.m11 * px + m.m21 * py + m.m41) / W2, v = (m.m12 * px + m.m22 * py + m.m42) / W2;
        if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
        const i = (Math.floor(v * o.height) * o.width + Math.floor(u * o.width)) * 4, z = (y * w + X) * 4; Z[z] = src[i]; Z[z + 1] = src[i + 1]; Z[z + 2] = src[i + 2]; Z[z + 3] = src[i + 3];
      }
      tc.putImageData(out, 0, 0); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(t, L, T); x.restore();
    };
    const mask = (css.getPropertyValue('--img').match(/url\(['"]?([^'")]+)/) || [])[1], body = mask && await loadImg(mask), sh = await loadImg('/assets/img/sombra-cartucho.webp?v=97dcfd32');
    const zs = draw.filter(e => !e.face && !e.shadow).map(e => e.d).sort((a, c) => a - c), gap = zs.length > 1 ? zs[1] - zs[0] : 0, dir = draw.length && draw[0].at ? Math.sign(S.m33) || 1 : 1;
    for (const e of draw) {
      if (e.shadow) { if (sh) soft(tex(sh, e.w * dpr, e.h * dpr), e.at); }
      else if (e.face) { if (e.n.naturalWidth) mesh(fitTex(e.n, e, null, 1 - (parseFloat((e.cs.filter.match(/brightness\(([\d.]+)/) || [])[1] ?? 1))), up(e), 8); }
      else if (body) { const o = fitTex(body, e, e.cs.backgroundColor), last = e.d === (dir > 0 ? zs[zs.length - 1] : zs[0]), N = last ? 1 : 6; for (let i = 0; i < N; i++) mesh(o, up(e, dir * gap * i / N), 2); }   // canto macizo, sin dientes
    }
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(shrink(big, BW, BH), X0, Y0); x.restore();
  }

  async function snapshotUI(W, H, dpr, bgOnly) {
    const cv = document.createElement('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const x = cv.getContext('2d', { willReadFrequently: true }); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const vis = n => { const cs = getComputedStyle(n); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05 ? cs : null; };
    const drawText = (n, cs) => {
      x.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; x.fillStyle = cs.color; x.textBaseline = 'middle'; if ('letterSpacing' in x) x.letterSpacing = cs.letterSpacing;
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
        if (n.classList.contains('cart3d')) { await drawCart(x, dpr, n); continue; }
        if (n.closest('.cart3d')) continue;
        if (n.tagName === 'IMG' || n.tagName === 'VIDEO' || n.tagName === 'CANVAS') { drawMedia(n, r); continue; }
        await drawBox(n, cs, r); drawText(n, cs);
      }
      x.restore();
    }
    const sh = el.shell.getBoundingClientRect(); if (sh.width && el.shell.complete) x.drawImage(el.shell, sh.left, sh.top, sh.width, sh.height);
    $$('.topbar a, .topbar button, .topbar span').forEach(n => { const cs = vis(n); if (cs && n.offsetParent !== null) drawText(n, cs); });
    return cv;
  }

  // la pantalla de arriba sin su fondo (transparente): al recomponerse, las piezas que vuelan no tapan en blanco lo que ya está en su sitio
  function inkOnly(R, g) {
    const d = g.dpr, x0 = Math.max(0, Math.floor(g.fL * d)), y0 = Math.max(0, Math.floor(g.fT * d)), w = Math.min(R.snap.width, Math.ceil(g.fR * d)) - x0, h = Math.min(R.snap.height, Math.ceil(g.fB * d)) - y0;
    const cv = document.createElement('canvas'); cv.width = R.snap.width; cv.height = R.snap.height;
    if (w < 1 || h < 1) return cv;
    const x = cv.getContext('2d'), im = R.snap.getContext('2d').getImageData(x0, y0, w, h), a = im.data, b = R.bg.getContext('2d').getImageData(x0, y0, w, h).data;
    for (let i = 0; i < a.length; i += 4) if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]) a[i + 3] = 0;
    x.putImageData(im, x0, y0); return cv;
  }

  async function build() {
    const R = rompe, W = innerWidth, H = innerHeight, dpr = Math.min(R.topOnly ? 3 : 2, devicePixelRatio || 1);   // los móviles tienen 3 píxeles por punto: la copia, igual de nítida que la web
    const hudH = Math.max(40, R.hud.getBoundingClientRect().height);
    const unit = Math.min(W, H); let c = R.v === 1 ? Math.max(8, Math.min(16, Math.round(unit * 0.017))) : Math.max(4, Math.min(9, Math.round(unit * 0.0095)));   // en Píxel, píxeles grandes
    const was = R.sol && R.ball && R.phase === 'play' ? { g: R.geo, x: R.ball.x, y: R.ball.y } : null; R.building = true;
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
      g.mob = isMobile(); g.inset = R.topOnly ? 1 : Math.round(sw * 0.05); if (!R.topOnly && g.mob) { g.wL = g.fL + g.inset; g.wR = g.fR - g.inset; }
    }
    c = g.c; g.speed0 = g.scr ? Math.max((g.padY - g.fT) / 1.743, 184) * (g.mob ? 0.95 : 1) : (g.padY - g.fT) / 2.1;   // en las pantallas, el campo es pequeño: más vivo                    // más lento y tranquilo al empezar
    R.snap = await snapshotUI(W, H, dpr); if (rompe !== R) return;
    R.snapD = R.snap.getContext('2d').getImageData(0, 0, R.snap.width, R.snap.height).data;
    // pantalla de arriba: el fondo se queda; solo se rompen el cartucho, su sombra y las flechas
    R.bg = null;
    if (R.topOnly) { R.bg = await snapshotUI(W, H, dpr, true); if (rompe !== R) return; R.bgD = R.bg.getContext('2d').getImageData(0, 0, R.bg.width, R.bg.height).data; }
    if (R.topOnly) fitField(R, g);
    if (g.wL == null) { g.wL = g.fL; g.wR = g.fR; }
    R.ink = R.bg ? inkOnly(R, g) : null;
    // en el móvil el lienzo cubre también lo que ocupa la barra del navegador, por si se esconde a media partida
    const CH = isMobile() ? Math.max(H, screen.height || 0) : H;
    R.cv.width = Math.round(W * dpr); R.cv.height = Math.round(CH * dpr); R.cv.style.width = W + 'px'; R.cv.style.height = CH + 'px';
    // rejilla de sólidos: una celda es interfaz si la copia tiene algo pintado ahí
    // 1 = se ve y se puede golpear · 2 = resto casi invisible (sombra suave, filo suavizado): no choca y se va con lo que tiene al lado
    const sol = new Uint8Array(g.cols * g.rows); let total = 0, seen = 0;
    for (let j = 0; j < g.rows; j++) for (let i = 0; i < g.cols; i++) {
      if (!R.topOnly && (j + 1) * c > g.padY - g.padH * 2) continue;          // la franja de la barra queda libre
      if (R.topOnly) {
        const q = R.trace[j * g.cols + i]; if (q) { sol[j * g.cols + i] = q; total++; if (q === 1) seen++; }
        continue;
      }
      if (g.scr && !g.scr.some(s => i * c >= s.left && (i + 1) * c <= s.right && j * c >= s.top && (j + 1) * c <= s.bottom)) continue;
      let on = 0;
      for (const [u, v] of [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]]) if (g.scr ? snapInk(i * c + u * c, j * c + v * c) : snapA(i * c + u * c, j * c + v * c) > 14) on++;
      if (on >= 2) { sol[j * g.cols + i] = 1; total++; seen++; }
    }
    R.sol = sol; R.total = total; R.left = total; R.leftVis = seen;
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
    R.building = false; R.last = 0;
    if (was && R.ball && R.phase === 'play') {                         // si la ventana cambia a media partida, la pelota sigue donde iba
      const o = was.g, k = g.speed0 / o.speed0;
      R.ball.x = g.fL + (was.x - o.fL) / (o.fR - o.fL) * (g.fR - g.fL); R.ball.y = g.fT + (was.y - o.fT) / (o.fB - o.fT) * (g.fB - g.fT); R.ball.vx *= k; R.ball.vy *= k; R.speed *= k;
    } else if (R.ball) placeBall();
  }
  /* Pantalla de arriba: el campo es exactamente el hueco blanco que se ve (sin el marco de la DS), y cada píxel dibujado queda anotado:
     la pelota choca con el dibujo, no con cuadros vacíos a su alrededor. */
  function fitField(R, g) {
    const d = g.dpr, a = g.scr[0], w = R.bg.width, h = R.bg.height, B = R.bgD, A = R.snapD, c = g.c;
    const lit = (X, Y) => { const i = (Y * w + X) * 4; return X >= 0 && Y >= 0 && X < w && Y < h && B[i] > 232 && B[i + 1] > 232 && B[i + 2] > 232; };
    const run = (X, Y, sx, sy, max) => { let n = 0; while (n < max && lit(X + sx * (n + 1), Y + sy * (n + 1))) n++; return n; };
    const mx = Math.round((a.left + a.width / 2) * d), my = Math.round((a.top + a.height / 2) * d), T = [0.2, 0.5, 0.8], hw = Math.ceil(a.width * d / 2), hh = Math.ceil(a.height * d / 2);
    const ys = T.map(t => Math.round((a.top + a.height * t) * d)), xs = T.map(t => Math.round((a.left + a.width * t) * d));
    const L = Math.min(...ys.map(y => run(mx, y, -1, 0, hw))), Q = Math.min(...ys.map(y => run(mx, y, 1, 0, hw))), U = Math.min(...xs.map(X => run(X, my, 0, -1, hh))), D = Math.min(...xs.map(X => run(X, my, 0, 1, hh)));
    if (Math.min(L, Q) > hw * 0.85 && Math.min(U, D) > hh * 0.85) {
      g.fL = (mx - L) / d; g.fR = (mx + Q + 1) / d; g.fT = (my - U) / d; g.fB = (my + D + 1) / d;
      g.scr = [{ left: g.fL, right: g.fR, top: g.fT, bottom: g.fB, width: g.fR - g.fL, height: g.fB - g.fT }];
      g.padY = g.fB - g.padH - Math.max(6, (g.fB - g.fT) * 0.05);
    }
    const mark = R.mark = new Uint8Array(w * h), many = new Uint16Array(g.cols * g.rows), some = new Uint8Array(g.cols * g.rows), S = c * d, end = Math.min(h, Math.ceil(g.fB * d)), rgt = Math.min(w, Math.ceil(g.fR * d));
    for (let Y = Math.max(0, Math.floor(g.fT * d)); Y < end; Y++) for (let X = Math.max(0, Math.floor(g.fL * d)); X < rgt; X++) {
      const i = Y * w + X, k = i * 4, q = Math.abs(A[k] - B[k]) + Math.abs(A[k + 1] - B[k + 1]) + Math.abs(A[k + 2] - B[k + 2]); if (!q) continue;
      const n = Math.floor(Y / S) * g.cols + Math.floor(X / S); some[n] = 1; if (q > 90) { mark[i] = 1; many[n]++; }
    }
    // un cuadro con apenas unos píxeles de esquina junto a otro lleno no cuenta como pieza aparte
    const real = n => many[n] >= S * S * 0.05, tr = R.trace = new Uint8Array(g.cols * g.rows), near = (n, f) => { for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if ((u || v) && f(n + v * g.cols + u)) return true; return false; };
    const full = n => many[n] >= S * S * 0.4, side = n => [n - 1, n + 1, n - g.cols, n + g.cols].filter(full);
    R.thin = []; for (let n = 0; n < tr.length; n++) if (many[n] && !full(n) && side(n).length) R.thin.push([n, side(n)]);   // tiras finas del borde y las piezas que las sostienen
    for (let n = 0; n < tr.length; n++) tr[n] = real(n) || (many[n] >= 4 && !near(n, real)) ? 1 : some[n] || near(n, real) ? 2 : 0;
  }
  const snapA = (x, y) => { const R = rompe, d = R.geo.dpr, i = (Math.round(y * d) * R.snap.width + Math.round(x * d)) * 4; return R.snapD[i + 3] || 0; };
  const snapC = (x, y) => { const R = rompe, d = R.geo.dpr, X = Math.min(R.snap.width - 1, Math.max(0, Math.round(x * d))), Y = Math.min(R.snap.height - 1, Math.max(0, Math.round(y * d))), i = (Y * R.snap.width + X) * 4, D = R.snapD;
    if (D[i + 3] < 14) return null; if (D[i + 3] < 120) return 'rgb(222,222,222)'; const L = 0.299 * D[i] + 0.587 * D[i + 1] + 0.114 * D[i + 2]; return L > 240 ? '#dadada' : `rgb(${D[i]},${D[i + 1]},${D[i + 2]})`; };
  // color de una pieza de la pantalla de arriba: el del dibujo que hay en ese cuadro (el centro si se puede)
  const pieceC = (i, j) => { const R = rompe, g = R.geo; for (const [u, v] of [[0.5, 0.5], [0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7], [0.1, 0.5], [0.9, 0.5], [0.5, 0.1], [0.5, 0.9]]) { const X = (i + u) * g.c, Y = (j + v) * g.c; if (R.mark[Math.round(Y * g.dpr) * R.bg.width + Math.round(X * g.dpr)]) return snapC(X, Y); } return null; };
  // en las pantallas, el fondo blanco no cuenta: solo lo que tiene dibujo
  const snapInk = (x, y) => { const R = rompe, d = R.geo.dpr, i = (Math.round(y * d) * R.snap.width + Math.round(x * d)) * 4, D = R.snapD; return D[i + 3] > 100 && (D[i] + D[i + 1] + D[i + 2]) / 3 < 228; };
  const cellAt = (i, j) => { const g = rompe.geo; return i >= 0 && j >= 0 && i < g.cols && j < g.rows && rompe.sol[j * g.cols + i] > 0; };
  const solidAt = (i, j) => { const g = rompe.geo; return i >= 0 && j >= 0 && i < g.cols && j < g.rows && rompe.sol[j * g.cols + i] === 1; };
  function eraseCell(i, j, quiet) {
    const R = rompe, g = R.geo; if (!cellAt(i, j)) return false;
    if (R.sol[j * g.cols + i] === 1) R.leftVis--; R.sol[j * g.cols + i] = 0; R.left--;
    if (R.bg) { const d = g.dpr, l = Math.round(i * g.c * d), u = Math.round(j * g.c * d), w = Math.round((i + 1) * g.c * d) - l, h = Math.round((j + 1) * g.c * d) - u; R.dx.save(); R.dx.setTransform(1, 0, 0, 1, 0, 0); R.dx.drawImage(R.bg, l, u, w, h, l, u, w, h); R.dx.restore(); }   // debajo queda el fondo de la pantalla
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
    const drop = (i, j) => {
      // como en el vídeo de referencia: cada píxel, del tamaño exacto de la rejilla, se suelta y cae entero, sin desvanecerse
      const col = R.topOnly ? pieceC(i, j) : snapC(i * c + c / 2, j * c + c / 2);
      if (col && R.parts.length < 6000) R.parts.push({ i, j, x: i * c, y: j * c, s: c, c: col, vx: (i * c + c / 2 - x) * 1.6 + (Math.random() * 2 - 1) * 45, vy: -110 - Math.random() * 120, g: 1250, a: 0, va: (Math.random() * 2 - 1) * 7, life: R.topOnly ? 1.1 : 9, life0: R.topOnly ? 1.1 : 0 });
      eraseCell(i, j); n++;
    };
    for (let j = Math.floor(cj - r); j <= cj + r; j++) for (let i = Math.floor(ci - r); i <= ci + r; i++) {
      const d = Math.hypot(i + 0.5 - ci, j + 0.5 - cj) / r; if (d > 1) continue;
      if (d > 0.72 && (BAYER4[(j & 3) * 4 + (i & 3)] + 0.5) / 16 < (d - 0.72) / 0.28) continue;   // borde tramado
      if (cellAt(i, j)) drop(i, j);
    }
    if (R.topOnly) for (const [q, by] of R.thin) if (R.sol[q] && !by.some(k => R.sol[k] === 1)) drop(q % g.cols, Math.floor(q / g.cols));   // sin tiras sueltas en el borde
    // los restos casi invisibles que se quedan sin nada al lado se van solos
    if (R.topOnly) for (let j = 0; j < g.rows; j++) for (let i = 0; i < g.cols; i++) if (R.sol[j * g.cols + i] === 2) {
      let keep = false; for (let v = -1; v <= 1 && !keep; v++) for (let u = -1; u <= 1; u++) if (solidAt(i + u, j + v)) { keep = true; break; }
      if (!keep) eraseCell(i, j);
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
      for (let j = g.rows - 1; j >= 0; j--) for (let i = 0; i < g.cols; i++) if (R.topOnly ? cellAt(i, j) : g.scr ? (solidAt(i, j) || inScr(i, j)) : anyInk(i, j)) {
        const col = R.topOnly ? pieceC(i, j) : g.scr && !snapInk(i * c + c / 2, j * c + c / 2) ? null : snapC(i * c + c / 2, j * c + c / 2);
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
    if (R.phase !== 'end') R.endAt = performance.now();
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
  // ¿la pelota toca de verdad algún píxel dibujado de ese cuadro?
  function touches(X, Y, i, j) {
    const R = rompe, g = R.geo, d = g.dpr, r = g.ballR * d, S = g.c * d, w = R.bg.width, cx = X * d, cy = Y * d;
    const x0 = Math.max(Math.ceil(i * S), Math.floor(cx - r)), x1 = Math.min(Math.ceil((i + 1) * S), Math.ceil(cx + r)), y0 = Math.max(Math.ceil(j * S), Math.floor(cy - r)), y1 = Math.min(Math.ceil((j + 1) * S), Math.ceil(cy + r));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (R.mark[y * w + x] && (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) return true;
    return false;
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
    const hit = (X, Y) => { for (let j = Math.floor((Y - r) / c); j <= Math.floor((Y + r) / c); j++) for (let i = Math.floor((X - r) / c); i <= Math.floor((X + r) / c); i++) if (solidAt(i, j) && (!R.topOnly || touches(X, Y, i, j))) return [i, j]; return null; };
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
    const z = R.topOnly ? (q => { const l = Math.max(0, Math.floor(q.left * d) - 2), t = Math.max(0, Math.floor(q.top * d) - 2); return [l, t, Math.min(R.cv.width - l, Math.ceil(q.width * d) + 4), Math.min(R.cv.height - t, Math.ceil(q.height * d) + 4)]; })(g.scr[0]) : [0, 0, R.cv.width, R.cv.height];
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(...z);
    // parpadeo de error: unos bloques de la interfaz se copian desplazados durante un instante
    if (R.v === 3 && R.glitchUntil > now) {
      for (let k = 0; k < 5; k++) {
        const h = g.c * (1 + Math.random() * 3), y = Math.random() * (g.padY - h), w = g.W * (0.2 + Math.random() * 0.5), X = Math.random() * (g.W - w);
        x.drawImage(R.snap, X * d, y * d, w * d, h * d, (X + (Math.random() - 0.5) * g.c * 4) * d, y * d, w * d, h * d);
      }
    }
    if (R.rise) for (const q of R.rise) if (!q.done && now - q.t0 >= q.dur) {
      q.done = true; const l = Math.round(q.i * g.c * d), u = Math.round(q.j * g.c * d);
      R.dx.save(); R.dx.setTransform(1, 0, 0, 1, 0, 0); R.dx.clearRect(l, u, Math.round((q.i + 1) * g.c * d) - l, Math.round((q.j + 1) * g.c * d) - u); R.dx.restore();
    }
    // el cartucho y las flechas que se ven son SIEMPRE los de la web, sin copia: el lienzo solo tapa con fondo lo ya roto (la copia sirve para calcular choques y para los trozos que vuelan)
    x.drawImage(R.dmg, ...z, ...z);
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
      if (R.ink && p.i != null) { x.save(); x.translate(p.x + p.s / 2, p.y + p.s / 2); x.rotate(p.a || 0); x.drawImage(R.ink, p.i * g.c * d, p.j * g.c * d, g.c * d, g.c * d, -p.s / 2, -p.s / 2, p.s, p.s); x.restore(); }   // cada trozo, con su imagen
      else if (p.a) { x.save(); x.translate(p.x + p.s / 2, p.y + p.s / 2); x.rotate(p.a); x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); x.restore(); }
      else x.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
    x.globalAlpha = 1;
    // barra y pelota (entran desde abajo)
    const k0 = R.intro ? Math.min(1, (now - R.intro) / 380) : 0, e = 1 - Math.pow(1 - k0, 3);
    // al terminar, la barra se retira hacia abajo
    const out = R.phase === 'end' || R.phase === 'rebuild' ? Math.min(1, (now - R.endAt) / 350) : 0;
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
      const c = g.c, src = R.ink || R.snap;
      for (const q of R.rise) {
        const k = (now - q.t0) / q.dur; if (k < 0 || q.done) continue;
        const ey = 1 - Math.pow(1 - k, 3), ex = 1 - Math.pow(1 - k, 2), y = q.y0 + (q.j * c - q.y0) * ey, xx = q.x0 + (q.i * c - q.x0) * ex, rot = q.r0 * (1 - ey);
        x.globalAlpha = q.a0 ? 1 : Math.min(1, k * 3.5);   // aparecen dentro de la pantalla, desde el fondo, y suben a su sitio
        x.save(); x.translate(xx + c / 2, y + c / 2); x.rotate(rot); x.drawImage(src, q.i * c * d, q.j * c * d, c * d, c * d, -c / 2, -c / 2, c, c); x.restore();
        x.globalAlpha = 1;
      }
    }
    if (R.winText && g.scr) {
      const s = g.scr[0], k = Math.min(1, Math.max(0, (now - R.endAt - 150) / 150)), fs = 16;   // la letra solo es nítida a 16
      x.globalAlpha = k; x.fillStyle = '#161616'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `${fs}px ${getComputedStyle(document.querySelector('.topbar') || document.body).fontFamily}`;
      const ls = R.winText.split('\n'); if ('letterSpacing' in x) x.letterSpacing = '-.1875px'; ls.forEach((l, i) => x.fillText(l, s.left + s.width / 2, s.top + s.height / 2 + (i - (ls.length - 1) / 2) * fs * 1.5)); x.globalAlpha = 1; x.textAlign = 'start';
    }
    // al perder, la pantalla se vela en blanco para que el mensaje se lea; lo que sobrevive se intuye debajo
    if (R.lost && g.scr && !R.topOnly) { x.fillStyle = `rgba(255,255,255,${0.9 * Math.min(1, (now - R.endAt) / 300)})`; g.scr.forEach(s => x.fillRect(s.left, s.top, s.width, s.height)); }
    if (g.scr) x.restore();
  }
  function loop(t) {
    const R = rompe; if (!R) return;
    const dt = R.last ? Math.min(1 / 30, (t - R.last) / 1000) : 0; R.last = t;
    if (R.geo && R.sol && !R.building) { step(dt); draw(); }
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
    if (slide) return;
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
    if (r === 'ideas' && ['left', 'right', 'up', 'down'].includes(k) && !$('.slot.sel', el.slots)) { selectSlot(state.libSel); return; }
    switch (k) {
      case 'left': case 'right': {
        const d = k === 'left' ? -1 : 1;
        if (r === 'home') moveCarousel(d);
        else if (r === 'ideas') selectSlot(state.libSel + d);
        else if (r === 'idea') $(`[data-pz="${d}"]`, el.top)?.click();        // la cruceta hace lo mismo que las flechas de la pantalla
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
    const SP = { src: '/assets/img/stylus-real.webp?v=e433a598', size: 1100, tip: 60, length: 1193.6, ratio: 87.5 / 133 };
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
    // los vídeos de los cartuchos, cuando la intro ya ha terminado (no compiten con ella)
    const warmLater = () => { if (!state.introDone) { setTimeout(warmLater, 800); return; } if (!el.slots.children.length) buildLibrary(); loadCarts(); }; warmLater();
    const list = ['/assets/img/estuche-abierto.webp?v=3122d56b', SHELL.vert.src, '/assets/cart/_back.webp?v=fc864844', ...carts().map(c => c.cart)];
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
  /* Dos versiones independientes: la horizontal (ordenador) y la vertical (móvil), compuesta aparte.
     La vertical (864×1920) termina en la foto de la DS del móvil a ancho completo, con su borde superior a 160 px. */
  const VID_M = { vw: 864, vh: 1920, top: 160 };
  const introTall = isMobile();
  function alignIntro() {
    const v = el.introVideo; if (!v || !el.intro || el.intro.hidden) return false;
    const crop = el.ds.classList.contains('crop');
    if (el.ds.hidden || (el.ds.classList.contains('v') && !crop) || crop !== introTall) { v.classList.remove('aligned'); v.removeAttribute('style'); return false; }
    const R = el.ds.getBoundingClientRect();
    let w, h, l, tp;
    if (crop) { w = R.width; h = w * VID_M.vh / VID_M.vw; l = R.left; tp = R.top - w * VID_M.top / VID_M.vw; }
    else { w = R.width / VID_DS.w; h = w * VID_DS.vh / VID_DS.vw; l = R.left - VID_DS.l * w; tp = R.top - VID_DS.t * h; }
    Object.assign(v.style, { left: l + 'px', top: tp + 'px', width: w + 'px', height: h + 'px' });
    v.classList.add('aligned');
    return true;
  }
  addEventListener('resize', () => { if (el.intro && !el.intro.hidden) alignIntro(); });
  let introWatch = 0;
  function finishIntro(fromVideo) {
    if (state.introDone) return; state.introDone = true; setTimeout(warmMedia, 1200);
    sessionStorage.setItem('intro', '1');
    clearTimeout(introWatch);
    if (!state.rendered) render();
    if (!fromVideo) startup.pause();
    const v = el.introVideo;
    const intro = el.intro;
    if (fromVideo && !reduced() && el.introVideo.classList.contains('aligned') && alignIntro()) {
      // la consola del vídeo y la de la web están en el mismo sitio y con el mismo color:
      // el vídeo se funde y solo cambia lo que hay dentro de las pantallas
      intro.classList.add('out', 'match');
    } else {
      intro.classList.add('out', 'fast');
      if (!el.ds.hidden) powerOn();
    }
    document.body.classList.remove('in-intro');
    setTimeout(() => { intro.hidden = true; }, 700);
    // la imagen termina antes que el sonido: el vídeo sigue por detrás, ya sin verse, hasta que la campana se apaga
    const clean = () => { v.pause(); v.removeAttribute('src'); v.load(); };
    if (fromVideo && !v.ended && !v.muted) { const k = setTimeout(clean, 3000); v.addEventListener('ended', () => { clearTimeout(k); setTimeout(clean, 700); }, { once: true }); }
    else setTimeout(clean, 700);
  }
  const INTRO_SRC = (introTall ? '/assets/video/intro-vertical.mp4?v=13c4d2cf' : '/assets/video/intro-horizontal.mp4?v=133b6abc');   // sin «#t=…»: en Safari congelaba la imagen a mitad del vídeo (el póster ya enseña el primer fotograma)
  const INTRO_END = introTall ? 6.87 : 6.07;   // segundo en que acaba la imagen (después solo queda la cola del sonido)
  const INTRO_POSTER = introTall ? '/assets/img/intro-poster-vertical.webp?v=a90fe88a' : '/assets/img/intro-poster.webp?v=e1c10c13';
  async function startIntro() {
    if (state.introStarted) return; state.introStarted = true;
    $('.rotate', el.intro)?.remove();
    const v = el.introVideo;
    alignIntro();
    if (!v.getAttribute('src')) { v.preload = 'auto'; v.src = INTRO_SRC; }     // se baja desde ya, no después de preparar el sonido
    if (soundOn) { const a = audio(); if (a && a.state !== 'running') await Promise.race([a.resume().catch(() => {}), new Promise(r => setTimeout(r, 250))]); if (state.introDone) return; }
    startup.paint();
    // no arranca hasta que el navegador calcula que puede llegar al final SIN pararse (mientras, se ve tu frame de la funda)
    let started = false, waiting = false, asked = false;
    // el móvil no deja que el vídeo arranque solo (iPhone en ahorro de batería): se queda la funda en pantalla y empieza al tocar
    const waitTap = () => {
      waiting = true; clearTimeout(giveUp); v.pause();
      const b = document.createElement('button'); b.type = 'button'; b.className = 'intro-start'; b.textContent = t('powerOn'); el.intro.appendChild(b);
      el.intro.addEventListener('click', e => {
        if (state.introDone || e.target.closest('.intro-skip')) return;
        waiting = false; b.hidden = true;
startup.paint();                          // dentro del toque: el navegador ya deja que el vídeo suene
        if (started) v.play().catch(blocked); else begin(v.getAttribute('src') ? '' : INTRO_SRC);
      }, { once: true });
    };
    const blocked = e => {
      if (state.introDone || waiting || e?.name === 'AbortError') return;   // AbortError: solo es una pausa nuestra, no un bloqueo
      if (e?.name === 'NotAllowedError' && !asked) { asked = true; waitTap(); } else finishIntro(false);
    };
    const giveUp = setTimeout(() => { if (!started) finishIntro(false); }, 14000);  // red lentísima: entra directo
    const begin = src => {
      if (started || waiting || state.introDone) return; started = true; clearTimeout(giveUp);
      if (src) v.src = src;
      const go = () => {
        v.addEventListener('error', () => finishIntro(false), { once: true });
        v.addEventListener('ended', () => finishIntro(true), { once: true });
        // red de seguridad: si aun así se quedara parado mucho rato, entra al portfolio
        let lastT = -1, still = 0;
        const guard = setInterval(() => {
          if (state.introDone || v.ended) { clearInterval(guard); return; }
          if (waiting) { still = 0; return; }
          if (v.currentTime === lastT) { still++; if (still === 3) v.play().catch(() => {}); if (still >= (v.readyState < 3 ? 28 : 12)) { clearInterval(guard); finishIntro(false); } }
          else { still = 0; lastT = v.currentTime; }
        }, 500);
        // el sonido dura más que la imagen: se entra al portfolio en cuanto acaba la imagen
        const end = () => { if (state.introDone) return; if (v.currentTime >= INTRO_END) finishIntro(true); else requestAnimationFrame(end); };
        v.addEventListener('timeupdate', () => { if (v.currentTime >= INTRO_END) finishIntro(true); });
        requestAnimationFrame(end);
        alignIntro();
        v.play().catch(blocked);
      };
      go();
    };
    // arranca sola aunque el navegador la obligue a ir muda (elección de Sofía, 27 dic 2026); si alguien toca antes de que se encienda la luz, recupera el sonido
    if (soundOn && actx && actx.state !== 'running') {
      v.muted = true;
      const on = e => { if (!state.introDone && !e.target.closest?.('.intro-skip')) startup.paint(); };
      ['touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, on, { once: true, capture: true }));
    }
    v.preload = 'auto';
    if (!v.getAttribute('src')) v.src = INTRO_SRC;
    // listo cuando puede llegar al final sin pararse (o ya está todo descargado)
    const ready = () => v.readyState >= 4 || (v.duration > 0 && v.buffered.length && v.buffered.end(v.buffered.length - 1) >= v.duration - 0.2);
    const check = () => { if (ready()) begin(); };
    ['canplaythrough', 'progress', 'canplay', 'loadeddata'].forEach(ev => v.addEventListener(ev, check));
    // si ya se puede empezar pero el navegador no termina de confirmarlo, empieza igual a los 3 s (el vigilante cubre los parones)
    if (v.readyState >= 3) setTimeout(() => begin(), 3000); else v.addEventListener('canplay', () => setTimeout(() => begin(), 3000), { once: true });
    v.addEventListener('error', () => finishIntro(false), { once: true });
    check();
    // iPhone: Safari no descarga el vídeo hasta que se le da al play. Se arranca en silencio y se para al momento
    // (se sigue viendo la funda) para que cargue; si el móvil no deja reproducir (ahorro de batería), entra directo.
    if (!started) {
      const kick = v.play();
      if (kick && kick.then) kick.then(() => { if (!started) { v.pause(); v.currentTime = 0; } check(); }, e => { if (!started) blocked(e); });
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

  // la imagen con la que se abre cada idea se va bajando antes de entrar, de una en una: al meter un cartucho ya está
  let warmed = false;
  async function warmMedia() {
    if (warmed || navigator.connection?.saveData) return; warmed = true;
    for (const p of P.filter(x => !x.hidden)) {
      const m = p.media, it = m.items ? m.items[m.start || 0] : curMedia(p);
      for (const src of [it.poster || m.cover || (m.images && m.images[0].src) || it.src, it.plate].filter(Boolean)) await loadImg(src);
    }
  }
  function setupIntro() {
    const deep = here() !== '/';
    // sale siempre que se abre o se recarga la web; solo se salta al volver atrás desde otra página
    const back = performance.getEntriesByType?.('navigation')[0]?.type === 'back_forward';
    if ((back && sessionStorage.getItem('intro')) || deep || navigator.connection?.saveData) {
      el.introVideo.removeAttribute('src'); el.introVideo.load();
      el.intro.remove(); el.intro = null; state.introDone = true; setTimeout(warmMedia, 2500); render(); rotateGate(); return;
    }
    el.intro.hidden = false; document.body.classList.add('in-intro');
    render();                                   // el menú se carga detrás del vídeo: al terminar no hay esperas ni saltos
    el.intro.insertAdjacentHTML('beforeend', `<button type="button" class="intro-skip">${esc(t('skipIntro'))}</button>`);
    $('.intro-skip', el.intro).addEventListener('click', () => finishIntro(false));
    el.intro.style.setProperty('--funda', `url('${INTRO_POSTER}')`); el.introVideo.poster = INTRO_POSTER;   // tu frame del PSD mientras carga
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
