// The Avenue — the land around the wall, from Avy's two hometowns, laid out
// the way they sit in real life (north is up-right on screen, east is down-right).
// Distances between far-apart places are shortened; directions are kept.
//
//   Prosper, TX (south-west of the wall): downtown on Broadway with the grain
//     silos by the railroad at its west end; Preston Road and the Children's
//     Health Stadium to the north-east; Frontier Park to the north; the Dallas
//     North Tollway west of downtown; Windsong Ranch and its Lagoon in the far
//     west, with a high school just south of it; US 380 along the south, with
//     Gates of Prosper at Preston & 380. Dallas closes the map to the south,
//     at the end of the tollway, across the Trinity River.
//   Vernon Hills, IL (north of the wall): Century Park with Big Bear and Little
//     Bear Lakes and Century Hill at its north end; Lakeview Parkway down its
//     east side to the Vernon Hills Athletic Complex; to the west, a street
//     running north from a park to a backyard park, where a left turn leads to
//     a court and a right turn leads down a tree-lined road to two schools and
//     a community center on Aspen Drive; a subdivision by the Metra line in the
//     far west; Cuneo Mansion & Gardens and White Deer Run Golf Course east.
//
// Names of personal places are not in this file. They come from the private,
// passcode-locked labels on Avy's own devices (k.priv), keyed by id.

