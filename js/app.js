// The Avenue — page logic: lock, map, pan/zoom, editing, directory.
import { SUBDIVISIONS, HOMES } from './homes.js?v=14';
import { ICONS, ICON_NAMES, LOGOS } from './icons.js?v=14';
import { ART } from './art.js?v=14';
import { drawScene, esc, isLight } from './scene.js?v=14';
import { locate, savedPlace, weather, season, sky as skyState, LABEL } from './env.js?v=14';
import { createSky } from './fx.js?v=14';
import { holidayOn } from './holidays.js?v=14';

const $ = id => document.getElementById(id);
const body = document.body, svg = $('map'), world = $('world');
const LOCAL = 'avenue.v1.local', LOCK = 'avenue.v1.lock', SKY = 'avenue.v2.sky', OPEN = 'avenue.v1.open';
const SWATCHES = ['#c8ff3d', '#2e8fe0', '#ff4d2e', '#ff9a3c', '#e9c77b', '#8b5cf6', '#ec4899', '#14b8a6', '#f4f1ea', '#2b2f36'];

/* ---------------- data: shared list + this device's changes ---------------- */
function readLocal() { try { return JSON.parse(localStorage.getItem(LOCAL)) || {}; } catch { return {}; } }
let local = Object.assign({ homes: {}, removed: [], subs: {}, subRemoved: [] }, readLocal());
// Eyeline Live moved out of The Hideaway. A device that had edited it would keep the old address, so move it once.
if (!local.moved1) {
  if (local.homes['eyeline-live']?.sub === 'personal') local.homes['eyeline-live'].sub = 'commons';
  local.moved1 = true; localStorage.setItem(LOCAL, JSON.stringify(local));
}
const saveLocal = () => localStorage.setItem(LOCAL, JSON.stringify(local));
function subs() {
  const base = SUBDIVISIONS.filter(s => !local.subRemoved.includes(s.id)).map(s => ({ ...s, ...(local.subs[s.id] || {}) }));
  const extra = Object.values(local.subs).filter(s => !SUBDIVISIONS.some(b => b.id === s.id) && !local.subRemoved.includes(s.id));
  return [...base, ...extra];
}
function homes() {
  const live = new Set(subs().map(s => s.id));
  const base = HOMES.filter(h => !local.removed.includes(h.id)).map(h => ({ ...h, ...(local.homes[h.id] || {}) }));
  const extra = Object.values(local.homes).filter(h => !HOMES.some(b => b.id === h.id) && !local.removed.includes(h.id));
  return [...base, ...extra].filter(h => live.has(h.sub));
}
const slug = s => (s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x') + '-' + Math.random().toString(36).slice(2, 6);

/* ---------------- living sky: time, weather, season, holidays ---------------- */
const Q = new URLSearchParams(location.search);            // preview: ?hour=18.5&wx=rain&season=winter&snow=1&decor=newyear
const WXI = {
  clear: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
  moon: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
  partly: '<path d="M8 4.5v1.3M3.5 9H4.8M4.8 5.8l.9.9M11.2 5.8l-.9.9"/><path d="M5.6 11.3A3.2 3.2 0 0110.9 7.6"/><path d="M8 19h9a3.5 3.5 0 000-7 5 5 0 00-9.6 1.6A2.7 2.7 0 008 19z"/>',
  overcast: '<path d="M7 19h10a4 4 0 000-8 5.5 5.5 0 00-10.6 1.8A3.1 3.1 0 007 19z"/>',
  fog: '<path d="M4 9h16M3 13h18M5 17h14"/>',
  drizzle: '<path d="M7 15h10a3.6 3.6 0 000-7.2 5 5 0 00-9.6 1.6A2.8 2.8 0 007 15z"/><path d="M9 18l-.6 1.5M13 18l-.6 1.5M17 18l-.6 1.5"/>',
  rain: '<path d="M7 14h10a3.6 3.6 0 000-7.2 5 5 0 00-9.6 1.6A2.8 2.8 0 007 14z"/><path d="M8.5 17l-1.2 3M12.5 17l-1.2 3M16.5 17l-1.2 3"/>',
  snow: '<path d="M7 14h10a3.6 3.6 0 000-7.2 5 5 0 00-9.6 1.6A2.8 2.8 0 007 14z"/><circle cx="8.5" cy="18" r=".9"/><circle cx="12" cy="20" r=".9"/><circle cx="15.5" cy="18" r=".9"/>',
  storm: '<path d="M7 13.5h10a3.6 3.6 0 000-7.2 5 5 0 00-9.6 1.6A2.8 2.8 0 007 13.5z"/><path d="M12.5 15l-2 3.5h3l-2 3.5"/>',
};
const sky = createSky($('sky'));
let place = savedPlace() || { lat: 33.236, lon: -96.801, name: 'Prosper, TX', fallback: true };
let wx = null, envState = null, envKey = '', skyMode = localStorage.getItem(SKY) || 'live';
if (!['live', 'day', 'night'].includes(skyMode)) skyMode = 'live';

function now() {
  const d = new Date();
  if (Q.has('hour')) { const h = +Q.get('hour'); d.setHours(Math.floor(h), Math.round((h % 1) * 60), 0, 0); }
  return d;
}
function fakeWx() {
  const map = { clear: 0, partly: 2, overcast: 3, fog: 45, drizzle: 53, rain: 63, snow: 73, storm: 95 };
  return Q.has('wx') ? { ...(wx || {}), code: map[Q.get('wx')] ?? 0, cloud: Q.get('wx') === 'clear' ? 0 : 90, temp: wx?.temp ?? 41, wind: 8 } : wx;
}
function updateEnv() {
  const d = now(), w = fakeWx();
  const st = skyState(d, w, skyMode);
  let { season: se, snow } = season(d, place.lat, w);
  if (Q.has('season')) se = Q.get('season');
  if (Q.has('snow')) snow = Q.get('snow') === '1';
  const hol = Q.has('decor') ? { id: Q.get('decor'), name: Q.get('decor'), decor: Q.get('decor'), year: d.getMonth() >= 10 ? d.getFullYear() + 1 : d.getFullYear() } : holidayOn(d);
  const night = st.lights > 0.5;
  const fireworks = hol?.decor === 'newyear' && night && (d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 7) || Q.has('decor'));
  const santa = hol?.decor === 'christmas' && night;
  envState = { ...st, season: se, snow, holiday: hol, wind: w?.wind || 0, temp: w?.temp, fireworks, santa, xmas: hol?.decor === 'christmas' };
  // body look
  const root = document.documentElement.style;
  root.setProperty('--sky0', st.sky[0]); root.setProperty('--sky1', st.sky[1]); root.setProperty('--sky2', st.sky[2]);
  body.classList.toggle('t-night', night); body.classList.toggle('t-day', !night); body.classList.remove('t-dusk', 't-dark');
  for (const c of ['s-winter', 's-spring', 's-summer', 's-fall', 's-snow']) body.classList.remove(c);
  body.classList.add('s-' + se); if (snow) body.classList.add('s-snow');
  applyLight();
  sky.set(envState);
  // chip
  const icon = st.kind === 'clear' ? (night ? 'moon' : 'clear') : st.kind === 'partly' && night ? 'overcast' : st.kind;
  $('wxIcon').innerHTML = WXI[icon] || WXI.clear;
  $('wxTemp').textContent = envState.temp != null ? Math.round(envState.temp) + '°' : '--°';
  const h = d.getHours();
  $('hello').textContent = (hol && hol.decor === 'christmas' && d.getMonth() === 11 && d.getDate() === 25 ? 'Merry Christmas' : hol && hol.decor === 'newyear' && d.getMonth() === 0 && d.getDate() === 1 ? 'Happy New Year' : h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening') + ', Avy';
  // redraw the land only when the season, snow or decor changes
  const key = [se, snow, hol?.decor || '', hol?.year || ''].join('|');
  if (key !== envKey) { envKey = key; if (scene) render(); }
  if (!$('wxPop').hidden) fillWx();
}
function applyLight() {
  const tint = svg.querySelector('.tint'), lights = svg.querySelector('.lights');
  if (!tint || !envState) return;
  tint.style.fill = envState.tint; tint.style.opacity = envState.a.toFixed(3);
  lights.style.opacity = Math.max(envState.lights, envState.holiday ? 0.35 : 0).toFixed(3);
}
async function refreshWeather(ask = false) {
  if (ask) place = await locate({ ask: true });
  try { wx = await weather(place); } catch { /* offline: keep the clock-only sky */ }
  updateEnv();
}
const fmtT = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
function fillWx() {
  const e = envState || {}, hol = e.holiday;
  $('wxPop').innerHTML = `<div class="big"><b>${e.temp != null ? Math.round(e.temp) + '°' : '--°'}</b><span>${esc(LABEL[e.kind] || 'Clear')}</span></div>
    <div class="row"><span>Place</span><span>${esc(place.fallback ? 'Prosper, TX' : place.name)}</span></div>
    <div class="row"><span>Season</span><span>${esc((e.snow ? 'Snowy ' : '') + (e.season || ''))}</span></div>
    <div class="row"><span>Sunrise · Sunset</span><span>${e.sunrise ? fmtT(e.sunrise) + ' · ' + fmtT(e.sunset) : '--'}</span></div>
    ${hol ? `<div class="row"><span>Decor</span><span>${esc(hol.name)}</span></div>` : ''}
    <div class="seg" style="margin-top:12px">${['live', 'day', 'night'].map(m => `<button type="button" data-sky="${m}" class="${skyMode === m ? 'on' : ''}">${m === 'live' ? 'Live' : m === 'day' ? 'Day' : 'Night'}</button>`).join('')}</div>
    <button type="button" id="wxLoc">${place.fallback ? 'Use my location' : 'Update my location'}</button>
    <p class="note">${wx ? 'Weather from Open-Meteo.' : "Couldn't reach the weather service, so it's showing the time of day only."} Your location stays on this device.</p>`;
  $('wxPop').querySelectorAll('[data-sky]').forEach(b => b.onclick = () => { skyMode = b.dataset.sky; localStorage.setItem(SKY, skyMode); updateEnv(); });
  $('wxLoc').onclick = () => { $('wxLoc').textContent = 'Finding you…'; refreshWeather(true); };
}
$('btnWx').onclick = () => { const p = $('wxPop'); p.hidden = !p.hidden; if (!p.hidden) fillWx(); };
setInterval(updateEnv, 60 * 1000);
setInterval(() => refreshWeather(false), 15 * 60 * 1000);

/* ---------------- map + pan/zoom ---------------- */
let scene = null, vb = null, gateOpen = false;

/* ---------------- private labels ----------------
   Names of personal places (schools, streets, a subdivision) never live in this
   public code. They arrive once per device in a private setup link (#k=...),
   are encrypted with a key made from the passcode, and kept only on the device. */
const PRIV = 'avenue.v1.private', PK = 'avenue.v1.pk';
let priv = {}, pendingPriv = null, privKey = null;
if (location.hash.startsWith('#k=')) {
  try { pendingPriv = JSON.parse(decodeURIComponent(escape(atob(location.hash.slice(3).replace(/-/g, '+').replace(/_/g, '/'))))); } catch { pendingPriv = null; }
  history.replaceState(null, '', location.pathname + location.search);
}
async function privKeyFrom(pass, saltB64) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(saltB64), iterations: 210000 }, base, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}
async function openPriv() {
  if (!privKey) { const raw = sessionStorage.getItem(PK); if (raw) privKey = await crypto.subtle.importKey('raw', unb64(raw), 'AES-GCM', true, ['encrypt', 'decrypt']); }
  if (!privKey) return;
  if (pendingPriv && typeof pendingPriv === 'object') {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, privKey, new TextEncoder().encode(JSON.stringify(pendingPriv)));
    localStorage.setItem(PRIV, JSON.stringify({ iv: b64(iv), c: b64(c) }));
    priv = pendingPriv; pendingPriv = null; render(); toast('Your private labels are saved on this device');
    return;
  }
  try {
    const st = JSON.parse(localStorage.getItem(PRIV) || 'null'); if (!st) return;
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(st.iv) }, privKey, unb64(st.c));
    priv = JSON.parse(new TextDecoder().decode(pt)); render();
  } catch { priv = {}; }
}
function render(keepView = true) {
  const shut = !gateOpen;
  const e = envState || {};
  scene = drawScene(shut ? [] : subs(), shut ? [] : homes(), { season: e.season, snow: e.snow, decor: e.holiday?.decor, year: e.holiday?.year, priv: shut ? {} : priv });
  svg.innerHTML = scene.svg;
  if (!keepView || !vb) vb = fitTo(home());
  setVB(vb);
  applyLight();
  renderDir();
}
function aspect() { return world.clientWidth / Math.max(1, world.clientHeight); }
function fitTo([x, y, w, h]) {
  // leave room for the top bar
  const pad = 1 + 90 / Math.max(300, world.clientHeight);
  h *= pad; y -= h * (pad - 1) / pad * 0.8;
  const a = aspect();
  if (w / h > a) { const nh = w / a; y -= (nh - h) / 2; h = nh; } else { const nw = h * a; x -= (nw - w) / 2; w = nw; }
  return [x, y, w, h];
}
function setVB(v) {
  // free panning, but the centre of the screen stays on the map, and you can't
  // zoom out past the whole map (Dallas is its southern edge)
  const { X0, X1, Y0, Y1, TW, TH } = scene.world, a = aspect();
  let [x, y, w, h] = v;
  const fullW = (X1 - X0 + Y1 - Y0) * TW / 2;
  w = Math.min(Math.max(w, 220), fullW * 0.62); h = w / a;
  const cx = x + w / 2, cy = y + h / 2;
  let tx = cx / TW + cy / TH, ty = cy / TH - cx / TW;          // screen -> map
  tx = Math.min(Math.max(tx, X0 + 4), X1 - 4); ty = Math.min(Math.max(ty, Y0 + 4), Y1 - 6);
  const sx = (tx - ty) * TW / 2, sy = (tx + ty) * TH / 2;      // map -> screen
  vb = [sx - w / 2, sy - h / 2, w, h];
  svg.setAttribute('viewBox', vb.map(n => n.toFixed(1)).join(' '));
}
function zoomAt(f, cx = world.clientWidth / 2, cy = world.clientHeight / 2) {
  const [x, y, w, h] = vb, k = w / world.clientWidth;
  const px = x + cx * k, py = y + cy * k, nw = w / f, nh = h / f;
  setVB([px - (px - x) / f, py - (py - y) / f, nw, nh]);
}
$('zIn').onclick = () => zoomAt(1.3); $('zOut').onclick = () => zoomAt(1 / 1.3); $('zFit').onclick = () => setVB(fitTo(home()));
function home() { return aspect() < 0.9 ? scene.core : scene.focus; }
addEventListener('resize', () => { if (scene) setVB(vb); });
// scroll forward zooms in, scroll back zooms out (Avy's preference); a trackpad pinch works the usual way
world.addEventListener('wheel', e => { e.preventDefault(); zoomAt(Math.exp(e.ctrlKey ? -e.deltaY * 0.01 : e.deltaY * 0.0015), e.clientX, e.clientY); }, { passive: false });

