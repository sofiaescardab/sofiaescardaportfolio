// core.js — «¿tienes unos minutos?»: everything that is the same in every version.
// Mechanics, dialogue, timing, sound, the DS shell, Sofía's welcome/end cards and input.
// A version only supplies a renderer: R = { id, top:[w,h], bot:[w,h], cards:'warm'|'dither1'|'gray4', objects:{id:{name,verb,kind,fun,risk}},
//   init(api), drawTop(g,t,dt), drawBot(g,t,dt), hit(x,y)->id|null, micRect:[x,y,w,h] }
const $ = id => document.getElementById(id);
export const rnd = (a, b) => a + Math.random() * (b - a);
export const pick1 = a => a[Math.floor(Math.random() * a.length)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const lastPick = {}; export const pickNew = (k, a) => { let v; do v = pick1(a); while (a.length > 1 && v === lastPick[k]); return (lastPick[k] = v); };

/* ========================= SOUND (synthesised, no files) ========================= */
const AC = window.AudioContext || window.webkitAudioContext; let ac = null, master = null, roomBus = null, callBus = null, callLP = null, voiceBus = null, lineG = null;
const LS = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
let soundOn = LS.get('ce.sound') !== '0';
export function audio() {
  if (!ac) {
    ac = new AC(); master = ac.createGain(); master.gain.value = soundOn ? 0.6 : 0; master.connect(ac.destination);
    roomBus = ac.createGain(); roomBus.connect(master);
    callLP = ac.createBiquadFilter(); callLP.type = 'lowpass'; callLP.frequency.value = 12000; callLP.Q.value = 0.4; callLP.connect(master);
    callBus = ac.createGain(); callBus.connect(callLP);
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 300; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3400;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -32; comp.ratio.value = 7; comp.attack.value = 0.003; comp.release.value = 0.12; const mk = ac.createGain(); mk.gain.value = 1.6;
    hp.connect(lp).connect(comp).connect(mk).connect(callBus); voiceBus = hp;
    lineG = ac.createGain(); lineG.gain.value = 0; lineG.connect(callBus);
    ambience();
  }
  if (ac.state === 'suspended') ac.resume();
}
export function setSound(on) { soundOn = on; G.soundOn = on; LS.set('ce.sound', on ? '1' : '0'); if (master) master.gain.setTargetAtTime(on ? 0.6 : 0, ac.currentTime, 0.05); }
export const isSoundOn = () => soundOn;
const NB = {}; function noiseBuf(sec = 1) { const k = Math.ceil(sec * 10); if (NB[k]) return NB[k]; const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * k / 10), ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (NB[k] = b); }
function burst({ dur = 0.08, f = 2000, q = 1, type = 'bandpass', gain = 0.4, at = 0, sweep = 0, bus } = {}) {
  if (!ac) return; const t = ac.currentTime + at, s = ac.createBufferSource(); s.buffer = noiseBuf(dur + 0.05);
  const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (sweep) fl.frequency.exponentialRampToValueAtTime(sweep, t + dur); fl.Q.value = q;
  const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(fl).connect(g).connect(bus || roomBus); s.start(t); s.stop(t + dur + 0.05);
}
function tone({ f = 440, dur = 0.2, gain = 0.2, type = 'sine', at = 0, bus, glide = 0, atk = 0.005 } = {}) {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + atk); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(bus || roomBus); o.start(t); o.stop(t + dur + 0.02);
}
// a version can make the synth sound "8-bit" (square waves) — chip = true
export let CHIP = false; export const setChip = v => { CHIP = v; };
const wav = t => CHIP ? 'square' : t;
export const SFX = {
  pick: () => CHIP ? tone({ f: 660, dur: 0.06, gain: 0.05, type: 'square' }) : burst({ dur: 0.06, f: 900, q: 0.7, gain: 0.25 }),
  put: () => CHIP ? tone({ f: 330, dur: 0.07, gain: 0.05, type: 'square' }) : (burst({ dur: 0.05, f: 260, q: 0.8, type: 'lowpass', gain: 0.6 }), burst({ dur: 0.03, f: 3200, q: 2, gain: 0.08, at: 0.005 })),
  glass: () => { tone({ f: 2630, dur: 0.35, gain: 0.05, type: wav('sine') }); tone({ f: 3910, dur: 0.25, gain: 0.03, type: wav('sine') }); },
  mug: () => { tone({ f: 1180, dur: 0.18, gain: 0.04, type: wav('sine') }); burst({ dur: 0.05, f: 300, type: 'lowpass', gain: 0.5 }); },
  lamp: () => { burst({ dur: 0.012, f: 4200, q: 3, gain: 0.5 }); burst({ dur: 0.02, f: 1800, q: 2, gain: 0.3, at: 0.05 }); },
  tap: () => burst({ dur: 0.035, f: 240 + Math.random() * 60, type: 'lowpass', gain: 0.22 }),
  slurp: () => { for (let i = 0; i < 4; i++) burst({ dur: 0.14, f: 700 + i * 120, q: 4, gain: 0.12, at: 0.2 + i * 0.09, sweep: 2200 }); },
  buzz: () => { if (!ac) return; [0, 0.42].forEach(at => { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(), fl = ac.createBiquadFilter(); o.type = 'square'; o.frequency.value = 150; fl.type = 'lowpass'; fl.frequency.value = 420; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.02); g.gain.setValueAtTime(0.09, t + 0.28); g.gain.linearRampToValueAtTime(0, t + 0.32); o.connect(fl).connect(g).connect(roomBus); o.start(t); o.stop(t + 0.35); }); },
  flip: () => { burst({ dur: 0.05, f: 300, type: 'lowpass', gain: 0.5 }); burst({ dur: 0.02, f: 5000, q: 2, gain: 0.06 }); },
  ui: () => { tone({ f: 1400, dur: 0.05, gain: 0.03, type: wav('sine') }); burst({ dur: 0.018, f: 2600, q: 1.5, gain: 0.08 }); },
  micOn: () => { tone({ f: 880, dur: 0.09, gain: 0.03, type: wav('sine') }); tone({ f: 1175, dur: 0.12, gain: 0.03, at: 0.07, type: wav('sine') }); },
  micOff: () => { tone({ f: 1175, dur: 0.09, gain: 0.03, type: wav('sine') }); tone({ f: 880, dur: 0.12, gain: 0.03, at: 0.07, type: wav('sine') }); },
  admit: () => { tone({ f: 784, dur: 0.5, gain: 0.03, atk: 0.02, type: wav('sine') }); tone({ f: 1046, dur: 0.6, gain: 0.025, at: 0.08, atk: 0.02, type: wav('sine') }); },
  join: () => { tone({ f: 587, dur: 0.35, gain: 0.045, bus: callBus, atk: 0.01, type: wav('sine') }); tone({ f: 880, dur: 0.55, gain: 0.04, at: 0.11, bus: callBus, atk: 0.01, type: wav('sine') }); },
  leave: () => { tone({ f: 880, dur: 0.3, gain: 0.035, bus: callBus, atk: 0.01, type: wav('sine') }); tone({ f: 587, dur: 0.5, gain: 0.03, at: 0.1, bus: callBus, atk: 0.01, type: wav('sine') }); },
  mail: () => { burst({ dur: 0.16, f: 1800, q: 0.8, gain: 0.05, sweep: 600 }); tone({ f: 1318, dur: 0.18, gain: 0.025, at: 0.12, type: wav('sine') }); },
  cal: () => { tone({ f: 988, dur: 0.7, gain: 0.025, atk: 0.003, type: wav('sine') }); tone({ f: 1480, dur: 0.9, gain: 0.018, at: 0.16, atk: 0.003, type: wav('sine') }); },
  warn: () => { tone({ f: 330, dur: 0.22, gain: 0.05, type: wav('triangle'), atk: 0.02 }); tone({ f: 311, dur: 0.3, gain: 0.045, type: wav('triangle'), at: 0.2, atk: 0.02 }); },
  strike: () => { tone({ f: 466, dur: 0.18, gain: 0.04, type: wav('triangle') }); tone({ f: 349, dur: 0.45, gain: 0.045, type: wav('triangle'), at: 0.16 }); },
  fail: () => { tone({ f: 185, dur: 0.9, gain: 0.06, type: wav('triangle'), atk: 0.01 }); tone({ f: 196, dur: 0.9, gain: 0.05, type: wav('triangle'), atk: 0.01 }); burst({ dur: 0.25, f: 140, type: 'lowpass', gain: 0.4 }); },
  disconnect: () => { burst({ dur: 0.05, f: 900, q: 0.6, gain: 0.25 }); tone({ f: 523, dur: 0.22, gain: 0.04, at: 0.05, type: wav('sine') }); tone({ f: 392, dur: 0.3, gain: 0.04, at: 0.22, type: wav('sine') }); tone({ f: 262, dur: 0.7, gain: 0.04, at: 0.42, type: wav('sine') }); },
  glitch: () => burst({ dur: 0.3, f: 3000, q: 0.3, gain: 0.08, bus: callBus }),
  win: () => { [523, 659, 784, 1046].forEach((f, i) => tone({ f, dur: 1.4, gain: 0.028, at: i * 0.11, atk: 0.02, type: wav('sine') })); },
  wake: () => { burst({ dur: 0.25, f: 500, q: 0.6, gain: 0.12, sweep: 2400 }); tone({ f: 220, dur: 0.15, gain: 0.03, glide: 330 }); },
};
const VOWELS = [[730, 1090], [270, 2290], [300, 870], [530, 1840], [570, 840], [440, 1020], [390, 2000]];
function syllable(base, gain = 0.05) {
  if (!ac) return 0.1; const t = ac.currentTime, d = rnd(0.09, 0.17), o = ac.createOscillator(), g = ac.createGain(); o.type = CHIP ? 'square' : 'sawtooth';
  const f0 = base * rnd(0.85, 1.25); o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * rnd(0.85, 1.15), t + d);
  const v = VOWELS[Math.floor(Math.random() * VOWELS.length)], out = ac.createGain(); out.gain.value = CHIP ? 0.5 : 1;
  v.forEach((f, k) => { const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 6; const fg = ac.createGain(); fg.gain.value = k ? 0.6 : 1; o.connect(bp).connect(fg).connect(out); });
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.02); g.gain.setValueAtTime(gain, t + d - 0.03); g.gain.linearRampToValueAtTime(0, t + d);
  out.connect(g).connect(voiceBus); o.start(t); o.stop(t + d + 0.02); return d;
}
let lineOn = false;
function ambience() {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 50; o2.frequency.value = 100; g.gain.value = 0.008; o.connect(g); o2.connect(g); g.connect(roomBus); o.start(); o2.start();
  const n = ac.createBufferSource(); n.buffer = noiseBuf(2); n.loop = true; const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 600; const ng = ac.createGain(); ng.gain.value = 0.014; n.connect(fl).connect(ng).connect(roomBus); n.start();
  setInterval(() => burst({ dur: 0.012, f: 3000, q: 6, gain: 0.014 }), 1000);
  const h = ac.createBufferSource(); h.buffer = noiseBuf(2); h.loop = true; const hf = ac.createBiquadFilter(); hf.type = 'bandpass'; hf.frequency.value = 2400; hf.Q.value = 0.5; const hg = ac.createGain(); hg.gain.value = 0.006; h.connect(hf).connect(hg).connect(lineG); h.start();
  setInterval(() => {
    if (!lineOn) return; const r = Math.random();
    if (r < 0.35) for (let i = 0; i < rnd(4, 9); i++) burst({ dur: 0.02, f: 2500, q: 3, gain: 0.025, at: i * rnd(0.08, 0.16), bus: lineG });
    else if (r < 0.42) burst({ dur: 0.35, f: 700, q: 0.7, gain: 0.05, bus: lineG, sweep: 300 });
    else if (r < 0.46) { burst({ dur: 0.09, f: 500, q: 1, gain: 0.08, bus: lineG }); burst({ dur: 0.12, f: 400, q: 1, gain: 0.06, at: 0.16, bus: lineG }); }
  }, 2100);
}
function setLine(on) { lineOn = on; if (lineG) lineG.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, on ? 0.3 : 0.15); }

