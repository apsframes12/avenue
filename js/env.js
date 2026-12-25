// The Avenue — the world outside: where you are, the weather there, the sky
// for this moment, and the season. Location stays on this device; it is only
// sent (rounded to about a kilometre) to Open-Meteo to ask for the weather.

const HOME = { lat: 33.236, lon: -96.801, name: 'Prosper, TX', fallback: true };
const PLACE = 'avenue.v1.place', WX = 'avenue.v1.weather';

/* ---------------- location ---------------- */
export function savedPlace() {
  try { const p = JSON.parse(localStorage.getItem(PLACE)); if (p && Date.now() - p.at < 6 * 3600e3) return p; } catch {}
  return null;
}
export function locate({ ask = true } = {}) {
  return new Promise(resolve => {
    const saved = savedPlace();
    if (!ask || !navigator.geolocation) return resolve(saved || HOME);
    navigator.geolocation.getCurrentPosition(pos => {
      const p = { lat: +pos.coords.latitude.toFixed(2), lon: +pos.coords.longitude.toFixed(2), name: 'Where you are', at: Date.now() };
      localStorage.setItem(PLACE, JSON.stringify(p)); resolve(p);
    }, () => resolve(saved || HOME), { maximumAge: 30 * 60e3, timeout: 8000, enableHighAccuracy: false });
  });
}

/* ---------------- weather ---------------- */
export async function weather(place) {
  try {
    const c = JSON.parse(localStorage.getItem(WX));
    if (c && c.lat === place.lat && c.lon === place.lon && Date.now() - c.at < 15 * 60e3) return c;
  } catch {}
  const q = new URLSearchParams({
    latitude: place.lat, longitude: place.lon, timezone: 'auto', timeformat: 'unixtime',
    current: 'temperature_2m,weather_code,cloud_cover,is_day,wind_speed_10m,precipitation,snowfall,snow_depth',
    daily: 'sunrise,sunset', forecast_days: 1, temperature_unit: 'fahrenheit', wind_speed_unit: 'mph',
  });
  const r = await fetch('https://api.open-meteo.com/v1/forecast?' + q);
  if (!r.ok) throw new Error('weather ' + r.status);
  const j = await r.json(), cur = j.current || {};
  const w = {
    lat: place.lat, lon: place.lon, at: Date.now(),
    code: cur.weather_code ?? 0, temp: cur.temperature_2m, cloud: cur.cloud_cover ?? 0,
    wind: cur.wind_speed_10m ?? 0, precip: cur.precipitation ?? 0, snowDepth: cur.snow_depth ?? 0,
    sunrise: (j.daily?.sunrise?.[0] ?? 0) * 1000, sunset: (j.daily?.sunset?.[0] ?? 0) * 1000,
  };
  localStorage.setItem(WX, JSON.stringify(w));
  return w;
}

// WMO weather codes -> what to draw
export function kind(code) {
  if (code >= 95) return 'storm';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return code <= 57 ? 'drizzle' : 'rain';
  if (code === 45 || code === 48) return 'fog';
  if (code === 3) return 'overcast';
  if (code === 1 || code === 2) return 'partly';
  return 'clear';
}
export const LABEL = { clear: 'Clear', partly: 'Partly cloudy', overcast: 'Cloudy', fog: 'Foggy', drizzle: 'Drizzle', rain: 'Rain', snow: 'Snow', storm: 'Storms' };

/* ---------------- season ---------------- */
export function season(date, lat, w) {
  const m = date.getMonth();
  const north = lat >= 0;
  const s = [0, 1, 11].includes(m) ? 'winter' : m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'fall';
  const flip = { winter: 'summer', summer: 'winter', spring: 'fall', fall: 'spring' };
  const out = north ? s : flip[s];
  const snow = !!w && (kind(w.code) === 'snow' || w.snowDepth > 0.01);
  return { season: out, snow };
}