const ptrs = new Map(); let dragged = false, start = null, pinch = null;
world.addEventListener('dragstart', e => e.preventDefault());
world.addEventListener('pointerdown', e => {
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 1) { dragged = false; start = { x: e.clientX, y: e.clientY, vb: [...vb] }; }
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), vb: [...vb] }; }
});
world.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2 && pinch) {
    const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
    vb = [...pinch.vb]; zoomAt(d / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2); dragged = true; return;
  }
  if (!start) return;
  const dx = e.clientX - start.x, dy = e.clientY - start.y;
  if (!dragged && Math.hypot(dx, dy) < 6) return;
  if (!dragged) { dragged = true; world.classList.add('panning'); try { world.setPointerCapture(e.pointerId); } catch {} }
  const k = start.vb[2] / world.clientWidth;
  setVB([start.vb[0] - dx * k, start.vb[1] - dy * k, start.vb[2], start.vb[3]]);
});
const endPtr = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size) { start = null; world.classList.remove('panning'); } };
world.addEventListener('pointerup', endPtr); world.addEventListener('pointercancel', endPtr);
// a drag should never open a home
world.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);

/* ---------------- hover + clicks on the map ---------------- */
const peek = $('peek');
// the enclave's gates open while you're on one of its homes
const openEnclave = h => svg.classList.toggle('enclave-open', !!h && subs().some(s => s.id === h.sub && s.place === 'enclave'));
function hostOf(u) { try { return new URL(u).host + new URL(u).pathname.replace(/\/$/, ''); } catch { return u; } }
svg.addEventListener('pointerover', e => {
  const a = e.target.closest('[data-id]'); if (!a) return;
  const id = a.dataset.id; svg.querySelectorAll(`[data-id="${CSS.escape(id)}"]`).forEach(n => n.classList.add('hot'));
  const h = homes().find(x => x.id === id); if (!h) return;
  openEnclave(h);
  if (e.pointerType !== 'mouse') return;
  peek.innerHTML = `<b>${esc(h.name)}</b>${h.tagline ? `<div class="t">${esc(h.tagline)}</div>` : ''}<div class="u">${body.classList.contains('editing') ? 'Tap to edit' : 'Opens in a new tab ↗'}</div>`;
  peek.hidden = false;
});
svg.addEventListener('pointerout', e => {
  const a = e.target.closest('[data-id]'); if (!a) return;
  if (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(`[data-id="${CSS.escape(a.dataset.id)}"]`)) return;
  svg.querySelectorAll('.hot').forEach(n => n.classList.remove('hot')); peek.hidden = true; openEnclave(null);
});
svg.addEventListener('pointermove', e => {
  if (peek.hidden) return;
  const x = Math.min(e.clientX + 18, innerWidth - peek.offsetWidth - 10), y = Math.min(e.clientY + 18, innerHeight - peek.offsetHeight - 10);
  peek.style.left = x + 'px'; peek.style.top = y + 'px';
});
svg.addEventListener('click', e => {
  const home = e.target.closest('[data-id]'), sale = e.target.closest('.sale'), sign = e.target.closest('.sub-sign, .sub-edit');
  const editing = body.classList.contains('editing');
  if (home && editing) { e.preventDefault(); openHome(home.dataset.id); return; }
  const soon = e.target.closest('[data-soon]');
  if (soon) { if (editing) openHome(soon.dataset.soon); else toast(`${homes().find(h => h.id === soon.dataset.soon)?.name || 'This home'} is coming soon`); return; }
  if (sale) { e.preventDefault(); openHome(null, sale.dataset.sub); return; }
  if (sign && editing) { e.preventDefault(); openSub(sign.dataset.sub); }
});