/* ========================= CAST, DIALOGUE ========================= */
export const CAST = [
  { name: 'Ramón (anfitrión)', short: 'Ramón', voice: 115, open: true, attention: 0.65, away: 0.15, acts: ['nod', 'nod', 'smile', 'sip'] },
  { name: 'Javi MacBook Pro', short: 'Javi', voice: 140, attention: 0.15, away: 0.55, acts: ['type', 'type', 'yawn', 'look'] },
  { name: 'iPhone de Marta', short: 'Marta', voice: 175, open: true, attention: 0.3, away: 0.5, acts: ['look', 'look', 'smile'], laggy: true },
  { name: 'Pau (externo)', short: 'Pau', voice: 105, attention: 0.85, away: 0.05, acts: ['nod', 'nod', 'nod', 'smile', 'sip'] },
  { name: 'Usuario invitado', short: 'Usuario invitado', voice: 130, nocam: true },
  { name: 'Tú', short: 'Tú', voice: 205, you: true },
];
const SCRIPT = [
  [0, 'Bueno, como os decía, la idea de hoy es alinear. Alinearnos. Como equipo.', 'Bueno, como os decía, la idea de hoy es a línea. A línea nos. Como equipo.'],
  [2, '¿Me oís? Perdonad, que estoy en el coche. Es un segundo.'],
  [0, 'Sí, Marta, te oímos. Más o menos.'],
  [1, 'Perdonad, que se me ha puesto el fondo solo.', 'Perdonad, que se me ha puesto el fondo sol.'],
  [0, 'Vale. Vamos a aterrizar las sinergias del Q3.', 'Vale. Vamos a aterrizar las sin energías del cu tres.'],
  [3, 'Desde cliente nos piden algo más disruptivo. Pero sin pasarse.'],
  [0, 'Disruptivo, pero en la línea. Me encanta. Eso es muy nosotros.'],
  [3, 'Perdón, es el gato. Michi, no. Michi.', 'Perdón, es el gato. Michi, no. Mi chi.'],
  [0, 'Esto lo bajamos a tierra la semana que viene. ¿Vale? Vale.'],
  [4, 'Hola, perdón, ¿se me oye? Soy de la parte de cuentas.', 'Hola, perdón, ¿se me oye? Soy de la parte de cuentos.'],
  [0, 'Te oímos, te oímos. Bienvenido, eh… usuario.'],
  [1, 'Una cosa rápida: ¿el deck es el de ayer o el de anteayer?', 'Una cosa rápida: ¿el dec es el de ayer o el de ante ayer?'],
  [0, 'El de ayer, pero con lo de anteayer. Lo comparto luego.'],
  [2, 'Perdonad, se me ha cortado. ¿Qué me he perdido?'],
  [0, 'Nada, nada. Estábamos poniendo en valor el briefing.', 'Nada, nada. Estábamos poniendo en valor el bri fin.'],
  [3, '¿Lo de la campaña de verano sigue en pie?'],
  [0, 'Sigue en pie, pero en pausa. Es un sí, pero no.'],
  [3, 'Esto todavía está muy en bruto, ¿eh? Que conste.'],
  [0, 'Hay que darle una vuelta. Otra.'],
  [1, 'Cliente lo quiere para ayer.', 'Cliente lo quiere para a ayer.'],
  [0, 'No sé si estamos hablando de lo mismo, Javi.'],
  [2, 'Yo lo veo, pero no lo veo.', 'Yo lo veo, pero no lo velo.'],
  [0, 'Hacemos un sync mañana y lo vemos.', 'Hacemos un sin mañana y lo vemos.'],
  [3, 'Lo del moodboard, ¿lo tiene alguien a mano?'],
  [0, 'Esto lo bajamos luego a un mail. Seguimos.'],
];
const BOSS = {
  sleep: ['¿Sigues ahí? Te veo con los ojos cerrados.', 'Perdona, ¿nos estás escuchando?'],
  busy: ['¿Estás con otra cosa? Te veo mirando hacia abajo.', 'Perdona, ¿te pillo en mal momento?'],
  phone: ['El móvil luego, ¿vale? Que se te ilumina la cara.', '¿Estás con el móvil? Se te ve, eh.'],
  ignore: ['Bueno… seguimos, que vamos justos.', 'Vale. Ya nos dirás algo por mail.'],
};
const QUESTIONS = ['¿Tú cómo lo ves?', '¿Nos estás escuchando?', '¿Sigues ahí?', 'Creo que tienes el micro apagado.', '¿Quieres añadir algo?'];
const YES = { '¿Tú cómo lo ves?': ['Lo veo. Lo veo muy bien.', 'Muy en la línea, sí.'], '¿Nos estás escuchando?': ['Sí, sí. Totalmente.', 'Sí, perdón. Aquí estoy.'], '¿Sigues ahí?': ['Sí, aquí estoy. Perdón, el micro.'], 'Creo que tienes el micro apagado.': ['Ay, sí. Perdón. Ya está.'], '¿Quieres añadir algo?': ['Nada que añadir. Muy claro todo.', 'No, no. Suscribo todo.'] };
const OKS = ['Genial, gracias.', 'Perfecto. Eso es.', 'Vale, lo apunto.', 'Bien. Seguimos.'];
export const HR = [
  { app: 'Correo', t: 'Recursos Humanos', s: 'RRHH quiere hablar contigo.' },
  { app: 'Calendario', t: 'Nueva invitación: reunión de seguimiento.', s: 'Mañana, 9:00 · 30 min' },
  { app: 'Correo', t: 'Recursos Humanos', s: 'Asunto: Sobre tu actitud en la reunión de hoy.' },
  { app: 'Correo', t: 'Ramón', s: 'Tu responsable ha compartido su feedback.' },
  { app: 'Calendario', t: 'Nueva reunión: Catch-up con RRHH', s: 'Viernes, 8:30 · Sala Ítaca' },
  { app: 'Correo', t: 'Recursos Humanos', s: '¿Tienes cinco minutos?' },
  { app: 'Calendario', t: 'Invitación recibida: Conversación informal.', s: 'Hoy, 18:45 · 15 min' },
  { app: 'Calendario', t: 'Reunión individual. Asistencia obligatoria.', s: 'Lunes, 9:00 · Recursos Humanos' },
];
export const MEETING = 210;
export const OBJECTS = {
  mug: { name: 'Café', verb: 'un sorbo te despierta', kind: 'cup' },
  polish: { name: 'Pintaúñas', verb: 'pintarte las uñas', kind: 'grab', fun: 0.085, risk: 0.06 },
  parcel: { name: 'Bolsas de Vinted', verb: 'abrirlas', kind: 'grab', fun: 0.11, risk: 0.07 },
};

