// The Avenue — draws the neighborhood as an isometric SVG.
// Pure function of (subdivisions, homes): returns { svg, viewBox }.
import { ICONS, LOGOS } from './icons.js?v=12';
import { landscape } from './landscape.js?v=12';

const TW = 56, TH = 28, ZH = 30;            // tile width/height, height scale
const CITY = { plaza: 2.3, row: 5.6 };        // how far downtown sits back from the avenue, and its block length
const GATE_X = -3;                          // the wall's west side, where the main gate stands
const P = (x, y, z = 0) => [(x - y) * TW / 2, (x + y) * TH / 2 - z * ZH];
const pts = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const paint = v => v.startsWith('#') || v.startsWith('rgb') ? `fill="${v}"` : `class="${v}"`;

export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = f < 0 ? 0 : 255, p = Math.abs(f);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
export function isLight(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150;
}
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const poly = (p, v, extra = '') => `<polygon points="${pts(p)}" ${paint(v)}${extra}/>`;
const tile = (x0, y0, x1, y1, v, z = 0, extra = '') => poly([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], v, extra);
function disc(cx, cy, r, v, z = 0, n = 28) {
  const a = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; a.push(P(cx + Math.cos(t) * r, cy + Math.sin(t) * r, z)); }
  return poly(a, v);
}
function box(x0, y0, x1, y1, z0, z1, c) {
  return poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], c.l) +
         poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], c.r) +
         poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], c.t);
}
// window helpers on the two visible walls
const onFront = (y, xa, xb, za, zb, v) => poly([P(xa, y, za), P(xb, y, za), P(xb, y, zb), P(xa, y, zb)], v);
const onSide = (x, ya, yb, za, zb, v) => poly([P(x, ya, za), P(x, yb, za), P(x, yb, zb), P(x, ya, zb)], v);
// text painted onto a wall: plane facing +y (runs along x) or facing +x (runs along y)
const planeY = (x, y, z) => { const [a, b] = P(x, y, z); return `matrix(0.894 0.447 0 1 ${a.toFixed(1)} ${b.toFixed(1)})`; };
const planeX = (x, y, z) => { const [a, b] = P(x, y, z); return `matrix(0.894 -0.447 0 1 ${a.toFixed(1)} ${b.toFixed(1)})`; };

const STYLE = {
  modern:  { w: 2.15, d: 1.65, h: 1.0,  rh: 0,    wall: 'hw-a', side: 'hw-b' },
  classic: { w: 1.9,  d: 1.5,  h: 0.82, rh: 0.72, wall: 'hw-a', side: 'hw-b' },
  tall:    { w: 1.6,  d: 1.42, h: 1.55, rh: 0.66, wall: 'hw-a', side: 'hw-b' },
};

/* ------------------------------------------------------------------ */
function house(home, lot, env = {}) {
  const s = STYLE[home.style] || STYLE.classic;
  const color = /^#[0-9a-f]{6}$/i.test(home.color) ? home.color : '#c8ff3d';
  const lx0 = lot.x0, lx1 = lot.x1, ly0 = lot.y0, ly1 = lot.y1;
  const x0 = lx0 + (lx1 - lx0 - s.w) / 2, x1 = x0 + s.w, y0 = ly0 + 0.45, y1 = y0 + s.d;
  const ym = (y0 + y1) / 2, h = s.h, top = h + s.rh;
  const dx = x0 + 0.42;                               // door / path line
  const glass = 'glass', frame = shade(color, -0.5);
  let g = '', light = '';
  const win = (svg) => { g += svg.replace('/>', ' class="win"/>'); light += svg.replace('/>', ' class="glow"/>'); };
  const string = (pa, pb, n0 = 0) => { const l = lightString(env, pa, pb, n0); g += l.g; light += l.light; };

  // lawn details: path to the street, shadow, then the house
  g += tile(dx - 0.2, y1, dx + 0.2, lot.street, 'g-path', 0.002);
  if (lot.pathTo != null) g += tile(Math.min(dx - 0.2, lot.pathTo), lot.street - 0.3, Math.max(dx + 0.2, lot.pathTo), lot.street, 'g-path', 0.002);
  const sh = 0.55 + h * 0.5;
  g += poly([P(x1, y0), P(x1 + sh, y0 - sh * 0.35), P(x1 + sh, y1 - sh * 0.35), P(x1, y1)], 'shadow');

  if (home.style === 'modern') {
    g += box(x0, y0, x1, y1, 0, h, { l: s.wall, r: s.side, t: 'hw-c' });
    // parapet in the app colour
    g += box(x0, y0, x1, y1, h, h + 0.12, { l: color, r: shade(color, -0.22), t: shade(color, 0.25) });
    g += tile(x0 + 0.08, y0 + 0.08, x1 - 0.08, y1 - 0.08, env.snow ? 'snowcap' : 'hw-roof', h + 0.12);
    string([x0, y1, h + 0.12], [x1, y1, h + 0.12]); string([x1, y1, h + 0.12], [x1, y0, h + 0.12], 1);
    // big glass front, door, side strip window
    win(onFront(y1, x0 + 0.82, x1 - 0.16, 0.14, h - 0.14, glass));
    g += onFront(y1, x0 + 0.2, x0 + 0.62, 0, 0.66, frame);
    g += onFront(y1, x0 + 0.16, x0 + 0.66, 0.66, 0.72, color);
    win(onSide(x1, y0 + 0.28, y1 - 0.28, 0.48, 0.8, glass));
  } else {
    const floors = home.style === 'tall' ? 2 : 1;
    g += box(x0, y0, x1, y1, 0, h, { l: s.wall, r: s.side, t: s.wall });
    if (floors === 2) g += onFront(y1, x0, x1, h / 2 - 0.02, h / 2 + 0.02, s.side);
    // roof: back slope, gable end, front slope (front slope carries the colour)
    const e = 0.14, roofBack = shade(color, -0.28), roof = shade(color, -0.06);
    g += poly([P(x0 - e, y0 - e, h), P(x1 + e, y0 - e, h), P(x1 + e, ym, top), P(x0 - e, ym, top)], roofBack);
    g += poly([P(x1, y0, h), P(x1, y1, h), P(x1, ym, top)], s.side);
    if (home.style === 'classic') g += box(x0 + 0.35, y0 + 0.2, x0 + 0.62, y0 + 0.45, h + 0.2, top + 0.25, { l: 'ch-l', r: 'ch-r', t: 'ch-t' });
    g += poly([P(x0 - e, ym, top), P(x1 + e, ym, top), P(x1 + e, y1 + e, h), P(x0 - e, y1 + e, h)], roof);
    if (env.snow) {
      const k = 0.62, yk = ym + (y1 + e - ym) * k, zk = top - (top - h) * k;
      g += poly([P(x0 - e, ym, top), P(x1 + e, ym, top), P(x1 + e, yk, zk), P(x0 - e, yk, zk)], 'snowcap');
    }
    g += poly([P(x1 + e, ym, top), P(x1 + e, y1 + e, h), P(x1 + e, y1 + e, h - 0.05), P(x1 + e, ym, top - 0.05)], shade(color, -0.4));
    string([x0 - e, y1 + e, h], [x1 + e, y1 + e, h]); string([x1 + e, y1 + e, h], [x1 + e, ym, top], 2); string([x1 + e, ym, top], [x1 + e, y0 - e, h], 3);
    // door + windows
    g += onFront(y1, x0 + 0.22, x0 + 0.6, 0, 0.62, frame);
    for (let f = 0; f < floors; f++) {
      const zb = f * (h / 2) + (floors === 2 ? 0.2 : 0.3), zt = zb + (floors === 2 ? 0.42 : 0.36);
      if (f === 1) win(onFront(y1, x0 + 0.22, x0 + 0.6, zb, zt, glass));
      win(onFront(y1, x0 + 0.86, x1 - 0.22, zb, zt, glass));
      win(onSide(x1, ym - 0.3, ym + 0.3, zb, zt, glass));
    }
  }
  if (env.decor === 'christmas') {
    // candy canes along the path
    for (const t of [0.3, 0.6, 0.9]) {
      const yy = y1 + (lot.street - y1) * t;
      for (const side of [-0.32, 0.32]) { const b = P(dx + side, yy), c = P(dx + side, yy, 0.32); g += `<path d="M${b[0]},${b[1]} L${c[0]},${c[1]} q0,-3 2.6,-3 q2.4,0 2.4,2.6" class="cane"/><path d="M${b[0]},${b[1]} L${c[0]},${c[1]} q0,-3 2.6,-3 q2.4,0 2.4,2.6" class="cane-stripe"/>`; }
    }
    // a light-up reindeer (or a snowman when it snows) on the lawn
    const rx = lx1 - 0.55, ry = ly1 - 0.6, rp = P(rx, ry);
    if (env.snow) {
      g += `<circle cx="${rp[0]}" cy="${rp[1] - 5}" r="5.5" class="snowman"/><circle cx="${rp[0]}" cy="${rp[1] - 13}" r="4" class="snowman"/><circle cx="${rp[0] + 1.2}" cy="${rp[1] - 13.5}" r=".8" fill="#e8742c"/><rect x="${rp[0] - 3}" y="${rp[1] - 20}" width="6" height="3.5" fill="#1d1d1d"/><path d="M${rp[0] - 3.5},${rp[1] - 10} h7" stroke="#d33b3b" stroke-width="1.6"/>`;
    } else {
      const deer = `M${rp[0] - 8},${rp[1] - 8} h11 l3,-5 l3,-1 M${rp[0] + 6},${rp[1] - 14} l-1,-4 M${rp[0] + 6},${rp[1] - 14} l2,-3.5 M${rp[0] - 7},${rp[1] - 8} v8 M${rp[0] - 4},${rp[1] - 8} v8 M${rp[0] + 1},${rp[1] - 8} v8 M${rp[0] + 3.5},${rp[1] - 8} v8`;
      g += `<path d="${deer}" class="deer"/>`;
      light += `<path d="${deer}" class="deer-glow"/>`;
    }
    // presents by the door
    const pp = P(x0 + 0.75, y1 + 0.18);
    g += `<rect x="${pp[0]}" y="${pp[1] - 5}" width="5" height="4.5" rx=".6" fill="#d33b3b"/><rect x="${pp[0] + 2.1}" y="${pp[1] - 5}" width=".9" height="4.5" fill="#ffd34d"/><rect x="${pp[0] + 5.6}" y="${pp[1] - 4}" width="4" height="3.6" rx=".6" fill="#2e8fe0"/><rect x="${pp[0] + 7.2}" y="${pp[1] - 4}" width=".8" height="3.6" fill="#fff"/>`;
    const w = P(x0 + 0.41, y1 + 0.01, home.style === 'modern' ? 0.5 : 0.48);
    g += `<circle cx="${w[0].toFixed(1)}" cy="${w[1].toFixed(1)}" r="3.4" class="wreath"/><circle cx="${(w[0] + 0.5).toFixed(1)}" cy="${(w[1] + 3).toFixed(1)}" r="1.3" class="bow"/>`;
  }
  // front shrubs and a little lamp by the path
  g += `<circle cx="${P(x0 + 0.08, y1 + 0.2)[0]}" cy="${P(x0 + 0.08, y1 + 0.2, 0.18)[1]}" r="5.5" class="shrub"/>`;
  g += `<circle cx="${P(x1 - 0.1, y1 + 0.22)[0]}" cy="${P(x1 - 0.1, y1 + 0.22, 0.16)[1]}" r="6.5" class="shrub b"/>`;

  const peak = home.style === 'modern' ? P((x0 + x1) / 2, ym, h + 0.12) : P((x0 + x1) / 2, ym, top);
  return { depth: (x0 + x1) / 2 + ym, g, light, ...pin(home, lot, peak) };
}