/* ---------------- directory ---------------- */
function icoTile(h) {
  if (ART[h.logo]) return `<span class="dir-ico art"><img src="${ART[h.logo]}" alt=""></span>`;
  if (LOGOS[h.logo]) return `<span class="dir-ico logo" style="box-shadow:inset 0 0 0 1.5px ${esc(h.color)}"><svg viewBox="0 0 30 30">${LOGOS[h.logo]}</svg></span>`;
  const ink = isLight(h.color) ? '#111214' : '#fff';
  return `<span class="dir-ico" style="background:${esc(h.color)}"><svg viewBox="0 0 24 24" stroke="${ink}">${ICONS[h.icon] || ICONS.spark}</svg></span>`;
}
const LOCKED = '<svg class="dir-lock" viewBox="0 0 24 24" aria-label="Private"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';
function renderDir() {
  if (!gateOpen) { $('dirBody').innerHTML = ''; return; }
  const hs = homes();
  $('dirBody').innerHTML = subs().map(s => {
    const mine = hs.filter(h => h.sub === s.id);
    return `<div class="dir-sub"><h3>${esc(s.name)}</h3>${s.place === 'enclave' ? LOCKED : ''}${s.note ? `<small>${esc(s.note)}</small>` : ''}</div>` +
      (mine.length ? mine.map(h => h.soon ? `<div class="dir-home soon">${icoTile(h)}<div><b>${esc(h.name)}</b><span>Coming soon</span></div></div>` : `<a class="dir-home" href="${esc(h.url)}" target="_blank" rel="noopener">${icoTile(h)}<div><b>${esc(h.name)}</b>${h.tagline ? `<span>${esc(h.tagline)}</span>` : ''}</div></a>`).join('')
        : '<div class="dir-empty">No homes yet. Tap a For Sale lot to build one.</div>');
  }).join('');
}
$('btnDir').onclick = () => { $('dir').hidden = !$('dir').hidden; };
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { b.closest('.sheet').hidden = true; });