/* ========================= GAME STATE ========================= */
export const G = {
  phase: 'welcome', phaseT: 0, T: 0, live: false, callT: 0, startT: 0,
  sleep: 0, boredom: 0, idleS: 0, micro: 0, microIn: 4, asleepT: -1, jolt: 0, nod: 0,
  susp: 0, strikes: 0, calm: 0, watch: 0, watchK: 0, watchNext: 45, ask: null, askNext: 30,
  held: null, drinking: 0, sips: 2, phoneUp: false, phoneBuzz: 0, buzzIn: 28, lampOn: false, mic: false, micOpenT: 0,
  pointer: { x: 0, y: 0, down: false, last: 0 }, hover: null,
  line: 0, lineT: 0, forced: null, quiet: false, voiceGap: 1,
  joined: [false, false, false, false, false, false], P: [], freeze: false, glitch: 0,
  note: null, noteT: 0, toast: null, toastT: 0, hrNext: 40, hrUsed: [], hrAfter: false,
  end: null, stats: {}, hint: {}, warned: {}, sched: [], lobbyAdmitted: false, admitAt: 3,
};
const NOONE = [-1, ''];
export const curLine = () => G.forced || (G.quiet ? NOONE : SCRIPT[G.line]);
const lineDur = s => 3.2 + s.length * 0.065;
function say(who, text, cap) { G.forced = [who, text, cap]; G.lineT = 0; G.voiceGap = 0.3; }
const after = (s, fn) => G.sched.push({ at: G.T + s, fn });
export function note(text, dur = 3.2, warn = false) { G.note = { text, warn }; G.noteT = dur; }
function hintOnce(k, text, dur = 3, warn = false) { if (G.hint[k]) return; G.hint[k] = 1; note(text, dur, warn); }