// holiday string lights between two 3D points
function lightString(env, pa, pb, n0 = 0) {
  let g = '', light = '';
  const items = [];
  if (!env.decor) return { g, light, items };
  const cols = env.decor === 'christmas' ? ['#ff4d4d', '#ffd34d', '#4dd2ff', '#5dff8a'] : ['#ffe9a8', '#ffffff', '#ffcf5a'];
  const a = P(...pa), b = P(...pb), n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6));
  for (let i = 0; i <= n; i++) {
    const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n + Math.sin(i / n * Math.PI) * 1.5, c = cols[(i + n0) % cols.length];
    g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5" fill="${c}" class="xl"/>`;
    const glow = `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="${c}" class="xlg" style="animation-delay:${((i * 0.37) % 2).toFixed(2)}s"/>`;
    light += glow; items.push([x, y, glow]);
  }
  return { g, light, items };
}

// the app's mark floating over its roof, and its name plate at the curb
function pin(home, lot, peak) {
  const color = /^#[0-9a-f]{6}$/i.test(home.color) ? home.color : '#c8ff3d';
  const anchor = [peak[0], peak[1] - 34];
  const ink = isLight(color) ? '#111214' : '#ffffff';
  const badge = `<line x1="${anchor[0]}" y1="${anchor[1] + 18}" x2="${peak[0]}" y2="${peak[1] - 3}" class="stem"/>
    <g transform="translate(${anchor[0].toFixed(1)} ${anchor[1].toFixed(1)})"><g class="badge">
${LOGOS[home.logo] ? `<rect x="-19" y="-19" width="38" height="38" rx="11" class="logo-tile" stroke="${color}"/>
      <svg x="-13" y="-13" width="26" height="26" viewBox="0 0 30 30">${LOGOS[home.logo]}</svg>` : `<rect x="-18" y="-18" width="36" height="36" rx="10" fill="${color}"/>
      <rect x="-18" y="-18" width="36" height="36" rx="10" class="badge-sheen"/>
      <svg x="-11" y="-11" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[home.icon] || ICONS.spark}</svg>`}
    </g></g>`;
  const lp = P((lot.x0 + lot.x1) / 2 + 0.25, lot.y1 + 0.05);
  const w = Math.max(54, home.name.length * 6.4 + 22);
  const label = `<g class="plate" transform="translate(${lp[0].toFixed(1)} ${(lp[1] + 4).toFixed(1)})"><rect x="${-w / 2}" y="-10" width="${w}" height="20" rx="10"/><text y="0.5">${esc(home.name)}</text></g>`;
  return { badge, label };
}

// Lights are painted over the whole map, so one behind a building would shine through it.
// covers(): is a screen point inside the outline of the box [x0, y0, x1, y1, h]?
const covers = ([x0, y0, x1, y1, h], px, py) => {
  const u = px / (TW / 2), v = py / (TH / 2);
  return Math.max(2 * x0 - u, 2 * y0 + u, v) < Math.min(2 * x1 - u, 2 * y1 + u, v + h * 2 * ZH / TH);
};
const midOf = q => [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];