/* ---------------- editing ---------------- */
function setEditing(on) {
  body.classList.toggle('editing', on); $('editbar').hidden = !on; $('btnEdit').classList.toggle('on', on);
}
$('btnEdit').onclick = () => setEditing(!body.classList.contains('editing'));
$('btnDone').onclick = () => setEditing(false);
$('btnAddSub').onclick = () => openSub(null);
$('btnCopy').onclick = async () => {
  const hs = homes(), ss = subs();
  const changed = hs.filter(h => local.homes[h.id]);
  const lines = [];
  for (const h of changed) {
    const isNew = !HOMES.some(b => b.id === h.id);
    lines.push(`${isNew ? 'Add' : 'Update'} "${h.name}" (${h.url}) in ${ss.find(s => s.id === h.sub)?.name || h.sub}, ${h.style} house, ${h.icon} icon, colour ${h.color}${h.tagline ? `, "${h.tagline}"` : ''}`);
  }
  for (const id of local.removed) { const b = HOMES.find(x => x.id === id); if (b) lines.push(`Remove "${b.name}"`); }
  for (const s of Object.values(local.subs)) lines.push(`${SUBDIVISIONS.some(b => b.id === s.id) ? 'Rename subdivision to' : 'Add subdivision'} "${s.name}"${s.note ? ` (${s.note})` : ''}`);
  for (const id of local.subRemoved) { const b = SUBDIVISIONS.find(x => x.id === id); if (b) lines.push(`Remove subdivision "${b.name}"`); }
  if (!lines.length) { toast('No changes on this device yet'); return; }
  const text = 'Jarvis, make these changes to The Avenue for every device:\n- ' + lines.join('\n- ');
  try { await navigator.clipboard.writeText(text); toast('Copied. Paste it to Jarvis to put it on every device.'); }
  catch { prompt('Copy this and send it to Jarvis:', text); }
};