function newPerson(c) { return { blinkIn: rnd(0.5, 3), blink: 0, blinkT: -1, gazeIn: rnd(0.3, 2), goal: [0, 0], gaze: [0, 0], actIn: rnd(3, 9), act: null, actT: 0, frozen: 0, freezeIn: rnd(22, 40), talk: false, mouth: 0, mood: 'neutral', watch: false }; }

export function reset() {
  Object.assign(G, { live: false, callT: 0, sleep: 0, boredom: 0.05, idleS: 0, micro: 0, microIn: 4, asleepT: -1, jolt: 0, nod: 0, susp: 0, strikes: 0, calm: 0, watch: 0, watchK: 0, watchNext: rnd(38, 52),
    ask: null, askNext: rnd(28, 40), held: null, engage: 0, drinking: 0, sips: 2, phoneUp: false, phoneBuzz: 0, buzzIn: rnd(26, 34), lampOn: false, micOpenT: 0, hover: null,
    line: Math.floor(Math.random() * SCRIPT.length), lineT: 0, forced: null, quiet: false, voiceGap: 1, joined: [false, false, false, false, false, false], freeze: false, glitch: 0,
    note: null, noteT: 0, toast: null, toastT: 0, hrNext: rnd(32, 50), hrUsed: [], hrAfter: false, end: null, stats: { sips: 0, phone: 0, picks: 0, sleeps: 0, mic: 0, answers: 0 }, hint: {}, warned: {}, sched: [] });
  G.mic = false; G.soundOn = soundOn; G.P = CAST.map(newPerson); G.pointer.last = performance.now(); if (R) { G.pointer.x = R.bot[0] * 0.62; G.pointer.y = R.bot[1] * 0.86; } setLine(false);
}

/* ---------- flow ---------- */
let R = null; const API = {};
export function goWelcome() { reset(); G.phase = 'welcome'; G.phaseT = 0; cards('welcome'); }
export function goLobby() { reset(); G.phase = 'lobby'; G.phaseT = 0; G.lobbyAdmitted = false; G.ready = false; G.admitAt = rnd(1.6, 2.4); cards(null); }
function enterCall() {
  G.phase = 'call'; G.phaseT = 0; G.callT = 0; setLine(true); SFX.join();
  [5, 0, 3, 1, 2, 4].forEach((i, k) => after(0.08 + k * 0.17, () => { G.joined[i] = true; }));
  say(0, '…y por eso digo que hay que alinear. Ah, hola, pasa, pasa. Estábamos empezando.');
}
function goLive() { G.live = true; G.startT = G.T; G.pointer.last = performance.now(); }
function clearAsk() { G.ask = null; }
function startKick(reason) {
  clearAsk(); G.phase = 'ending'; G.live = false; G.asleepT = -1; G.micro = 0; G.end = { kind: 'lost', reason, at: G.T - G.startT };
  say(0, 'Te saco un momento de la llamada y luego lo hablamos, ¿vale?');
  after(3.0, () => { G.freeze = true; G.glitch = 1; G.quiet = true; G.forced = null; SFX.glitch(); });
  after(3.5, () => [4, 2, 1, 3, 0, 5].forEach((i, k) => after(k * 0.09, () => { G.joined[i] = false; })));
  after(4.2, () => { SFX.disconnect(); setLine(false); G.toast = null; });
  after(5.0, showEnd);
}
function startWin() {
  clearAsk(); G.phase = 'ending'; G.live = false; G.asleepT = -1; G.micro = 0; G.end = { kind: 'won', at: MEETING }; G.held = null; G.phoneUp = false;
  say(0, 'Bueno, pues lo dejamos aquí. Gracias, equipo.');
  after(3.1, () => say(3, 'Gracias. Hasta luego.'));
  after(4.4, () => say(2, 'Chao, chao.'));
  after(5.0, () => { G.joined[2] = false; SFX.leave(); });
  after(5.5, () => say(1, 'Venga, hasta luego.'));
  after(6.6, () => { G.joined[1] = false; SFX.leave(); });
  after(7.2, () => { G.joined[4] = false; });
  after(7.7, () => { G.joined[3] = false; SFX.leave(); G.quiet = true; G.forced = null; });
  after(8.5, () => { G.joined[0] = false; });
  after(9.0, () => { G.joined[5] = false; SFX.leave(); setLine(false); G.toast = null; });
  after(9.8, () => { SFX.win(); showEnd(); });
}
function strike(reason) {
  if (!G.live) return;
  G.strikes++; G.calm = 5; G.stats.reason = reason; SFX.strike();
  G.held = null; if (G.phoneUp) { G.phoneUp = false; SFX.flip(); }
  if (G.strikes >= 3) { startKick(reason); return; }
  say(0, pickNew('boss' + reason, BOSS[reason]));
  note(G.strikes === 1 ? 'Primer aviso.' : 'Segundo aviso.', 2.6, true);
  if (Math.random() < 0.6) { G.hrNext = Math.min(G.hrNext, rnd(6, 9)); G.hrAfter = true; }
}
function startAsk(d) { const q = pickNew('ask', QUESTIONS); say(0, q); G.ask = { t: 0, dur: 7 - 2 * d, q }; SFX.warn(); }
function endAsk(ok) {
  const q = G.ask.q; G.ask = null;
  if (ok) { G.stats.answers++; say(5, pick1(YES[q])); G.susp = Math.max(0, G.susp - 0.25); after(2.8, () => { if (G.live) say(0, pick1(OKS)); }); }
  else strike('ignore');
}
function hrNotify() {
  let pool = HR.filter(h => !G.hrUsed.includes(h)); if (!pool.length) { G.hrUsed = []; pool = HR; }
  const h = G.hrAfter ? (pool.find(x => x.t === 'Ramón') || pick1(pool)) : pick1(pool); G.hrAfter = false; G.hrUsed.push(h);
  G.toast = h; G.toastT = 5.5; (h.app === 'Correo' ? SFX.mail : SFX.cal)();
}

