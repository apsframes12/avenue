// The Avenue — the land around the wall, from Avy's two hometowns.
// Real places, drawn in The Avenue's style:
//   Prosper, TX: the grain silos by the railroad at the west end of Broadway,
//     historic downtown storefronts on Broadway, the Dallas North Tollway,
//     Gates of Prosper (Preston Rd & US 380), Frontier Park, the Windsong Ranch
//     Lagoon, and ranch land with hay bales.
//   Vernon Hills, IL: Century Park with Big Bear and Little Bear Lakes, its
//     gazebo and sledding hill; Cuneo Mansion & Gardens; White Deer Run Golf
//     Course with Lake Charles; and leafy streets of homes.
//   Dallas sits on the horizon at the top of the screen (see fx.js).
// Everything is placed relative to the wall, so when the neighborhood grows,
// the landscape moves outward and the trees in the way are cleared.

export function landscape(k) {
  const { P, poly, tile, disc, box, tree, esc, planeX, planeY, rand, env, block, free, objs, W } = k;
  let ground = '', light = '', places = '';
  const { WX0, WX1, WY0, WY1, CX, CY, S } = W;
  const X0 = CX - S, X1 = CX + S, Y0 = CY - S, Y1 = CY + S;
  const night = (svg) => { light += svg; };
  const place = (x, y, z, name) => { const p = P(x, y, z); const w = name.length * 5.6 + 18; places += `<g class="place" transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})"><rect x="${-w / 2}" y="-8" width="${w}" height="16" rx="8"/><text y=".5">${esc(name)}</text></g>`; };
  const lit = (pts, cls = 'win-lit') => night(poly(pts, cls));
  const xmas = env.decor === 'christmas';
  const string = (a, b, cols) => {
    const A = P(...a), B = P(...b), n = Math.max(2, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 6));
    let g = '';
    for (let i = 0; i <= n; i++) {
      const x = A[0] + (B[0] - A[0]) * i / n, y = A[1] + (B[1] - A[1]) * i / n + Math.sin(i / n * Math.PI) * 1.2, c = cols[i % cols.length];
      g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.3" fill="${c}" class="xl"/>`;
      night(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${c}" class="xlg" style="animation-delay:${((i * 0.41) % 2).toFixed(2)}s"/>`);
    }
    return g;
  };
  const XC = ['#ff4d4d', '#ffd34d', '#4dd2ff', '#5dff8a'];

  /* ---------- ground: prairie to the west, leafy land to the east ---------- */
  ground += tile(X0, Y0, X1, Y1, 'g-field');
  ground += tile(X0, Y0, WX0 - 1, Y1, 'g-prairie');

  /* ---------- Broadway, the railroad and the Dallas North Tollway ---------- */
  ground += tile(X0, -0.35, WX0, 2.35, 'g-walk') + tile(X0, 0, WX0, 2, 'g-road');
  for (let x = X0 + 0.5; x < WX0 - 0.6; x += 1.15) ground += tile(x, 0.97, x + 0.55, 1.03, 'g-dash', 0.001);
  block(X0 - 1, -0.6, WX0, 2.6);
  const RLX = WX0 - 25;                                   // the railroad
  ground += tile(RLX - 0.55, Y0, RLX + 0.55, Y1, 'g-ballast');
  for (let y = Y0; y < Y1; y += 0.45) ground += tile(RLX - 0.45, y, RLX + 0.45, y + 0.16, 'g-tie', 0.002);
  ground += tile(RLX - 0.3, Y0, RLX - 0.24, Y1, 'g-rail', 0.004) + tile(RLX + 0.24, Y0, RLX + 0.3, Y1, 'g-rail', 0.004);
  block(RLX - 0.8, Y0, RLX + 0.8, Y1);
  const DX = WX0 - 9;                                     // the tollway
  ground += tile(DX - 2.1, Y0, DX + 2.1, Y1, 'g-walk') + tile(DX - 1.9, Y0, DX - 0.15, Y1, 'g-road') + tile(DX + 0.15, Y0, DX + 1.9, Y1, 'g-road') + tile(DX - 0.15, Y0, DX + 0.15, Y1, 'g-median');
  for (let y = Y0 + 0.4; y < Y1; y += 1.15) for (const lx of [DX - 1.05, DX + 1.05]) ground += tile(lx - 0.03, y, lx + 0.03, y + 0.55, 'g-dash', 0.001);
  block(DX - 2.4, Y0, DX + 2.4, Y1);
  {
    // the green tollway sign pointing to Dallas
    const sx = DX + 2.5, sy = -0.9;
    let g = '';
    for (const yy of [sy - 0.8, sy + 0.8]) { const a = P(sx, yy), b = P(sx, yy, 2.1); g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="pole"/>`; }
    g += poly([P(sx, sy + 1.1, 1.45), P(sx, sy - 1.1, 1.45), P(sx, sy - 1.1, 2.3), P(sx, sy + 1.1, 2.3)], 'hwy-sign');
    g += `<text class="hwy-text" transform="${planeX(sx, sy, 2.04)}">Dallas N Tollway</text><text class="hwy-text s" transform="${planeX(sx, sy, 1.68)}">Dallas ↑</text>`;
    objs.push({ depth: sx + sy, g });
    place(DX, Y1 - 6, 0, 'Dallas North Tollway');
  }

  /* ---------- Prosper: grain silos by the tracks ---------- */
  {
    const bx = RLX + 1.7, by = -5.2;
    let g = '';
    const cyl = (x, y, r, h) => {
      const b = P(x, y), t = P(x, y, h), rx = r * 39.6, ry = r * 19.8;
      return `<ellipse cx="${b[0]}" cy="${b[1]}" rx="${rx}" ry="${ry}" class="silo-r"/>
        <rect x="${b[0] - rx}" y="${t[1]}" width="${rx}" height="${b[1] - t[1]}" class="silo-l"/><rect x="${b[0]}" y="${t[1]}" width="${rx}" height="${b[1] - t[1]}" class="silo-r"/>
        <ellipse cx="${t[0]}" cy="${t[1]}" rx="${rx}" ry="${ry}" class="silo-t"/>`;
    };
    for (const [dx, dy] of [[0, 0], [0.95, 0], [0, 0.95], [0.95, 0.95]]) g += cyl(bx + dx, by + dy, 0.45, 4.6);
    g += box(bx + 1.6, by - 0.1, bx + 2.4, by + 1.4, 0, 5.8, { l: 'silo-l', r: 'silo-r', t: 'silo-t' });
    g += box(bx + 1.7, by + 0.2, bx + 2.3, by + 1.1, 5.8, 6.4, { l: 'silo-r', r: 'silo-dd', t: 'silo-t' });
    objs.push({ depth: bx + by + 2, g });
    block(bx - 0.7, by - 0.7, bx + 2.6, by + 1.7);
    place(bx + 1, by + 1.6, 7, 'Prosper silos');
  }

  /* ---------- Prosper: historic downtown on Broadway ---------- */
  {
    const bricks = ['#9c4a35', '#b5653f', '#8a5a44', '#a8593a', '#c27a4e', '#7e4a3a'];
    const awn = ['#2e5f3a', '#1f3f6b', '#8b2a2a', '#d0a24a'];
    let x = RLX + 1.4, i = 0;
    while (x < DX - 2.8) {
      const w = 1.1 + (i % 3) * 0.25, h = 1.0 + (i % 4) * 0.22, c = bricks[i % bricks.length];
      for (const side of [-1, 1]) {
        const y0 = side < 0 ? -2.45 : 2.75, y1 = y0 + 1.7;
        let g = box(x, y0, x + w - 0.05, y1, 0, h, { l: c, r: shade(c, -0.18), t: shade(c, 0.1) });
        g += box(x, y0, x + w - 0.05, y1, h, h + 0.12, { l: shade(c, -0.25), r: shade(c, -0.35), t: shade(c, -0.1) });
        if (side < 0) {
          g += poly([P(x + 0.1, y1 + 0.25, 0.62), P(x + w - 0.15, y1 + 0.25, 0.62), P(x + w - 0.15, y1, 0.78), P(x + 0.1, y1, 0.78)], awn[i % awn.length]);
          g += poly([P(x + 0.15, y1, 0.08), P(x + w - 0.2, y1, 0.08), P(x + w - 0.2, y1, 0.58), P(x + 0.15, y1, 0.58)], 'shopglass');
          lit([P(x + 0.15, y1, 0.08), P(x + w - 0.2, y1, 0.08), P(x + w - 0.2, y1, 0.58), P(x + 0.15, y1, 0.58)], 'win-lit warm');
          for (let k2 = 0; k2 < 2; k2++) { const wx0 = x + 0.2 + k2 * (w - 0.3) / 2, wx1 = wx0 + (w - 0.5) / 2 - 0.1; g += poly([P(wx0, y1, h - 0.38), P(wx1, y1, h - 0.38), P(wx1, y1, h - 0.12), P(wx0, y1, h - 0.12)], 'shopglass'); }
          if (xmas) g += string([x, y1, h + 0.12], [x + w - 0.05, y1, h + 0.12], XC);
        }
        objs.push({ depth: x + w + y1 - 0.5, g });
      }
      x += w; i++;
    }
    block(RLX + 1.2, -2.6, DX - 2.6, 4.6);
    for (let lx = RLX + 2; lx < DX - 3; lx += 2.4) for (const ly of [-0.55, 2.55]) { const a = P(lx, ly), b = P(lx, ly, 1.25); objs.push({ depth: lx + ly, g: `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="lamp-post"/><circle cx="${b[0]}" cy="${b[1]}" r="2.3" class="lamp-head"/>` + (xmas ? `<circle cx="${P(lx, ly, 0.8)[0]}" cy="${P(lx, ly, 0.8)[1]}" r="2.6" class="wreath"/>` : '') }); night(`<circle cx="${b[0]}" cy="${b[1]}" r="18" class="halo"/>`); }
    place((RLX + DX) / 2, -2.6, 2.4, 'Downtown Prosper · Broadway');
  }

  /* ---------- Prosper: Gates of Prosper ---------- */
  {
    const gx0 = RLX + 2, gx1 = DX - 3, gy0 = Math.max(Y0 + 4, -16), gy1 = gy0 + 7;
    ground += tile(gx0, gy0, gx1, gy1, 'g-park');
    for (let x = gx0 + 0.6; x < gx1 - 0.4; x += 0.55) ground += tile(x, gy0 + 3.4, x + 0.05, gy1 - 0.6, 'g-stall', 0.001);
    const stores = [[gx0 + 0.3, 3.2, '#e7dcc6'], [gx0 + 3.8, 2.6, '#ddd3bf'], [gx0 + 6.7, 3.4, '#e9e0cd']];
    for (const [sx, w, c] of stores) {
      if (sx + w > gx1) break;
      let g = box(sx, gy0 + 0.3, sx + w, gy0 + 2.9, 0, 1.1, { l: c, r: shade(c, -0.15), t: shade(c, -0.05) });
      g += poly([P(sx + 0.2, gy0 + 2.9, 0.8), P(sx + w - 0.2, gy0 + 2.9, 0.8), P(sx + w - 0.2, gy0 + 2.9, 1.0), P(sx + 0.2, gy0 + 2.9, 1.0)], 'storeband');
      g += poly([P(sx + w / 2 - 0.4, gy0 + 2.9, 0), P(sx + w / 2 + 0.4, gy0 + 2.9, 0), P(sx + w / 2 + 0.4, gy0 + 2.9, 0.55), P(sx + w / 2 - 0.4, gy0 + 2.9, 0.55)], 'shopglass');
      lit([P(sx + w / 2 - 0.4, gy0 + 2.9, 0), P(sx + w / 2 + 0.4, gy0 + 2.9, 0), P(sx + w / 2 + 0.4, gy0 + 2.9, 0.55), P(sx + w / 2 - 0.4, gy0 + 2.9, 0.55)], 'win-lit warm');
      objs.push({ depth: sx + w + gy0 + 2.9, g });
    }
    for (let j = 0; j < 14; j++) { const cx = gx0 + 0.8 + rand() * (gx1 - gx0 - 1.6), cy = gy0 + 3.6 + rand() * 2.6; objs.push({ depth: cx + cy, g: box(cx, cy, cx + 0.42, cy + 0.22, 0, 0.16, { l: ['#c9452f', '#e6e6e6', '#2e4a6b', '#1d1d1d'][j % 4], r: '#555', t: '#999' }) }); }
    block(gx0 - 0.3, gy0 - 0.3, gx1 + 0.3, gy1 + 0.3);
    place((gx0 + gx1) / 2, gy1, 1.6, 'Gates of Prosper');
  }

  /* ---------- Prosper: Frontier Park ---------- */
  {
    const fx0 = RLX + 2, fy0 = Math.max(WY1 - 4, 7);
    for (let f = 0; f < 2; f++) {
      const a = fx0 + f * 5.2, b = fy0 + 0.5;
      ground += tile(a, b, a + 4.4, b + 2.8, 'g-pitch');
      ground += tile(a + 0.12, b + 0.12, a + 4.28, b + 0.17, 'g-line', 0.001) + tile(a + 0.12, b + 2.63, a + 4.28, b + 2.68, 'g-line', 0.001) + tile(a + 2.18, b + 0.12, a + 2.22, b + 2.68, 'g-line', 0.001) + tile(a + 0.12, b + 0.12, a + 0.17, b + 2.68, 'g-line', 0.001) + tile(a + 4.23, b + 0.12, a + 4.28, b + 2.68, 'g-line', 0.001);
      ground += disc(a + 2.2, b + 1.4, 0.45, 'g-pitch', 0.002) ;
      block(a - 0.2, b - 0.2, a + 4.6, b + 3);
    }
    const px = fx0 + 3.5, py = fy0 + 6.2;
    ground += disc(px, py, 2.0, 'g-shore') + disc(px, py, 1.75, 'lake');
    block(px - 2.3, py - 2.3, px + 2.3, py + 2.3);
    place(fx0 + 5, fy0 + 3.6, 0.4, 'Frontier Park');
  }

  /* ---------- Prosper: Windsong Ranch Lagoon ---------- */
  {
    const lx = RLX + 6, ly = Math.min(Y1 - 6, Math.max(WY1 - 4, 7) + 15);
    ground += disc(lx, ly, 3.4, 'g-sand') + disc(lx, ly, 2.6, 'lagoon') + disc(lx - 0.6, ly - 0.5, 1.1, 'lagoon-hi', 0.002);
    for (const [ux, uy, c] of [[lx + 2.9, ly - 0.8, '#ff6b6b'], [lx + 2.4, ly + 2.0, '#ffd34d'], [lx - 2.0, ly + 2.4, '#4dd2ff']]) { const a = P(ux, uy), b = P(ux, uy, 0.6); objs.push({ depth: ux + uy, g: `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="pole"/><ellipse cx="${b[0]}" cy="${b[1]}" rx="7" ry="3" fill="${c}"/>` }); }
    block(lx - 3.7, ly - 3.7, lx + 3.7, ly + 3.7);
    place(lx, ly + 3.4, 0.3, 'Windsong Ranch Lagoon');
  }

  /* ---------- Prosper: ranch land south of the wall ---------- */
  {
    const rx0 = WX0 + 1, rx1 = Math.min(WX1 - 2, WX0 + 16), ry0 = WY1 + 2.5, ry1 = Math.min(Y1 - 2, ry0 + 9);
    let g = '';
    const post = (x, y) => { const a = P(x, y), b = P(x, y, 0.36); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="fence"/>`; };
    const rail = (x0, y0, x1, y1) => { const a = P(x0, y0, 0.3), b = P(x1, y1, 0.3), c = P(x0, y0, 0.16), d = P(x1, y1, 0.16); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="fence"/><line x1="${c[0]}" y1="${c[1]}" x2="${d[0]}" y2="${d[1]}" class="fence"/>`; };
    for (let x = rx0; x <= rx1; x += 1) g += post(x, ry0) + post(x, ry1);
    for (let y = ry0; y <= ry1; y += 1) g += post(rx0, y) + post(rx1, y);
    g += rail(rx0, ry0, rx1, ry0) + rail(rx0, ry1, rx1, ry1) + rail(rx0, ry0, rx0, ry1) + rail(rx1, ry0, rx1, ry1);
    objs.push({ depth: rx0 + ry0, g });
    // barn
    const bx = rx0 + 1.5, by = ry0 + 1.2;
    let bg = box(bx, by, bx + 2.2, by + 1.6, 0, 1.0, { l: 'barn-l', r: 'barn-r', t: 'barn-r' });
    const ym = by + 0.8;
    bg += poly([P(bx - 0.1, by - 0.1, 1.0), P(bx + 2.3, by - 0.1, 1.0), P(bx + 2.3, ym, 1.65), P(bx - 0.1, ym, 1.65)], 'barn-roof-b');
    bg += poly([P(bx + 2.2, by, 1.0), P(bx + 2.2, by + 1.6, 1.0), P(bx + 2.2, ym, 1.65)], 'barn-r');
    bg += poly([P(bx - 0.1, ym, 1.65), P(bx + 2.3, ym, 1.65), P(bx + 2.3, by + 1.7, 1.0), P(bx - 0.1, by + 1.7, 1.0)], 'barn-roof');
    bg += poly([P(bx + 0.7, by + 1.6, 0), P(bx + 1.5, by + 1.6, 0), P(bx + 1.5, by + 1.6, 0.75), P(bx + 0.7, by + 1.6, 0.75)], 'barn-door');
    if (xmas) bg += `<circle cx="${P(bx + 1.1, by + 1.61, 0.9)[0]}" cy="${P(bx + 1.1, by + 1.61, 0.9)[1]}" r="4" class="wreath big"/>`;
    objs.push({ depth: bx + by + 2, g: bg });
    for (let h = 0; h < 7; h++) { const x = rx0 + 5 + rand() * (rx1 - rx0 - 6), y = ry0 + 1 + rand() * (ry1 - ry0 - 2); const p = P(x, y, 0.22); objs.push({ depth: x + y, g: `<ellipse cx="${p[0] + 3}" cy="${p[1] + 7}" rx="9" ry="3.5" class="shadow"/><circle cx="${p[0]}" cy="${p[1]}" r="6.5" class="hay"/><circle cx="${p[0] + 1.5}" cy="${p[1]}" r="3.6" class="hay-end"/>` }); }
    for (let c = 0; c < 6; c++) { const x = rx0 + 4 + rand() * (rx1 - rx0 - 5), y = ry0 + 1 + rand() * (ry1 - ry0 - 2); const p = P(x, y, 0.15); const col = c % 2 ? 'cow-w' : 'cow-b'; objs.push({ depth: x + y, g: `<ellipse cx="${p[0]}" cy="${p[1]}" rx="4.5" ry="2.6" class="${col}"/><circle cx="${p[0] + 4.6}" cy="${p[1] - 1}" r="1.7" class="${col}"/>` }); }
    block(rx0 - 0.3, ry0 - 0.3, rx1 + 0.3, ry1 + 0.3);
    place((rx0 + rx1) / 2, ry1, 0.5, 'Prosper ranch land');
  }

  /* ---------- Vernon Hills: Century Park ---------- */
  {
    const cx0 = WX1 + 3.5, cy0 = CY - 6;
    ground += tile(cx0, cy0, cx0 + 15, cy0 + 14, 'g-parkland');
    const bbx = cx0 + 5.5, bby = cy0 + 5, lbx = cx0 + 11.5, lby = cy0 + 10;
    ground += disc(bbx, bby, 3.8, 'g-shore') + disc(bbx, bby, 3.5, 'lake') + disc(lbx, lby, 2.0, 'g-shore') + disc(lbx, lby, 1.75, 'lake');
    ground += disc(bbx, bby, 4.6, 'g-trail', 0, 40);
    block(bbx - 4, bby - 4, bbx + 4, bby + 4); block(lbx - 2.3, lby - 2.3, lbx + 2.3, lby + 2.3);
    // sledding hill
    const hx = cx0 + 12, hy = cy0 + 3;
    let hg = '';
    for (let i = 0; i < 6; i++) hg += disc(hx, hy, 2.4 - i * 0.38, i % 2 ? 'hill-a' : 'hill-b', i * 0.16, 24);
    if (env.snow || env.season === 'winter') { const t = P(hx, hy, 0.95); hg += `<path d="M${t[0] - 2},${t[1] + 2} l16,10" class="sled-track"/><circle cx="${t[0] + 10}" cy="${t[1] + 8}" r="2" fill="#d33b3b"/><circle cx="${t[0] - 6}" cy="${t[1] + 1}" r="1.8" fill="#2e8fe0"/>`; }
    objs.push({ depth: hx + hy, g: hg });
    block(hx - 2.6, hy - 2.6, hx + 2.6, hy + 2.6);
    // gazebo on the shore
    const gzx = bbx + 3.9, gzy = bby + 2.6;
    let gz = box(gzx - 0.45, gzy - 0.45, gzx + 0.45, gzy + 0.45, 0, 0.1, { l: 'gz-l', r: 'gz-r', t: 'gz-t' });
    for (const [a, b] of [[-0.38, -0.38], [0.38, -0.38], [0.38, 0.38], [-0.38, 0.38]]) { const p = P(gzx + a, gzy + b, 0.1), q = P(gzx + a, gzy + b, 0.7); gz += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="gz-post"/>`; }
    gz += poly([P(gzx - 0.55, gzy + 0.55, 0.7), P(gzx + 0.55, gzy + 0.55, 0.7), P(gzx, gzy, 1.25)], 'gz-roof') + poly([P(gzx + 0.55, gzy - 0.55, 0.7), P(gzx + 0.55, gzy + 0.55, 0.7), P(gzx, gzy, 1.25)], 'gz-roof-d');
    if (xmas) gz += string([gzx - 0.55, gzy + 0.55, 0.7], [gzx + 0.55, gzy + 0.55, 0.7], XC) + string([gzx + 0.55, gzy + 0.55, 0.7], [gzx + 0.55, gzy - 0.55, 0.7], XC);
    objs.push({ depth: gzx + gzy, g: gz });
    block(gzx - 0.7, gzy - 0.7, gzx + 0.7, gzy + 0.7);
    place(bbx, bby + 3.8, 0.2, 'Century Park · Big Bear Lake');
    place(lbx, lby + 2.2, 0.2, 'Little Bear Lake');
  }

  /* ---------- Vernon Hills: Cuneo Mansion & Gardens ---------- */
  {
    const mx = CX - 4, my = WY0 - 12;
    // formal gardens and the drive
    ground += tile(mx - 3, my - 1, mx + 9, my + 9.5, 'g-parkland');
    ground += tile(mx + 2.6, my + 3.2, mx + 3.4, WY0 - 0.3, 'g-path');
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const a = mx - 1.4 + c * 1.6 + (c > 1 ? 1.2 : 0), b = my + 4.2 + r * 1.9; ground += tile(a, b, a + 1.2, b + 1.4, 'g-garden'); ground += tile(a + 0.15, b + 0.15, a + 1.05, b + 1.25, 'g-garden-in', 0.001); }
    const fp = P(mx + 3, my + 7.3);
    ground += disc(mx + 3, my + 7.3, 0.55, 'stone') + disc(mx + 3, my + 7.3, 0.42, 'water', 0.001);
    let g = '';
    const mw = '#efe2c8', ms = '#d9c7a6', roof = 'tile-roof', roofd = 'tile-roof-d';
    // main block with a hipped tile roof
    g += box(mx, my, mx + 6, my + 3, 0, 1.2, { l: mw, r: ms, t: mw });
    g += poly([P(mx - 0.15, my - 0.15, 1.2), P(mx + 6.15, my - 0.15, 1.2), P(mx + 5.2, my + 1.5, 1.85), P(mx + 0.8, my + 1.5, 1.85)], roofd);
    g += poly([P(mx + 6.15, my - 0.15, 1.2), P(mx + 6.15, my + 3.15, 1.2), P(mx + 5.2, my + 1.5, 1.85)], roofd);
    g += poly([P(mx + 0.8, my + 1.5, 1.85), P(mx + 5.2, my + 1.5, 1.85), P(mx + 6.15, my + 3.15, 1.2), P(mx - 0.15, my + 3.15, 1.2)], roof);
    // the tower
    g += box(mx + 4.2, my + 1.6, mx + 5.4, my + 2.8, 1.2, 2.5, { l: mw, r: ms, t: mw });
    g += poly([P(mx + 4.05, my + 2.95, 2.5), P(mx + 5.55, my + 2.95, 2.5), P(mx + 4.8, my + 2.2, 3.1)], roof) + poly([P(mx + 5.55, my + 1.45, 2.5), P(mx + 5.55, my + 2.95, 2.5), P(mx + 4.8, my + 2.2, 3.1)], roofd);
    // arched windows + door
    for (let i = 0; i < 6; i++) { const a = mx + 0.35 + i * 0.95; if (i === 3) continue; g += poly([P(a, my + 3, 0.35), P(a + 0.45, my + 3, 0.35), P(a + 0.45, my + 3, 0.85), P(a, my + 3, 0.85)], 'mansion-win'); lit([P(a, my + 3, 0.35), P(a + 0.45, my + 3, 0.35), P(a + 0.45, my + 3, 0.85), P(a, my + 3, 0.85)], 'win-lit warm'); }
    g += poly([P(mx + 2.75, my + 3, 0), P(mx + 3.25, my + 3, 0), P(mx + 3.25, my + 3, 0.8), P(mx + 2.75, my + 3, 0.8)], 'barn-door');
    if (xmas) { g += string([mx - 0.15, my + 3.15, 1.2], [mx + 6.15, my + 3.15, 1.2], ['#fff3c4', '#ffd34d']); g += `<circle cx="${P(mx + 3, my + 3.01, 0.95)[0]}" cy="${P(mx + 3, my + 3.01, 0.95)[1]}" r="4" class="wreath big"/>`; }
    objs.push({ depth: mx + 6 + my + 3, g });
    block(mx - 3.2, my - 1.2, mx + 9.2, my + 9.7); block(mx + 2.4, my + 3, mx + 3.6, WY0);
    place(mx + 3, my - 0.6, 3.4, 'Cuneo Mansion & Gardens');
  }

  /* ---------- Vernon Hills: White Deer Run Golf Course + Lake Charles ---------- */
  {
    const gx = CX + 8, gy = WY0 - 14;
    for (const [a, b, r] of [[gx, gy + 6, 1.6], [gx + 1.8, gy + 4.8, 1.7], [gx + 3.8, gy + 3.6, 1.6], [gx + 5.8, gy + 2.6, 1.5], [gx + 7.8, gy + 1.8, 1.4]]) ground += disc(a, b, r, 'g-fairway');
    ground += disc(gx + 8.8, gy + 1.2, 1.0, 'g-green', 0.001);
    ground += disc(gx + 3.4, gy + 6.6, 0.7, 'g-sand');
    ground += disc(gx + 7.2, gy + 5.2, 2.0, 'g-shore') + disc(gx + 7.2, gy + 5.2, 1.75, 'lake');
    const f = P(gx + 8.8, gy + 1.2), ft = P(gx + 8.8, gy + 1.2, 1.0);
    objs.push({ depth: gx + gy + 10, g: `<line x1="${f[0]}" y1="${f[1]}" x2="${ft[0]}" y2="${ft[1]}" class="pole"/><polygon points="${ft[0]},${ft[1]} ${ft[0] + 9},${ft[1] + 3} ${ft[0]},${ft[1] + 6}" fill="#d33b3b"/>` });
    block(gx - 1.8, gy - 0.5, gx + 10, gy + 7.8);
    place(gx + 4, gy + 6.5, 0.2, 'White Deer Run · Lake Charles');
  }

  /* ---------- Vernon Hills: leafy streets of homes ---------- */
  const vhHomes = (x0, y0, cols, rows) => {
    for (let r = 0; r < rows; r++) {
      const sy = y0 + r * 3.4 + 2.4;
      ground += tile(x0 - 0.3, sy, x0 + cols * 2.2 + 0.3, sy + 0.8, 'g-road');
      block(x0 - 0.4, sy - 0.1, x0 + cols * 2.2 + 0.4, sy + 0.9);
      for (let c = 0; c < cols; c++) {
        const hx = x0 + c * 2.2 + 0.4, hy = y0 + r * 3.4 + 0.5;
        if (!free(hx + 0.6, hy + 0.6, 0.6)) continue;
        const roofs = ['vh-roof-a', 'vh-roof-b', 'vh-roof-c'], walls = ['#e9e3d6', '#d8cfbf', '#c9d2d6', '#efe9dc'];
        const w = 1.3, d = 1.1, h = 0.6, ym = hy + d / 2, wc = walls[(r * 7 + c * 3) % 4], rc = roofs[(r + c) % 3];
        let g = box(hx, hy, hx + w, hy + d, 0, h, { l: wc, r: shade(wc, -0.14), t: wc });
        g += poly([P(hx - 0.08, hy - 0.08, h), P(hx + w + 0.08, hy - 0.08, h), P(hx + w + 0.08, ym, h + 0.5), P(hx - 0.08, ym, h + 0.5)], rc + ' d');
        g += poly([P(hx + w, hy, h), P(hx + w, hy + d, h), P(hx + w, ym, h + 0.5)], shade(wc, -0.14));
        g += poly([P(hx - 0.08, ym, h + 0.5), P(hx + w + 0.08, ym, h + 0.5), P(hx + w + 0.08, hy + d + 0.08, h), P(hx - 0.08, hy + d + 0.08, h)], rc);
        if (env.snow) g += poly([P(hx - 0.08, ym, h + 0.5), P(hx + w + 0.08, ym, h + 0.5), P(hx + w + 0.08, ym + 0.35, h + 0.18), P(hx - 0.08, ym + 0.35, h + 0.18)], 'snowcap');
        const wp = [P(hx + 0.75, hy + d, 0.22), P(hx + 1.1, hy + d, 0.22), P(hx + 1.1, hy + d, 0.45), P(hx + 0.75, hy + d, 0.45)];
        g += poly(wp, 'glass'); lit(wp, 'win-lit warm');
        if (xmas && (r + c) % 2 === 0) g += string([hx - 0.08, hy + d + 0.08, h], [hx + w + 0.08, hy + d + 0.08, h], (r + c) % 4 ? XC : ['#fff3c4', '#ffe9a8']);
        objs.push({ depth: hx + w + hy + d, g });
        block(hx - 0.2, hy - 0.2, hx + w + 0.3, sy);
      }
    }
  };
  vhHomes(WX1 + 4, WY0 - 15, 6, 2);
  vhHomes(WX1 + 4, CY + 9, 6, Math.max(1, Math.floor((Y1 - 3 - (CY + 9)) / 3.4)));
  place(WX1 + 10.5, WY0 - 15.5, 0.3, 'Vernon Hills');

  return { ground, light, places };
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = f < 0 ? 0 : 255, p = Math.abs(f);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