let editingId = null, pick = {};
function buildPickers() {
  $('f_style').innerHTML = [['modern', 'Modern'], ['classic', 'Classic'], ['tall', 'Two-storey']].map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join('');
  $('f_color').innerHTML = SWATCHES.map(c => `<button type="button" data-v="${c}" style="background:${c}" aria-label="Colour ${c}"></button>`).join('') + '<input type="color" id="f_custom" aria-label="Custom colour">';
  $('f_icon').innerHTML = ICON_NAMES.map(n => `<button type="button" data-v="${n}" aria-label="${n}"><svg viewBox="0 0 24 24">${ICONS[n]}</svg></button>`).join('');
  for (const k of ['style', 'color', 'icon']) $('f_' + k).onclick = e => { const b = e.target.closest('button'); if (b) { pick[k] = b.dataset.v; if (k === 'icon') pick.logo = null; syncPickers(); } };
  $('f_custom').oninput = e => { pick.color = e.target.value; syncPickers(); };
}
function syncPickers() {
  for (const k of ['style', 'color', 'icon']) $('f_' + k).querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === pick[k]));
}
function fillSubSelect(sel) {
  $('f_sub').innerHTML = subs().map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('') + '<option value="__new">+ New subdivision…</option>';
  $('f_sub').value = sel || subs()[0]?.id || '__new';
  $('f_newsub_wrap').hidden = $('f_sub').value !== '__new';
}
$('f_sub').onchange = () => { $('f_newsub_wrap').hidden = $('f_sub').value !== '__new'; };
function openHome(id, sub) {
  editingId = id;
  const h = id ? homes().find(x => x.id === id) : null;
  $('homeTitle').textContent = h ? 'Edit ' + h.name : 'Build a home';
  $('f_name').value = h?.name || ''; $('f_url').value = h?.url || ''; $('f_tag').value = h?.tagline || ''; $('f_newsub').value = '';
  fillSubSelect(h?.sub || sub);
  pick = { logo: h?.logo || null, style: h?.style || 'classic', color: h?.color || SWATCHES[(homes().length + 4) % SWATCHES.length], icon: h?.icon || 'spark' };
  $('f_custom').value = pick.color; syncPickers();
  $('homeRemove').hidden = !h; $('homeErr').textContent = '';
  $('homeDlg').showModal(); setTimeout(() => $('f_name').focus(), 30);
}
$('homeForm').onsubmit = e => {
  e.preventDefault();
  const name = $('f_name').value.trim(); let url = $('f_url').value.trim();
  if (!name) { $('homeErr').textContent = 'Give the home a name.'; return; }
  if (url && !/^[a-z]+:\/\//i.test(url)) url = 'https://' + url;
  let ok = false; try { const u = new URL(url); ok = u.protocol === 'https:' || u.protocol === 'http:'; } catch {}
  if (!ok) { $('homeErr').textContent = 'Paste the full web address of the app.'; return; }
  let sub = $('f_sub').value;
  if (sub === '__new') {
    const nm = $('f_newsub').value.trim(); if (!nm) { $('homeErr').textContent = 'Name the new subdivision.'; return; }
    sub = slug(nm); local.subs[sub] = { id: sub, name: nm, note: '' };
  }
  const id = editingId || slug(name);
  local.homes[id] = { id, sub, name, url, tagline: $('f_tag').value.trim(), icon: pick.icon, color: pick.color, style: pick.style, soon: false, ...(pick.logo ? { logo: pick.logo } : {}) };
  local.removed = local.removed.filter(x => x !== id);
  saveLocal(); $('homeDlg').close(); render(); toast(editingId ? 'Home updated' : `${name} moved in`);
};
$('homeRemove').onclick = () => {
  const h = homes().find(x => x.id === editingId); if (!h) return;
  if (!confirm(`Remove ${h.name} from The Avenue on this device? The app itself isn't touched.`)) return;
  if (HOMES.some(b => b.id === editingId)) local.removed.push(editingId);
  delete local.homes[editingId]; saveLocal(); $('homeDlg').close(); render(); toast(`${h.name} moved out`);
};

let editingSub = null;
function openSub(id) {
  editingSub = id; const s = id ? subs().find(x => x.id === id) : null;
  $('subTitle').textContent = s ? 'Rename subdivision' : 'New subdivision';
  $('s_name').value = s?.name || ''; $('s_note').value = s?.note || ''; $('subErr').textContent = '';
  $('subRemove').hidden = !s;
  $('subDlg').showModal(); setTimeout(() => $('s_name').focus(), 30);
}
$('subForm').onsubmit = e => {
  e.preventDefault();
  const name = $('s_name').value.trim(); if (!name) { $('subErr').textContent = 'Give it a name.'; return; }
  const id = editingSub || slug(name);
  local.subs[id] = { id, name, note: $('s_note').value.trim() };
  saveLocal(); $('subDlg').close(); render(); toast(editingSub ? 'Sign updated' : `${name} is open for building`);
};
$('subRemove').onclick = () => {
  if (homes().some(h => h.sub === editingSub)) { $('subErr').textContent = 'Move or remove its homes first.'; return; }
  if (SUBDIVISIONS.some(b => b.id === editingSub)) local.subRemoved.push(editingSub);
  delete local.subs[editingSub]; saveLocal(); $('subDlg').close(); render();
};
document.querySelectorAll('[data-cancel]').forEach(b => b.onclick = () => b.closest('dialog').close());

/* ---------------- toast ---------------- */
let tt; function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 2600); }

