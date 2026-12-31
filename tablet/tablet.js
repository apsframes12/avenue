// The Avenue in tablet mode, with Jarvis beside it.
// Jarvis's brain runs at home on the Yoga (Ollama). This page only talks to that server, over
// Avy's private Tailscale network, with his Hideaway sign-in. Nothing secret lives in this file.
const FIREBASE = {
  apiKey: 'AIzaSyD8N18ocFWsrSWoip79U8tV444Ep4bi8f8', authDomain: 'hideaway-d682a.firebaseapp.com',
  projectId: 'hideaway-d682a', appId: '1:898980031394:web:df0a19371007edbd3a20fb', messagingSenderId: '898980031394',
};
const ALLOW = ['aps.frames12@gmail.com'];
const LEGACY = { url: 'https://vjfmgwshksvrwzeufgtf.supabase.co', key: 'sb_publishable_EQAbk-kvdyF48vTxjY6bdA_fvrD7hY8' };
const SERVER_KEY = 'jarvis.server';
const TZ = 'America/Chicago';
const MOODS = [
  ['locked_in', 'Locked in', 'Building, prompting, homework'], ['chill', 'Chill', 'Easy rap, soul, a little psych'],
  ['late_night', 'Late night', 'Smooth, Sade hours'], ['hype', 'Hype', 'Turn it up'], ['workout', 'Workout', 'Heavy and fast'],
  ['feel_good', 'Feel good', 'Funk, soul, sunny'], ['drive', 'Drive', 'Alternative and rap for the road'], ['low', 'In my feels', 'Slower, moodier'],
  ['surprise', 'Surprise me', 'Anything from your world'],
];

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const toast = (m, ms = 2600) => { const t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), ms); };
const server = () => (localStorage.getItem(SERVER_KEY) || '').replace(/\/$/, '');
let fb = null, settings = { speak: true, fallback: false };

/* ---------------- sign-in (Firebase, same account as Docket / Fit Check / Stack) ---------------- */
async function loadFirebase() {
  if (fb) return fb;
  const base = 'https://www.gstatic.com/firebasejs/13.5.1/';
  const [{ initializeApp, getApps }, api] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js')]);
  const app = getApps()[0] || initializeApp(FIREBASE);
  let auth; try { auth = api.initializeAuth(app, { persistence: [api.indexedDBLocalPersistence, api.browserLocalPersistence] }); } catch { auth = api.getAuth(app); }
  await auth.authStateReady();
  fb = { auth, api }; return fb;
}
async function signIn() {
  if (DEMO) return;
  const { auth, api } = await loadFirebase();
  if (auth.currentUser && ALLOW.includes(auth.currentUser.email)) return;
  $('login').hidden = false;
  return new Promise((resolve) => {
    $('loginForm').onsubmit = async (e) => {
      e.preventDefault(); const f = e.target; $('loginErr').textContent = '';
      try {
        const c = await api.signInWithEmailAndPassword(auth, f.em.value.trim(), f.pw.value);
        if (!ALLOW.includes(c.user.email)) { await api.signOut(auth); $('loginErr').textContent = 'This account can’t use Jarvis.'; return; }
        $('login').hidden = true; resolve();
      } catch { $('loginErr').textContent = 'That email or password is not right.'; }
    };
  });
}
const idToken = async () => (await loadFirebase()).auth.currentUser?.getIdToken();

// Legacy ARM session from this same browser (ARM lives on this origin), so Jarvis can read Legacy as Avy.
let sb = null;
async function legacyToken() {
  try { sb = sb || window.supabase?.createClient(LEGACY.url, LEGACY.key); const { data } = await sb.auth.getSession(); return data.session?.access_token || null; } catch { return null; }
}