/* ---------- rules (identical to the 3D version) ---------- */
function rules(dt) {
  if (G.noteT > 0) { G.noteT -= dt; if (G.noteT <= 0) G.note = null; }
  if (G.toastT > 0) { G.toastT -= dt; if (G.toastT <= 0) G.toast = null; }
  if (!G.live) return;
  G.calm = Math.max(0, G.calm - dt);
  // an open object only entertains while you actually use it: each tap is a gesture that lasts a moment
  G.engage = Math.max(0, (G.engage || 0) - dt / 1.8);
  const el = G.T - G.startT, d = Math.min(1, el / MEETING), ease = sstep(0, 25, el), using = G.held && G.engage > 0.05, busy = !!(using || G.drinking);
  const fun = G.drinking ? 0.075 : using ? (OBJECTS[G.held].fun ?? 0.075) : 0;
  G.boredom = clamp(G.boredom + dt * (busy ? -fun : (0.011 + 0.018 * d) * (0.45 + 0.55 * ease)), 0, 1);
  const idle = (performance.now() - G.pointer.last) / 1000;
  if (G.asleepT < 0) {
    if (idle > 4) G.idleS = Math.min(1, G.idleS + dt * (0.12 + 0.08 * d));
    else if (G.idleS > 0) { if (G.idleS > 0.3) { G.jolt = 1; SFX.wake(); } G.idleS = 0; }
  }
  G.sleep = Math.min(1, G.boredom + G.idleS);
  if (G.sleep > 0.55 && G.asleepT < 0) { G.microIn -= dt; if (G.microIn <= 0) { G.micro = 0.55; G.microIn = rnd(2.2, 4.5) * (1.5 - G.sleep); } }
  G.micro = Math.max(0, G.micro - dt);
  if (G.sleep > 0.8 && !G.warned.s) { G.warned.s = 1; note('Te duermes.', 2.4, true); SFX.warn(); }
  if (G.sleep < 0.6) G.warned.s = 0;
  if (G.sleep >= 1 && G.asleepT < 0 && !G.calm) { G.asleepT = 0; SFX.fail(); G.stats.sleeps++; }
  if (G.asleepT >= 0) { G.asleepT += dt; if (G.asleepT > 1.6) { G.asleepT = -1; G.boredom = 0.4; G.idleS = 0; G.sleep = 0.4; G.jolt = 1; SFX.wake(); strike('sleep'); } }
  G.watchNext -= dt; if (G.watchNext <= 0 && !G.ask && el > 20) { G.watch = rnd(6, 10); G.watchNext = rnd(26, 42) * (1.15 - 0.45 * d); note('Ramón está mirando.', 2.4, true); }
  G.watch = Math.max(0, G.watch - dt); G.watchK += ((G.watch > 0 ? 1 : 0) - G.watchK) * Math.min(1, dt * 3);
  G.micOpenT = G.mic ? G.micOpenT + dt : 0;
  const noise = G.mic && !G.ask && curLine()[0] !== 5 ? (busy ? 0.06 : 0.018) : 0;
  const rate = ((G.held && OBJECTS[G.held].kind === 'grab' ? (OBJECTS[G.held].risk ?? 0.05) : 0) + (G.phoneUp ? 0.11 : 0) + noise) * (1 + 1.3 * G.watchK);
  G.susp = rate > 0 ? Math.min(1, G.susp + rate * (1 + 0.9 * d) * dt) : Math.max(0, G.susp - dt * 0.055);
  if (G.susp > 0.75 && !G.warned.x) { G.warned.x = 1; note('Ramón está mirando.', 2.6, true); SFX.warn(); }
  if (G.susp < 0.5) G.warned.x = 0;
  if (G.susp >= 1 && !G.calm) { G.susp = 0.35; strike(G.phoneUp ? 'phone' : 'busy'); }
  if (!G.ask) { G.askNext -= dt; if (G.askNext <= 0 && el > 25 && !G.calm && G.asleepT < 0) { startAsk(d); G.askNext = rnd(30, 46) * (1.15 - 0.4 * d); } }
  else { G.ask.t += dt; if (G.mic) endAsk(true); else if (G.ask.t > G.ask.dur) endAsk(false); }
  if (el > 7 && !G.stats.picks && !G.stats.sips && !G.phoneUp) hintOnce('touch', 'Toca algo.', 2.2);
  if (G.phoneUp) { G.phoneRead = (G.phoneRead || 0) + dt; if (G.phoneRead > 0.1 && G.phoneRead < 0.15) {} } else G.phoneRead = 0;
  G.hrNext -= dt; if (G.hrNext <= 0) { hrNotify(); G.hrNext = rnd(38, 62); }
  G.buzzIn -= dt; if (OBJECTS.phone && G.buzzIn < 0 && !G.phoneUp) { G.phoneBuzz = 0.8; SFX.buzz(); G.buzzIn = rnd(30, 45); } G.phoneBuzz = Math.max(0, G.phoneBuzz - dt);
  if (el >= MEETING && G.phase === 'call') startWin();
}

/* ---------- people: each one has their own rhythm ---------- */
function people(dt) {
  const spk = curLine()[0];
  G.P.forEach((s, i) => {
    const c = CAST[i]; if (c.nocam) { s.talk = spk === i; return; }
    if (G.freeze) return;
    if (c.laggy) { if (s.frozen > 0) s.frozen -= dt; else { s.freezeIn -= dt; if (s.freezeIn <= 0) { s.frozen = rnd(1.2, 2.6); s.freezeIn = rnd(18, 35); } } s.weak = s.frozen > 0 || s.freezeIn < 3; if (s.frozen > 0) return; }
    s.talk = spk === i;
    s.mouthT = (s.mouthT || 0) + dt; if (s.talk) { if (s.mouthT > rnd(0.07, 0.14)) { s.mouthT = 0; s.mouth = s.mouth ? 0 : (Math.random() < 0.35 ? 2 : 1); } } else s.mouth = 0;
    s.blinkIn -= dt; if (s.blinkIn <= 0) { s.blinkT = 0; s.blinkIn = Math.random() < 0.15 ? 0.25 : rnd(2.2, 5); }
    if (s.blinkT >= 0) { s.blinkT += dt; if (s.blinkT > 0.14) s.blinkT = -1; } s.blink = s.blinkT >= 0 ? 1 : 0;
    s.gazeIn -= dt; if (s.gazeIn <= 0) { s.gazeIn = rnd(1, 3.5); const r = Math.random(), a = c.attention ?? 0.5, aw = c.away ?? 0.2; s.goal = r < a ? [0, 0] : r < a + aw ? [Math.random() < 0.6 ? 1 : -1, 0] : [0, 1]; }
    s.watch = i === 0 ? (G.susp > 0.55 || G.watchK > 0.3 || !!G.ask) : i === 3 ? G.susp > 0.8 : false;
    if (s.watch) s.goal = [0, 0];
    s.gaze = s.goal;
    s.actIn -= dt; if (s.actIn <= 0 && c.acts) { s.act = pick1(c.acts); s.actT = 0; s.actIn = rnd(7, 16); }
    if (s.act) { s.actT += dt; if (s.actT > ({ nod: 1.2, smile: 1.9, yawn: 2.2, type: 2.7, look: 1.8, sip: 1.7 }[s.act])) s.act = null; }
    s.mood = s.watch ? 'frown' : s.act === 'smile' ? 'smile' : s.act === 'yawn' ? 'yawn' : s.act === 'type' ? 'down' : s.act === 'look' ? 'away' : 'neutral';
    s.nod = s.act === 'nod' ? Math.sin(s.actT * 8) : 0;
    if (c.you) { s.mood = G.held || G.drinking || G.phoneUp ? 'down' : G.sleep > 0.55 ? 'sleepy' : 'neutral'; s.gaze = G.held || G.phoneUp ? [0, 1] : [0, 0]; if (G.sleep > 0.7 || G.micro > 0) s.blink = 1; }
  });
}

