// The Avenue — moving sky: sun, moon, clouds, rain, snow, lightning, fireworks.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;


export function createSky(root) {
  let back = document.getElementById('skyback'); if (!back) { back = document.createElement('div'); back.id = 'skyback'; document.body.prepend(back); }
  back.innerHTML = `<div class="sun"></div><div class="moon"></div>`;
  root.innerHTML = `<div class="clouds"></div><canvas class="fall"></canvas><canvas class="boom"></canvas><div class="flash"></div><div class="haze"></div>`;
  const sun = back.querySelector('.sun'), moon = back.querySelector('.moon'), clouds = root.querySelector('.clouds');
  const fall = root.querySelector('.fall'), boom = root.querySelector('.boom'), flash = root.querySelector('.flash'), haze = root.querySelector('.haze');
  const fc = fall.getContext('2d'), bc = boom.getContext('2d');
  let santa = false, sleigh = null, nextSleigh = performance.now() + 4000;
  let W = 0, H = 0, dpr = 1, drops = [], mode = 'none', wind = 0, intensity = 0, fireworks = false, sparks = [], nextBurst = 0, storm = false, nextFlash = 0;

  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    for (const c of [fall, boom]) { c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px'; }
    fc.setTransform(dpr, 0, 0, dpr, 0, 0); bc.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }
  function seed() {
    const n = mode === 'none' ? 0 : Math.round((mode === 'snow' ? 140 : 260) * intensity * (W * H) / (1400 * 900));
    drops = Array.from({ length: n }, () => newDrop(true));
  }
  function newDrop(any) {
    return { x: Math.random() * (W + 200) - 100, y: any ? Math.random() * H : -20, s: 0.6 + Math.random() * 0.8, p: Math.random() * 6.28 };
  }

  function set(state) {
    // celestial bodies along an arc across the top of the screen
    const ph = state.phase;
    const day = ph > -0.04 && ph < 1.04;
    const x = 8 + 84 * Math.min(1, Math.max(0, ph)), y = 30 - 24 * Math.sin(Math.PI * Math.min(1, Math.max(0, ph)));
    sun.style.left = x + '%'; sun.style.top = y + '%';
    sun.style.opacity = day ? String(Math.max(0, 1 - state.grey * 1.25)) : '0';
    sun.style.setProperty('--warm', String(Math.max(0, 1 - Math.sin(Math.PI * Math.min(1, Math.max(0, ph))) * 1.6)));
    const nph = ph >= 1 ? (ph - 1) / 1.3 : (ph + 1.3) / 1.3;   // rough position through the night
    moon.style.left = (8 + 84 * Math.min(1, Math.max(0, nph))) + '%';
    moon.style.top = (28 - 20 * Math.sin(Math.PI * Math.min(1, Math.max(0, nph)))) + '%';
    moon.style.opacity = day ? '0' : String(Math.max(0, .95 - state.grey * 1.1));
    // clouds
    const want = state.kind === 'clear' ? 0 : state.kind === 'partly' ? 4 : 8;
    const dark = state.lights > .5;
    if (clouds.childElementCount !== want || clouds.dataset.dark !== String(dark)) {
      clouds.dataset.dark = String(dark);
      clouds.innerHTML = Array.from({ length: want }, (_, i) => {
        const top = 1 + (i * 37) % 17, dur = 90 + (i * 23) % 70, w = 160 + (i * 61) % 200, delay = -((i * 41) % dur);
        return `<i style="top:${top}%;width:${w}px;height:${w * .38}px;animation-duration:${dur}s;animation-delay:${delay}s;opacity:${(.26 + (i % 3) * .07).toFixed(2)}"></i>`;
      }).join('');
    }
    clouds.classList.toggle('heavy', ['overcast', 'rain', 'storm', 'snow', 'drizzle'].includes(state.kind));
    clouds.classList.toggle('night', dark);
    haze.style.opacity = state.kind === 'fog' ? '.55' : '0';
    // rain / snow
    const m = state.kind === 'snow' ? 'snow' : ['rain', 'drizzle', 'storm'].includes(state.kind) ? 'rain' : 'none';
    const inten = state.kind === 'drizzle' ? .35 : state.kind === 'storm' ? 1 : state.kind === 'rain' ? .75 : state.kind === 'snow' ? .8 : 0;
    wind = Math.max(-1, Math.min(1, (state.wind || 0) / 25));
    storm = state.kind === 'storm';
    if (m !== mode || Math.abs(inten - intensity) > .05) { mode = m; intensity = inten; seed(); }
    fireworks = !!state.fireworks;
    santa = !!state.santa;
    root.style.setProperty('--hz0', state.sky[0]); root.style.setProperty('--hz1', state.sky[1]); root.style.setProperty('--hz2', state.sky[2]);
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(50, now - last) / 16.7; last = now;
    fc.clearRect(0, 0, W, H);
    if (mode === 'rain') {
      fc.strokeStyle = 'rgba(200,215,235,.55)'; fc.lineWidth = 1.1; fc.beginPath();
      for (const d of drops) {
        const vx = (2.5 + wind * 6) * d.s, vy = 16 * d.s;
        d.x += vx * dt; d.y += vy * dt;
        fc.moveTo(d.x, d.y); fc.lineTo(d.x - vx * 1.1, d.y - vy * 1.1);
        if (d.y > H + 20) Object.assign(d, newDrop(false));
      }
      fc.stroke();
    } else if (mode === 'snow') {
      fc.fillStyle = 'rgba(255,255,255,.9)';
      for (const d of drops) {
        d.p += 0.02 * dt; d.y += 1.1 * d.s * dt; d.x += (Math.sin(d.p) * 0.6 + wind * 1.5) * dt;
        fc.beginPath(); fc.arc(d.x, d.y, 1.2 + d.s * 1.6, 0, 6.28); fc.fill();
        if (d.y > H + 10) Object.assign(d, newDrop(false));
      }
    }
    if (storm && now > nextFlash) {
      nextFlash = now + 5000 + Math.random() * 9000;
      flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on');
    }
    // fireworks
    bc.globalCompositeOperation = 'destination-out'; bc.fillStyle = 'rgba(0,0,0,.18)'; bc.fillRect(0, 0, W, H);
    bc.globalCompositeOperation = 'lighter';
    if (fireworks && now > nextBurst) {
      nextBurst = now + 900 + Math.random() * 1800;
      const cx = W * (.15 + Math.random() * .7), cy = H * (.08 + Math.random() * .25);
      const hue = [45, 0, 200, 300, 120, 30][(Math.random() * 6) | 0], n = 46 + (Math.random() * 30 | 0);
      for (let i = 0; i < n; i++) { const a = i / n * 6.28, v = 1.6 + Math.random() * 1.8; sparks.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, hue }); }
    }
    for (const s of sparks) {
      s.vy += 0.03 * dt; s.vx *= 0.985; s.vy *= 0.985; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= 0.012 * dt;
      bc.fillStyle = `hsla(${s.hue},100%,${s.hue === 45 ? 70 : 65}%,${Math.max(0, s.life)})`;
      bc.beginPath(); bc.arc(s.x, s.y, 1.6, 0, 6.28); bc.fill();
    }
    sparks = sparks.filter(s => s.life > 0);
    // Santa's sleigh crosses the night sky now and then
    if (santa && !sleigh && now > nextSleigh) sleigh = { t: 0, y: H * (.1 + Math.random() * .12), dir: Math.random() > .5 ? 1 : -1 };
    if (sleigh) {
      sleigh.t += 0.0016 * dt;
      const p = sleigh.t, x = sleigh.dir > 0 ? -160 + p * (W + 320) : W + 160 - p * (W + 320), y = sleigh.y - Math.sin(p * Math.PI) * 30;
      bc.save(); bc.translate(x, y); bc.scale(sleigh.dir, 1);
      bc.globalCompositeOperation = 'source-over';
      bc.fillStyle = 'rgba(12,16,28,.92)'; bc.strokeStyle = 'rgba(12,16,28,.92)'; bc.lineWidth = 1.2;
      // sleigh
      bc.beginPath(); bc.moveTo(-34, 0); bc.lineTo(-14, 0); bc.quadraticCurveTo(-8, 0, -10, -8); bc.lineTo(-28, -8); bc.quadraticCurveTo(-34, -8, -34, 0); bc.fill();
      bc.beginPath(); bc.moveTo(-38, 3); bc.lineTo(-10, 3); bc.quadraticCurveTo(-6, 3, -6, -1); bc.stroke();
      bc.beginPath(); bc.arc(-22, -11, 3.2, 0, 6.28); bc.fill();
      // reindeer
      for (let i = 0; i < 4; i++) {
        const rx = i * 13, bob = Math.sin(now / 120 + i) * 1.6;
        bc.beginPath(); bc.ellipse(rx, -6 + bob, 5, 2.4, 0, 0, 6.28); bc.fill();
        bc.beginPath(); bc.moveTo(rx + 4, -7 + bob); bc.lineTo(rx + 7, -11 + bob); bc.moveTo(rx + 7, -11 + bob); bc.lineTo(rx + 6, -14 + bob); bc.moveTo(rx + 7, -11 + bob); bc.lineTo(rx + 9, -13 + bob);
        bc.moveTo(rx - 3, -5 + bob); bc.lineTo(rx - 4, -1 + bob); bc.moveTo(rx + 3, -5 + bob); bc.lineTo(rx + 4, -1 + bob); bc.stroke();
      }
      bc.beginPath(); bc.moveTo(-10, -4); bc.lineTo(40, -6); bc.stroke();
      bc.fillStyle = '#ff3b3b'; bc.beginPath(); bc.arc(39 + 8, -11 + Math.sin(now / 120 + 3) * 1.6, 1.4, 0, 6.28); bc.fill();
      bc.restore();
      bc.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 2; k++) sparks.push({ x: x - sleigh.dir * 36, y: y + 2, vx: -sleigh.dir * (0.3 + Math.random() * .4), vy: Math.random() * .3, life: .7, hue: 45 });
      if (p >= 1) { sleigh = null; nextSleigh = now + 35000 + Math.random() * 30000; }
    }
    bc.globalCompositeOperation = 'source-over';
    if (!reduce) requestAnimationFrame(frame);
  }
  addEventListener('resize', size);
  size();
  requestAnimationFrame(frame);
  return { set };
}