/* ---------------- talking to the Yoga ---------------- */
// ?demo shows the layout with sample data and no sign-in (nothing real is read or sent).
const DEMO = new URLSearchParams(location.search).has('demo');
const SAMPLE = {
  '/api/status': { version: 'demo', model: 'qwen3:8b', brain: true, voice: true, google: true, googleEmail: 'demo', spotify: true, lastfm: true, alpaca: true, backupReady: false, settings: { speak: false, fallback: false } },
  '/api/music/now': { playing: true, name: 'Smooth Operator', artist: 'Sade', why: 'late night', mood: 'Late night', device: 'Fire tablet', progress: 92000, duration: 258000, art: null },
  '/api/report?name=today': { title: 'Today', say: "It's 54 and clear. Three things today.", lines: ['54° and clear. High 61°, low 40°.', '4:00 PM  Karate', '6:30 PM  Tabla', '8:00 PM  Laundry'] },
  '/api/report?name=school': { title: 'School, next 10 days', say: 'One test coming up.', lines: ['Mon, Jan 4  Due: English essay draft', 'Fri, Jan 8  Test: Chemistry test · 8:00 AM'] },
  '/api/report?name=legacy': { title: 'Legacy', say: '4 open Legacy tasks, 1 overdue.', lines: ['Sample task one', 'Sample task two'] },
  '/api/report?name=trenchwire': { title: 'Trenchwire wire', say: 'Top story: sample headline.', lines: ['On3: Sample portal headline', 'ESPN: Sample bowl recap'] },
  '/api/report?name=trading': { title: 'Trading', say: 'Real account is up $3.10 today.', lines: ['Real account: $252.40, +$3.10 today (1.24%)', 'Bell (paper): $100,412.00, -$88.00 today (-0.09%)'] },
};
async function api(path, { method = 'GET', body, raw, type } = {}) {
  if (DEMO) {
    await new Promise((r) => setTimeout(r, 300));
    if (path === '/api/chat') return { reply: 'Added your chem test to Docket for Friday at 8, and I drafted the email to Coach. Check it and tap Send.', brain: 'home', cards: [{ type: 'docket', title: 'Chemistry test', date: '2027-01-08', time: '08:00' }, { type: 'email', id: 'demo', to: 'coach@example.com', subject: 'Film from Friday', body: 'Hi Coach,\n\nHere is the film from Friday.\n\nAvy' }] };
    if (path === '/api/music/mix') return { count: 24, new: 14, tracks: [{ name: 'Smooth Operator', artist: 'Sade', why: 'old favorite' }, { name: 'Sample new song', artist: 'Sample artist', why: 'new artist like Tame Impala' }] };
    if (SAMPLE[path]) return SAMPLE[path];
    throw new Error('Demo mode: nothing is sent.');
  }
  if (!server()) { openSettings(); throw new Error('Add your home server address in Settings first.'); }
  const headers = { Authorization: 'Bearer ' + (await idToken()) };
  const lt = await legacyToken(); if (lt) headers['X-Legacy-Token'] = lt;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (raw) headers['Content-Type'] = type || 'application/octet-stream';
  let r;
  try { r = await fetch(server() + path, { method, headers, body: raw || (body !== undefined ? JSON.stringify(body) : undefined) }); }
  catch { setDot('bad'); throw new Error('Can’t reach the Yoga. Is it on, and is Tailscale on here?'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Jarvis error ' + r.status);
  setDot('ok');
  return j;
}
const setDot = (s) => { $('dot').className = 'dot ' + s; };

/* ---------------- conversation ---------------- */
const log = $('log');
function add(html, cls) { log.querySelector('.hello')?.remove(); const d = document.createElement('div'); d.className = cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }

async function ask(text) {
  text = text.trim(); if (!text) return;
  add(esc(text), 'msg me');
  const wait = add('Thinking…', 'msg j think'); setDot('busy');
  try {
    const r = await api('/api/chat', { method: 'POST', body: { text } });
    wait.remove();
    for (const c of r.cards || []) renderCard(c);
    add(esc(r.reply) + (r.brain === 'cloud' ? '<span class="via">cloud backup</span>' : ''), 'msg j');
    speak(r.reply);
    if ((r.cards || []).some((c) => c.type === 'music' || c.type === 'music-control')) setTimeout(nowPlaying, 1500);
  } catch (e) { wait.remove(); add(esc(e.message), 'msg j'); setDot('bad'); }
}

function renderCard(c) {
  if (c.type === 'report') return add(`<div class="kicker">${esc(c.title)}</div><ul>${c.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`, 'card');
  if (c.type === 'docket') return add(`<div class="kicker">Added to Docket</div><div class="t">${esc(c.title)}</div><div class="s">${esc(fmtDate(c.date))}${c.time ? ' · ' + esc(fmt12(c.time)) : ''} · shows in Docket in a minute or two</div>`, 'card');
  if (c.type === 'docket-change') return add(`<div class="kicker">Docket</div><div class="t">${esc({ done: 'Marked done', move: 'Moved', delete: 'Removed' }[c.action] || 'Updated')}: ${esc(c.match)}</div>`, 'card');
  if (c.type === 'music') return add(`<div class="kicker">Now playing · ${esc(c.mood)}</div><div class="t">${esc(c.first)}</div><div class="s">${c.count} songs, ${c.new} new to you, on ${esc(c.device)}</div>`, 'card');
  if (c.type === 'music-control') return null;
  if (c.type === 'email') return emailCard(c);
}

function emailCard(d) {
  const el = add(`<div class="kicker">Email draft · not sent</div>
    <input data-f="to" value="${esc(d.to)}" placeholder="To (email address)">
    <input data-f="subject" value="${esc(d.subject)}" placeholder="Subject">
    <textarea data-f="body">${esc(d.body)}</textarea>
    <div class="row"><button class="btn ghost sm" data-x>Discard</button><button class="btn gold sm" data-send>Send</button></div>`, 'card');
  const v = (f) => el.querySelector(`[data-f="${f}"]`).value;
  el.querySelector('[data-x]').onclick = () => { el.classList.add('done'); el.querySelector('.row').innerHTML = '<span class="s">Discarded</span>'; };
  el.querySelector('[data-send]').onclick = async (e) => {
    e.target.disabled = true;
    try { const r = await api('/api/email/send', { method: 'POST', body: { id: d.id, to: v('to'), subject: v('subject'), body: v('body') } }); el.classList.add('done'); el.querySelector('.row').innerHTML = `<span class="s">Sent to ${esc(r.to.join(', '))}</span>`; }
    catch (x) { e.target.disabled = false; toast(x.message, 4000); }
  };
  return el;
}

/* ---------------- voice: record here, transcribe on the Yoga (whisper.cpp) ---------------- */
let rec = null;
async function listen() {
  const mic = $('mic');
  if (rec) { rec.stop(); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch { toast('Allow the microphone for this page to talk to Jarvis.', 4000); return; }
  speechSynthesis.cancel();
  const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg', 'audio/mp4'].find((t) => window.MediaRecorder?.isTypeSupported?.(t)) || '';
  const chunks = [];
  rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  // stop on its own after a pause in speech
  const ctx = new AudioContext(); const an = ctx.createAnalyser(); ctx.createMediaStreamSource(stream).connect(an);
  const buf = new Uint8Array(an.fftSize); let heard = false, quietSince = Date.now(); const started = Date.now();
  const tick = setInterval(() => {
    an.getByteTimeDomainData(buf); let peak = 0; for (const x of buf) peak = Math.max(peak, Math.abs(x - 128));
    if (peak > 18) { heard = true; quietSince = Date.now(); }
    if ((heard && Date.now() - quietSince > 1400) || Date.now() - started > 15000 || (!heard && Date.now() - started > 6000)) rec?.state === 'recording' && rec.stop();
  }, 100);
  rec.onstop = async () => {
    clearInterval(tick); stream.getTracks().forEach((t) => t.stop()); ctx.close(); rec = null;
    mic.className = 'mic wait';
    try {
      if (!heard) return;
      const blob = new Blob(chunks, { type: type || 'audio/webm' });
      const { text } = await api('/api/stt', { method: 'POST', raw: blob, type: blob.type });
      if (text) await ask(text); else toast('I didn’t catch that.');
    } catch (e) { toast(e.message, 4000); } finally { mic.className = 'mic'; }
  };
  rec.start(250); mic.className = 'mic on';
}

let voice = null;
function speak(text) {
  if (!settings.speak || !window.speechSynthesis || !text) return;
  if (!voice) { const vs = speechSynthesis.getVoices(); voice = vs.find((v) => /Daniel|UK English Male|en-GB/i.test(v.name + v.lang)) || vs.find((v) => /^en/i.test(v.lang)) || null; }
  const u = new SpeechSynthesisUtterance(text.replace(/[*_#`]/g, '')); if (voice) u.voice = voice; u.rate = 1.03;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}

/* ---------------- briefing view ---------------- */
async function loadBrief() {
  const names = [['today', 'Today'], ['school', 'School'], ['legacy', 'Legacy'], ['trenchwire', 'Trenchwire'], ['trading', 'Trading']];
  $('brief').innerHTML = names.map(([n, t]) => `<div class="panel" id="p-${n}"><div class="kicker">${t}</div><p class="muted">Loading…</p></div>`).join('');
  await Promise.all(names.map(async ([n]) => {
    try { const r = await api('/api/report?name=' + n); $('p-' + n).innerHTML = `<div class="kicker">${esc(n === 'trenchwire' ? 'Trenchwire' : r.title)}</div><h3>${esc(r.say || '')}</h3><ul>${r.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`; }
    catch (e) { $('p-' + n).innerHTML = `<div class="kicker">${n}</div><p class="muted">${esc(e.message)}</p>`; }
  }));
}

/* ---------------- music view ---------------- */
let np = null;
async function nowPlaying() {
  try {
    np = await api('/api/music/now');
    $('npTitle').textContent = np.name || 'Pick a mood';
    $('npArtist').textContent = np.artist || 'Jarvis mixes songs you love with ones you haven’t heard yet.';
    $('npMood').textContent = np.name ? `${np.playing ? 'Now playing' : 'Paused'}${np.mood ? ' · ' + np.mood : ''}${np.device ? ' · ' + np.device : ''}` : 'Nothing playing';
    $('npWhy').textContent = np.why ? (np.why === 'old favorite' ? 'An old favorite you haven’t played lately' : np.why === 'in your rotation' ? 'From your rotation' : 'New to you · ' + np.why) : '';
    $('npArt').style.backgroundImage = np.art ? `url("${np.art}")` : '';
    $('npBar').style.width = np.duration ? (100 * np.progress / np.duration).toFixed(1) + '%' : '0';
    $('npToggle').innerHTML = np.playing ? '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>';
  } catch (e) { $('npArtist').textContent = e.message; }
}
function setupMusic() {
  $('moods').innerHTML = MOODS.map(([k, l, s]) => `<button class="mood" data-mood="${k}"><b>${l}</b><span>${s}</span></button>`).join('');
  $('moods').onclick = async (e) => {
    const b = e.target.closest('[data-mood]'); if (!b) return;
    b.classList.add('busy'); toast('Building your mix…', 8000);
    try {
      const r = await api('/api/music/mix', { method: 'POST', body: { mood: b.dataset.mood, familiar: 1 - $('fresh').value / 100 } });
      toast(`${r.count} songs, ${r.new} new to you`);
      $('mixlist').innerHTML = r.tracks.map((t) => `<div><b>${esc(t.name)}</b> ${esc(t.artist)}<span>${esc(t.why)}</span></div>`).join('');
      setTimeout(nowPlaying, 1200);
    } catch (x) { toast(x.message, 5000); } finally { b.classList.remove('busy'); }
  };
  document.querySelectorAll('[data-ctl]').forEach((b) => (b.onclick = async () => {
    let action = b.dataset.ctl; if (action === 'toggle') action = np?.playing ? 'pause' : 'resume';
    try { await api('/api/music/control', { method: 'POST', body: { action } }); if (action === 'like') toast('Saved to your library'); setTimeout(nowPlaying, 700); } catch (x) { toast(x.message, 4000); }
  }));
  $('saveMix').onclick = async () => { try { const r = await api('/api/music/save', { method: 'POST', body: {} }); toast(`Saved “${r.name}” to Spotify`); } catch (x) { toast(x.message, 4000); } };
  setInterval(() => { if (document.visibilityState === 'visible' && current === 'music') nowPlaying(); }, 5000);
}

/* ---------------- tabs, clock, settings ---------------- */
let current = 'avenue';
function show(view) {
  current = view;
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t.dataset.view === view));
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('on', v.id === 'v-' + view));
  if (view === 'today') loadBrief();
  if (view === 'music') nowPlaying();
}
const fmt12 = (hm) => { const [h, m] = hm.split(':').map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const fmtDate = (ymd) => new Date(ymd + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
function clock() {
  const d = new Date();
  $('clock').textContent = d.toLocaleTimeString('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/, '');
  $('date').textContent = d.toLocaleDateString('en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric' });
}

async function openSettings() {
  $('settings').hidden = false; $('serverUrl').value = server();
  $('buildInfo').textContent = DEMO ? 'Demo mode' : 'Signed in as ' + ((await loadFirebase()).auth.currentUser?.email || '');
  if (!server() && !DEMO) { $('statusRows').innerHTML = '<div><b>Home server</b><span class="no">Add the address above</span></div>'; return; }
  try {
    const s = await api('/api/status'); settings = s.settings;
    const row = (k, ok, yes, no) => `<div><b>${k}</b><span class="${ok ? 'ok' : 'no'}">${ok ? yes : no}</span></div>`;
    $('statusRows').innerHTML = row('Brain', s.brain, s.model + ' ready', 'Ollama model not ready') + row('Voice', s.voice, 'Listening on the Yoga', 'Voice service off') +
      row('Google', s.google, s.googleEmail || 'Connected', 'Not connected') + row('Spotify', s.spotify, 'Connected', 'Not connected') +
      row('Music discovery', s.lastfm, 'Last.fm on', 'Spotify search only') + row('Trading', s.alpaca, 'Alpaca read-only', 'No keys yet') + row('Cloud backup', s.backupReady, 'Key added', 'No key');
    $('setSpeak').checked = !!settings.speak; $('setBackup').checked = !!settings.fallback; $('setBackup').disabled = !s.backupReady;
    $('buildInfo').textContent += ` · Jarvis ${s.version}`;
  } catch (e) { $('statusRows').innerHTML = `<div><b>Home server</b><span class="no">${esc(e.message)}</span></div>`; }
}

/* ---------------- updates: reload when The Avenue repo changes ---------------- */
let sha = null;
async function checkUpdate() {
  try {
    const r = await fetch('https://api.github.com/repos/apsframes12/avenue/commits/main', { headers: { Accept: 'application/vnd.github.sha' }, cache: 'no-store' });
    if (!r.ok) return; const s = (await r.text()).trim();
    if (sha && s !== sha) { toast('The Avenue was updated. Refreshing in a minute.', 6000); setTimeout(() => location.reload(), 90e3); }
    sha = s;
  } catch {}
}
async function keepAwake() { try { await navigator.wakeLock?.request('screen'); } catch {} }

/* ---------------- start ---------------- */
async function start() {
  await signIn();
  $('app').hidden = false;
  clock(); setInterval(clock, 10e3);
  setupMusic();
  document.querySelectorAll('.tab').forEach((t) => (t.onclick = () => show(t.dataset.view)));
  $('chips').onclick = async (e) => {
    const b = e.target.closest('[data-report]'); if (!b) return;
    const wait = add('Getting ' + b.textContent + '…', 'msg j think');
    try { const r = await api('/api/report?name=' + b.dataset.report); wait.remove(); renderCard({ type: 'report', ...r }); speak(r.say); } catch (x) { wait.remove(); add(esc(x.message), 'msg j'); }
  };
  $('composer').onsubmit = (e) => { e.preventDefault(); const v = $('say').value; $('say').value = ''; ask(v); };
  $('mic').onclick = listen;
  $('openSettings').onclick = openSettings;
  document.querySelector('[data-close]').onclick = () => ($('settings').hidden = true);
  $('settings').onclick = (e) => { if (e.target.id === 'settings') $('settings').hidden = true; };
  $('serverUrl').onchange = () => { let v = $('serverUrl').value.trim(); if (v && !/^https:\/\//.test(v)) v = 'https://' + v.replace(/^http:\/\//, ''); localStorage.setItem(SERVER_KEY, v.replace(/\/$/, '')); openSettings(); };
  $('setSpeak').onchange = async (e) => { settings = await api('/api/settings', { method: 'POST', body: { speak: e.target.checked } }); };
  $('setBackup').onchange = async (e) => { settings = await api('/api/settings', { method: 'POST', body: { fallback: e.target.checked } }); };
  for (const p of ['google', 'spotify']) $('connect' + p[0].toUpperCase() + p.slice(1)).onclick = async () => { try { const { url } = await api(`/api/${p}/start`, { method: 'POST', body: {} }); window.open(url, '_blank'); } catch (e) { toast(e.message, 5000); } };
  $('clearChat').onclick = async () => { await api('/api/chat', { method: 'POST', body: { reset: true } }).catch(() => {}); log.innerHTML = ''; toast('Conversation cleared'); };
  $('signOut').onclick = async () => { const { auth, api: a } = await loadFirebase(); await a.signOut(auth); location.reload(); };
  if (server() || DEMO) api('/api/status').then((s) => (settings = s.settings)).catch(() => {}); else openSettings();
  keepAwake(); document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && keepAwake());
  checkUpdate(); setInterval(checkUpdate, 10 * 60e3);
  if ('serviceWorker' in navigator) { /* no service worker on purpose: updates show up right away */ }
}
start();