// Downtown: the same homes drawn as office towers. The house style picks the shape.
const TOWER = {
  modern:  { w: 1.9,  d: 1.7, h: 4.1, glass: '#5f7f92' },    // glass slab with a crown band
  classic: { w: 1.9,  d: 1.7, h: 3.7, glass: '#7f93a3' },    // steps back twice toward the top
  tall:    { w: 1.75, d: 1.6, h: 4.9, glass: '#566a7d' },    // slim, with a slanted top
};
function tower(home, lot, env = {}) {
  const T = TOWER[home.style] || TOWER.classic, h = T.h * (lot.row ? 0.6 : 1);   // front rows stay lower, so they don't hide the ones behind
  const color = /^#[0-9a-f]{6}$/i.test(home.color) ? home.color : '#c8ff3d';
  const x0 = lot.x0 + (lot.x1 - lot.x0 - T.w) / 2, x1 = x0 + T.w, y0 = lot.y0 + 0.5, y1 = y0 + T.d, xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
  const lit = rng([...String(home.id)].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, 7));
  let g = '';
  const lights = [], glow = (q, cls) => lights.push([...midOf(q), poly(q, cls)]);
  const string = (a, b, n0) => { const l = lightString(env, a, b, n0); g += l.g; lights.push(...l.items); };
  // a glass block: floor-to-ceiling panes with a slim floor line between storeys
  const block = (ax, ay, bx, by, z0, z1) => {
    const body = shade(T.glass, -0.42), n = Math.max(1, Math.round((z1 - z0) / 0.36)), fh = (z1 - z0) / n;
    g += box(ax, ay, bx, by, z0, z1, { l: body, r: shade(body, -0.25), t: '#c3c8cc' });
    const nx = Math.round((bx - ax) / 0.33), ny = Math.round((by - ay) / 0.33), px = (bx - ax) / nx, py = (by - ay) / ny;
    for (let f = 0; f < n; f++) {
      const a = z0 + f * fh + 0.06, b = z0 + (f + 1) * fh - 0.03, sky = f / n * 0.3;
      for (let i = 0; i < nx; i++) { const q = [P(ax + i * px + 0.03, by, a), P(ax + (i + 1) * px - 0.03, by, a), P(ax + (i + 1) * px - 0.03, by, b), P(ax + i * px + 0.03, by, b)]; g += poly(q, shade(T.glass, 0.12 + sky)); if (lit() > 0.42) glow(q, 'win-lit warm'); }
      for (let i = 0; i < ny; i++) { const q = [P(bx, ay + i * py + 0.03, a), P(bx, ay + (i + 1) * py - 0.03, a), P(bx, ay + (i + 1) * py - 0.03, b), P(bx, ay + i * py + 0.03, b)]; g += poly(q, shade(T.glass, -0.14 + sky)); if (lit() > 0.5) glow(q, 'win-lit warm'); }
    }
  };
  const trim = (ax, ay, bx, by, z, t = 0.14, o = 0.04) => { g += box(ax - o, ay - o, bx + o, by + o, z, z + t, { l: color, r: shade(color, -0.24), t: shade(color, 0.2) }); };
  const roof = (ax, ay, bx, by, z) => { g += tile(ax + 0.08, ay + 0.08, bx - 0.08, by - 0.08, env.snow ? 'snowcap' : 'hw-roof', z); };

  g += tile(lot.x0 + 0.15, lot.y0 + 0.2, lot.x1 - 0.15, lot.y1 - 0.12, 'g-plaza', 0.002);
  g += tile(xm - 0.35, y1, xm + 0.35, lot.street, 'g-path', 0.003);
  g += poly([P(x1, y0), P(x1 + 1.5, y0 - 0.5), P(x1 + 1.5, y1 - 0.5), P(x1, y1)], 'shadow');
  // lobby: a stone base with a wide lit entrance and a canopy in the app colour
  g += box(x0 - 0.06, y0 - 0.06, x1 + 0.06, y1 + 0.06, 0, 0.5, { l: 'stone', r: 'stone-d', t: 'stone-top' });
  const door = onFront(y1 + 0.06, xm - 0.42, xm + 0.42, 0, 0.36, 'glass');
  g += door + onSide(x1 + 0.06, y0 + 0.25, y1 - 0.25, 0.1, 0.38, 'glass');
  glow([P(xm - 0.42, y1 + 0.06, 0), P(xm + 0.42, y1 + 0.06, 0), P(xm + 0.42, y1 + 0.06, 0.36), P(xm - 0.42, y1 + 0.06, 0.36)], 'glow');
  glow([P(x1 + 0.06, y0 + 0.25, 0.1), P(x1 + 0.06, y1 - 0.25, 0.1), P(x1 + 0.06, y1 - 0.25, 0.38), P(x1 + 0.06, y0 + 0.25, 0.38)], 'glow');
  g += box(xm - 0.52, y1 + 0.06, xm + 0.52, y1 + 0.34, 0.38, 0.45, { l: color, r: shade(color, -0.24), t: shade(color, 0.2) });

  let peakZ;
  if (home.style === 'modern') {
    block(x0, y0, x1, y1, 0.5, h);
    trim(x0, y0, x1, y1, h, 0.3); roof(x0, y0, x1, y1, h + 0.3);
    g += box(xm - 0.35, ym - 0.4, xm + 0.3, ym + 0.1, h + 0.3, h + 0.52, { l: '#b9bec3', r: '#969ca2', t: env.snow ? 'snowcap' : '#d2d6d9' });
    string([x0, y1, h + 0.3], [x1, y1, h + 0.3]); string([x1, y1, h + 0.3], [x1, y0, h + 0.3], 1);
    peakZ = h + 0.4;
  } else if (home.style === 'tall') {
    const lo = h - 0.55;
    block(x0, y0, x1, y1, 0.5, lo);
    // one slanted roof plane, rising to the back
    g += poly([P(x1, y0, lo), P(x1, y1, lo), P(x1, y0, h + 0.35)], shade(T.glass, -0.35));
    g += poly([P(x0, y0, h + 0.35), P(x1, y0, h + 0.35), P(x1, y1, lo), P(x0, y1, lo)], color);
    if (env.snow) g += poly([P(x0, y0, h + 0.35), P(x1, y0, h + 0.35), P(x1, ym, (lo + h + 0.35) / 2), P(x0, ym, (lo + h + 0.35) / 2)], 'snowcap');
    g += onFront(y1, x0, x1, lo - 0.1, lo, shade(color, -0.2)) + onSide(x1, y0, y1, lo - 0.1, lo, shade(color, -0.4));
    string([x0, y1, lo], [x1, y1, lo]); string([x1, y1, lo], [x1, y0, h + 0.35], 2);
    peakZ = h;
  } else {
    const z1 = 0.5 + (h - 0.5) * 0.52, z2 = 0.5 + (h - 0.5) * 0.82, a = 0.2, b = 0.42;
    block(x0, y0, x1, y1, 0.5, z1); trim(x0, y0, x1, y1, z1, 0.1); roof(x0, y0, x1, y1, z1 + 0.1);
    block(x0 + a, y0 + a, x1 - a, y1 - a, z1 + 0.1, z2); trim(x0 + a, y0 + a, x1 - a, y1 - a, z2, 0.1); roof(x0 + a, y0 + a, x1 - a, y1 - a, z2 + 0.1);
    block(x0 + b, y0 + b, x1 - b, y1 - b, z2 + 0.1, h); trim(x0 + b, y0 + b, x1 - b, y1 - b, h, 0.16); roof(x0 + b, y0 + b, x1 - b, y1 - b, h + 0.16);
    string([x0, y1, z1 + 0.1], [x1, y1, z1 + 0.1]); string([x1, y1, z1 + 0.1], [x1, y0, z1 + 0.1], 1);
    string([x0 + b, y1 - b, h + 0.16], [x1 - b, y1 - b, h + 0.16]); string([x1 - b, y1 - b, h + 0.16], [x1 - b, y0 + b, h + 0.16], 1);
    peakZ = h + 0.16;
  }
  if (env.decor === 'christmas') { const w = P(xm, y1 + 0.35, 0.56); g += `<circle cx="${w[0].toFixed(1)}" cy="${w[1].toFixed(1)}" r="4" class="wreath"/><circle cx="${w[0].toFixed(1)}" cy="${(w[1] + 3.4).toFixed(1)}" r="1.4" class="bow"/>`; }
  for (const x of [x0 + 0.05, x1 - 0.05]) g += box(x - 0.16, y1 + 0.3, x + 0.16, y1 + 0.52, 0, 0.14, { l: 'stone-d', r: 'stone-dd', t: 'shrub' });
  return { depth: xm + ym, g, light: '', lights, solid: [x0, y0, x1, y1, home.style === 'classic' ? 0.5 + (h - 0.5) * 0.82 : h], ...pin(home, lot, P(xm, ym, peakZ)) };
}
// the plain buildings that fill out downtown: no name, nothing to tap
function midrise(x, y, w, d, h, c, env, rand) {
  let g = poly([P(x + w, y), P(x + w + h * 0.4, y - h * 0.14), P(x + w + h * 0.4, y + d - h * 0.14), P(x + w, y + d)], 'shadow') + box(x, y, x + w, y + d, 0, h, { l: c, r: shade(c, -0.2), t: env.snow ? 'snowcap' : shade(c, 0.12) });
  const lights = [], glow = (q, cls) => lights.push([...midOf(q), poly(q, cls)]);
  for (let z = 0.25; z < h - 0.25; z += 0.42) {
    for (let i = x + 0.14; i < x + w - 0.24; i += 0.34) { const q = [P(i, y + d, z), P(i + 0.2, y + d, z), P(i + 0.2, y + d, z + 0.24), P(i, y + d, z + 0.24)]; g += poly(q, shade(c, -0.34)); if (rand() > 0.6) glow(q, 'win-lit warm'); }
    for (let i = y + 0.14; i < y + d - 0.24; i += 0.34) { const q = [P(x + w, i, z), P(x + w, i + 0.2, z), P(x + w, i + 0.2, z + 0.24), P(x + w, i, z + 0.24)]; g += poly(q, shade(c, -0.45)); if (rand() > 0.65) glow(q, 'win-lit warm'); }
  }
  g += box(x + 0.2, y + 0.2, x + 0.6, y + 0.5, h, h + 0.16, { l: shade(c, -0.1), r: shade(c, -0.28), t: env.snow ? 'snowcap' : shade(c, 0.05) });
  return { depth: x + w / 2 + y + d / 2, g, lights, solid: [x, y, x + w, y + d, h] };
}

