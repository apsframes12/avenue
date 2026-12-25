// The Avenue — page logic: lock, map, pan/zoom, editing, directory.
import { SUBDIVISIONS, HOMES } from './homes.js?v=3';
import { ICONS, ICON_NAMES, LOGOS } from './icons.js?v=3';
import { drawScene, esc, isLight } from './scene.js?v=3';

const $ = id => document.getElementById(id);
const body = document.body, svg = $('map'), world = $('world');
const LOCAL = 'avenue.v1.local', LOCK = 'avenue.v1.lock', SKY = 'avenue.v1.sky', OPEN = 'avenue.v1.open';
const SWATCHES = ['#c8ff3d', '#2e8fe0', '#ff4d2e', '#ff9a3c', '#e9c77b', '#8b5cf6', '#ec4899', '#14b8a6', '#f4f1ea', '#2b2f36'];

/* ---------------- data: shared list + this device's changes ---------------- */
function readLocal() { try { return JSON.parse(localStorage.getItem(LOCAL)) || {}; } catch { return {}; } }
let local = Object.assign({ homes: {}, removed: [], subs: {}, subRemoved: [] }, readLocal());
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

/* ---------------- sky ---------------- */
const SKY_ICONS = {
  auto: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/><path d="M15 15l5 5" stroke-width="1.4"/>',
  day: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  night: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
};
function timeOfDay() {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  if (h >= 7 && h < 17) return 'day';
  if ((h >= 17 && h < 19) || (h >= 6 && h < 7)) return 'dusk';
  return 'night';
}
function applySky() {
  const mode = localStorage.getItem(SKY) || 'auto';
  const t = mode === 'auto' ? timeOfDay() : mode;
  body.classList.remove('t-day', 't-dusk', 't-night', 't-dark'); body.classList.add('t-' + t);
  $('skyIcon').innerHTML = SKY_ICONS[mode] || SKY_ICONS.auto;
  $('btnSky').setAttribute('aria-label', mode === 'auto' ? 'Sky follows the time' : mode === 'day' ? 'Always day' : 'Always night');
  $('btnSky').title = $('btnSky').getAttribute('aria-label');
  const h = new Date().getHours();
  $('hello').textContent = (h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening') + ', Avy';
}
$('btnSky').onclick = () => {
  const order = ['auto', 'day', 'night'], cur = localStorage.getItem(SKY) || 'auto';
  const next = order[(order.indexOf(cur) + 1) % 3]; localStorage.setItem(SKY, next); applySky();
  toast(next === 'auto' ? 'Sky follows the time of day' : next === 'day' ? 'Always daytime' : 'Always night');
};
setInterval(applySky, 5 * 60 * 1000);

/* ---------------- map + pan/zoom ---------------- */
let scene = null, vb = null, gateOpen = false;
function render(keepView = true) {
  const shut = !gateOpen;
  scene = drawScene(shut ? [] : subs(), shut ? [] : homes());
  svg.innerHTML = scene.svg;
  if (!keepView || !vb) vb = fitTo(home());
  setVB(vb);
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
  const B = scene.viewBox, a = aspect();
  let [x, y, w, h] = v;
  w = Math.min(Math.max(w, 220), Math.max(B[2], B[3] * a) * 1.1); h = w / a;
  x = Math.min(Math.max(x, B[0] - w * 0.3), B[0] + B[2] - w * 0.7);
  y = Math.min(Math.max(y, B[1] - h * 0.3), B[1] + B[3] - h * 0.7);
  vb = [x, y, w, h];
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
world.addEventListener('wheel', e => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY); }, { passive: false });