/* ---------------- sky for this moment ---------------- */
const KEYS = {
  night:   { sky: ['#0b1328', '#111b36', '#1b2645'], tint: '#2a3766', a: .88, lights: 1 },
  predawn: { sky: ['#1c2a4f', '#4a4f7a', '#c58a8a'], tint: '#4a4f80', a: .66, lights: 1 },
  sunrise: { sky: ['#3d5a8a', '#e3a07a', '#ffcf8f'], tint: '#f2a77b', a: .42, lights: .55 },
  morning: { sky: ['#8fb9e0', '#cfe2ef', '#f3ead6'], tint: '#ffe7c4', a: .16, lights: 0 },
  noon:    { sky: ['#6fa8dc', '#b9d8f0', '#eef3ea'], tint: '#ffffff', a: 0, lights: 0 },
  golden:  { sky: ['#7aa6d6', '#f0c890', '#ffd59a'], tint: '#ffc58a', a: .24, lights: 0 },
  sunset:  { sky: ['#4a4f86', '#e07a5f', '#ffb36b'], tint: '#e88a6a', a: .46, lights: .6 },
  dusk:    { sky: ['#1d2448', '#4a3d6e', '#a0607a'], tint: '#3e3f78', a: .74, lights: 1 },
};
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
const lerp = (a, b, t) => a + (b - a) * t;

function todayAt(now, h, m) { const d = new Date(now); d.setHours(h, m, 0, 0); return d.getTime(); }

// mode: 'live' | 'day' | 'night'
export function sky(now, w, mode = 'live') {
  let t = now.getTime();
  let sr = w?.sunrise || todayAt(now, 7, 25), ss = w?.sunset || todayAt(now, 17, 30);
  // sunrise/sunset from the API are for today at that place; keep them on today's date
  if (Math.abs(sr - t) > 20 * 3600e3) { const d = new Date(sr); sr = todayAt(now, d.getHours(), d.getMinutes()); }
  if (Math.abs(ss - t) > 20 * 3600e3) { const d = new Date(ss); ss = todayAt(now, d.getHours(), d.getMinutes()); }
  if (mode === 'day') t = (sr + ss) / 2 + 30 * 60e3;
  if (mode === 'night') t = todayAt(now, 23, 0);
  const M = 60e3, mid = (sr + ss) / 2;
  const frames = [
    [sr - 100 * M, 'night'], [sr - 35 * M, 'predawn'], [sr, 'sunrise'], [sr + 90 * M, 'morning'],
    [mid, 'noon'], [ss - 80 * M, 'golden'], [ss, 'sunset'], [ss + 35 * M, 'dusk'], [ss + 95 * M, 'night'],
  ];
  let a = frames[0], b = frames[0], f = 0;
  if (t <= frames[0][0] || t >= frames[frames.length - 1][0]) { a = b = [0, 'night']; }
  else for (let i = 0; i < frames.length - 1; i++) if (t >= frames[i][0] && t < frames[i + 1][0]) { a = frames[i]; b = frames[i + 1]; f = (t - a[0]) / (b[0] - a[0]); break; }
  const A = KEYS[a[1]], B = KEYS[b[1]];
  const out = {
    sky: A.sky.map((c, i) => mix(c, B.sky[i], f)), tint: mix(A.tint, B.tint, f), a: lerp(A.a, B.a, f), lights: lerp(A.lights, B.lights, f),
    phase: (t - sr) / (ss - sr), sunrise: sr, sunset: ss, name: f < 0.5 ? a[1] : b[1],
  };
  // clouds, rain and fog grey the sky and dim the land
  const k = w ? kind(w.code) : 'clear';
  const grey = { clear: 0, partly: .15, overcast: .55, fog: .6, drizzle: .55, rain: .65, snow: .5, storm: .8 }[k] * (w ? Math.max(.4, (w.cloud || 0) / 100) : 0);
  const day = out.phase > -0.05 && out.phase < 1.05;
  if (grey > 0) {
    const g = day ? '#8b939c' : '#1b1f27';
    out.sky = out.sky.map(c => mix(c, g, grey));
    out.tint = mix(out.tint, day ? '#7d8794' : '#262b36', grey * .7);
    out.a = Math.min(.92, out.a + grey * (day ? .42 : .05));
    if (day) out.lights = Math.max(out.lights, k === 'storm' || k === 'rain' ? .45 : grey > .4 ? .25 : 0);
  }
  out.kind = k; out.grey = grey;
  return out;
}