/* ---------- voices and the line ---------- */
function voices(dt) {
  const cl = curLine(), frozenSpk = cl[0] >= 0 && G.P[cl[0]] && G.P[cl[0]].frozen > 0;
  if (cl[0] >= 0) { G.lineT += dt; if (G.lineT > lineDur(cl[1])) { G.lineT = 0; if (G.forced) G.forced = null; else G.line = (G.line + 1) % SCRIPT.length; G.voiceGap = 0.6; } }
  if ((G.phase === 'call' || G.phase === 'ending') && !G.freeze && ac) {
    G.voiceGap -= dt; const c2 = curLine(), who = CAST[c2[0]];
    if (who && who.voice && !frozenSpk && G.voiceGap <= 0 && G.lineT < lineDur(c2[1]) - 0.8) { const d = syllable(who.voice, who.nocam ? 0.035 : 0.05); G.voiceGap = d + (Math.random() < 0.15 ? rnd(0.25, 0.45) : rnd(0.01, 0.05)); }
  }
  if (ac && callLP) { const m = Math.max(G.live ? G.sleep : 0, G.micro > 0 ? 0.8 : 0, G.asleepT >= 0 ? 1 : 0); callLP.frequency.setTargetAtTime(Math.max(260, 12000 * Math.pow(1 - m * 0.92, 2.2)), ac.currentTime, 0.08); }
}

/* ---------- interactions ---------- */
export function setMic(open, quiet) { G.mic = open; if (!quiet) { (open ? SFX.micOn : SFX.micOff)(); if (open) G.stats.mic++; } }
// touching something on the desk opens it full screen; it stays open until «Volver a la mesa»
function pick() {
  if (G.drinking || G.held) return;
  const id = G.hover; if (!id) return; const o = OBJECTS[id];
  if (o.kind === 'lamp') { G.lampOn = !G.lampOn; SFX.lamp(); G.boredom = Math.max(0, G.boredom - 0.04); return; }
  G.held = id; G.engage = 0; SFX.pick();
  if (o.kind === 'phone') { G.phoneUp = true; G.stats.phone++; SFX.flip(); }
  else if (o.kind === 'grab') G.stats.picks++;
}
export function closeObject() { if (!G.held || G.drinking) return; if (G.held === 'phone') { G.phoneUp = false; SFX.flip(); } else SFX.put(); G.held = null; G.engage = 0; }
function useOpen(x, y) {
  if (!G.held) return;
  if (R.backRect && inRect(x, y, R.backRect)) return closeObject();
  if (G.held === 'mug') { if (G.drinking) return; if (G.sips > 0) { G.drinking = 0.0001; SFX.pick(); } return; }
  if (R.openTap && R.openTap(G.held, x, y)) { G.engage = 1; G.idleS = 0; }
}
function drink(dt) {
  if (!G.drinking) return; G.drinking += dt;
  if (G.drinking > 0.7 && !G.slurped) { G.slurped = true; SFX.slurp(); G.sips--; G.stats.sips++; const temp = 1 - Math.min(1, (G.T - G.startT) / MEETING); G.boredom = Math.max(0, G.boredom - 0.45 * (0.4 + temp * 0.6)); G.idleS = 0; }
  if (G.drinking > 2.1) { G.drinking = 0; G.slurped = false; SFX.mug(); }
}

/* ========================= SHELL: DS, screens, cards ========================= */
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export { fmt };
const dur = s => { s = Math.floor(s); const m = Math.floor(s / 60), r = s % 60; return m ? (r ? `${m} min ${r} s` : `${m} min`) : `${r} s`; };
const WHY = { sleep: 'Te has dormido', busy: 'Estabas a otra cosa', phone: 'El móvil', ignore: 'No contestaste a Ramón' };
const BEST_KEY = () => 'ce.best.' + R.id;
let topC, botC, tg, bg;