const ptrs = new Map(); let dragged = false, start = null, pinch = null;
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
function hostOf(u) { try { return new URL(u).host + new URL(u).pathname.replace(/\/$/, ''); } catch { return u; } }
svg.addEventListener('pointerover', e => {
  const a = e.target.closest('[data-id]'); if (!a) return;
  const id = a.dataset.id; svg.querySelectorAll(`[data-id="${CSS.escape(id)}"]`).forEach(n => n.classList.add('hot'));
  if (e.pointerType !== 'mouse') return;
  const h = homes().find(x => x.id === id); if (!h) return;
  peek.innerHTML = `<b>${esc(h.name)}</b>${h.tagline ? `<div class="t">${esc(h.tagline)}</div>` : ''}<div class="u">${body.classList.contains('editing') ? 'Tap to edit' : 'Opens in a new tab ↗'}</div>`;
  peek.hidden = false;
});
svg.addEventListener('pointerout', e => {
  const a = e.target.closest('[data-id]'); if (!a) return;
  if (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(`[data-id="${CSS.escape(a.dataset.id)}"]`)) return;
  svg.querySelectorAll('.hot').forEach(n => n.classList.remove('hot')); peek.hidden = true;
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
  if (sale) { e.preventDefault(); openHome(null, sale.dataset.sub); return; }
  if (sign && editing) { e.preventDefault(); openSub(sign.dataset.sub); }
});

/* ---------------- directory ---------------- */
function icoTile(h) {
  if (LOGOS[h.logo]) return `<span class="dir-ico logo" style="box-shadow:inset 0 0 0 1.5px ${esc(h.color)}"><svg viewBox="0 0 30 30">${LOGOS[h.logo]}</svg></span>`;
  const ink = isLight(h.color) ? '#111214' : '#fff';
  return `<span class="dir-ico" style="background:${esc(h.color)}"><svg viewBox="0 0 24 24" stroke="${ink}">${ICONS[h.icon] || ICONS.spark}</svg></span>`;
}
function renderDir() {
  if (!gateOpen) { $('dirBody').innerHTML = ''; return; }
  const hs = homes();
  $('dirBody').innerHTML = subs().map(s => {
    const mine = hs.filter(h => h.sub === s.id);
    return `<div class="dir-sub"><h3>${esc(s.name)}</h3>${s.note ? `<small>${esc(s.note)}</small>` : ''}</div>` +
      (mine.length ? mine.map(h => `<a class="dir-home" href="${esc(h.url)}" target="_blank" rel="noopener">${icoTile(h)}<div><b>${esc(h.name)}</b>${h.tagline ? `<span>${esc(h.tagline)}</span>` : ''}</div></a>`).join('')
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
  local.homes[id] = { id, sub, name, url, tagline: $('f_tag').value.trim(), icon: pick.icon, color: pick.color, style: pick.style, ...(pick.logo ? { logo: pick.logo } : {}) };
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
function unlock() {
  sessionStorage.setItem(OPEN, '1');
  gateOpen = true; render(false);                                   // homes are only drawn once the gate opens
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
    localStorage.setItem(LOCK, JSON.stringify({ s: b64(salt), h: await derive(p, salt, iter), i: iter }));
    unlock(); toast('Passcode set for this device'); return;
  }
  $('lockGo').disabled = true;
  const ok = (await derive(p, unb64(lk.s), lk.i)) === lk.h;
  $('lockGo').disabled = false;
  if (ok) unlock(); else { fail('That passcode is not right.'); $('pass1').select(); }
};
$('lockReset').onclick = () => {
  if (!confirm('Reset the passcode on this device? Homes you added only on this device will be cleared too.')) return;
  localStorage.removeItem(LOCK); localStorage.removeItem(LOCAL);
  local = { homes: {}, removed: [], subs: {}, subRemoved: [] }; render(false); showLock();
};
$('btnLock').onclick = () => { sessionStorage.removeItem(OPEN); showLock(); };
addEventListener('keydown', e => { if (e.key === 'Escape') { $('dir').hidden = true; peek.hidden = true; } });

/* ---------------- start ---------------- */
applySky();
buildPickers();
if (sessionStorage.getItem(OPEN) === '1' && readLock()) unlock(); else showLock();
document.fonts?.ready.then(() => render());