const signLen = sub => Math.max(1.5, sub.name.length * 0.15 + 0.5);
function forSale(lot, sub) {
  const cx = (lot.x0 + lot.x1) / 2, cy = (lot.y0 + lot.y1) / 2 + 0.2;
  let g = '';
  g += tile(lot.x0 + 0.5, lot.y0 + 0.5, lot.x1 - 0.5, lot.y1 - 0.7, 'g-plot', 0.003);
  for (const [px, py] of [[lot.x0 + 0.5, lot.y0 + 0.5], [lot.x1 - 0.5, lot.y0 + 0.5], [lot.x1 - 0.5, lot.y1 - 0.7], [lot.x0 + 0.5, lot.y1 - 0.7]]) {
    const a = P(px, py), b = P(px, py, 0.22); g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="stake"/>`;
  }
  const a = P(cx, cy), b = P(cx, cy, 1.05);
  g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="post"/>`;
  g += poly([P(cx - 0.55, cy, 0.62), P(cx + 0.55, cy, 0.62), P(cx + 0.55, cy, 1.0), P(cx - 0.55, cy, 1.0)], 'sale-board');
  g += `<text class="sale-text" transform="${planeY(cx, cy, 0.81)}">FOR SALE</text>`;
  const lp = P(cx + 0.2, lot.y1 + 0.05);
  const label = `<g class="plate ghost" transform="translate(${lp[0].toFixed(1)} ${(lp[1] + 4).toFixed(1)})"><rect x="-44" y="-10" width="88" height="20" rx="10"/><text y="0.5">+ Add a home</text></g>`;
  return { depth: cx + cy, g: `<g class="sale" data-sub="${esc(sub.id)}">${g}</g>`, label: `<g class="sale" data-sub="${esc(sub.id)}">${label}</g>` };
}

// A lot that is spoken for: a slab with the frame going up and a sign, but nothing to open yet.
function comingSoon(lot, home, env) {
  const x0 = lot.x0 + 0.6, x1 = lot.x1 - 0.55, y0 = lot.y0 + 0.5, y1 = lot.y1 - 1.05, h = 0.85, ym = (y0 + y1) / 2, top = h + 0.6;
  const id = esc(home.id);
  const l = (a, b) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>`;
  let g = tile(lot.x0 + 0.35, lot.y0 + 0.35, lot.x1 - 0.35, lot.y1 - 0.45, 'g-plot', 0.003);
  g += box(x0 - 0.08, y0 - 0.08, x1 + 0.08, y1 + 0.08, 0, 0.08, { l: 'stone-d', r: 'stone-dd', t: 'stone-top' });
  g += '<g class="frame">';
  for (let i = 0; i <= 5; i++) { const x = x0 + (x1 - x0) * i / 5; g += l(P(x, y0, 0.08), P(x, y0, h)) + l(P(x, y1, 0.08), P(x, y1, h)) + l(P(x, y0, h), P(x, ym, top)) + l(P(x, ym, top), P(x, y1, h)); }
  for (let i = 1; i < 4; i++) { const y = y0 + (y1 - y0) * i / 4; g += l(P(x0, y, 0.08), P(x0, y, h)) + l(P(x1, y, 0.08), P(x1, y, h)); }
  for (const y of [y0, y1]) g += l(P(x0, y, h), P(x1, y, h));
  for (const x of [x0, x1]) g += l(P(x, y0, h), P(x, y1, h));
  g += l(P(x0, ym, top), P(x1, ym, top)) + '</g>';
  const cx = (lot.x0 + lot.x1) / 2, sy = lot.y1 - 0.55, a = P(cx, sy), b = P(cx, sy, 0.4);
  g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="post"/>` + poly([P(cx - 0.68, sy, 0.3), P(cx + 0.68, sy, 0.3), P(cx + 0.68, sy, 0.66), P(cx - 0.68, sy, 0.66)], 'soon-board');
  g += `<text class="soon-text" transform="${planeY(cx, sy, 0.48)}">RESERVED</text>`;
  const lp = P((lot.x0 + lot.x1) / 2 + 0.25, lot.y1 + 0.05);
  const label = `<g class="plate soon" transform="translate(${lp[0].toFixed(1)} ${(lp[1] + 4).toFixed(1)})"><rect x="-44" y="-10" width="88" height="20" rx="10"/><text y="0.5">Coming soon</text></g>`;
  return { depth: cx + ym, g: `<g class="soon-lot" data-soon="${id}">${g}</g>`, label: `<g class="soon-lot" data-soon="${id}">${label}</g>` };
}

function tree(x, y, s, kind, env = {}) {
  const base = P(x, y), top = P(x, y, 0.75 * s);
  const r = 9 * s;
  let g = `<ellipse cx="${base[0] + 7 * s}" cy="${base[1] + 1}" rx="${r * 1.05}" ry="${r * 0.42}" class="shadow"/>`;
  g += `<line x1="${base[0]}" y1="${base[1]}" x2="${top[0]}" y2="${top[1]}" class="trunk" stroke-width="${2.2 * s}"/>`;
  if (env.season === 'winter' && kind !== 'cypress') {
    const t2 = P(x, y, 1.05 * s), m = P(x, y, 0.55 * s);
    g = g.replace(/<line[^>]*class="trunk"[^>]*\/>/, '');
    g += `<path d="M${base[0]},${base[1]} L${t2[0]},${t2[1]} M${m[0]},${m[1]} l${-r * .75},${-r * .8} M${m[0]},${m[1] - r * .35} l${r * .8},${-r * .9} M${top[0]},${top[1]} l${-r * .55},${-r * .75} M${top[0]},${top[1] - r * .2} l${r * .5},${-r * .7} M${m[0] - r * .45},${m[1] - r * .48} l${-r * .35},${-r * .15} M${m[0] + r * .45},${m[1] - r * .85} l${r * .32},${-r * .2}" class="twig" stroke-width="${(1.5 * s).toFixed(2)}"/>`;
    if (env.snow) g += `<circle cx="${m[0] - r * .55}" cy="${m[1] - r * .62}" r="${1.4 * s}" class="flake"/><circle cx="${m[0] + r * .6}" cy="${m[1] - r * 1.0}" r="${1.4 * s}" class="flake"/><circle cx="${top[0]}" cy="${t2[1] + 1}" r="${1.5 * s}" class="flake"/>`;
    return { depth: x + y, g };
  }
  if (kind === 'cypress') {
    g += `<ellipse cx="${top[0]}" cy="${top[1] - r * 0.9}" rx="${r * 0.55}" ry="${r * 1.45}" class="crown c"/>`;
    g += `<ellipse cx="${top[0] - r * 0.15}" cy="${top[1] - r * 1.05}" rx="${r * 0.3}" ry="${r * 1.0}" class="crown-hi"/>`;
    if (env.snow) g += `<ellipse cx="${top[0]}" cy="${top[1] - r * 2.05}" rx="${r * 0.3}" ry="${r * 0.32}" class="flake"/>`;
  } else {
    g += `<circle cx="${top[0]}" cy="${top[1] - r * 0.55}" r="${r}" class="crown ${kind}"/>`;
    g += `<circle cx="${top[0] - r * 0.35}" cy="${top[1] - r * 0.85}" r="${r * 0.55}" class="crown-hi"/>`;
  }
  return { depth: x + y, g };
}
function lamp(x, y) {
  const a = P(x, y), b = P(x, y, 1.35);
  return {
    depth: x + y,
    g: `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="lamp-post"/><circle cx="${b[0]}" cy="${b[1]}" r="2.6" class="lamp-head"/>`,
    light: `<circle cx="${b[0]}" cy="${b[1]}" r="22" class="halo"/><circle cx="${b[0]}" cy="${b[1]}" r="3" class="bulb"/><ellipse cx="${a[0]}" cy="${a[1]}" rx="26" ry="12" class="pool"/>`,
  };
}

/* ------------------------------------------------------------------ */
// Where a subdivision goes, from its `place`:
//   (none)     inside the wall, alternating sides of the avenue
//   'enclave'  inside the wall, on the north side, behind its own wall, checkpoint and gate
//   'city'     inside the wall like an ordinary street, but its homes are towers behind a plaza
//   'court'    before the main gate, off the entry road: homes around a round shared green
//              (there is room for one; any more go inside)
export function layout(subs, homes) {
  const LOT = 3.2, ROW = 5.0, LANE = 1.2, SETBACK = 1.75;
  const cols = { 1: 0, '-1': 0 };
  let outside = false;
  return subs.map(sub => {
    const out = sub.place === 'court' && !outside, enclave = sub.place === 'enclave', city = sub.place === 'city';
    if (out) outside = true;
    const PER_ROW = 3;
    const mine = homes.filter(h => h.sub === sub.id);
    const slots = mine.length + 1;
    if (out) return court(sub, mine, slots);
    const rows = Math.ceil(slots / PER_ROW);
    const side = enclave || cols[1] > cols[-1] ? -1 : 1;
    const W = LANE + PER_ROW * LOT + 0.4;
    const X0 = 2 + cols[side]++ * (LANE + 3 * LOT + 4.2);
    const north = enclave ? SETBACK : 0;        // the enclave sits back from the avenue, behind a forecourt
    const south = city ? CITY.plaza : 0, gap = city ? CITY.row : ROW;
    const lots = [];
    const streets = [];
    for (let r = 0; r < rows; r++) {
      let s0, s1, ly0, ly1;
      if (side === 1) { ly0 = 2.7 + south + r * gap; ly1 = ly0 + LOT; s0 = ly1 + 0.2; s1 = s0 + 1.1; }
      else { s1 = -1.35 - north - r * ROW; s0 = s1 - 1.1; ly1 = s0 - 0.2; ly0 = ly1 - LOT; }
      streets.push({ s0, s1 });
      for (let c = 0; c < PER_ROW; c++) {
        const j = r * PER_ROW + c; if (j >= slots) break;
        const x0 = X0 + LANE + 0.25 + c * LOT;
        lots.push({ x0: x0 + 0.1, x1: x0 + LOT - 0.15, y0: ly0, y1: ly1, street: s0, row: r, home: mine[j] || null });
      }
    }
    const yTop = side === 1 ? 2.35 : Math.min(...streets.map(s => s.s0)) - LOT - (enclave ? 0.95 : 0.5);
    const yBot = side === 1 ? Math.max(...streets.map(s => s.s1)) + 0.5 : -0.35;
    return { sub, side, out, enclave, city, x0: X0 - 0.4, x1: X0 + W + 1.3, X0, W, lots, streets, rows, yTop, yBot };
  });
}

// A court: a short lane to a turning circle around a green, with four lots facing it.
// When all four are taken, the lane carries on north to another circle.
const COURT = { road: 1.95, green: 1.15, lot: 3.05, step: 7.4 };
function court(sub, mine, slots) {
  const L = COURT.lot, R = COURT.road, n = Math.ceil(slots / 4);
  const half = R + 0.3 + L + 0.35, cx = GATE_X - 1.5 - half, lots = [], circles = [];
  for (let k = 0; k < n; k++) {
    const cy = -3.45 - k * COURT.step;
    circles.push({ cx, cy });
    const back = cy - R - 0.3, edge = (y) => Math.sqrt(R * R - (y - cy) ** 2) + 0.16;
    const top = back + 0.75, low = cy + 1.0;
    const add = (x0, y1, street, dir) => { const h = mine[lots.length] || null; lots.push({ x0, x1: x0 + L, y0: y1 - L, y1, street, pathTo: cx + dir * edge(street - 0.15), row: 0, home: h }); };
    add(cx - 0.75 - L, back, top, -1);
    add(cx + 0.75, back, top, 1);
    add(cx - R - 0.3 - L, cy + 1.6, low, -1);
    add(cx + R + 0.3, cy + 1.6, low, 1);
  }
  return { sub, side: -1, out: true, X0: cx - 0.6, W: 1.2, x0: cx - half, x1: cx + half, circles, lots, streets: [], rows: n, yTop: circles[n - 1].cy - R - 0.3 - L - 0.45, yBot: -0.35 };
}

export function drawScene(subs, homes, opts = {}) {
  const env = { season: opts.season || 'summer', snow: !!opts.snow, decor: opts.decor || null, year: opts.year };
  const blocks = layout(subs, homes);
  const inside = blocks.filter(b => !b.out);
  const xEnd = Math.max(10, ...inside.map(b => b.X0 + b.W + 1.5));
  const WX0 = GATE_X, WX1 = xEnd + 4.2;
  const WY0 = Math.min(-3.2, ...inside.map(b => b.yTop - 1.2));
  const WY1 = Math.max(5.2, ...inside.map(b => b.yBot + 1.2));
  const NY0 = Math.min(WY0, ...blocks.map(b => b.yTop - 1.2));   // the northern land starts past this line
  // the whole world: a rectangle around the wall, big enough for the hometown landscape,
  // with Prosper to the west, Vernon Hills to the north and Dallas closing it to the south
  const CX = (WX0 + WX1) / 2, CY = (WY0 + WY1) / 2;
  const X0 = WX0 - 50, X1 = Math.max(WX1 + 22, CX + 34), Y0 = NY0 - 34, Y1 = Math.max(WY1 + 28, 40);
  const rand = rng(7 + homes.length * 31 + subs.length * 7);

  let ground = '', objs = [], light = '', badges = '', labels = '', signs = '';
  const solids = [];                            // downtown's buildings, for hiding lights behind them
  const shines = (x, y, depth) => !solids.some(o => o.depth > depth + 0.01 && covers(o.solid, x, y));
  const blocked = [];                           // rectangles trees must avoid
  const block = (x0, y0, x1, y1) => blocked.push([x0, y0, x1, y1]);

  // land inside the wall and the avenue (the land outside comes from landscape())
  let inner = tile(WX0, WY0, WX1, WY1, 'g-land');
  inner += tile(WX0 - 0.2, -0.35, xEnd, 2.35, 'g-walk');
  inner += tile(WX0 - 0.2, 0, xEnd, 2, 'g-road');
  block(WX0 - 1, -0.6, xEnd + 4, 2.6);
  for (let x = WX0 + 0.2; x < xEnd - 0.6; x += 1.15) inner += tile(x, 0.97, x + 0.55, 1.03, 'g-dash', 0.001);
  ground += inner;
  // roundabout + fountain at the end of the avenue
  const RX = xEnd + 1.3, RY = 1;
  ground += disc(RX, RY, 2.35, 'g-walk') + disc(RX, RY, 2.0, 'g-road') + disc(RX, RY, 1.05, 'g-district') + disc(RX, RY, 0.95, 'g-lot');
  block(RX - 2.6, RY - 2.6, RX + 2.6, RY + 2.6);
  if (env.decor === 'christmas') {
    const b = P(RX, RY), tiers = [[30, 0], [24, 16], [17, 30], [10, 42]];
    let g = `<ellipse cx="${b[0] + 10}" cy="${b[1] + 2}" rx="30" ry="11" class="shadow"/><rect x="${b[0] - 3}" y="${b[1] - 8}" width="6" height="9" class="trunk-f"/>`;
    for (const [w, up] of tiers) g += `<polygon points="${b[0] - w},${b[1] - 6 - up} ${b[0] + w},${b[1] - 6 - up} ${b[0]},${b[1] - 34 - up}" class="xtree"/><polygon points="${b[0]},${b[1] - 6 - up} ${b[0] + w},${b[1] - 6 - up} ${b[0]},${b[1] - 34 - up}" class="xtree-r"/>`;
    const cols = ['#ff4d4d', '#ffd34d', '#4dd2ff', '#ffffff', '#ff8adf'];
    for (let i = 0; i < 26; i++) {
      const tier = tiers[i % 4], fy = (i * 0.618) % 1, yy = b[1] - 8 - tier[1] - fy * 24, half = tier[0] * (1 - fy * 0.85), xx = b[0] + ((i * 0.37) % 1 * 2 - 1) * half * 0.8, c = cols[i % cols.length];
      g += `<circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="1.7" fill="${c}" class="xl"/>`;
      light += `<circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="5" fill="${c}" class="xlg" style="animation-delay:${(i * 0.29 % 2).toFixed(2)}s"/>`;
    }
    g += `<path d="M${b[0]},${b[1] - 84} l2.4,5 5.4,.6 -4,3.7 1.1,5.3 -4.9,-2.7 -4.9,2.7 1.1,-5.3 -4,-3.7 5.4,-.6z" class="star"/>`;
    light += `<circle cx="${b[0]}" cy="${b[1] - 79}" r="20" class="halo"/>`;
    for (const [dx, w, c] of [[-20, 9, '#d33b3b'], [14, 8, '#2e8fe0'], [-6, 7, '#e9c77b']]) g += `<rect x="${b[0] + dx}" y="${b[1] - 4}" width="${w}" height="${w * 0.8}" rx="1" fill="${c}"/><rect x="${b[0] + dx + w / 2 - 0.8}" y="${b[1] - 4}" width="1.6" height="${w * 0.8}" fill="#fff" opacity=".8"/>`;
    objs.push({ depth: RX + RY, g });
  } else {
    let g = disc(RX, RY, 0.62, 'stone', 0.0) + disc(RX, RY, 0.62, 'stone-top', 0.16) + disc(RX, RY, 0.5, 'water', 0.161);
    const a = P(RX, RY, 0.16), b = P(RX, RY, 0.75);
    g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="jet"/><circle cx="${b[0]}" cy="${b[1]}" r="3.2" class="spray"/>`;
    objs.push({ depth: RX + RY, g });
    light += `<circle cx="${P(RX, RY, 0.3)[0]}" cy="${P(RX, RY, 0.3)[1]}" r="26" class="halo cool"/>`;
  }

  // The enclave: a second, taller wall inside the wall. A forecourt off the avenue with a guard
  // booth and a barrier arm, then iron gates that stay shut until you reach for a home inside.
  const FY = -2.35;                             // the line its front wall and gate stand on
  function drawEnclave({ sub, X0, W, yTop }) {
    const ex0 = X0 - 1.5, ex1 = X0 + W + 1.3, T = 0.24, H = 0.78;
    const gx0 = X0 - 0.62, gx1 = X0 + 1.82, gm = (gx0 + gx1) / 2, gy = FY - T / 2;
    const wall = { l: 'ew-l', r: 'ew-r', t: 'ew-t' }, cap = { l: 'ec-l', r: 'ec-r', t: 'ec-t' };
    const xmas = env.decor === 'christmas';
    const line = (a, c, cls = '') => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${c[0].toFixed(1)}" y2="${c[1].toFixed(1)}"${cls && ` class="${cls}"`}/>`;
    // one stretch of wall, with iron spikes along the top
    const run = (x0, y0, x1, y1) => {
      const alongX = x1 - x0 > y1 - y0, n = Math.round((alongX ? x1 - x0 : y1 - y0) / 0.2);
      let g = box(x0, y0, x1, y1, 0, H, wall) + '<g class="spikes">';
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = alongX ? x0 + (x1 - x0) * t : (x0 + x1) / 2, y = alongX ? (y0 + y1) / 2 : y0 + (y1 - y0) * t; g += line(P(x, y, H), P(x, y, H + 0.27)); }
      const a = alongX ? P(x0, (y0 + y1) / 2, H + 0.17) : P((x0 + x1) / 2, y0, H + 0.17), c = alongX ? P(x1, (y0 + y1) / 2, H + 0.17) : P((x0 + x1) / 2, y1, H + 0.17);
      // the back and left walls sit behind everything next to them
      objs.push({ depth: y1 < FY && x1 < ex1 - T || y0 === yTop ? x0 + y0 : x1 + y1 - 0.2, g: g + line(a, c) + '</g>' });
    };
    const post = (x, y, h, s = 0.36) => objs.push({ depth: x + y + s + 0.57, g: box(x - s / 2, y - s / 2, x + s / 2, y + s / 2, 0, h, wall) + box(x - s / 2 - 0.05, y - s / 2 - 0.05, x + s / 2 + 0.05, y + s / 2 + 0.05, h, h + 0.09, cap) });
    const split = (a, c, f) => { const n = Math.max(1, Math.round(c - a)); for (let i = 0; i < n; i++) f(a + (c - a) * i / n, a + (c - a) * (i + 1) / n); };
    split(ex0, ex1, (a, c) => run(a, yTop, c, yTop + T));
    split(yTop, FY, (a, c) => { run(ex0, a, ex0 + T, c); run(ex1 - T, a, ex1, c); });
    split(ex0, gx0, (a, c) => run(a, FY - T, c, FY));
    split(gx1, ex1, (a, c) => run(a, FY - T, c, FY));
    for (const x of [ex0 + T / 2, ex1 - T / 2]) for (const y of [yTop + T / 2, FY - T / 2]) post(x, y, 1.0);
    const uplight = (x, y) => { const p = P(x, y, 1.12); light += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="13" class="halo"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.8" class="bulb"/>`; };
    for (let x = gx1 + 3.2; x < ex1 - 1.2; x += 3.2) { post(x, gy, 1.0); uplight(x, gy); }
    for (const [x, y] of [[ex0 + T / 2, gy], [ex1 - T / 2, gy], [ex1 - T / 2, (yTop + FY) / 2], [ex1 - T / 2, yTop + T / 2], [ex0 + T / 2, yTop + T / 2]]) uplight(x, y);
    post(ex1 - T / 2, (yTop + FY) / 2, 1.0); post(ex0 + T / 2, (yTop + FY) / 2, 1.0);

    // gate towers, iron gates and the name over the top
    post(gx0, gy, 1.95, 0.52); post(gx1, gy, 1.95, 0.52);
    const leaf = (a, c, cls) => {
      let g = '';
      for (let x = a; x <= c + 0.001; x += 0.13) g += line(P(x, gy, 0.05), P(x, gy, 1.28 + 0.2 * Math.sin((x - gx0) / (gx1 - gx0) * Math.PI)));
      for (const z of [0.1, 0.62, 1.2]) g += line(P(a, gy, z), P(c, gy, z), 'rail');
      const m = P((a + c) / 2, gy, 0.9);
      return `<g class="egate ${cls}">${g}<circle cx="${m[0].toFixed(1)}" cy="${m[1].toFixed(1)}" r="5" class="crest-ring"/></g>`;
    };
    // drawn just behind the front wall, so the open leaves slide out of sight
    objs.push({ depth: ex0 + FY - 1.5, g: leaf(gx0 + 0.24, gm, 'ea') + leaf(gm, gx1 - 0.24, 'eb') });
    const L = P(gx0, gy, 2.02), R = P(gx1, gy, 2.02), M = P(gm, gy, 2.95), py = gy + 0.02, half = Math.max(1.15, sub.name.length * 0.105 + 0.12);
    let g = `<path d="M${L[0]},${L[1]} Q${M[0]},${M[1] - 14} ${R[0]},${R[1]}" class="arch"/>`;
    g += poly([P(gm - half, py, 2.1), P(gm + half, py, 2.1), P(gm + half, py, 2.62), P(gm - half, py, 2.62)], 'arch-plate');
    g += `<text class="sign-text" transform="${planeY(gm, py, 2.36)}">${esc(sub.name)}</text>`;
    if (xmas) for (const x of [gx0, gx1]) { const w = P(x, gy + 0.26, 1.35); g += `<circle cx="${w[0]}" cy="${w[1]}" r="5" class="wreath big"/><circle cx="${w[0]}" cy="${w[1] + 4.5}" r="1.8" class="bow"/>`; }
    signs += `<g class="sub-sign" data-sub="${esc(sub.id)}" tabindex="-1">${g}</g>`;
    for (const x of [gx0, gx1]) {
      const p = P(x, gy, 2.2);
      light += `<circle cx="${p[0]}" cy="${p[1]}" r="18" class="halo"/><circle cx="${p[0]}" cy="${p[1]}" r="2.6" class="bulb"/>`;
      signs += `<circle cx="${p[0]}" cy="${p[1]}" r="2.4" class="lantern"/>`;
    }
    const lp = P(gm, gy, 3.3);
    signs += `<g class="sub-edit" data-sub="${esc(sub.id)}" transform="translate(${lp[0].toFixed(1)} ${lp[1].toFixed(1)})"><rect x="-30" y="-11" width="60" height="22" rx="11"/><text y="0.5">Rename</text></g>`;

    // checkpoint: guard booth on the right of the lane, barrier arm across it
    const bx = X0 + 1.55, by = -1.5, bh = 0.78;
    let k = box(bx, by, bx + 0.68, by + 0.62, 0, bh, wall);
    const pane = [P(bx + 0.1, by + 0.62, 0.36), P(bx + 0.58, by + 0.62, 0.36), P(bx + 0.58, by + 0.62, 0.68), P(bx + 0.1, by + 0.62, 0.68)];
    const pane2 = [P(bx + 0.68, by + 0.1, 0.36), P(bx + 0.68, by + 0.52, 0.36), P(bx + 0.68, by + 0.52, 0.68), P(bx + 0.68, by + 0.1, 0.68)];
    k += poly(pane, 'glass') + poly(pane2, 'glass') + box(bx - 0.1, by - 0.1, bx + 0.78, by + 0.72, bh, bh + 0.1, cap);
    light += poly(pane, 'glow') + poly(pane2, 'glow');
    objs.push({ depth: bx + 0.68 + by + 0.62, g: k });
    const hinge = P(X0 + 1.4, -0.72, 0.42), tip = P(X0 - 0.14, -0.72, 0.42), foot = P(X0 + 1.4, -0.72), rest = P(X0 - 0.14, -0.72);
    objs.push({ depth: X0 + 1.4 - 0.6, g: line(rest, tip, 'arm-post') + line(foot, P(X0 + 1.4, -0.72, 0.5), 'arm-post') +
      `<g class="arm" style="transform-origin:${hinge[0].toFixed(1)}px ${hinge[1].toFixed(1)}px">${line(hinge, tip, 'arm-a')}${line(hinge, tip, 'arm-b')}</g>` });

    // clipped hedges along the forecourt, cypress screen around the wall
    const hedge = (x0, x1) => split(x0, x1, (a, c) => objs.push({ depth: a - 0.5, g: box(a, -0.75, c, -0.5, 0, 0.3, { l: 'hedge-l', r: 'hedge-r', t: 'hedge-t' }) }));
    hedge(ex0, X0 - 0.3); hedge(bx + 0.9, ex1 - 0.5);
    const cyp = (x, y, s) => objs.push(tree(x, y, s, 'cypress', env));
    for (let x = ex0 + 0.7; x < ex1 - 0.4; x += 0.85) cyp(x, yTop + 0.55, 0.95);
    for (let y = yTop + 1.3; y < FY - 0.9; y += 0.85) cyp(ex0 + 0.55, y, 0.85);
    for (let x = bx + 1.6; x < ex1 - 0.4; x += 1.25) cyp(x, -1.45, 0.62);
    cyp(ex0 + 0.35, -1.45, 0.62);
    block(ex0 - 0.3, yTop - 0.3, ex1 + 0.3, 0);
  }

  // The court outside the gate: turning circle, shared green with a fire pit, low white fence.
  function drawCourt(b) {
    const { X0, sub, circles } = b, x0 = b.x0 + 0.1, x1 = b.x1 - 0.1, y0 = b.yTop + 0.1, y1 = b.yBot - 0.12, h = 0.3;
    const far = circles.at(-1).cy;
    ground += tile(X0 - 0.2, far, X0 + 1.4, -0.35, 'g-walk');
    for (const { cx, cy } of circles) ground += disc(cx, cy, COURT.road + 0.24, 'g-walk', 0, 44);
    ground += tile(X0, far, X0 + 1.2, 0, 'g-road');
    for (const { cx, cy } of circles) {
      ground += disc(cx, cy, COURT.road, 'g-road', 0.001, 44) + disc(cx, cy, COURT.green + 0.1, 'g-curb', 0.002, 36) + disc(cx, cy, COURT.green, 'g-court', 0.003, 36) + disc(cx, cy, 0.62, 'g-path', 0.004, 28);
      // fire pit with a ring of chairs
      let g = disc(cx, cy, 0.24, 'stone-dd', 0, 16) + disc(cx, cy, 0.24, 'stone-top', 0.12, 16) + disc(cx, cy, 0.16, '#2b2522', 0.121, 14);
      const f = P(cx, cy, 0.12);
      g += `<path d="M${f[0] - 4},${f[1]} q-1,-6 3,-10 q0,4 2.500,5 q1.500,-2 1,-4 q4,5 1.500,9 z" fill="#ff9a3c"/><path d="M${f[0] - 1.8},${f[1]} q0,-4 2,-6 q2.500,3 1.500,6 z" fill="#ffd34d"/>`;
      light += `<circle cx="${f[0]}" cy="${f[1] - 4}" r="30" class="halo"/><ellipse cx="${f[0]}" cy="${f[1] + 3}" rx="34" ry="16" class="pool warm"/>`;
      objs.push({ depth: cx + cy, g });
      for (let i = 0; i < 7; i++) {
        const t = (i + 0.5) / 7 * Math.PI * 2, x = cx + Math.cos(t) * 0.52, y = cy + Math.sin(t) * 0.52, p = P(x, y), q = P(x, y, 0.13);
        objs.push({ depth: x + y, g: `<path d="M${p[0] - 3.6},${q[1]} V${p[1]} a3.6,1.9 0 0 0 7.2,0 V${q[1]} z" fill="#7a5a3c"/><ellipse cx="${q[0]}" cy="${q[1]}" rx="3.6" ry="1.9" fill="#d3ab78"/>` });
      }
      for (const t of [2.36, 5.5]) objs.push(tree(cx + Math.cos(t) * 0.93, cy + Math.sin(t) * 0.93, 0.7, 'a', env));
    }
    const fence = (ax, ay, cx, cy) => {
      const n = Math.max(1, Math.round((cx - ax + cy - ay) / 0.17));
      let g = '';
      for (let i = 0; i <= n; i++) { const x = ax + (cx - ax) * i / n, y = ay + (cy - ay) * i / n, a = P(x, y), c = P(x, y, h); g += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${c[0].toFixed(1)}" y2="${c[1].toFixed(1)}"/>`; }
      for (const z of [0.1, 0.22]) { const a = P(ax, ay, z), c = P(cx, cy, z); g += `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${c[0].toFixed(1)}" y2="${c[1].toFixed(1)}"/>`; }
      objs.push({ depth: cx + cy - 0.2, g: `<g class="picket">${g}</g>` });
    };
    const runX = (a, c, y) => { for (let x = a; x < c - 0.01; x += 1) fence(x, y, Math.min(x + 1, c), y); };
    runX(x0, x1, y0);
    runX(x0, X0 - 0.5 - signLen(sub), y1); runX(X0 + 1.4, x1, y1);
    for (let y = y0; y < y1 - 0.01; y += 1) { const e = Math.min(y + 1, y1); fence(x0, y, x0, e); fence(x1, y, x1, e); }
    for (const lx of [x0 + 1.2, x1 - 0.6]) { const l = lamp(lx, -0.32); objs.push(l); light += l.light; }
  }

  // Downtown: a paved plaza on the avenue side, street trees, and plain mid-rises around the towers.
  function drawDowntown(b) {
    const { X0, W, yBot } = b, py = 2.35 + CITY.plaza;
    for (let x = X0 + 1.4; x < b.x1; x += 0.9) ground += tile(x, 2.4, x + 0.03, py, 'g-seam', 0.002);
    for (let y = 2.95; y < py; y += 0.6) ground += tile(X0 + 1.4, y, b.x1, y + 0.03, 'g-seam', 0.002);
    for (let i = 0; i < 5; i++) ground += tile(X0 + 0.08 + i * 0.23, 2.5, X0 + 0.2 + i * 0.23, 3.0, 'g-line', 0.004);
    for (let x = X0 + 2.2; x < b.x1 - 0.6; x += 2.1) {
      objs.push({ depth: x + 2.9, g: box(x - 0.3, 2.75, x + 0.3, 3.15, 0, 0.16, { l: 'stone-d', r: 'stone-dd', t: 'shrub' }) });
      objs.push({ ...tree(x, 2.95, 0.72, 'cypress', env), depth: x + 3.3 });
    }
    // west of the lane, in the open strip inside the wall
    const west = GATE_X + 0.9, c = ['#a9a297', '#8f979e', '#b4a48f', '#848d96'];
    const put = (x, y, w, d, h, k) => { const m = midrise(x, y, w, d, h, c[k % 4], env, rand); objs.push(m); solids.push(m); block(x - 0.3, y - 0.3, x + w + 0.3, y + d + 0.3); };
    let k = 0;
    ground += tile(west - 0.3, 4.9, b.x0, yBot, 'g-plaza', 0.001) + tile(b.x1, 5.1, b.x1 + 2.5, yBot, 'g-plaza', 0.001);
    for (let y = 5.2; y < yBot - 1.3; y += 2.0, k++) { put(west, y, 1.4, 1.35, 1.3 + (k * 7 % 3) * 0.4, k); put(west + 2.0, y + 0.1, 1.4, 1.25, 1.75 - (k * 5 % 3) * 0.35, k + 1); }
    // and east, past the turnarounds
    for (let y = 5.4; y < yBot - 1.3; y += 2.1, k++) put(b.x1 + 0.6, y, 1.6, 1.4, 1.1 + (k * 5 % 3) * 0.45, k);
    // unused lots on the last block are filled in too
    const last = b.lots.at(-1), n = b.lots.length % 3;
    if (n) for (let j = n; j < 3; j++) { const x = X0 + 1.55 + j * 3.2; put(x + 0.2, last.y0 + 0.5, 1.25, 1.5, 1.25 + j * 0.2, j); put(x + 1.7, last.y0 + 0.8, 1.05, 1.2, 0.9 + j * 0.15, j + 2); }
  }

  // subdivisions
  for (const b of blocks) {
    const { sub, side, X0, W, enclave, out } = b;
    ground += `<g class="district" data-sub="${esc(sub.id)}">` + tile(b.x0, b.yTop, b.x1, b.yBot, b.city ? 'g-plaza' : 'g-district') + '</g>';
    block(b.x0 - 0.1, b.yTop - 0.2, b.x1 + 0.2, b.yBot + 0.2);
    if (b.city) drawDowntown(b);
    // lane from the avenue + one street per row, ending in a turnaround
    const laneTop = side === 1 ? 2 : Math.min(...b.streets.map(s => s.s0));
    const laneBot = side === 1 ? Math.max(...b.streets.map(s => s.s1)) : 0;
    if (out) drawCourt(b);
    else ground += tile(X0, laneTop, X0 + 1.2, laneBot, 'g-road');
    if (enclave) ground += tile(X0 - 0.12, FY, X0 + 1.32, -0.35, 'g-walk', 0.001) + tile(X0, FY - 0.2, X0 + 1.2, 0, 'g-paver', 0.002);
    for (const s of b.streets) {
      ground += tile(X0, s.s0, X0 + W, s.s1, 'g-road');
      ground += disc(X0 + W + 0.1, (s.s0 + s.s1) / 2, 0.85, 'g-road', 0, 20);
    }
    for (const lot of b.lots) {
      ground += tile(lot.x0, lot.y0, lot.x1, lot.y1, 'g-lot');
      ground += tile(lot.x0, lot.y1 - 0.06, lot.x1, lot.y1, 'g-curb', 0.001);
      if (lot.home?.soon) {
        const cs = comingSoon(lot, lot.home, env);
        objs.push({ depth: cs.depth, g: cs.g });
        labels += cs.label;
      } else if (lot.home) {
        const hs = (b.city ? tower : house)(lot.home, lot, env);
        const href = esc(lot.home.url), id = esc(lot.home.id);
        const a = (inner, cls = '') => `<a class="home ${cls}" href="${href}" target="_blank" rel="noopener" data-id="${id}" aria-label="Open ${esc(lot.home.name)}">${inner}</a>`;
        objs.push({ depth: hs.depth, g: a(`<g>${hs.g}</g>`) });
        light += hs.light; if (hs.solid) solids.push(hs);
        badges += a(hs.badge, 'pin');
        labels += a(hs.label);
      } else {
        const fs = forSale(lot, sub);
        objs.push({ depth: fs.depth, g: fs.g });
        labels += fs.label;
      }
    }
    if (enclave) { drawEnclave(b); continue; }
    // hedge along the district edge facing the avenue (with a gap for the lane)
    const hy = side === 1 ? b.yTop + 0.05 : b.yBot - 0.3;
    if (!out && !b.city) for (let x = X0 - 0.3; x < X0 + W + 1.2; x += 0.5) {
      if (x > X0 - 0.45 && x < X0 + 1.35) continue;
      objs.push({ depth: x + hy, g: box(x, hy, Math.min(x + 0.5, X0 + W + 1.2), hy + 0.25, 0, 0.28, { l: 'hedge-l', r: 'hedge-r', t: 'hedge-t' }) });
    }
    // monument sign at the lane mouth
    const len = signLen(sub);
    const sy0 = side === 1 ? 2.55 : -0.95, sy1 = sy0 + 0.32;
    const sx1 = X0 - (b.city ? 2.6 : 0.25), sx0 = sx1 - len;      // downtown's stands clear of the towers
    let sg = box(sx0 - 0.08, sy0 - 0.04, sx1 + 0.08, sy1 + 0.04, 0, 0.1, { l: 'stone-d', r: 'stone-dd', t: 'stone' });
    sg += box(sx0, sy0, sx1, sy1, 0.1, 0.62, { l: 'sign-face', r: 'sign-side', t: 'sign-top' });
    sg += `<text class="sign-text" transform="${planeY((sx0 + sx1) / 2, sy1, 0.37)}">${esc(sub.name)}</text>`;
    objs.push({ depth: sx1 + sy1, g: `<g class="sub-sign" data-sub="${esc(sub.id)}" tabindex="-1">${sg}</g>` });
    const lp = P((sx0 + sx1) / 2, sy1, 1.45);
    signs += `<g class="sub-edit" data-sub="${esc(sub.id)}" transform="translate(${lp[0].toFixed(1)} ${lp[1].toFixed(1)})"><rect x="-30" y="-11" width="60" height="22" rx="11"/><text y="0.5">Rename</text></g>`;
    light += `<ellipse cx="${P((sx0 + sx1) / 2, sy1 + 0.3)[0]}" cy="${P((sx0 + sx1) / 2, sy1 + 0.3)[1]}" rx="${len * 18}" ry="12" class="pool warm"/>`;
  }

  for (const o of solids) for (const [x, y, glow] of o.lights) if (shines(x, y, o.depth)) light += glow;

  // the wall with its gate on the avenue
  const WT = 0.22, WH = 0.5, wc = { l: 'wall-l', r: 'wall-r', t: 'wall-t' }, pc = { l: 'pier-l', r: 'pier-r', t: 'pier-t' };
  const seg = (x0, y0, x1, y1) => objs.push({ depth: x1 + y1 - 0.2, g: box(x0, y0, x1, y1, 0, WH, wc) });
  const pier = (x, y, hgt = 0.72, s = 0.36) => objs.push({ depth: x + y + s, g: box(x - s / 2, y - s / 2, x + s / 2, y + s / 2, 0, hgt, pc) + box(x - s / 2 - 0.05, y - s / 2 - 0.05, x + s / 2 + 0.05, y + s / 2 + 0.05, hgt, hgt + 0.08, { l: 'cap-l', r: 'cap-r', t: 'cap-t' }) });
  for (let x = WX0; x < WX1; x += 1) { seg(x, WY0, Math.min(x + 1, WX1), WY0 + WT); seg(x, WY1 - WT, Math.min(x + 1, WX1), WY1); }
  for (let y = WY0; y < WY1; y += 1) {
    const y1 = Math.min(y + 1, WY1);
    seg(WX1 - WT, y, WX1, y1);
    if (y < -0.85) seg(WX0, y, WX0 + WT, Math.min(y1, -0.85));
    if (y1 > 2.85) seg(WX0, Math.max(y, 2.85), WX0 + WT, y1);
  }
  for (let x = WX0 + 4; x < WX1 - 1; x += 4) { pier(x, WY0 + WT / 2); pier(x, WY1 - WT / 2); }
  if (env.decor) {
    // string lights along the top of the two front walls
    const cols = env.decor === 'christmas' ? ['#ff4d4d', '#ffd34d', '#4dd2ff', '#5dff8a'] : ['#ffe9a8', '#ffffff', '#ffcf5a'];
    const run = (a, b, depthFn) => {
      const A = P(...a), B = P(...b), n = Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 7);
      for (let i = 0; i <= n; i++) {
        const t = i / n, x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t + Math.abs(Math.sin(t * n / 4 * Math.PI)) * 2, c = cols[i % cols.length];
        objs.push({ depth: depthFn(t) + 0.3, g: `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.3" fill="${c}" class="xl"/>` });
        light += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${c}" class="xlg" style="animation-delay:${((i * 0.33) % 2).toFixed(2)}s"/>`;
      }
    };
    run([WX0, WY1, WH], [WX1, WY1, WH], t => WX0 + (WX1 - WX0) * t + WY1);
    run([WX1, WY0, WH], [WX1, WY1, WH], t => WX1 + WY0 + (WY1 - WY0) * t);
  }
  for (let y = WY0 + 4; y < WY1 - 1; y += 4) { pier(WX1 - WT / 2, y); if (y < -1.4 || y > 3.4) pier(WX0 + WT / 2, y); }
  // gate posts, sliding gates, arch and lanterns
  const GX = WX0 + WT / 2;
  pier(GX, -0.6, 1.75, 0.5); pier(GX, 2.6, 1.75, 0.5);
  const gate = (ya, yb, cls) => {
    let g = '';
    for (let y = ya; y <= yb + 0.001; y += 0.16) { const a = P(GX, y, 0.06), c = P(GX, y, 1.0 + 0.08 * Math.sin((y - ya) / (yb - ya) * Math.PI)); g += `<line x1="${a[0]}" y1="${a[1]}" x2="${c[0]}" y2="${c[1]}"/>`; }
    for (const z of [0.1, 0.55]) { const a = P(GX, ya, z), c = P(GX, yb, z); g += `<line x1="${a[0]}" y1="${a[1]}" x2="${c[0]}" y2="${c[1]}" class="rail"/>`; }
    return `<g class="gate ${cls}">${g}</g>`;
  };
  objs.push({ depth: GX + 1.0, g: gate(-0.32, 1.0, 'gate-a') + gate(1.0, 2.32, 'gate-b') });
  {
    const L = P(GX, 2.6, 1.85), R = P(GX, -0.6, 1.85), M = P(GX, 1, 2.62);
    let g = `<path d="M${L[0]},${L[1]} Q${M[0]},${M[1] - 18} ${R[0]},${R[1]}" class="arch"/>`;
    g += `<path d="M${L[0]},${L[1] + 7} Q${M[0]},${M[1] - 9} ${R[0]},${R[1] + 7}" class="arch thin"/>`;
    g += poly([P(GX, 2.4, 2.2), P(GX, -0.4, 2.2), P(GX, -0.4, 2.78), P(GX, 2.4, 2.78)], 'arch-plate');
    g += `<text class="arch-text" transform="${planeX(GX, 1, 2.49)}">THE AVENUE</text>`;
    if (env.decor === 'christmas') {
      g += `<path d="M${L[0]},${L[1] + 3} Q${M[0]},${M[1] - 12} ${R[0]},${R[1] + 3}" class="garland"/>`;
      for (const t of [0.12, 0.88]) { const x = (1 - t) ** 2 * L[0] + 2 * (1 - t) * t * M[0] + t * t * R[0], y = (1 - t) ** 2 * (L[1] + 3) + 2 * (1 - t) * t * (M[1] - 12) + t * t * (R[1] + 3); g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" class="bow"/>`; }
      for (const y of [-0.6, 2.6]) { const w = P(GX, y, 1.2); g += `<circle cx="${w[0] + 6}" cy="${w[1]}" r="6" class="wreath big"/><circle cx="${w[0] + 6}" cy="${w[1] + 5}" r="2" class="bow"/>`; }
    }
    if (env.decor === 'newyear') {
      g += poly([P(GX, 2.05, 1.42), P(GX, -0.05, 1.42), P(GX, -0.05, 1.82), P(GX, 2.05, 1.82)], 'ny-plate');
      g += `<text class="ny-text" transform="${planeX(GX, 1, 1.62)}">HAPPY ${esc(env.year || '')}</text>`;
      light += poly([P(GX, 2.05, 1.42), P(GX, -0.05, 1.42), P(GX, -0.05, 1.82), P(GX, 2.05, 1.82)], 'ny-glow');
    }
    signs += g;
    for (const y of [-0.6, 2.6]) { const p = P(GX, y, 2.0); light += `<circle cx="${p[0]}" cy="${p[1]}" r="18" class="halo"/><circle cx="${p[0]}" cy="${p[1]}" r="2.6" class="bulb"/>`; signs += `<circle cx="${p[0]}" cy="${p[1]}" r="2.4" class="lantern"/>`; }
  }

  // street lamps along the avenue
  for (let x = WX0 + 1.6; x < xEnd - 0.5; x += 3.2) {
    const y = ((x - WX0) / 3.2 | 0) % 2 ? 2.2 : -0.2;
    const l = lamp(x, y);
    if (env.decor === 'christmas') { const m = P(x, y, 0.85); l.g += `<circle cx="${m[0]}" cy="${m[1]}" r="2.8" class="wreath"/><circle cx="${m[0]}" cy="${m[1] + 2.4}" r="1.1" class="bow"/>`; }
    objs.push(l); if (shines(...P(x, y, 1.35), x + y)) light += l.light;
  }
  // trees: avenue rows, then scattered on open land and in the fields
  const free = (x, y, pad = 0.45) => !blocked.some(([a, b, c, d]) => x > a - pad && x < c + pad && y > b - pad && y < d + pad);
  const inWall = (x, y) => x > WX0 + 0.6 && x < WX1 - 0.6 && y > WY0 + 0.6 && y < WY1 - 0.6;
  const kinds = ['a', 'b', 'cypress', 'a', 'b'];
  for (let i = 0; i < 260; i++) {
    const x = WX0 + 0.6 + rand() * (WX1 - WX0 - 1.2), y = WY0 + 0.6 + rand() * (WY1 - WY0 - 1.2);
    if (free(x, y, 0.5)) { objs.push(tree(x, y, 0.8 + rand() * 0.45, kinds[(rand() * 5) | 0], env)); block(x - 0.5, y - 0.5, x + 0.5, y + 0.5); }
  }
  block(WX0 - 0.8, WY0 - 0.8, WX1 + 0.8, WY1 + 0.8);
  const land = landscape({ P, poly, tile, disc, box, tree, esc, planeX, planeY, rand, env, block, free, objs, priv: opts.priv || {}, W: { WX0, WX1, WY0, WY1, NY0, X0, X1, Y0, Y1 } });
  ground = land.ground + ground; light += land.light; signs = land.places + signs;
  // trees across the open land: sparse prairie to the west, leafy woods to the east
  const area = (X1 - X0 + 24) * (Y1 - Y0 + 24);
  for (let i = 0; i < area * 0.34; i++) {
    const x = X0 - 1 + rand() * (X1 - X0 + 24), y = Y0 - 1 + rand() * (Y1 - Y0 + 1);
    const west = x < WX0 - 1;
    if (west && rand() > 0.28) continue;
    if (free(x, y, 0.55)) { objs.push(tree(x, y, 0.85 + rand() * 0.6, west ? (rand() > 0.7 ? 'cypress' : 'b') : kinds[(rand() * 5) | 0], env)); block(x - 0.6, y - 0.6, x + 0.6, y + 0.6); }
  }

  objs.sort((a, b) => a.depth - b.depth);
  // bounds from the field corners (+ room above for pins)
  const corners = [P(X0 - 40, Y0 - 40), P(X1 + 40, Y0 - 40), P(X1 + 40, Y1 + 40), P(X0 - 40, Y1 + 40)];
  const xs = corners.map(c => c[0]), ys = corners.map(c => c[1]);
  const vb = [Math.min(...xs), Math.min(...ys) - 400, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys) + 400];
  const world = { X0, X1, Y0, Y1, TW, TH };
  // the part worth framing on load: inside the wall plus the gate
  const outPts = blocks.filter(b => b.out).flatMap(b => [P(b.x0, b.yBot), P(b.x0, b.yTop), P(b.x1, b.yTop)]);
  const innerPts = [...outPts, P(WX0 - 2, WY0), P(WX1, WY0), P(WX1, WY1), P(WX0 - 2, WY1)];
  const ix = innerPts.map(c => c[0]), iy = innerPts.map(c => c[1]);
  const focus = [Math.min(...ix) - 20, Math.min(...iy) - 70, Math.max(...ix) - Math.min(...ix) + 40, Math.max(...iy) - Math.min(...iy) + 100];

  const svg = `
    <defs>
      <radialGradient id="halo"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
      <radialGradient id="halo-cool"><stop offset="0" stop-color="#9fe3ff" stop-opacity=".6"/><stop offset="1" stop-color="#5cc8ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter>
    </defs>
    <g class="ground">${ground}</g>
    <g class="objects">${objs.map(o => o.g).join('')}</g>
    <rect class="tint" x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}"/>
    <g class="lights">${light}</g>
    <g class="signs">${signs}</g>
    <g class="labels">${labels}</g>
    <g class="pins">${badges}</g>`;
  // the homes themselves, for narrow screens
  const cp = [P(WX0 - 0.5, 1), P(RX + 2.4, RY)];
  for (const b of blocks) cp.push(P(b.x0, b.yTop), P(b.x1, b.yTop), P(b.x1, b.yBot), P(b.x0, b.yBot));
  const cx = cp.map(c => c[0]), cy = cp.map(c => c[1]);
  const core = [Math.min(...cx) - 10, Math.min(...cy) - 70, Math.max(...cx) - Math.min(...cx) + 20, Math.max(...cy) - Math.min(...cy) + 90];
  return { svg, viewBox: vb, focus, core, world };
}
