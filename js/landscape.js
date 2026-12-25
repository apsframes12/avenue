// The Avenue — the land around the wall: only the places Avy asked for, from his two hometowns,
// laid out the way they sit in real life (north is up-right on screen, east is down-right).
// Distances between far-apart places are shortened; directions are kept.
//
//   Prosper, TX (south-west of the wall): Children's Health Stadium east of the Dallas North
//     Tollway; Windsong Ranch and its crystal lagoon to the west; a private place south of it.
//     The tollway runs south to Dallas, which closes the map across the Trinity.
//   Vernon Hills, IL (north of the wall): Century Hill sled hill; the Vernon Hills Athletic
//     Complex soccer fields to its south; private places to the west.
//
// Names of personal places are not in this file. They come from the private,
// passcode-locked labels on Avy's own devices (k.priv), keyed by id.

export function landscape(k) {
  const { P, poly, tile, disc, box, tree, esc, planeX, planeY, rand, env, block, free, objs, W, priv = {} } = k;
  let ground = '', light = '', places = '';
  const { WX0, WX1, WY0, WY1, NY0, X0, X1, Y0, Y1 } = W;
  const night = svg => { light += svg; };
  const place = (x, y, z, name, key) => {
    const text = key ? priv[key] : name; if (!text) return;
    const p = P(x, y, z), w = String(text).length * 5.6 + 18;
    places += `<g class="place${key ? ' mine' : ''}" transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})"><rect x="${-w / 2}" y="-8" width="${w}" height="16" rx="8"/><text y=".5">${esc(text)}</text></g>`;
  };
  const lit = (pts, cls = 'win-lit warm') => night(poly(pts, cls));
  const xmas = env.decor === 'christmas';
  const XC = ['#ff4d4d', '#ffd34d', '#4dd2ff', '#5dff8a'];
  const string = (a, b, cols = XC) => {
    const A = P(...a), B = P(...b), n = Math.max(2, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 6));
    let g = '';
    for (let i = 0; i <= n; i++) {
      const x = A[0] + (B[0] - A[0]) * i / n, y = A[1] + (B[1] - A[1]) * i / n + Math.sin(i / n * Math.PI) * 1.2, c = cols[i % cols.length];
      g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.3" fill="${c}" class="xl"/>`;
      night(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${c}" class="xlg" style="animation-delay:${((i * 0.41) % 2).toFixed(2)}s"/>`);
    }
    return g;
  };
  const roadX = (x0, x1, y, w = 1.0, dash = true) => { ground += tile(x0, y - w / 2 - 0.2, x1, y + w / 2 + 0.2, 'g-walk') + tile(x0, y - w / 2, x1, y + w / 2, 'g-road'); if (dash) for (let x = x0 + 0.4; x < x1 - 0.5; x += 1.15) ground += tile(x, y - 0.03, x + 0.55, y + 0.03, 'g-dash', 0.001); block(x0, y - w / 2 - 0.3, x1, y + w / 2 + 0.3); };
  const roadY = (y0, y1, x, w = 1.0, dash = true) => { ground += tile(x - w / 2 - 0.2, y0, x + w / 2 + 0.2, y1, 'g-walk') + tile(x - w / 2, y0, x + w / 2, y1, 'g-road'); if (dash) for (let y = y0 + 0.4; y < y1 - 0.5; y += 1.15) ground += tile(x - 0.03, y, x + 0.03, y + 0.55, 'g-dash', 0.001); block(x - w / 2 - 0.3, y0, x + w / 2 + 0.3, y1); };
  const building = (x, y, w, d, h, c, opts = {}) => {
    let g = box(x, y, x + w, y + d, 0, h, { l: c, r: shade(c, -0.17), t: shade(c, 0.08) });
    if (opts.parapet) g += box(x, y, x + w, y + d, h, h + 0.1, { l: shade(c, -0.25), r: shade(c, -0.33), t: shade(c, -0.1) });
    const rows = opts.rows || 1;
    for (let r = 0; r < rows; r++) {
      const z0 = 0.22 + r * (h - 0.2) / rows, z1 = z0 + (h - 0.2) / rows * 0.5;
      for (let wx = x + 0.25; wx < x + w - 0.35; wx += 0.6) { const pts = [P(wx, y + d, z0), P(wx + 0.34, y + d, z0), P(wx + 0.34, y + d, z1), P(wx, y + d, z1)]; g += poly(pts, 'shopglass'); if (rand() > 0.4) lit(pts); }
    }
    block(x - 0.3, y - 0.3, x + w + 0.3, y + d + 0.3);
    return g;
  };
  const flagpole = (x, y) => { const a = P(x, y), b = P(x, y, 1.5); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="pole"/><rect x="${b[0]}" y="${b[1]}" width="9" height="5.5" fill="#b22234"/><rect x="${b[0]}" y="${b[1]}" width="4" height="3" fill="#3c3b6e"/>`; };
  const pitch = (a, b, w = 4.4, h = 2.8, cls = 'g-pitch') => {
    ground += tile(a, b, a + w, b + h, cls);
    const L = (x0, y0, x1, y1) => tile(x0, y0, x1, y1, 'g-line', 0.001);
    ground += L(a + 0.12, b + 0.12, a + w - 0.12, b + 0.17) + L(a + 0.12, b + h - 0.17, a + w - 0.12, b + h - 0.12) + L(a + w / 2 - 0.02, b + 0.12, a + w / 2 + 0.02, b + h - 0.12) + L(a + 0.12, b + 0.12, a + 0.17, b + h - 0.12) + L(a + w - 0.17, b + 0.12, a + w - 0.12, b + h - 0.12);
    block(a - 0.2, b - 0.2, a + w + 0.2, b + h + 0.2);
  };
  const homesRow = (x0, y0, n, roofs = ['vh-roof-a', 'vh-roof-b', 'vh-roof-c'], walls = ['#e9e3d6', '#d8cfbf', '#c9d2d6', '#efe9dc'], gap = 1.9) => {
    for (let c = 0; c < n; c++) {
      const hx = x0 + c * gap, hy = y0;
      if (!free(hx + 0.6, hy + 0.5, 0.35)) continue;
      const w = 1.3, d = 1.05, h = 0.6, ym = hy + d / 2, wc = walls[Math.abs(c * 3 + Math.round(hx)) % walls.length], rc = roofs[Math.abs(c + Math.round(hy)) % roofs.length];
      let g = box(hx, hy, hx + w, hy + d, 0, h, { l: wc, r: shade(wc, -0.14), t: wc });
      g += poly([P(hx - 0.08, hy - 0.08, h), P(hx + w + 0.08, hy - 0.08, h), P(hx + w + 0.08, ym, h + 0.5), P(hx - 0.08, ym, h + 0.5)], rc + ' d');
      g += poly([P(hx + w, hy, h), P(hx + w, hy + d, h), P(hx + w, ym, h + 0.5)], shade(wc, -0.14));
      g += poly([P(hx - 0.08, ym, h + 0.5), P(hx + w + 0.08, ym, h + 0.5), P(hx + w + 0.08, hy + d + 0.08, h), P(hx - 0.08, hy + d + 0.08, h)], rc);
      if (env.snow) g += poly([P(hx - 0.08, ym, h + 0.5), P(hx + w + 0.08, ym, h + 0.5), P(hx + w + 0.08, ym + 0.35, h + 0.18), P(hx - 0.08, ym + 0.35, h + 0.18)], 'snowcap');
      const wp = [P(hx + 0.75, hy + d, 0.22), P(hx + 1.1, hy + d, 0.22), P(hx + 1.1, hy + d, 0.45), P(hx + 0.75, hy + d, 0.45)];
      g += poly(wp, 'glass'); lit(wp);
      if (xmas && Math.abs(c + Math.round(hy)) % 2 === 0) g += string([hx - 0.08, hy + d + 0.08, h], [hx + w + 0.08, hy + d + 0.08, h], c % 4 ? XC : ['#fff3c4', '#ffe9a8']);
      objs.push({ depth: hx + w + hy + d, g });
      block(hx - 0.25, hy - 0.25, hx + w + 0.25, hy + d + 0.25);
    }
  };
  const treeLine = (x0, y0, x1, y1, step = 0.9) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; objs.push(tree(x, y, 0.95 + rand() * 0.3, i % 3 ? 'a' : 'b', env)); block(x - 0.35, y - 0.35, x + 0.35, y + 0.35); }
  };
  const park = (x0, y0, x1, y1) => { ground += tile(x0, y0, x1, y1, 'g-parkland'); block(x0, y0, x1, y1); };
  const playground = (x, y, castle = false) => {
    let g = '';
    if (castle) {
      g += box(x, y, x + 1.2, y + 0.9, 0, 0.7, { l: '#c9b28a', r: '#a89270', t: '#d9c39c' });
      for (const [dx, dy] of [[0, 0], [1.0, 0], [0, 0.7], [1.0, 0.7]]) g += box(x + dx - 0.08, y + dy - 0.08, x + dx + 0.28, y + dy + 0.28, 0.7, 1.15, { l: '#d9c39c', r: '#b49e7a', t: '#e8d3ad' }) + poly([P(x + dx - 0.1, y + dy + 0.3, 1.15), P(x + dx + 0.3, y + dy + 0.3, 1.15), P(x + dx + 0.1, y + dy + 0.1, 1.55)], '#c0603f');
    } else {
      g += box(x, y, x + 0.8, y + 0.6, 0.35, 0.45, { l: '#2e8fe0', r: '#2470b0', t: '#4da3ea' });
      for (const [dx, dy] of [[0, 0], [0.8, 0], [0, 0.6], [0.8, 0.6]]) { const a = P(x + dx, y + dy), b = P(x + dx, y + dy, 0.45); g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="gz-post"/>`; }
      g += poly([P(x + 0.8, y + 0.6, 0.4), P(x + 1.5, y + 0.6, 0), P(x + 1.5, y + 0.4, 0), P(x + 0.8, y + 0.4, 0.4)], '#ffd34d');
    }
    objs.push({ depth: x + y + 1.4, g });
    block(x - 0.3, y - 0.3, x + 1.6, y + 1.2);
  };

  /* ================= outer ground ================= */
  ground += tile(X0 - 2, Y0 - 2, X1 + 120, Y1 + 120, 'g-field');
  ground += tile(X0 - 2, NY0 - 4, WX0 - 1, Y1 + 120, 'g-prairie');
  ground += tile(X0 - 2, Y1 - 15, X1 + 120, Y1 + 120, 'g-city');

  /* ================= PROSPER (south-west of the wall) ================= */
  const DNT = WX0 - 27;                     // Dallas North Tollway: the road south to Dallas
  const DY0 = -13;                          // the tollway starts north of the stadium and runs south
  roadX(DNT + 2.4, WX0, 1, 2.0);            // the Avenue's own entry road, out to the tollway
  ground += tile(DNT - 2.1, DY0, DNT + 2.1, Y1 + 40, 'g-walk') + tile(DNT - 1.9, DY0, DNT - 0.15, Y1 + 40, 'g-road') + tile(DNT + 0.15, DY0, DNT + 1.9, Y1 + 40, 'g-road') + tile(DNT - 0.15, DY0, DNT + 0.15, Y1 + 40, 'g-median');
  for (let y = DY0; y < Y1 + 40; y += 1.15) for (const lx of [DNT - 1.05, DNT + 1.05]) ground += tile(lx - 0.03, y, lx + 0.03, y + 0.55, 'g-dash', 0.001);
  block(DNT - 2.4, DY0, DNT + 2.4, Y1 + 40);
  {
    const sx = DNT + 2.9, sy = -2.0; let g = '';
    for (const yy of [sy - 0.8, sy + 0.8]) { const a = P(sx, yy), b = P(sx, yy, 2.1); g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="pole"/>`; }
    g += poly([P(sx, sy + 1.1, 1.45), P(sx, sy - 1.1, 1.45), P(sx, sy - 1.1, 2.3), P(sx, sy + 1.1, 2.3)], 'hwy-sign');
    g += `<text class="hwy-text" transform="${planeX(sx, sy, 2.04)}">Dallas N Tollway</text><text class="hwy-text s" transform="${planeX(sx, sy, 1.68)}">South to Dallas</text>`;
    objs.push({ depth: sx + sy, g }); block(sx - 0.3, sy - 1.2, sx + 0.3, sy + 1.2);
  }

  // Children's Health Stadium (Prosper ISD): 12,000 seats, a big aluminum home grandstand with a
  // two-storey press box on the west, visitor stands on the east, turf field, giant video board.
  {
    const sx = WX0 - 13.5, sy = 3.0;
    const fx0 = sx + 2.9, fx1 = fx0 + 3.0, fy0 = sy + 1.4, fy1 = fy0 + 6.6;
    ground += tile(sx, sy, sx + 9, sy + 10, '#c8c4bb');                       // concrete plaza
    ground += tile(fx0 - 0.35, fy0 - 0.35, fx1 + 0.35, fy1 + 0.35, '#3f7f3c', 0.002);
    ground += tile(fx0, fy0, fx1, fy1, '#4f9a4a', 0.003);
    for (let i = 1; i < 10; i++) { const y = fy0 + 0.6 + i * (fy1 - fy0 - 1.2) / 10; ground += tile(fx0, y - 0.015, fx1, y + 0.015, 'g-line', 0.004); }
    ground += tile(fx0, fy0, fx1, fy0 + 0.6, '#1d3a6b', 0.004) + tile(fx0, fy1 - 0.6, fx1, fy1, '#1d3a6b', 0.004);
    ground += tile(fx0, fy0, fx1, fy0 + 0.02, 'g-line', 0.005) + tile(fx0, fy1 - 0.02, fx1, fy1, 'g-line', 0.005) + tile(fx0, fy0, fx0 + 0.02, fy1, 'g-line', 0.005) + tile(fx1 - 0.02, fy0, fx1, fy1, 'g-line', 0.005);
    ground += disc((fx0 + fx1) / 2, (fy0 + fy1) / 2, 0.42, '#1d3a6b', 0.005) + disc((fx0 + fx1) / 2, (fy0 + fy1) / 2, 0.3, '#ffffff', 0.006);
    for (const yy of [fy0 + 0.3, fy1 - 0.3]) ground += `<text class="ez-text" transform="${planeY((fx0 + fx1) / 2 - 0.9, yy + 0.08, 0.006)}">PROSPER</text>`;
    // home grandstand (west): three rising tiers of navy seats, press box on top
    const hs0 = sx + 0.4, hs1 = fx0 - 0.25, hy0 = fy0 + 0.3, hy1 = fy1 - 0.3, al = { l: '#a7adb5', t: '#c3c8ce' };
    let g = '';
    g += box(hs0, hy0, hs1, hy1, 0, 1.2, { ...al, r: '#1d3a6b' });
    g += box(hs0 + 0.8, hy0, hs1, hy1, 0, 0.8, { ...al, r: '#22457d' });
    g += box(hs0 + 1.6, hy0, hs1, hy1, 0, 0.4, { ...al, r: '#2a5291' });
    for (let y = hy0 + 0.6; y < hy1 - 0.2; y += 0.6) for (const [xa, z] of [[hs0 + 0.8, 1.2], [hs0 + 1.6, 0.8], [hs1, 0.4]]) { const a = P(xa, y, z), b = P(xa, y, z - (z > 0.5 ? 0.4 : 0.4)); g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="aisle"/>`; }
    const py0 = (hy0 + hy1) / 2 - 1.7, py1 = py0 + 3.4;
    g += box(hs0, py0, hs0 + 0.9, py1, 1.2, 2.3, { l: '#d9dde2', r: '#2b3644', t: '#eef0f2' });
    g += box(hs0 + 0.05, py0 + 0.05, hs0 + 0.95, py1 - 0.05, 2.3, 2.42, { l: '#1d3a6b', r: '#1d3a6b', t: '#2a5291' });
    for (const z of [1.45, 1.95]) g += poly([P(hs0 + 0.9, py0 + 0.15, z), P(hs0 + 0.9, py1 - 0.15, z), P(hs0 + 0.9, py1 - 0.15, z + 0.28), P(hs0 + 0.9, py0 + 0.15, z + 0.28)], '#8fb3d9');
    night(poly([P(hs0 + 0.9, py0 + 0.15, 1.45), P(hs0 + 0.9, py1 - 0.15, 1.45), P(hs0 + 0.9, py1 - 0.15, 2.23), P(hs0 + 0.9, py0 + 0.15, 2.23)], 'win-lit warm'));
    objs.push({ depth: hs1 + hy1, g });
    // visitor stands (east)
    const vs0 = fx1 + 0.3, vs1 = vs0 + 1.5;
    objs.push({ depth: vs1 + hy1, g: box(vs0 + 0.7, hy0 + 0.6, vs1, hy1 - 0.6, 0, 0.7, { l: '#a7adb5', r: '#8f969f', t: '#c3c8ce' }) + box(vs0, hy0 + 0.6, vs1, hy1 - 0.6, 0, 0.35, { l: '#a7adb5', r: '#8f969f', t: '#1d3a6b' }) });
    // video board behind the north end zone, facing the field
    { const bx0 = fx0 - 0.2, bx1 = fx1 + 0.2, by = fy0 - 0.8, z0 = 1.0, z1 = 2.4;
      let b2 = '';
      for (const x of [bx0 + 0.5, bx1 - 0.5]) { const a = P(x, by + 0.1), c = P(x, by + 0.1, z0); b2 += `<line x1="${a[0]}" y1="${a[1]}" x2="${c[0]}" y2="${c[1]}" class="pole"/>`; }
      b2 += box(bx0, by, bx1, by + 0.18, z0, z1, { l: '#15181d', r: '#0e1014', t: '#2a2e35' });
      const scr = [P(bx0 + 0.1, by + 0.18, z0 + 0.1), P(bx1 - 0.1, by + 0.18, z0 + 0.1), P(bx1 - 0.1, by + 0.18, z1 - 0.1), P(bx0 + 0.1, by + 0.18, z1 - 0.1)];
      b2 += poly(scr, '#2a5291') + `<text class="vb-text" transform="${planeY(bx0 + 0.55, by + 0.18, z1 - 0.62)}">EAGLES</text>`;
      night(poly(scr, 'vb-glow'));
      objs.push({ depth: bx1 + by, g: b2 }); }
    for (const [lx, ly] of [[sx + 0.2, sy + 0.4], [sx + 8.8, sy + 0.4], [sx + 0.2, sy + 9.6], [sx + 8.8, sy + 9.6]]) {
      const a = P(lx, ly), b = P(lx, ly, 3.3);
      objs.push({ depth: lx + ly, g: `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="pole tall"/><rect x="${b[0] - 6}" y="${b[1] - 4}" width="12" height="5" class="lamp-head"/>` });
      night(`<circle cx="${b[0]}" cy="${b[1]}" r="30" class="halo"/>`);
    }
    night(poly([P(fx0, fy0, 0.01), P(fx1, fy0, 0.01), P(fx1, fy1, 0.01), P(fx0, fy1, 0.01)], 'field-glow'));
    block(sx - 0.3, sy - 0.3, sx + 9.3, sy + 10.3);
    place(sx + 4.5, sy + 10.4, 0.2, "Children's Health Stadium");
  }

  // Windsong Ranch: the five-acre crystal lagoon with white-sand beaches, beach volleyball and a
  // pavilion, ringed by the neighborhood's stone-and-brick homes.
  {
    const wx = DNT - 13, wy = -7;
    ground += disc(wx, wy, 3.2, '#f3ead6') + disc(wx + 1.5, wy + 0.7, 2.4, '#f3ead6');
    ground += disc(wx, wy, 2.4, 'lagoon', 0.001) + disc(wx + 1.5, wy + 0.7, 1.7, 'lagoon', 0.001);
    ground += disc(wx - 0.5, wy - 0.4, 1.2, 'lagoon-hi', 0.002) + disc(wx + 1.8, wy + 1.0, 0.7, 'lagoon-hi', 0.002);
    // beach volleyball courts on the sand (south-west side)
    for (const [cx, cy] of [[wx - 2.7, wy + 1.2], [wx - 2.0, wy + 2.3]]) {
      ground += tile(cx, cy, cx + 0.9, cy + 0.5, '#e8d9b5', 0.003);
      const a = P(cx + 0.45, cy, 0), b = P(cx + 0.45, cy + 0.5, 0), a2 = P(cx + 0.45, cy, 0.28), b2 = P(cx + 0.45, cy + 0.5, 0.28);
      objs.push({ depth: cx + cy + 0.6, g: `<line x1="${a[0]}" y1="${a[1]}" x2="${a2[0]}" y2="${a2[1]}" class="pole"/><line x1="${b[0]}" y1="${b[1]}" x2="${b2[0]}" y2="${b2[1]}" class="pole"/><line x1="${a2[0]}" y1="${a2[1]}" x2="${b2[0]}" y2="${b2[1]}" class="net"/>` });
    }
    // umbrellas and loungers on the beach
    for (const [ux, uy, c] of [[wx + 2.9, wy - 1.3, '#ff6b6b'], [wx + 3.4, wy + 0.1, '#ffffff'], [wx + 2.6, wy + 2.6, '#ffd34d'], [wx - 0.8, wy + 2.9, '#4dd2ff'], [wx - 2.6, wy - 1.2, '#ffffff'], [wx + 0.6, wy - 3.0, '#ff6b6b']]) {
      const a = P(ux, uy), b = P(ux, uy, 0.6);
      objs.push({ depth: ux + uy, g: `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="pole"/><ellipse cx="${b[0]}" cy="${b[1]}" rx="7" ry="3" fill="${c}"/>` });
    }
    // the lagoon pavilion: open-sided, standing-seam roof on stone piers
    { const px = wx + 3.4, py = wy - 3.4; let g = '';
      for (const [dx, dy] of [[0, 0], [1.6, 0], [0, 1.0], [1.6, 1.0]]) g += box(px + dx - 0.08, py + dy - 0.08, px + dx + 0.08, py + dy + 0.08, 0, 0.6, { l: 'stone-d', r: 'stone-dd', t: 'stone' });
      g += poly([P(px - 0.2, py - 0.2, 0.6), P(px + 1.8, py - 0.2, 0.6), P(px + 1.8, py + 0.5, 0.95), P(px - 0.2, py + 0.5, 0.95)], '#5b6a72') + poly([P(px + 1.8, py - 0.2, 0.6), P(px + 1.8, py + 1.2, 0.6), P(px + 1.8, py + 0.5, 0.95)], '#4a565c') + poly([P(px - 0.2, py + 0.5, 0.95), P(px + 1.8, py + 0.5, 0.95), P(px + 1.8, py + 1.2, 0.6), P(px - 0.2, py + 1.2, 0.6)], '#6e7f88');
      if (xmas) g += string([px - 0.2, py + 1.2, 0.6], [px + 1.8, py + 1.2, 0.6]);
      objs.push({ depth: px + 1.8 + py + 1.2, g }); block(px - 0.4, py - 0.4, px + 2, py + 1.4); }
    block(wx - 3.5, wy - 3.5, wx + 4.2, wy + 3.4);
    const stone = ['#e9dcc4', '#d8c3a2', '#efe6d3', '#cbb592'];
    for (let r = 0; r < 3; r++) { roadX(wx - 9, wx + 7, wy - 5.2 - r * 2.6, 0.6, false); homesRow(wx - 8.6, wy - 6.9 - r * 2.6, 8, ['ws-roof-a', 'ws-roof-b'], stone); }
    roadX(wx - 9, wx + 7, wy + 4.6, 0.6, false);
    homesRow(wx - 8.6, wy + 5.3, 8, ['ws-roof-a', 'ws-roof-b'], stone);
    // stone entry monument with the ranch name
    const mx = wx + 7.6, my = wy + 4.0;
    objs.push({ depth: mx + my, g: box(mx, my, mx + 0.35, my + 0.35, 0, 0.9, { l: 'stone-d', r: 'stone-dd', t: 'stone' }) + box(mx + 0.35, my, mx + 1.9, my + 0.3, 0, 0.6, { l: 'stone-d', r: 'stone-dd', t: 'stone' }) + `<text class="sign-text" transform="${planeY(mx + 1.1, my + 0.3, 0.36)}">Windsong Ranch</text>` });
    block(mx - 0.2, my - 0.2, mx + 2.1, my + 0.6);
    place(wx, wy + 3.4, 0.3, 'Windsong Ranch · The Lagoon');
  }

  // Private place (label from k.priv): two-storey neoclassical campus, with
  // a columned portico, the arena and auditorium wing, and football, baseball, softball and tennis.
  {
    const hx = DNT - 13, hy = 5.4;
    roadX(hx - 7, DNT - 2.4, hy - 1.2, 0.9, false);
    const lime = '#e6dcc8', limeD = shade('#e6dcc8', -0.16), roof = '#bfc3c7';
    let g = '';
    // arena + auditorium wing behind (west)
    g += box(hx - 3.6, hy + 2.6, hx, hy + 7.6, 0, 2.0, { l: '#d9cfbb', r: shade('#d9cfbb', -0.16), t: roof });
    g += poly([P(hx - 3.6, hy + 7.6, 1.6), P(hx, hy + 7.6, 1.6), P(hx, hy + 7.6, 1.8), P(hx - 3.6, hy + 7.6, 1.8)], '#4b2a7b');
    // main academic building, long along the drive's side
    const bx0 = hx, bx1 = hx + 3.4, by0 = hy, by1 = hy + 10;
    g += box(bx0, by0, bx1, by1, 0, 1.5, { l: lime, r: limeD, t: roof });
    g += box(bx0 - 0.05, by0 - 0.05, bx1 + 0.05, by1 + 0.05, 1.5, 1.62, { l: '#cfc4ae', r: '#b5ab96', t: '#d8cdb8' });
    for (const z of [0.25, 0.95]) for (let y = by0 + 0.3; y < by1 - 0.3; y += 0.5) {
      if (Math.abs(y + 0.15 - (by0 + by1) / 2) < 1.7) continue;
      const wp = [P(bx1, y, z), P(bx1, y + 0.3, z), P(bx1, y + 0.3, z + 0.38), P(bx1, y, z + 0.38)]; g += poly(wp, 'shopglass'); if (rand() > 0.35) lit(wp);
    }
    for (const z of [0.25, 0.95]) for (let x = bx0 + 0.3; x < bx1 - 0.3; x += 0.5) { const wp = [P(x, by1, z), P(x + 0.3, by1, z), P(x + 0.3, by1, z + 0.38), P(x, by1, z + 0.38)]; g += poly(wp, 'shopglass'); if (rand() > 0.35) lit(wp); }
    g += poly([P(bx1, by0 + 0.2, 1.3), P(bx1, by1 - 0.2, 1.3), P(bx1, by1 - 0.2, 1.42), P(bx1, by0 + 0.2, 1.42)], '#4b2a7b');
    // portico: six columns, entablature and pediment, facing east
    const ym = (by0 + by1) / 2, px = bx1 + 0.7;
    g += box(bx1, ym - 1.6, px, ym + 1.6, 0, 0.12, { l: '#d6ccb8', r: '#c2b8a4', t: '#e2d8c4' });
    for (let i = 0; i < 6; i++) { const y = ym - 1.35 + i * 0.54; g += box(px - 0.2, y - 0.08, px - 0.04, y + 0.08, 0.12, 1.5, { l: '#f2ece0', r: '#d8d0c0', t: '#f2ece0' }); }
    g += box(bx1, ym - 1.6, px, ym + 1.6, 1.5, 1.75, { l: '#ece4d4', r: '#d6ccb8', t: '#ece4d4' });
    g += poly([P(px, ym - 1.6, 1.75), P(px, ym + 1.6, 1.75), P(px, ym, 2.45)], '#efe8da') + poly([P(px, ym - 1.6, 1.75), P(px, ym, 2.45), P(bx1, ym, 2.45), P(bx1, ym - 1.6, 1.75)], '#cfc6b4');
    g += poly([P(px, ym - 1.6, 1.75), P(px, ym + 1.6, 1.75), P(bx1, ym + 1.6, 1.75)], '#cfc6b4');
    g += flagpole(px + 0.9, ym - 2.2);
    if (xmas) g += string([px, ym - 1.6, 1.75], [px, ym + 1.6, 1.75], ['#fff3c4', '#ffd34d']);
    objs.push({ depth: px + by1, g });
    block(hx - 3.8, hy - 0.3, px + 1.2, by1 + 0.3);
    // parking out front, between the portico and the tollway
    ground += tile(px + 1.4, hy + 0.4, DNT - 2.8, by1 - 0.4, '#8e9196');
    for (let y = hy + 0.7; y < by1 - 0.6; y += 0.5) ground += tile(px + 1.6, y, DNT - 3.0, y + 0.04, 'g-stall', 0.001);
    block(px + 1.3, hy + 0.3, DNT - 2.7, by1 - 0.3);
    // football field with track, to the south
    { const tx0 = hx - 1.5, ty0 = by1 + 1.2, tx1 = tx0 + 4.6, ty1 = ty0 + 7.4;
      ground += tile(tx0, ty0 + 0.8, tx1, ty1 - 0.8, '#8b3a3a', 0.001) + disc((tx0 + tx1) / 2, ty0 + 2.3, 2.3, '#8b3a3a', 0.001) + disc((tx0 + tx1) / 2, ty1 - 2.3, 2.3, '#8b3a3a', 0.001);
      ground += tile(tx0 + 0.6, ty0 + 1.6, tx1 - 0.6, ty1 - 1.6, '#4f9a4a', 0.003);
      ground += tile(tx0 + 0.6, ty0 + 1.6, tx1 - 0.6, ty0 + 2.1, '#4b2a7b', 0.004) + tile(tx0 + 0.6, ty1 - 2.1, tx1 - 0.6, ty1 - 1.6, '#4b2a7b', 0.004);
      for (let i = 1; i < 10; i++) { const y = ty0 + 2.1 + i * (ty1 - ty0 - 4.2) / 10; ground += tile(tx0 + 0.6, y - 0.015, tx1 - 0.6, y + 0.015, 'g-line', 0.004); }
      objs.push({ depth: tx1 + 1.4 + ty1 - 1.5, g: box(tx1 + 0.3, ty0 + 2, tx1 + 1.4, ty1 - 2, 0, 0.6, { l: '#a7adb5', r: '#8f969f', t: '#4b2a7b' }) + box(tx1 + 1.0, ty0 + 3.0, tx1 + 1.5, ty1 - 3.0, 0.6, 1.3, { l: '#d9dde2', r: '#2b3644', t: '#4b2a7b' }) });
      block(tx0 - 0.2, ty0 - 0.2, tx1 + 1.7, ty1 + 0.2); }
    // baseball and softball diamonds, tennis courts (west side)
    for (const [dx, dy, r] of [[hx - 7.6, by1 + 1.4, 2.4], [hx - 7.0, by1 + 5.6, 1.9]]) {
      ground += disc(dx + r * 0.7, dy + r * 0.7, r, '#5aa152', 0.001) + tile(dx, dy, dx + r * 0.55, dy + r * 0.55, '#c99a63', 0.002) + tile(dx + 0.12, dy + 0.12, dx + r * 0.55 - 0.12, dy + r * 0.55 - 0.12, '#5aa152', 0.003);
      block(dx - 0.2, dy - 0.2, dx + r * 1.7, dy + r * 1.7);
    }
    for (let i = 0; i < 4; i++) { const cx = hx - 7.4 + (i % 2) * 1.1, cy = hy + 1.0 + (i / 2 | 0) * 1.7; ground += tile(cx, cy, cx + 0.9, cy + 1.5, '#3f6f9e', 0.002) + tile(cx + 0.1, cy + 0.74, cx + 0.8, cy + 0.76, 'g-line', 0.003); }
    block(hx - 7.6, hy + 0.8, hx - 5.2, hy + 4.4);
    place(hx + 1.7, hy - 0.4, 2.6, '', 'rhs');
  }

  /* ================= DALLAS: the south edge of the map ================= */
  {
    const ty = Y1 - 11;
    ground += tile(X0 - 2, ty, X1 + 120, ty + 1.4, 'river');
    ground += tile(DNT - 2.1, ty - 0.2, DNT + 2.1, ty + 1.6, 'g-road', 0.01);
    block(X0 - 2, ty - 0.2, X1 + 40, ty + 1.6);
    {
      const a = P(DNT - 2.3, ty + 1.7, 0.2), b = P(DNT - 2.3, ty - 0.3, 0.2), top = P(DNT - 2.3, ty + 0.7, 2.4);
      let bg = `<path d="M${a[0]},${a[1]} Q${top[0]},${top[1] - 34} ${b[0]},${b[1]}" class="bridge-arch"/>`;
      for (let i = 1; i < 8; i++) { const t = i / 8, x = (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * top[0] + t * t * b[0], y = (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * (top[1] - 34) + t * t * b[1]; const d = P(DNT - 2.3, ty + 1.7 - t * 2); bg += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${d[0].toFixed(1)}" y2="${d[1].toFixed(1)}" class="bridge-cable"/>`; }
      objs.push({ depth: DNT + ty + 2, g: bg });
      night(`<path d="M${a[0]},${a[1]} Q${top[0]},${top[1] - 34} ${b[0]},${b[1]}" class="bridge-glow"/>`);
      place(DNT - 2.3, ty + 2.2, 0, 'Margaret Hunt Hill Bridge · Trinity River');
    }
    const ox = DNT + 5, oy = ty + 3.6;
    let g = '';
    const put = (x, y) => { objs.push({ depth: x + y + 2, g }); g = ''; };
    const tower = (x, y, w, d, h, c) => {
      g += box(x, y, x + w, y + d, 0, h, { l: c, r: shade(c, -0.22), t: shade(c, 0.12) });
      let dots = '';
      for (let z = 0.4; z < h - 0.3; z += 0.42) {
        for (let i = 0.15; i < w - 0.05; i += 0.3) if (rand() > 0.35) { const p = P(x + i, y + d, z); dots += `<rect x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" width="2" height="2.4" class="dot"/>`; }
        for (let i = 0.15; i < d - 0.05; i += 0.3) if (rand() > 0.45) { const p = P(x + w, y + i, z); dots += `<rect x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" width="2" height="2.4" class="dot"/>`; }
      }
      night(dots);
    };
    { const x = DNT - 4.5, y = ty + 3.4, h = 6.6, b = P(x, y), t = P(x, y, h);
      g += `<rect x="${b[0] - 3.5}" y="${t[1]}" width="7" height="${b[1] - t[1]}" class="reunion-col"/><rect x="${b[0] + 0.5}" y="${t[1]}" width="3" height="${b[1] - t[1]}" class="reunion-col-d"/><circle cx="${t[0]}" cy="${t[1] - 11}" r="14" class="reunion-ball"/><path d="M${t[0] - 14},${t[1] - 11} h28 M${t[0] - 12},${t[1] - 18} h24 M${t[0] - 12},${t[1] - 4} h24 M${t[0]},${t[1] - 25} v28" class="reunion-grid"/>`;
      const cols = xmas ? ['#ff4d4d', '#5dff8a'] : ['#fff3c4', '#ffd98a']; let dots = '';
      for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28, rr = 8 + (i % 3) * 2.2; dots += `<circle cx="${(t[0] + Math.cos(a) * rr).toFixed(1)}" cy="${(t[1] - 11 + Math.sin(a) * rr * 0.9).toFixed(1)}" r="1.4" fill="${cols[i % 2]}"/>`; }
      night(`<circle cx="${t[0]}" cy="${t[1] - 11}" r="26" class="halo"/>` + dots);
      put(x - 0.5, y - 0.5); block(x - 0.6, y - 0.6, x + 0.6, y + 0.6);
      place(x, y + 0.8, 0, 'Reunion Tower'); }
    { const x = ox, y = oy, w = 1.3, d = 1.3, h = 9.0; tower(x, y, w, d, h, '#55606b');
      const A = (u, z) => P(x + u * w, y + d, z), X = (z0, z1) => `<line x1="${A(0, z0)[0]}" y1="${A(0, z0)[1]}" x2="${A(1, z1)[0]}" y2="${A(1, z1)[1]}" class="xline"/><line x1="${A(1, z0)[0]}" y1="${A(1, z0)[1]}" x2="${A(0, z1)[0]}" y2="${A(0, z1)[1]}" class="xline"/>`;
      g += X(0.3, h / 2) + X(h / 2, h - 0.2); night((X(0.3, h / 2) + X(h / 2, h - 0.2)).replace(/xline/g, 'xline-lit'));
      for (const u of [0.2, 0.5, 0.8]) { const a = P(x + u * w, y + d / 2, h), b = P(x + u * w, y + d / 2, h + (u === 0.5 ? 1.1 : 0.7)); g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="spire"/>`; }
      put(x, y); }
    { const x = ox + 2.0, y = oy - 0.4, w = 1.4, d = 1.4, h = 12.0; tower(x, y, w, d, h, '#3d4a52');
      const e = (a, b) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="neon-green"/>`;
      night(e(P(x, y + d, 0), P(x, y + d, h)) + e(P(x + w, y + d, 0), P(x + w, y + d, h)) + e(P(x + w, y, 0), P(x + w, y, h)) + e(P(x, y + d, h), P(x + w, y + d, h)) + e(P(x + w, y + d, h), P(x + w, y, h)) + e(P(x, y, h), P(x, y + d, h)) + e(P(x, y, h), P(x + w, y, h)));
      put(x, y); }
    { const x = ox + 4.0, y = oy + 0.2, w = 1.3, d = 1.3, h = 9.2; tower(x, y, w, d, h, '#8a8478');
      g += box(x + 0.15, y + 0.15, x + w - 0.15, y + d - 0.15, h, h + 0.5, { l: '#9c968a', r: '#7a746a', t: '#aaa498' }) + box(x + 0.35, y + 0.35, x + w - 0.35, y + d - 0.35, h + 0.5, h + 0.9, { l: '#a8a296', r: '#857f74', t: '#b6b0a4' });
      put(x, y); }
    { const x = ox + 0.4, y = oy + 2.4, w = 1.3, d = 1.3, h = 7.2; tower(x, y, w, d, h - 1.6, '#4f7f7a');
      g += poly([P(x, y + d, h - 1.6), P(x + w, y + d, h - 1.6), P(x + w, y + d * 0.2, h)], '#5f948e') + poly([P(x + w, y, h - 1.6), P(x + w, y + d, h - 1.6), P(x + w, y + d * 0.2, h)], '#3f6763');
      put(x, y); }
    { const x = ox + 5.6, y = oy + 2.0, w = 1.2, d = 1.2, h = 8.6; tower(x, y, w, d, h, '#7f8a93');
      g += poly([P(x + 0.35, y + d, h - 2.0), P(x + w - 0.35, y + d, h - 2.0), P(x + w - 0.35, y + d, h - 0.7), P(x + 0.35, y + d, h - 0.7)], 'keyhole') + poly([P(x + 0.3, y + d, h), P(x + w - 0.3, y + d, h), P(x + w / 2, y + d, h + 0.6)], '#7f8a93');
      put(x, y); }
    for (const [dx, dy, w, h, c] of [[-1.6, 1.2, 1.0, 5.0, '#6b7680'], [7.4, 0.6, 1.0, 6.0, '#66717b'], [2.6, 3.0, 1.0, 5.4, '#5c6670'], [6.0, 4.0, 0.9, 4.2, '#808b94'], [-1.0, 3.8, 1.1, 4.4, '#7d8891'], [8.6, 3.2, 1.0, 4.8, '#73808a']]) { tower(ox + dx, oy + dy, w, w, h, c); put(ox + dx + w, oy + dy + w); }
    block(ox - 2, oy - 1, ox + 10, oy + 5.5);
    place(ox + 3.5, oy - 1.4, 0, 'Dallas');
  }

  /* ================= VERNON HILLS (north of the wall) ================= */
  const CPx = (WX0 + WX1) / 2 + 6, CPy = NY0 - 16;

  // Century Hill: the lit sledding hill at the north end of Century Park.
  {
    const hx = CPx + 1, hy = CPy - 6;
    park(hx - 3.6, hy - 3.4, hx + 3.6, hy + 3.4);
    const R = 3.0, H = 1.5, c0 = P(hx, hy), rx = R * 39.6, ry = R * 19.8, top = P(hx, hy, H);
    const ell = (cls) => `<ellipse cx="${c0[0]}" cy="${c0[1]}" rx="${rx}" ry="${ry}" class="${cls}"/>`;
    const dome = `M${c0[0] - rx},${c0[1]} C${c0[0] - rx * 0.62},${top[1] - 6} ${c0[0] - rx * 0.3},${top[1]} ${top[0]},${top[1]} C${c0[0] + rx * 0.3},${top[1]} ${c0[0] + rx * 0.62},${top[1] - 6} ${c0[0] + rx},${c0[1]} A${rx},${ry} 0 0 1 ${c0[0] - rx},${c0[1]} Z`;
    const shade2 = `M${top[0]},${top[1]} C${c0[0] + rx * 0.3},${top[1]} ${c0[0] + rx * 0.62},${top[1] - 6} ${c0[0] + rx},${c0[1]} A${rx},${ry} 0 0 1 ${top[0] + rx * 0.1},${c0[1] + ry} C${top[0] + rx * 0.25},${c0[1]} ${top[0] + rx * 0.1},${top[1] + 20} ${top[0]},${top[1]} Z`;
    let hg = ell('hill-foot') + `<path d="${dome}" class="hill-a"/><path d="${shade2}" class="hill-shade"/>`;
    const t = top;
    objs.push({ depth: hx + hy, g: hg });
    for (const [lx, ly] of [[hx - 2.9, hy + 2.4], [hx + 2.9, hy + 2.4], [hx + 2.9, hy - 2.4]]) {
      const a = P(lx, ly), b = P(lx, ly, 1.8);
      objs.push({ depth: lx + ly, g: `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="pole"/><rect x="${b[0] - 4}" y="${b[1] - 2.5}" width="8" height="3.5" class="lamp-head"/>` });
      night(`<circle cx="${b[0]}" cy="${b[1]}" r="20" class="halo"/>`);
    }
    { const sx = hx + 2.2, sy = hy + 3.0, a = P(sx, sy), b = P(sx, sy, 0.6);
      objs.push({ depth: sx + sy, g: `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="pole"/>` + poly([P(sx, sy - 0.4, 0.45), P(sx, sy + 0.4, 0.45), P(sx, sy + 0.4, 0.8), P(sx, sy - 0.4, 0.8)], '#2e5f3a') + `<text class="park-text" transform="${planeX(sx + 0.01, sy + 0.32, 0.58)}">SLED HILL</text>` }); }
    block(hx - 3.6, hy - 3.4, hx + 3.6, hy + 3.4);
    place(hx, hy - 3.2, 1.4, 'Century Hill');
  }

  // Vernon Hills Athletic Complex: 41 acres of numbered soccer fields with trail loops around them,
  // two artificial-turf fields in the south-east corner, a parking lot and a field house.
  {
    const ax = CPx + 4.5, ay = CPy + 1.2, cols = 4, rows = 3, fw = 3.0, fh = 1.9, gx = 0.55, gy = 0.6;
    const W2 = cols * (fw + gx) + gx, H2 = rows * (fh + gy) + gy;
    ground += tile(ax, ay, ax + W2, ay + H2, '#9cbf7c');
    ground += tile(ax + 0.12, ay + 0.12, ax + W2 - 0.12, ay + 0.3, '#d8cdb3', 0.001) + tile(ax + 0.12, ay + H2 - 0.3, ax + W2 - 0.12, ay + H2 - 0.12, '#d8cdb3', 0.001) + tile(ax + 0.12, ay + 0.12, ax + 0.3, ay + H2 - 0.12, '#d8cdb3', 0.001) + tile(ax + W2 - 0.3, ay + 0.12, ax + W2 - 0.12, ay + H2 - 0.12, '#d8cdb3', 0.001);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const turf = c === cols - 1 && r > 0, x = ax + gx + c * (fw + gx), y = ay + gy + r * (fh + gy);
      ground += tile(x, y, x + fw, y + fh, turf ? '#3f8f45' : '#6faa5a', 0.002);
      const L = (x0, y0, x1, y1) => tile(x0, y0, x1, y1, 'g-line', 0.003);
      ground += L(x + 0.08, y + 0.08, x + fw - 0.08, y + 0.11) + L(x + 0.08, y + fh - 0.11, x + fw - 0.08, y + fh - 0.08) + L(x + 0.08, y + 0.08, x + 0.11, y + fh - 0.08) + L(x + fw - 0.11, y + 0.08, x + fw - 0.08, y + fh - 0.08) + L(x + fw / 2 - 0.015, y + 0.08, x + fw / 2 + 0.015, y + fh - 0.08);
      ground += tile(x + 0.08, y + fh / 2 - 0.4, x + 0.5, y + fh / 2 + 0.4, 'g-line', 0.003) + tile(x + 0.11, y + fh / 2 - 0.37, x + 0.47, y + fh / 2 + 0.37, turf ? '#3f8f45' : '#6faa5a', 0.004);
      ground += tile(x + fw - 0.5, y + fh / 2 - 0.4, x + fw - 0.08, y + fh / 2 + 0.4, 'g-line', 0.003) + tile(x + fw - 0.47, y + fh / 2 - 0.37, x + fw - 0.11, y + fh / 2 + 0.37, turf ? '#3f8f45' : '#6faa5a', 0.004);
      for (const gxp of [x + 0.04, x + fw - 0.04]) { const a = P(gxp, y + fh / 2 - 0.22, 0.2), b = P(gxp, y + fh / 2 + 0.22, 0.2), a0 = P(gxp, y + fh / 2 - 0.22), b0 = P(gxp, y + fh / 2 + 0.22);
        objs.push({ depth: gxp + y + fh / 2, g: `<polyline points="${a0[0]},${a0[1]} ${a[0]},${a[1]} ${b[0]},${b[1]} ${b0[0]},${b0[1]}" class="goal"/>` }); }
    }
    // field house and parking at the entrance (west side)
    const px0 = ax - 3.4, px1 = ax - 0.4;
    ground += tile(px0, ay + 2.2, px1, ay + H2, '#8e9196');
    for (let y = ay + 2.5; y < ay + H2 - 0.2; y += 0.5) ground += tile(px0 + 0.2, y, px1 - 0.2, y + 0.04, 'g-stall', 0.001);
    objs.push({ depth: px1 + ay + 1.8, g: box(px0 + 0.3, ay + 0.2, px1 - 0.3, ay + 1.8, 0, 0.7, { l: '#c9b79a', r: '#a8977c', t: '#2e5f3a' }) });
    for (const [lx, ly] of [[ax + 0.25, ay + 0.25], [ax + W2 - 0.25, ay + 0.25], [ax + 0.25, ay + H2 - 0.25], [ax + W2 - 0.25, ay + H2 - 0.25]]) {
      const a = P(lx, ly), b = P(lx, ly, 2.2);
      objs.push({ depth: lx + ly, g: `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="pole"/><rect x="${b[0] - 4}" y="${b[1] - 2.5}" width="8" height="3.5" class="lamp-head"/>` });
    }
    block(px0 - 0.2, ay - 0.2, ax + W2 + 0.2, ay + H2 + 0.2);
    place(ax + W2 / 2, ay + H2 + 0.3, 0.2, 'Vernon Hills Athletic Complex');
  }

  // Private places (labels from k.priv): a street between two parks, a court off it, and a
  // tree-lined road to three public buildings.
  {
    const sdx = CPx - 15, sdN = CPy - 3, sdS = CPy + 7;
    const asx = CPx - 9;
    roadY(sdN, sdS + 1.4, sdx, 0.8, false);
    park(sdx - 2.6, sdS + 1.4, sdx + 2.6, sdS + 4.6);
    playground(sdx - 0.6, sdS + 2.4, true);
    place(sdx, sdS + 4.6, 0.3, '', 'cp');
    place(sdx + 0.9, (sdN + sdS) / 2, 0.1, '', 'sd');
    for (let y = sdN + 1.4; y < sdS; y += 1.8) { homesRow(sdx - 2.4, y, 1); homesRow(sdx + 1.0, y, 1); }
    park(sdx - 1.6, sdN - 2.6, sdx + 1.6, sdN - 0.4);
    playground(sdx - 0.8, sdN - 2.0);
    place(sdx, sdN - 2.7, 0.2, '', 'abp');
    roadX(sdx - 6, sdx, sdN - 0.1, 0.7, false);
    ground += disc(sdx - 6.2, sdN - 0.1, 0.9, 'g-road', 0, 20);
    homesRow(sdx - 5.6, sdN - 1.7, 3); homesRow(sdx - 5.6, sdN + 0.6, 3); homesRow(sdx - 7.8, sdN - 0.6, 1);
    place(sdx - 4, sdN - 0.1, 0.1, '', 'ap');
    roadX(sdx, asx, sdN - 0.1, 0.8, false);
    roadY(CPy - 14, sdN + 0.3, asx, 0.9, false);
    treeLine(sdx + 0.8, sdN - 0.85, asx - 0.8, sdN - 0.85);
    treeLine(sdx + 0.8, sdN + 0.65, asx - 0.8, sdN + 0.65);
    treeLine(asx - 0.85, sdN - 1.2, asx - 0.85, CPy - 13.6);
    treeLine(asx + 0.85, sdN - 1.2, asx + 0.85, CPy - 13.6);
    const brick = '#a8664a', tan = '#c9a27a';
    // low one-storey brick building with a playground and a grass field
    let g = box(asx - 6.4, CPy - 8.2, asx - 1.6, CPy - 6.6, 0, 0.75, { l: tan, r: shade(tan, -0.18), t: '#9aa0a6' });
    g += box(asx - 6.4, CPy - 6.6, asx - 5.0, CPy - 5.8, 0, 0.75, { l: tan, r: shade(tan, -0.18), t: '#9aa0a6' });
    g += box(asx - 3.4, CPy - 8.0, asx - 2.2, CPy - 6.8, 0.75, 1.15, { l: tan, r: shade(tan, -0.18), t: '#9aa0a6' });
    for (let x = asx - 6.1; x < asx - 1.9; x += 0.5) { const wp = [P(x, CPy - 6.6, 0.25), P(x + 0.3, CPy - 6.6, 0.25), P(x + 0.3, CPy - 6.6, 0.55), P(x, CPy - 6.6, 0.55)]; g += poly(wp, 'shopglass'); if (rand() > 0.4) lit(wp); }
    g += flagpole(asx - 1.4, CPy - 6.2);
    objs.push({ depth: asx - 1.6 + CPy - 5.9, g });
    block(asx - 6.6, CPy - 8.4, asx - 1.2, CPy - 5.6);
    playground(asx - 4.6, CPy - 5.3);
    pitch(asx - 6.4, CPy - 4.0, 3.6, 1.8);
    place(asx - 4.1, CPy - 8.3, 1.6, '', 'ae');
    // bigger two-storey brick building with a tall gym block
    g = box(asx - 6.6, CPy - 13.4, asx - 1.6, CPy - 10.8, 0, 1.25, { l: brick, r: shade(brick, -0.18), t: '#9aa0a6' });
    g += box(asx - 6.6, CPy - 13.4, asx - 4.4, CPy - 11.4, 1.25, 1.7, { l: shade(brick, 0.06), r: shade(brick, -0.12), t: '#8d939a' });
    for (const z of [0.25, 0.75]) for (let x = asx - 6.3; x < asx - 1.9; x += 0.5) { const wp = [P(x, CPy - 10.8, z), P(x + 0.3, CPy - 10.8, z), P(x + 0.3, CPy - 10.8, z + 0.3), P(x, CPy - 10.8, z + 0.3)]; g += poly(wp, 'shopglass'); if (rand() > 0.4) lit(wp); }
    g += flagpole(asx - 1.4, CPy - 10.4);
    objs.push({ depth: asx - 1.6 + CPy - 10.6, g });
    block(asx - 6.8, CPy - 13.6, asx - 1.2, CPy - 10.4);
    place(asx - 4.1, CPy - 13.5, 2.1, '', 'mss');
    // one-storey center with a parking lot, across the road
    g = box(asx + 1.6, CPy - 12.8, asx + 5.6, CPy - 10.4, 0, 0.9, { l: '#d3c6ad', r: shade('#d3c6ad', -0.17), t: '#7d868e' });
    g += poly([P(asx + 1.6, CPy - 10.4, 0.9), P(asx + 5.6, CPy - 10.4, 0.9), P(asx + 5.6, CPy - 11.6, 1.35), P(asx + 1.6, CPy - 11.6, 1.35)], '#6c757d');
    for (let x = asx + 1.9; x < asx + 5.4; x += 0.6) { const wp = [P(x, CPy - 10.4, 0.2), P(x + 0.4, CPy - 10.4, 0.2), P(x + 0.4, CPy - 10.4, 0.6), P(x, CPy - 10.4, 0.6)]; g += poly(wp, 'shopglass'); lit(wp); }
    if (xmas) g += string([asx + 1.6, CPy - 10.4, 0.9], [asx + 5.6, CPy - 10.4, 0.9]);
    objs.push({ depth: asx + 5.6 + CPy - 10.4, g });
    ground += tile(asx + 1.6, CPy - 9.9, asx + 5.6, CPy - 8.1, '#8e9196');
    for (let x = asx + 1.8; x < asx + 5.4; x += 0.45) ground += tile(x, CPy - 9.7, x + 0.04, CPy - 8.3, 'g-stall', 0.001);
    block(asx + 1.4, CPy - 13, asx + 5.8, CPy - 7.9);
    place(asx + 3.6, CPy - 12.9, 1.6, '', 'sc');
  }

  // Private place: traditional homes facing the street, alleys behind, on a walkable grid.
  {
    const cx0 = CPx - 40, cy0 = CPy - 5;
    for (let r = 0; r < 4; r++) {
      const y = cy0 + r * 3.0;
      roadX(cx0 - 0.4, cx0 + 10.4, y + 1.75, 0.6, false);
      ground += tile(cx0 - 0.2, y - 0.5, cx0 + 10.2, y - 0.28, '#b9b6ad');
      homesRow(cx0, y + 0.0, 6, ['cc-roof-a', 'cc-roof-b'], ['#e8e2d3', '#cfd6cf', '#d9d2c3', '#c8ccd2', '#e3d8c2'], 1.75);
    }
    roadY(cy0 - 1, cy0 + 12, cx0 - 0.9, 0.6, false);
    roadY(cy0 - 1, cy0 + 12, cx0 + 10.9, 0.6, false);
    place(cx0 + 5, cy0 - 1.2, 0.3, '', 'cc');
  }

  place(CPx - 8, CPy - 17, 0.3, 'Vernon Hills, IL');
  place(DNT - 9, 2.2, 0.3, 'Prosper, TX');
  // Dallas city grid: blocks of buildings from Uptown down past the river, tallest near downtown.
  {
    const dx0 = DNT + 7, dy0 = Y1 - 7, BS = 3.2;
    for (let by = Y1 - 15; by < Y1 + 24; by += BS) for (let bx = X0 - 2; bx < X1 + 30; bx += BS) {
      const x0 = bx + 0.45, y0 = by + 0.45, x1 = bx + BS - 0.45, y1 = by + BS - 0.45;
      if (!free(x0, y0, 0.1) || !free(x1, y1, 0.1) || !free(x0, y1, 0.1) || !free(x1, y0, 0.1) || !free((x0 + x1) / 2, (y0 + y1) / 2, 0.3)) continue;
      ground += tile(x0, y0, x1, y1, 'g-block', 0.003);
      const dist = Math.hypot(bx + BS / 2 - dx0, (by + BS / 2 - dy0) * 1.4);
      const tall = Math.max(0.7, 5.2 - dist * 0.16), south = by > Y1 - 10;
      const n = 1 + (rand() * 3 | 0), cw = (x1 - x0) / (n > 1 ? 2 : 1);
      for (let k = 0; k < Math.min(n, 4); k++) {
        const ix = n > 1 ? k % 2 : 0, iy = n > 2 ? (k / 2 | 0) : 0, ch = (y1 - y0) / (n > 2 ? 2 : 1);
        const ax = x0 + ix * cw + 0.12, ay = y0 + iy * ch + 0.12, w = cw - 0.24 - rand() * 0.3, d = ch - 0.24 - rand() * 0.3;
        const h = (south ? 0.5 : 0.6) + rand() * (south ? 1.2 : tall), c = ['#8d9399', '#a19a8e', '#7d858c', '#b0a898', '#6f7a84'][(((k + (bx | 0)) % 5) + 5) % 5];
        let g = box(ax, ay, ax + w, ay + d, 0, h, { l: c, r: shade(c, -0.2), t: shade(c, 0.1) });
        if (h > 1.6) { let dots = ''; for (let z = 0.4; z < h - 0.2; z += 0.45) for (let i = 0.2; i < w - 0.1; i += 0.35) if (rand() > 0.55) { const p = P(ax + i, ay + d, z); dots += `<rect x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" width="2" height="2.4" class="dot"/>`; } if (dots) night(dots); }
        objs.push({ depth: ax + w + ay + d, g });
      }
      block(x0, y0, x1, y1);
    }
  }
  return { ground, light, places };
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = f < 0 ? 0 : 255, p = Math.abs(f);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