function shell() {
  document.body.insertAdjacentHTML('beforeend', `
  <main class="stage">
    <a class="back" id="backLink" href="/" target="_top">← Volver</a>
    <div class="ds" id="ds">
      <picture><source media="(max-width: 560px) and (pointer: coarse)" srcset="/assets/img/ds-v-m.webp?v=2"><img class="shell" src="${new URL('../ds.webp', import.meta.url)}" alt="" draggable="false"></picture>
      <div class="scr top" id="topScr"><canvas id="topC" class="px"></canvas><canvas id="topT" class="tx"></canvas>
        <section class="card cTop" id="wTop"><div class="cbg"></div><h1 class="cv">¿tienes<br>unos<br>minut<span class="clk">o</span>s?</h1><div class="tag cv"><span>[</span><span id="tagTx">minijuego</span><span>]</span></div></section>
      </div>
      <div class="scr bot" id="botScr"><canvas id="botC" class="px"></canvas><canvas id="botT" class="tx"></canvas>
        <section class="card cBot" id="wBot"><div class="cbg"></div>
          <div class="copy cv" id="copy"><p><span>Cinco tienen algo que decir.</span><span>Tú, algo que disimular.</span></p><p><span>Tres avisos y fuera.</span></p></div>
          <div class="meta" id="meta"></div>
          <button class="join cv wait" id="joinBtn"><span id="joinTx">Unirse a la reunión</span></button>
          <a class="toPf" id="toPf" href="/" target="_top">Volver al portfolio</a>
        </section>
      </div>
      <img class="stylus" id="stylus" src="${new URL('../stylus-real.webp', import.meta.url)}" alt="" aria-hidden="true" draggable="false">
    </div>
  </main>`);
  if (window.top !== window || window.CE_SHARE) $('backLink').style.visibility = 'hidden';
  if (window.CE_SHARE) $('toPf').style.display = 'none';
  topC = $('topC'); botC = $('botC'); [topC.width, topC.height] = R.top; [botC.width, botC.height] = R.bot;
  tg = topC.getContext('2d'); bg = botC.getContext('2d');
  [[tg, 'topT', R.top], [bg, 'botT', R.bot]].forEach(([g, id, res]) => { const c = $(id); c.width = res[0] * TK; c.height = res[1] * TK; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3'; textLayer(g, c); }); tg.imageSmoothingEnabled = bg.imageSmoothingEnabled = false;
  paintCardBackgrounds();
}
// Sofía's gradient, sampled from her PSD; re-rendered per version (smooth, 1-bit dither, or 4 greys)
const GRAD_T = [[0, '#f3f5af'], [.055, '#f4eea1'], [.11, '#f5e390'], [.185, '#f7d47c'], [.28, '#fbbc66'], [.37, '#fda653'], [.46, '#fd8c3f'], [.52, '#fd792f'], [.555, '#fe6b24'], [.6, '#ef551d'], [.65, '#d0461e'], [.705, '#a4351e'], [.76, '#782518'], [.835, '#48120d'], [.91, '#2d0704'], [1, '#200201']];
const GRAD_B = [[0, '#e3e6a6'], [.06, '#f6ec9e'], [.155, '#f8d981'], [.25, '#fbc36c'], [.34, '#fdac58'], [.435, '#fd9545'], [.525, '#fe752d'], [.57, '#fd5f1c'], [.615, '#e44f1e'], [.66, '#c3411f'], [.72, '#942f1c'], [.8, '#571812'], [.9, '#2f0805'], [1, '#200201']];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
function lumAt(stops, y) { let a = stops[0], b = stops[stops.length - 1]; for (let i = 0; i < stops.length - 1; i++) if (y >= stops[i][0] && y <= stops[i + 1][0]) { a = stops[i]; b = stops[i + 1]; break; }
  const k = (y - a[0]) / Math.max(1e-6, b[0] - a[0]); const h = s => [1, 3, 5].map(j => parseInt(s.substr(j, 2), 16)); const A = h(a[1]), B = h(b[1]); return A.map((v, i) => v + (B[i] - v) * k); }
function gradientImage(stops, w, h, mode, pal) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) { const col = lumAt(stops, y / (h - 1)), L0 = (0.299 * col[0] + 0.587 * col[1] + 0.114 * col[2]) / 255, L = mode === 'dither1' ? sstep(0.05, 0.3, L0) : sstep(-0.12, 0.8, L0);   // paper stays clean where the type sits
    for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, t = BAYER[(y & 3) * 4 + (x & 3)]; let out;
      if (mode === 'dither1') out = L > t ? pal[1] : pal[0];
      else { const n = pal.length - 1; out = pal[Math.min(n, Math.floor(L * (n + 0.999)))]; }      // flat bands, no dither: a handheld's gradient
      d[o] = out[0]; d[o + 1] = out[1]; d[o + 2] = out[2]; d[o + 3] = 255; } }
  g.putImageData(im, 0, 0); return c.toDataURL();
}
function paintCardBackgrounds() {
  const mode = R.cards, set = (id, stops, w, h) => { const el = document.querySelector(`#${id} .cbg`); if (mode === 'warm') el.style.background = `linear-gradient(180deg, ${stops.map(([p, c]) => `${c} ${p * 100}%`).join(',')})`; else { el.style.backgroundImage = `url(${gradientImage(stops, w, h, mode, R.cardPalette)})`; el.classList.add('pxbg'); } };
  document.documentElement.dataset.cards = mode;
  set('wTop', GRAD_T, R.top[0], R.top[1]); set('wBot', GRAD_B, R.bot[0], R.bot[1]);
}
function cards(which) {
  const on = which === 'welcome' || which === 'end'; $('wTop').classList.toggle('on', on); $('wBot').classList.toggle('on', on);
  document.documentElement.dataset.screen = which || 'game';
}
function showEnd() {
  if (G.phase === 'end') return; G.phase = 'end'; G.freeze = false; G.glitch = 0;
  const won = G.end.kind === 'won', secs = won ? MEETING : Math.min(MEETING, Math.floor(G.end.at)), best = +(LS.get(BEST_KEY()) || 0), isBest = secs > best;
  if (isBest) LS.set(BEST_KEY(), secs);
  document.documentElement.dataset.end = won ? 'won' : 'lost';
  document.querySelector('#wTop h1').innerHTML = won ? 'Has<br>sobrevivido<br>a la reunión.' : 'Te han sacado<br>de la<br>llamada.';
  $('tagTx').textContent = won ? 'reunión finalizada' : 'desconectado';
  $('copy').innerHTML = won ? '<p class="one"><span>Mañana</span><span>tienes otra.</span></p>' : `<p class="nat"><span>Has aguantado ${dur(secs)}</span><span>de ${dur(MEETING)}.</span></p>`;
  const bits = [`Récord <b>${fmt(Math.max(best, secs))}</b>`];
  if (!won && G.end.reason) bits.unshift(`<b>${WHY[G.end.reason]}</b>`);
  $('meta').innerHTML = bits.map(b => `<span>${b}</span>`).join('');
  $('joinTx').textContent = won ? 'Volver a jugar' : 'Volver a entrar';
  cards('end');
}

/* ---------- input ---------- */
function toLogical(e, canvas, res) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * res[0], (e.clientY - r.top) / r.height * res[1]]; }
const inRect = (x, y, r) => r && x >= r[0] && y >= r[1] && x <= r[0] + r[2] && y <= r[1] + r[3];
function input() {
  const stylus = $('stylus'), ds = $('ds'), scr = $('botScr');
  botC.addEventListener('pointermove', e => { const [x, y] = toLogical(e, botC, R.bot); G.pointer.x = x; G.pointer.y = y; G.pointer.last = performance.now(); });
  botC.addEventListener('pointerdown', e => {
    e.preventDefault(); audio(); const [x, y] = toLogical(e, botC, R.bot); G.pointer.x = x; G.pointer.y = y; G.pointer.last = performance.now(); G.pointer.down = true;
    if ((G.phase === 'call' || G.phase === 'ending') && inRect(x, y, R.micRect)) { setMic(!G.mic); return; }
    if (G.phase === 'lobby' && !G.ready) { G.ready = true; SFX.ui(); return; }
    if (G.live) { if (G.held) useOpen(x, y); else { G.hover = R.hit(x, y); pick(); } }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => botC.addEventListener(ev, () => { G.pointer.down = false; }));
  topC.addEventListener('pointerdown', e => { const [x, y] = toLogical(e, topC, R.top); if (R.soundRect && inRect(x, y, R.soundRect) && G.phase !== 'welcome' && G.phase !== 'end') { audio(); setSound(!soundOn); } });
  document.addEventListener('pointermove', e => {
    const r = scr.getBoundingClientRect(), over = e.pointerType === 'mouse' && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    stylus.classList.toggle('on', over); if (over) { const d = ds.getBoundingClientRect(); stylus.style.left = (e.clientX - d.left) + 'px'; stylus.style.top = (e.clientY - d.top) + 'px'; }
  });
  document.addEventListener('pointerdown', () => stylus.classList.add('down')); document.addEventListener('pointerup', () => stylus.classList.remove('down'));
  $('joinBtn').addEventListener('click', () => { audio(); SFX.ui(); goLobby(); });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && (G.phase === 'welcome' || G.phase === 'end')) { audio(); goLobby(); } else if (e.key === 'Enter' && G.phase === 'lobby') G.ready = true; if ((e.key === 'm' || e.key === 'M') && G.live) { audio(); setMic(!G.mic); } if ((e.key === 'Escape' || e.key === 'Backspace') && G.live) closeObject(); });
}