/* ---------------- lock ---------------- */
// The passcode never leaves this device: only a salted PBKDF2 hash is kept.
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function derive(pass, salt, iter) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256));
}
function readLock() { try { return JSON.parse(localStorage.getItem(LOCK)); } catch { return null; } }
function showLock() {
  const lk = readLock();
  gateOpen = false; body.classList.add('locked'); setEditing(false); $('dir').hidden = true; peek.hidden = true;
  render(false);
  $('pass1').value = ''; $('pass2').value = ''; $('lockErr').textContent = '';
  if (!lk) {
    $('lockSub').textContent = 'Welcome home. Choose a passcode for this device. It stays on this device only.';
    $('pass1').placeholder = 'New passcode'; $('pass1').autocomplete = 'new-password'; $('pass2').hidden = false;
    $('lockGo').textContent = 'Set passcode and open'; $('lockReset').hidden = true;
  } else {
    $('lockSub').textContent = 'Enter your passcode to open the gate.';
    $('pass1').placeholder = 'Passcode'; $('pass1').autocomplete = 'current-password'; $('pass2').hidden = true;
    $('lockGo').textContent = 'Open the gate'; $('lockReset').hidden = false;
  }
  setTimeout(() => $('pass1').focus(), 50);
}
async function keepKey(pass, ps) {
  privKey = await privKeyFrom(pass, ps);
  sessionStorage.setItem(PK, b64(await crypto.subtle.exportKey('raw', privKey)));
}
function unlock() {
  sessionStorage.setItem(OPEN, '1');
  gateOpen = true; render(false);
  refreshWeather(true);                                   // homes are only drawn once the gate opens
  requestAnimationFrame(() => requestAnimationFrame(() => body.classList.remove('locked')));
}
function fail(msg) { $('lockErr').textContent = msg; const c = document.querySelector('.lock-card'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
$('lockForm').onsubmit = async e => {
  e.preventDefault();
  const p = $('pass1').value, lk = readLock();
  if (!lk) {
    if (p.length < 4) return fail('Use at least 4 characters.');
    if (p !== $('pass2').value) return fail("Those don't match.");
    const salt = crypto.getRandomValues(new Uint8Array(16)), iter = 210000;
    const ps = b64(crypto.getRandomValues(new Uint8Array(16)));
    localStorage.setItem(LOCK, JSON.stringify({ s: b64(salt), h: await derive(p, salt, iter), i: iter, ps }));
    await keepKey(p, ps);
    unlock(); toast('Passcode set for this device'); openPriv(); return;
  }
  $('lockGo').disabled = true;
  const ok = (await derive(p, unb64(lk.s), lk.i)) === lk.h;
  $('lockGo').disabled = false;
  if (ok) {
    if (!lk.ps) { lk.ps = b64(crypto.getRandomValues(new Uint8Array(16))); localStorage.setItem(LOCK, JSON.stringify(lk)); }
    await keepKey(p, lk.ps);
    unlock(); openPriv();
  } else { fail('That passcode is not right.'); $('pass1').select(); }
};
$('lockReset').onclick = () => {
  if (!confirm('Reset the passcode on this device? Homes you added only on this device will be cleared too.')) return;
  localStorage.removeItem(LOCK); localStorage.removeItem(LOCAL); localStorage.removeItem(PRIV); sessionStorage.removeItem(PK); privKey = null; priv = {};
  local = { homes: {}, removed: [], subs: {}, subRemoved: [] }; render(false); showLock();
};
$('btnLock').onclick = () => { sessionStorage.removeItem(OPEN); sessionStorage.removeItem(PK); privKey = null; priv = {}; showLock(); };
addEventListener('keydown', e => { if (e.key === 'Escape') { $('dir').hidden = true; peek.hidden = true; $('wxPop').hidden = true; } });

/* ---------------- start ---------------- */
updateEnv();
refreshWeather(false);
buildPickers();
if (sessionStorage.getItem(OPEN) === '1' && readLock()) { unlock(); openPriv(); } else showLock();
document.fonts?.ready.then(() => render());