export function landscape(k) {
  const { P, poly, tile, disc, box, tree, esc, planeX, planeY, rand, env, block, free, objs, W, priv = {} } = k;
  let ground = '', light = '', places = '';
  const { WX0, WX1, WY0, WY1, X0, X1, Y0, Y1 } = W;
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
  const park = (x0, y0, x1, y1) => { ground += tile(x0, y0, x1, y1, 'g-parkland'); };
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
  ground += tile(X0 - 2, WY0 - 4, WX0 - 1, Y1 + 120, 'g-prairie');
  ground += tile(X0 - 2, Y1 - 15, X1 + 120, Y1 + 120, 'g-city');

  /* ================= PROSPER ================= */
  const PDx = WX0 - 16;                     // downtown Prosper centre (Broadway runs along y 0..2)
  const RLX = WX0 - 22.5;                   // railroad, at the west end of Broadway
  const DNT = WX0 - 27;                     // Dallas North Tollway, west of downtown
  const PRE = WX0 - 9.5;                    // Preston Road, east of downtown
  const US380 = Math.max(13, WY1 - 2);      // US 380 along the south
  roadX(X0 - 2, WX0, 1, 2.0);              // Broadway, out to the Avenue's gate
  roadX(X0 - 2, WX0 - 0.5, US380, 1.6);
  roadY(Y0 - 2, Y1 + 40, PRE, 1.2);
  ground += tile(DNT - 2.1, Y0 - 2, DNT + 2.1, Y1 + 40, 'g-walk') + tile(DNT - 1.9, Y0 - 2, DNT - 0.15, Y1 + 40, 'g-road') + tile(DNT + 0.15, Y0 - 2, DNT + 1.9, Y1 + 40, 'g-road') + tile(DNT - 0.15, Y0 - 2, DNT + 0.15, Y1 + 40, 'g-median');
  for (let y = Y0 - 2; y < Y1 + 40; y += 1.15) for (const lx of [DNT - 1.05, DNT + 1.05]) ground += tile(lx - 0.03, y, lx + 0.03, y + 0.55, 'g-dash', 0.001);
  block(DNT - 2.4, Y0 - 2, DNT + 2.4, Y1 + 40);
  {
    const sx = DNT + 2.6, sy = -1.4;
    let g = '';
    for (const yy of [sy - 0.8, sy + 0.8]) { const a = P(sx, yy), b = P(sx, yy, 2.1); g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="pole"/>`; }
    g += poly([P(sx, sy + 1.1, 1.45), P(sx, sy - 1.1, 1.45), P(sx, sy - 1.1, 2.3), P(sx, sy + 1.1, 2.3)], 'hwy-sign');
    g += `<text class="hwy-text" transform="${planeX(sx, sy, 2.04)}">Dallas N Tollway</text><text class="hwy-text s" transform="${planeX(sx, sy, 1.68)}">South to Dallas</text>`;
    objs.push({ depth: sx + sy, g });
    place(DNT, -6, 0, 'Dallas North Tollway');
    place(PRE, -15, 0, 'Preston Rd');
    place(PDx, US380 + 1.2, 0, 'US 380');
  }
  ground += tile(RLX - 0.55, Y0 - 2, RLX + 0.55, Y1 + 40, 'g-ballast');
  for (let y = Y0 - 2; y < Y1 + 40; y += 0.45) ground += tile(RLX - 0.45, y, RLX + 0.45, y + 0.16, 'g-tie', 0.002);
  ground += tile(RLX - 0.3, Y0 - 2, RLX - 0.24, Y1 + 40, 'g-rail', 0.004) + tile(RLX + 0.24, Y0 - 2, RLX + 0.3, Y1 + 40, 'g-rail', 0.004);
  block(RLX - 0.8, Y0 - 2, RLX + 0.8, Y1 + 40);
  {
    const bx = RLX + 1.4, by = -4.6;
    let g = '';
    const cyl = (x, y, r, h) => { const b = P(x, y), t = P(x, y, h), rx = r * 39.6, ry = r * 19.8; return `<ellipse cx="${b[0]}" cy="${b[1]}" rx="${rx}" ry="${ry}" class="silo-r"/><rect x="${b[0] - rx}" y="${t[1]}" width="${rx}" height="${b[1] - t[1]}" class="silo-l"/><rect x="${b[0]}" y="${t[1]}" width="${rx}" height="${b[1] - t[1]}" class="silo-r"/><ellipse cx="${t[0]}" cy="${t[1]}" rx="${rx}" ry="${ry}" class="silo-t"/>`; };
    for (const [dx, dy] of [[0, 0], [0.95, 0], [0, 0.95], [0.95, 0.95]]) g += cyl(bx + dx, by + dy, 0.45, 4.6);
    g += box(bx + 1.6, by - 0.1, bx + 2.4, by + 1.4, 0, 5.8, { l: 'silo-l', r: 'silo-r', t: 'silo-t' }) + box(bx + 1.7, by + 0.2, bx + 2.3, by + 1.1, 5.8, 6.4, { l: 'silo-r', r: 'silo-dd', t: 'silo-t' });
    objs.push({ depth: bx + by + 2, g });
    block(bx - 0.7, by - 0.7, bx + 2.6, by + 1.7);
    place(bx + 1, by + 1.6, 7, 'Prosper silos');
  }
  {
    const bricks = ['#9c4a35', '#b5653f', '#8a5a44', '#a8593a', '#c27a4e', '#7e4a3a'], awn = ['#2e5f3a', '#1f3f6b', '#8b2a2a', '#d0a24a'];
    let x = RLX + 4.4, i = 0;
    while (x < PRE - 1.4) {
      const w = 1.1 + (i % 3) * 0.25, h = 1.0 + (i % 4) * 0.22, c = bricks[i % bricks.length];
      for (const side of [-1, 1]) {
        const y0 = side < 0 ? -1.95 : 2.25, y1 = y0 + 1.7;
        let g = box(x, y0, x + w - 0.05, y1, 0, h, { l: c, r: shade(c, -0.18), t: shade(c, 0.1) }) + box(x, y0, x + w - 0.05, y1, h, h + 0.12, { l: shade(c, -0.25), r: shade(c, -0.35), t: shade(c, -0.1) });
        if (side < 0) {
          g += poly([P(x + 0.1, y1 + 0.25, 0.62), P(x + w - 0.15, y1 + 0.25, 0.62), P(x + w - 0.15, y1, 0.78), P(x + 0.1, y1, 0.78)], awn[i % awn.length]);
          const sp = [P(x + 0.15, y1, 0.08), P(x + w - 0.2, y1, 0.08), P(x + w - 0.2, y1, 0.58), P(x + 0.15, y1, 0.58)];
          g += poly(sp, 'shopglass'); lit(sp);
          if (xmas) g += string([x, y1, h + 0.12], [x + w - 0.05, y1, h + 0.12]);
        }
        objs.push({ depth: x + w + y1 - 0.5, g });
      }
      x += w; i++;
    }
    block(RLX + 4.2, -2.1, PRE - 1.2, 4.1);
    place(PDx, -2.2, 2.4, 'Downtown Prosper · Broadway');
  }
  {
    const sx = PRE + 1.4, sy = -12.5, w = 6.2, d = 4.0;
    ground += tile(sx, sy, sx + w, sy + d, 'g-park');
    ground += tile(sx + 1.0, sy + 0.9, sx + w - 1.0, sy + d - 0.9, 'g-turf', 0.003);
    for (let k2 = 1; k2 < 6; k2++) ground += tile(sx + 1.0 + k2 * (w - 2) / 6 - 0.02, sy + 0.9, sx + 1.0 + k2 * (w - 2) / 6 + 0.02, sy + d - 0.9, 'g-line', 0.004);
    ground += tile(sx + 1.0, sy + 0.9, sx + 1.4, sy + d - 0.9, 'g-endzone', 0.004) + tile(sx + w - 1.4, sy + 0.9, sx + w - 1.0, sy + d - 0.9, 'g-endzone', 0.004);
    let g = box(sx + 0.8, sy + 0.1, sx + w - 0.8, sy + 0.8, 0, 0.9, { l: 'stand-l', r: 'stand-r', t: 'stand-t' });
    g += box(sx + 2.2, sy + 0.05, sx + w - 2.2, sy + 0.55, 0.9, 1.5, { l: 'press-l', r: 'press-r', t: 'press-t' });
    objs.push({ depth: sx + w + sy + 0.8, g });
    let g2 = box(sx + 0.8, sy + d - 0.8, sx + w - 0.8, sy + d - 0.1, 0, 0.6, { l: 'stand-l', r: 'stand-r', t: 'stand-t' });
    for (const [lx, ly] of [[sx + 0.4, sy + 0.4], [sx + w - 0.4, sy + 0.4], [sx + 0.4, sy + d - 0.4], [sx + w - 0.4, sy + d - 0.4]]) {
      const a = P(lx, ly), b = P(lx, ly, 2.6); g2 += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="pole"/><rect x="${b[0] - 5}" y="${b[1] - 3}" width="10" height="4" class="lamp-head"/>`;
      night(`<circle cx="${b[0]}" cy="${b[1]}" r="26" class="halo"/>`);
    }
    objs.push({ depth: sx + w + sy + d, g: g2 });
    night(poly([P(sx + 1, sy + 0.9, 0.01), P(sx + w - 1, sy + 0.9, 0.01), P(sx + w - 1, sy + d - 0.9, 0.01), P(sx + 1, sy + d - 0.9, 0.01)], 'field-glow'));
    block(sx - 0.3, sy - 0.3, sx + w + 0.3, sy + d + 0.3);
    place(sx + w / 2, sy - 0.2, 2.6, "Children's Health Stadium");
  }
  {
    const fx = PDx - 5, fy = -16;
    park(fx - 0.6, fy - 0.6, fx + 11.2, fy + 7.4);
    pitch(fx, fy); pitch(fx + 5.4, fy);
    ground += disc(fx + 3, fy + 5.2, 1.6, 'g-shore') + disc(fx + 3, fy + 5.2, 1.4, 'lake');
    block(fx + 1.2, fy + 3.4, fx + 4.8, fy + 7);
    place(fx + 5.2, fy + 3.3, 0.4, 'Frontier Park');
  }
  {
    const wx = DNT - 13, wy = -7;
    ground += disc(wx, wy, 3.2, 'g-sand') + disc(wx, wy, 2.4, 'lagoon') + disc(wx - 0.6, wy - 0.5, 1.0, 'lagoon-hi', 0.002);
    for (const [ux, uy, c] of [[wx + 2.7, wy - 0.8, '#ff6b6b'], [wx + 2.2, wy + 1.9, '#ffd34d'], [wx - 1.9, wy + 2.3, '#4dd2ff']]) { const a = P(ux, uy), b = P(ux, uy, 0.6); objs.push({ depth: ux + uy, g: `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="pole"/><ellipse cx="${b[0]}" cy="${b[1]}" rx="7" ry="3" fill="${c}"/>` }); }
    block(wx - 3.5, wy - 3.5, wx + 3.5, wy + 3.5);
    for (let r = 0; r < 3; r++) { roadX(wx - 9, wx + 7, wy - 5.2 - r * 2.6, 0.6, false); homesRow(wx - 8.6, wy - 6.9 - r * 2.6, 8, ['ws-roof-a', 'ws-roof-b'], ['#efe6d3', '#e2d6bf', '#f3ede0']); }
    roadX(wx - 9, wx + 7, wy + 4.6, 0.6, false); homesRow(wx - 8.6, wy + 5.3, 8, ['ws-roof-a', 'ws-roof-b'], ['#efe6d3', '#e2d6bf', '#f3ede0']);
    const mx = wx + 6, my = wy + 3.6;
    objs.push({ depth: mx + my, g: box(mx, my, mx + 1.6, my + 0.35, 0, 0.6, { l: 'stone-d', r: 'stone-dd', t: 'stone' }) + `<text class="sign-text" transform="${planeY(mx + 0.8, my + 0.35, 0.33)}">Windsong Ranch</text>` });
    block(mx - 0.2, my - 0.2, mx + 1.8, my + 0.6);
    place(wx, wy + 3.2, 0.3, 'Windsong Ranch · The Lagoon');
  }
  {
    const hx = DNT - 17, hy = 4.6;
    roadX(hx - 2, DNT - 2.2, hy - 1.0, 0.8, false);
    ground += tile(hx, hy, hx + 6.6, hy + 1.6, 'g-park');
    for (let x = hx + 0.3; x < hx + 6.4; x += 0.5) ground += tile(x, hy + 0.2, x + 0.05, hy + 1.4, 'g-stall', 0.001);
    let g = building(hx + 0.2, hy + 1.9, 6.2, 2.6, 1.3, '#a8634a', { parapet: true, rows: 2 });
    g += box(hx + 2.5, hy + 1.6, hx + 3.9, hy + 2.2, 0, 1.7, { l: '#c9c3b6', r: '#a9a396', t: '#d9d3c6' });
    g += poly([P(hx + 2.7, hy + 1.6, 1.0), P(hx + 3.7, hy + 1.6, 1.0), P(hx + 3.7, hy + 1.6, 1.5), P(hx + 2.7, hy + 1.6, 1.5)], 'school-band');
    g += flagpole(hx + 1.5, hy + 1.7);
    if (xmas) g += string([hx + 0.2, hy + 4.5, 1.4], [hx + 6.4, hy + 4.5, 1.4], ['#fff3c4', '#ffd34d']);
    objs.push({ depth: hx + 6.4 + hy + 4.5, g });
    pitch(hx + 0.6, hy + 5.2, 5.2, 3.0, 'g-turf');
    place(hx + 3.3, hy + 1.6, 2.4, '', 'rhs');
  }
  {
    const gx0 = PRE + 1.2, gy0 = US380 + 1.6, gx1 = Math.min(WX0 - 1.2, gx0 + 9.5), gy1 = gy0 + 7;
    ground += tile(gx0, gy0, gx1, gy1, 'g-park');
    for (let x = gx0 + 0.6; x < gx1 - 0.4; x += 0.55) ground += tile(x, gy0 + 0.4, x + 0.05, gy0 + 3.2, 'g-stall', 0.001);
    for (const [sx, w, c] of [[gx0 + 0.3, 3.0, '#e7dcc6'], [gx0 + 3.6, 2.6, '#ddd3bf'], [gx0 + 6.5, 2.8, '#e9e0cd']]) {
      if (sx + w > gx1) break;
      objs.push({ depth: sx + w + gy0 + 6.6, g: box(sx, gy0 + 3.8, sx + w, gy0 + 6.6, 0, 1.1, { l: c, r: shade(c, -0.15), t: shade(c, -0.05) }) });
    }
    for (let j = 0; j < 12; j++) { const cx = gx0 + 0.8 + rand() * (gx1 - gx0 - 1.6), cy = gy0 + 0.6 + rand() * 2.4; objs.push({ depth: cx + cy, g: box(cx, cy, cx + 0.42, cy + 0.22, 0, 0.16, { l: ['#c9452f', '#e6e6e6', '#2e4a6b', '#1d1d1d'][j % 4], r: '#555', t: '#999' }) }); }
    block(gx0 - 0.3, gy0 - 0.3, gx1 + 0.3, gy1 + 0.3);
    place((gx0 + gx1) / 2, gy0 - 0.2, 1.2, 'Gates of Prosper');
  }
  {
    const rx0 = RLX + 2, rx1 = PRE - 2, ry0 = 5.5, ry1 = US380 - 1.4;
    let g = '';
    const post = (x, y) => { const a = P(x, y), b = P(x, y, 0.36); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="fence"/>`; };
    const rail = (x0, y0, x1, y1) => { const a = P(x0, y0, 0.3), b = P(x1, y1, 0.3), c = P(x0, y0, 0.16), d = P(x1, y1, 0.16); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="fence"/><line x1="${c[0]}" y1="${c[1]}" x2="${d[0]}" y2="${d[1]}" class="fence"/>`; };
    for (let x = rx0; x <= rx1; x += 1) g += post(x, ry0) + post(x, ry1);
    for (let y = ry0; y <= ry1; y += 1) g += post(rx0, y) + post(rx1, y);
    g += rail(rx0, ry0, rx1, ry0) + rail(rx0, ry1, rx1, ry1) + rail(rx0, ry0, rx0, ry1) + rail(rx1, ry0, rx1, ry1);
    objs.push({ depth: rx0 + ry0, g });
    const bx = rx0 + 1.2, by = ry0 + 1.0, ym = by + 0.8;
    let bg = box(bx, by, bx + 2.2, by + 1.6, 0, 1.0, { l: 'barn-l', r: 'barn-r', t: 'barn-r' });
    bg += poly([P(bx - 0.1, by - 0.1, 1.0), P(bx + 2.3, by - 0.1, 1.0), P(bx + 2.3, ym, 1.65), P(bx - 0.1, ym, 1.65)], 'barn-roof-b') + poly([P(bx + 2.2, by, 1.0), P(bx + 2.2, by + 1.6, 1.0), P(bx + 2.2, ym, 1.65)], 'barn-r') + poly([P(bx - 0.1, ym, 1.65), P(bx + 2.3, ym, 1.65), P(bx + 2.3, by + 1.7, 1.0), P(bx - 0.1, by + 1.7, 1.0)], 'barn-roof') + poly([P(bx + 0.7, by + 1.6, 0), P(bx + 1.5, by + 1.6, 0), P(bx + 1.5, by + 1.6, 0.75), P(bx + 0.7, by + 1.6, 0.75)], 'barn-door');
    if (xmas) bg += `<circle cx="${P(bx + 1.1, by + 1.61, 0.9)[0]}" cy="${P(bx + 1.1, by + 1.61, 0.9)[1]}" r="4" class="wreath big"/>`;
    objs.push({ depth: bx + by + 2, g: bg });
    for (let h = 0; h < 6; h++) { const x = rx0 + 4.5 + rand() * (rx1 - rx0 - 5.5), y = ry0 + 0.8 + rand() * (ry1 - ry0 - 1.6); const p = P(x, y, 0.22); objs.push({ depth: x + y, g: `<ellipse cx="${p[0] + 3}" cy="${p[1] + 7}" rx="9" ry="3.5" class="shadow"/><circle cx="${p[0]}" cy="${p[1]}" r="6.5" class="hay"/><circle cx="${p[0] + 1.5}" cy="${p[1]}" r="3.6" class="hay-end"/>` }); }
    for (let c = 0; c < 5; c++) { const x = rx0 + 4 + rand() * (rx1 - rx0 - 5), y = ry0 + 0.8 + rand() * (ry1 - ry0 - 1.6); const p = P(x, y, 0.15), col = c % 2 ? 'cow-w' : 'cow-b'; objs.push({ depth: x + y, g: `<ellipse cx="${p[0]}" cy="${p[1]}" rx="4.5" ry="2.6" class="${col}"/><circle cx="${p[0] + 4.6}" cy="${p[1] - 1}" r="1.7" class="${col}"/>` }); }
    block(rx0 - 0.3, ry0 - 0.3, rx1 + 0.3, ry1 + 0.3);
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
  const CPx = (WX0 + WX1) / 2 + 6, CPy = WY0 - 16;
  roadY(CPy - 10, WY0 - 1.5, CPx + 6, 1.0);
  place(CPx + 6, CPy - 9, 0, 'Lakeview Pkwy');
  {
    park(CPx - 5, CPy - 8, CPx + 5, CPy + 5);
    ground += disc(CPx, CPy, 3.3, 'g-shore') + disc(CPx, CPy, 3.0, 'lake') + disc(CPx + 2.6, CPy + 3.0, 1.6, 'g-shore') + disc(CPx + 2.6, CPy + 3.0, 1.4, 'lake');
    ground += disc(CPx, CPy, 4.0, 'g-trail', 0, 40);
    block(CPx - 3.6, CPy - 3.6, CPx + 3.6, CPy + 3.6); block(CPx + 1, CPy + 1.4, CPx + 4.2, CPy + 4.6);
    const gzx = CPx - 3.4, gzy = CPy + 2.2;
    let gz = box(gzx - 0.45, gzy - 0.45, gzx + 0.45, gzy + 0.45, 0, 0.1, { l: 'gz-l', r: 'gz-r', t: 'gz-t' });
    for (const [a, b] of [[-0.38, -0.38], [0.38, -0.38], [0.38, 0.38], [-0.38, 0.38]]) { const p = P(gzx + a, gzy + b, 0.1), q = P(gzx + a, gzy + b, 0.7); gz += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="gz-post"/>`; }
    gz += poly([P(gzx - 0.55, gzy + 0.55, 0.7), P(gzx + 0.55, gzy + 0.55, 0.7), P(gzx, gzy, 1.25)], 'gz-roof') + poly([P(gzx + 0.55, gzy - 0.55, 0.7), P(gzx + 0.55, gzy + 0.55, 0.7), P(gzx, gzy, 1.25)], 'gz-roof-d');
    if (xmas) gz += string([gzx - 0.55, gzy + 0.55, 0.7], [gzx + 0.55, gzy + 0.55, 0.7]) + string([gzx + 0.55, gzy + 0.55, 0.7], [gzx + 0.55, gzy - 0.55, 0.7]);
    objs.push({ depth: gzx + gzy, g: gz }); block(gzx - 0.7, gzy - 0.7, gzx + 0.7, gzy + 0.7);
    place(CPx, CPy + 3.4, 0.2, 'Century Park · Big Bear Lake');
    place(CPx + 2.6, CPy + 4.6, 0.2, 'Little Bear Lake');
    const hx = CPx + 1, hy = CPy - 6;
    let hg = '';
    for (let i = 0; i < 6; i++) hg += disc(hx, hy, 2.2 - i * 0.34, i % 2 ? 'hill-a' : 'hill-b', i * 0.16, 24);
    if (env.snow || env.season === 'winter') { const t = P(hx, hy, 0.95); hg += `<path d="M${t[0] - 2},${t[1] + 2} l16,10" class="sled-track"/><circle cx="${t[0] + 10}" cy="${t[1] + 8}" r="2" fill="#d33b3b"/><circle cx="${t[0] - 6}" cy="${t[1] + 1}" r="1.8" fill="#2e8fe0"/>`; }
    objs.push({ depth: hx + hy, g: hg }); block(hx - 2.4, hy - 2.4, hx + 2.4, hy + 2.4);
    place(hx, hy - 2.4, 1.2, 'Century Hill');
  }
  {
    const ax = CPx + 7.2, ay = CPy + 6;
    park(ax - 0.4, ay - 0.4, ax + 11, ay + 8.2);
    pitch(ax, ay, 4.6, 3.0, 'g-turf'); pitch(ax + 5.4, ay, 4.6, 3.0, 'g-turf');
    ground += tile(ax, ay + 3.6, ax + 4.6, ay + 7.6, 'g-pitch') + tile(ax + 0.2, ay + 3.8, ax + 2.2, ay + 5.8, 'g-infield', 0.002);
    let g = building(ax + 5.6, ay + 4.2, 4.4, 3.0, 1.4, '#b9b3a6', { parapet: true });
    g += poly([P(ax + 6.2, ay + 7.2, 1.0), P(ax + 9.4, ay + 7.2, 1.0), P(ax + 9.4, ay + 7.2, 1.25), P(ax + 6.2, ay + 7.2, 1.25)], 'school-band');
    objs.push({ depth: ax + 10 + ay + 7.2, g });
    for (const [lx, ly] of [[ax - 0.2, ay - 0.2], [ax + 10.2, ay - 0.2], [ax + 4.9, ay + 3.3]]) { const a = P(lx, ly), b = P(lx, ly, 2.2); objs.push({ depth: lx + ly, g: `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="pole"/><rect x="${b[0] - 4}" y="${b[1] - 2.5}" width="8" height="3.5" class="lamp-head"/>` }); night(`<circle cx="${b[0]}" cy="${b[1]}" r="22" class="halo"/>`); }
    place(ax + 5.2, ay + 8.3, 0.2, 'Vernon Hills Athletic Complex');
  }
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
    homesRow(sdx - 5.6, sdN - 1.7, 3); homesRow(sdx - 5.6, sdN + 0.6, 3);
    homesRow(sdx - 7.8, sdN - 0.6, 1);
    place(sdx - 4, sdN - 0.1, 0.1, '', 'ap');
    roadX(sdx, asx, sdN - 0.1, 0.8, false);
    roadY(CPy - 14, sdN + 0.3, asx, 0.9, false);
    treeLine(sdx + 0.8, sdN - 0.85, asx - 0.8, sdN - 0.85); treeLine(sdx + 0.8, sdN + 0.65, asx - 0.8, sdN + 0.65);
    treeLine(asx - 0.85, sdN - 1.2, asx - 0.85, CPy - 13.6); treeLine(asx + 0.85, sdN - 1.2, asx + 0.85, CPy - 13.6);
    place(asx, CPy - 14, 0.1, 'Aspen Dr');
    let g = building(asx - 6.4, CPy - 8.2, 4.6, 2.4, 1.0, '#b06a4f', { parapet: true });
    g += flagpole(asx - 1.5, CPy - 5.6);
    objs.push({ depth: asx - 1.8 + CPy - 5.8, g });
    pitch(asx - 6.4, CPy - 5.2, 3.6, 2.0);
    place(asx - 4.1, CPy - 8.2, 1.8, '', 'ae');
    g = building(asx - 6.6, CPy - 13.4, 5.0, 2.8, 1.3, '#9d5b45', { parapet: true, rows: 2 });
    g += flagpole(asx - 1.4, CPy - 10.4);
    objs.push({ depth: asx - 1.6 + CPy - 10.6, g });
    place(asx - 4.1, CPy - 13.4, 2.2, '', 'mss');
    g = building(asx + 1.6, CPy - 12.8, 4.2, 2.6, 1.2, '#c9c1b0', { parapet: true });
    g += poly([P(asx + 2.2, CPy - 10.2, 0.85), P(asx + 5.2, CPy - 10.2, 0.85), P(asx + 5.2, CPy - 10.2, 1.1), P(asx + 2.2, CPy - 10.2, 1.1)], 'school-band');
    objs.push({ depth: asx + 5.8 + CPy - 10.2, g });
    ground += tile(asx + 1.8, CPy - 9.6, asx + 4.2, CPy - 8.2, 'g-skate');
    block(asx + 1.6, CPy - 9.8, asx + 4.4, CPy - 8);
    place(asx + 3.7, CPy - 12.8, 2.0, '', 'sc');
  }
  {
    const mx = CPx - 34;
    ground += tile(mx - 0.55, Y0 - 2, mx + 0.55, WY0 - 4, 'g-ballast');
    for (let y = Y0 - 2; y < WY0 - 4; y += 0.45) ground += tile(mx - 0.45, y, mx + 0.45, y + 0.16, 'g-tie', 0.002);
    ground += tile(mx - 0.3, Y0 - 2, mx - 0.24, WY0 - 4, 'g-rail', 0.004) + tile(mx + 0.24, Y0 - 2, mx + 0.3, WY0 - 4, 'g-rail', 0.004);
    block(mx - 0.8, Y0 - 2, mx + 0.8, WY0 - 4);
    objs.push({ depth: mx + 2.4 + CPy + 1.2, g: box(mx + 1.0, CPy, mx + 2.4, CPy + 1.2, 0, 0.55, { l: '#c0603f', r: '#9c4a31', t: '#d47a5a' }) });
    block(mx + 0.8, CPy - 0.2, mx + 2.6, CPy + 1.4);
    place(mx, CPy - 1, 0.2, 'Metra · Vernon Hills');
    const cx0 = mx + 3.4, cy0 = CPy - 4;
    for (let r = 0; r < 4; r++) { roadX(cx0 - 0.4, cx0 + 9.4, cy0 + r * 2.5 + 1.75, 0.55, false); homesRow(cx0, cy0 + r * 2.5, 6, ['cc-roof-a', 'cc-roof-b'], ['#d9c3a3', '#c9ad8a', '#e3d2b8'], 1.55); }
    place(cx0 + 4.5, cy0 - 0.8, 0.3, '', 'cc');
  }
  {
    const mx = CPx + 12, my = CPy - 8;
    park(mx - 3, my - 1, mx + 9, my + 9.5);
    ground += tile(mx + 2.6, my + 3.2, mx + 3.4, my + 9.5, 'g-path');
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const a = mx - 1.4 + c * 1.6 + (c > 1 ? 1.2 : 0), b = my + 4.2 + r * 1.9; ground += tile(a, b, a + 1.2, b + 1.4, 'g-garden') + tile(a + 0.15, b + 0.15, a + 1.05, b + 1.25, 'g-garden-in', 0.001); }
    ground += disc(mx + 3, my + 7.3, 0.55, 'stone') + disc(mx + 3, my + 7.3, 0.42, 'water', 0.001);
    let g = '';
    const mw = '#efe2c8', ms = '#d9c7a6';
    g += box(mx, my, mx + 6, my + 3, 0, 1.2, { l: mw, r: ms, t: mw });
    g += poly([P(mx - 0.15, my - 0.15, 1.2), P(mx + 6.15, my - 0.15, 1.2), P(mx + 5.2, my + 1.5, 1.85), P(mx + 0.8, my + 1.5, 1.85)], 'tile-roof-d') + poly([P(mx + 6.15, my - 0.15, 1.2), P(mx + 6.15, my + 3.15, 1.2), P(mx + 5.2, my + 1.5, 1.85)], 'tile-roof-d') + poly([P(mx + 0.8, my + 1.5, 1.85), P(mx + 5.2, my + 1.5, 1.85), P(mx + 6.15, my + 3.15, 1.2), P(mx - 0.15, my + 3.15, 1.2)], 'tile-roof');
    g += box(mx + 4.2, my + 1.6, mx + 5.4, my + 2.8, 1.2, 2.5, { l: mw, r: ms, t: mw }) + poly([P(mx + 4.05, my + 2.95, 2.5), P(mx + 5.55, my + 2.95, 2.5), P(mx + 4.8, my + 2.2, 3.1)], 'tile-roof') + poly([P(mx + 5.55, my + 1.45, 2.5), P(mx + 5.55, my + 2.95, 2.5), P(mx + 4.8, my + 2.2, 3.1)], 'tile-roof-d');
    for (let i = 0; i < 6; i++) { if (i === 3) continue; const a = mx + 0.35 + i * 0.95, wp = [P(a, my + 3, 0.35), P(a + 0.45, my + 3, 0.35), P(a + 0.45, my + 3, 0.85), P(a, my + 3, 0.85)]; g += poly(wp, 'mansion-win'); lit(wp); }
    g += poly([P(mx + 2.75, my + 3, 0), P(mx + 3.25, my + 3, 0), P(mx + 3.25, my + 3, 0.8), P(mx + 2.75, my + 3, 0.8)], 'barn-door');
    if (xmas) { g += string([mx - 0.15, my + 3.15, 1.2], [mx + 6.15, my + 3.15, 1.2], ['#fff3c4', '#ffd34d']); g += `<circle cx="${P(mx + 3, my + 3.01, 0.95)[0]}" cy="${P(mx + 3, my + 3.01, 0.95)[1]}" r="4" class="wreath big"/>`; }
    objs.push({ depth: mx + 6 + my + 3, g });
    block(mx - 3.2, my - 1.2, mx + 9.2, my + 9.7);
    place(mx + 3, my - 0.6, 3.4, 'Cuneo Mansion & Gardens');
    const gx = mx - 1, gy = my - 12;
    for (const [a, b, r] of [[gx, gy + 6, 1.6], [gx + 1.8, gy + 4.8, 1.7], [gx + 3.8, gy + 3.6, 1.6], [gx + 5.8, gy + 2.6, 1.5], [gx + 7.8, gy + 1.8, 1.4]]) ground += disc(a, b, r, 'g-fairway');
    ground += disc(gx + 8.8, gy + 1.2, 1.0, 'g-green', 0.001) + disc(gx + 3.4, gy + 6.6, 0.7, 'g-sand') + disc(gx + 7.2, gy + 5.2, 2.0, 'g-shore') + disc(gx + 7.2, gy + 5.2, 1.75, 'lake');
    const f = P(gx + 8.8, gy + 1.2), ft = P(gx + 8.8, gy + 1.2, 1.0);
    objs.push({ depth: gx + gy + 10, g: `<line x1="${f[0]}" y1="${f[1]}" x2="${ft[0]}" y2="${ft[1]}" class="pole"/><polygon points="${ft[0]},${ft[1]} ${ft[0] + 9},${ft[1] + 3} ${ft[0]},${ft[1] + 6}" fill="#d33b3b"/>` });
    block(gx - 1.8, gy - 0.5, gx + 10, gy + 7.8);
    place(gx + 4, gy + 6.5, 0.2, 'White Deer Run · Lake Charles');
  }
  for (let r = 0; r < 6; r++) {
    const y0 = WY0 + 2 + r * 3.4;
    if (y0 > WY1 + 6) break;
    roadX(WX1 + 3.6, WX1 + 18, y0 + 1.9, 0.7, false);
    homesRow(WX1 + 4, y0 + 0.4, 7);
  }
  place(CPx, CPy - 11, 0.3, 'Vernon Hills, IL');
  place(PDx, 7, 0.3, 'Prosper, TX');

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