/* ========================= LOOP ========================= */
function frame(dt) {
  G.T += dt; G.phaseT += dt;
  for (let i = G.sched.length - 1; i >= 0; i--) if (G.sched[i].at <= G.T) { const f = G.sched[i].fn; G.sched.splice(i, 1); f(); }
  if (G.phase === 'lobby') { if (!G.ready) G.phaseT = 0; if (G.phaseT > G.admitAt && !G.lobbyAdmitted) { G.lobbyAdmitted = true; SFX.admit(); } if (G.phaseT > G.admitAt + 1.4) { G.phase = 'connect'; G.phaseT = 0; } }
  else if (G.phase === 'connect') { if (G.phaseT > 1.1) enterCall(); }
  else if (G.phase === 'call') { G.callT += dt; if (!G.live && G.callT > 4.5) goLive(); }
  if (G.phase === 'call' || G.phase === 'ending') G.callT = G.phase === 'call' ? G.callT : G.callT + dt;
  rules(dt); people(dt); voices(dt); drink(dt);
  G.jolt = Math.max(0, G.jolt - dt * 2.5); G.glitch = Math.max(0, G.glitch - dt * 0.8);
  G.nod = G.live && G.sleep > 0.3 ? Math.max(0, Math.sin(G.T * (0.6 + G.sleep * 0.4))) ** 6 * G.sleep : 0;
  G.hover = G.live && !G.held && !G.drinking ? R.hit(G.pointer.x, G.pointer.y) : null;
  clearText(tg); clearText(bg); R.drawTop(tg, G.T, dt); R.drawBot(bg, G.T, dt);
}
let clockLast = performance.now();
function loop() { const now = performance.now(), dt = Math.min(0.05, (now - clockLast) / 1000); clockLast = now; frame(dt); requestAnimationFrame(loop); }

export async function boot(renderer) {
  R = renderer; shell(); input(); reset();
  await document.fonts.load('40px Coolvetica').catch(() => {});
  await R.init(API);
  goWelcome(); $('joinBtn').classList.remove('wait'); loop();
  window._dbg = { G, step: (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) frame(dt); }, goLobby, strike, startWin, get state() { return { phase: G.phase, live: G.live, sleepV: G.sleep, susp: G.susp, strikes: G.strikes, T: G.T, startT: G.startT, endKind: G.end && G.end.kind, ask: G.ask && G.ask.q, watch: G.watch, askNext: G.askNext, cap: curLine()[1], noteTx: G.note ? G.note.text : '' }; }, setMic: v => setMic(v), set: (k, v) => { G[k] = v; }, use: id => { if (!G.live) return; G.hover = id; pick(); }, drop: () => closeObject(), ready: () => { G.ready = true; }, act: () => { if (!G.held) return; const r = R.openRect; useOpen(r[0] + r[2] * (0.35 + Math.random() * 0.4), r[1] + r[3] * (0.3 + Math.random() * 0.4)); } };
}

/* ========================= PIXEL HELPERS shared by the pixel renderers ========================= */
let FONT = null;
export async function loadFont() { FONT = await (await fetch(new URL('./font.json', import.meta.url))).json(); return FONT; }
// Text is set in Coolvetica on a sharp layer above each pixel canvas (legible at DS size);
// canvases without a layer (scratch canvases) fall back to the bitmap font.
const TK = 4, TSIZE = 9.5, TBASE = 7;
const OVL = new Map(); let measureG = null;
export function textLayer(g, layer) { const o = layer.getContext('2d'); o.textBaseline = 'alphabetic'; OVL.set(g, o); }
export function clearText(g, x = 0, y = 0, w = 1e4, h = 1e4) { const o = OVL.get(g); if (o) o.clearRect(x * TK, y * TK, w * TK, h * TK); }
export function textW(s) {
  if (OVL.size) { if (!measureG) measureG = document.createElement('canvas').getContext('2d'); measureG.font = `${TSIZE * TK}px Coolvetica`; return Math.ceil(measureG.measureText(s).width / TK); }
  let w = 0; for (const ch of s) { const g = FONT.glyphs[ch] || FONT.glyphs['?']; w += g[0] + 1; } return Math.max(0, w - 1); }
// draws crisp 1-px bitmap text; color is a css colour. align: 'left'|'center'|'right'
export function text(g, s, x, y, color, align = 'left') {
  const o = OVL.get(g);
  if (o) { o.font = `${TSIZE * TK}px Coolvetica`; o.fillStyle = color; o.textAlign = align; o.fillText(s, Math.round(x * TK), Math.round((y + TBASE) * TK)); return; }
  if (align === 'center') x -= Math.round(textW(s) / 2); else if (align === 'right') x -= textW(s);
  g.fillStyle = color; x = Math.round(x); y = Math.round(y) - FONT.base;
  for (const ch of s) { const [w, rows] = FONT.glyphs[ch] || FONT.glyphs['?']; for (let r = 0; r < rows.length; r++) { const m = rows[r]; if (!m) continue; for (let b = 0; b < w; b++) if (m >> b & 1) g.fillRect(x + b, y + r, 1, 1); } x += w + 1; }
}
export function wrap(s, maxW) { const out = []; let cur = ''; for (const wd of s.split(' ')) { const t = cur ? cur + ' ' + wd : wd; if (textW(t) > maxW && cur) { out.push(cur); cur = wd; } else cur = t; } if (cur) out.push(cur); return out; }
export const FONT_H = () => FONT.h;
// ordered dither fill (k = 0..1 density) in one colour
export function ditherRect(g, x, y, w, h, k, color) { g.fillStyle = color; for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) if (k > BAYER[((y + yy) & 3) * 4 + ((x + xx) & 3)]) g.fillRect(x + xx, y + yy, 1, 1); }
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
// sprite sheets baked by the art pipeline: {image, frames:{name:[x,y,w,h,ox,oy]}}
export async function loadSheet(base) { const meta = await (await fetch(base + '.json')).json(); const img = new Image(); img.src = base + '.png'; await img.decode(); return { img, f: meta.frames }; }
export function spr(g, S, name, x, y, flip = false) { const f = S.f[name]; if (!f) return; const [sx, sy, w, h, ox = 0, oy = 0] = f; x = Math.round(x - ox); y = Math.round(y - oy);
  if (!flip) g.drawImage(S.img, sx, sy, w, h, x, y, w, h); else { g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(S.img, sx, sy, w, h, 0, 0, w, h); g.restore(); } }
