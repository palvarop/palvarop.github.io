window.createBlockWorld = () => {
  const STEP = 1 / 120, ROUNDS = 14, GRIP = 0.6, SLOP = 0.6, TOP_SPEED = 1700;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const bodies = [], cache = new Map();
  const world = { bodies, gravity: 2300, asleep: false, grip: null };
  let uid = 0, spare = 0, still = 0;

  const shape = (b) => {
    const c = Math.cos(b.a), s = Math.sin(b.a), { hw, hh } = b;
    b.v = [[hw, -hh], [hw, hh], [-hw, hh], [-hw, -hh]].map(([x, y]) => [b.x + c * x - s * y, b.y + s * x + c * y]);
    b.n = [[c, s], [-s, c], [-c, -s], [s, -c]];
    const xs = b.v.map((p) => p[0]), ys = b.v.map((p) => p[1]);
    b.box = { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys) };
    return b;
  };
  const size = (b, w, h) => {
    b.w = w; b.h = h; b.hw = w / 2; b.hh = h / 2;
    const m = Math.sqrt(w * h) / 60;
    b.im = 1 / m; b.ii = 12 / (m * (w * w + h * h));
    return b;
  };
  const fixed = (hw, hh) => ({ id: uid++, x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, hw, hh, im: 0, ii: 0 });
  const floor = fixed(9000, 600), left = fixed(600, 9000), right = fixed(600, 9000), statics = [floor, left, right];

  world.wake = () => { world.asleep = false; still = 0; };
  world.fit = (a, b, y) => {
    floor.x = (a + b) / 2; floor.y = y + 600; left.x = a - 600; right.x = b + 600; left.y = right.y = y;
    statics.forEach(shape); world.wake();
  };
  world.add = (b, w, h) => { Object.assign(b, { id: uid++, a: 0, vx: 0, vy: 0, va: 0 }, b); shape(size(b, w, h)); bodies.push(b); world.wake(); return b; };
  world.resize = (b, w, h) => { shape(size(b, w, h)); world.wake(); };
  world.top = (b, x) => {
    let y = -Infinity;
    b.n.forEach((n, k) => { if (n[1] < -0.05) y = Math.max(y, b.v[k][1] - ((x - b.v[k][0]) * n[0]) / n[1]); });
    return y;
  };
  world.hold = (b, x, y) => {
    const c = Math.cos(b.a), s = Math.sin(b.a), dx = x - b.x, dy = y - b.y;
    world.grip = { b, lx: c * dx + s * dy, ly: -s * dx + c * dy, x, y };
    world.wake();
  };
  world.release = () => { world.grip = null; world.wake(); };

  const widest = (a, b) => {
    let best = -Infinity, face = 0;
    for (let k = 0; k < 4; k++) {
      const [nx, ny] = a.n[k], [px, py] = a.v[k];
      let s = Infinity;
      for (const v of b.v) s = Math.min(s, (v[0] - px) * nx + (v[1] - py) * ny);
      if (s > best) { best = s; face = k; }
    }
    return [best, face];
  };
  const touch = (a, b) => {
    const [sa, fa] = widest(a, b);
    if (sa > 0) return null;
    const [sb, fb] = widest(b, a);
    if (sb > 0) return null;
    const flip = sb > sa + 0.4, ref = flip ? b : a, inc = flip ? a : b, k = flip ? fb : fa;
    const [nx, ny] = ref.n[k], p = ref.v[k], q = ref.v[(k + 1) % 4], len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const tx = (q[0] - p[0]) / len, ty = (q[1] - p[1]) / len;
    let j = 0, low = Infinity;
    inc.n.forEach((n, i) => { const d = n[0] * nx + n[1] * ny; if (d < low) { low = d; j = i; } });
    const e = [inc.v[j], inc.v[(j + 1) % 4]], u = e.map((v) => (v[0] - p[0]) * tx + (v[1] - p[1]) * ty);
    const at = (t) => { const r = (t - u[0]) / (u[1] - u[0] || 1e-9); return [e[0][0] + (e[1][0] - e[0][0]) * r, e[0][1] + (e[1][1] - e[0][1]) * r]; };
    if (Math.max(u[0], u[1]) < 0 || Math.min(u[0], u[1]) > len) return null;
    const out = [];
    e.forEach((v, i) => {
      const c = u[i] < 0 ? at(0) : u[i] > len ? at(len) : v, pen = -((c[0] - p[0]) * nx + (c[1] - p[1]) * ny);
      if (pen >= 0) out.push({ a, b, x: c[0], y: c[1], nx: flip ? -nx : nx, ny: flip ? -ny : ny, pen, id: `${a.id}.${b.id}.${+flip}${k}${j}${i}`, pn: 0, pt: 0 });
    });
    return out;
  };
  const push = (c, ix, iy) => {
    const { a, b } = c;
    a.vx -= ix * a.im; a.vy -= iy * a.im; a.va -= (c.ax * iy - c.ay * ix) * a.ii;
    b.vx += ix * b.im; b.vy += iy * b.im; b.va += (c.bx * iy - c.by * ix) * b.ii;
  };
  const speed = (c, x, y) => (c.b.vx - c.b.va * c.by - c.a.vx + c.a.va * c.ay) * x + (c.b.vy + c.b.va * c.bx - c.a.vy - c.a.va * c.ax) * y;

  const step = () => {
    const g = world.grip;
    bodies.forEach((b) => { b.vy += world.gravity * STEP; });
    if (g) {
      const lean = Math.atan2(Math.sin(g.b.a), Math.cos(g.b.a));
      g.b.va = (g.b.va - lean * 110 * STEP) * Math.exp(-14 * STEP);
    }
    const contacts = [];
    bodies.forEach((b, i) => {
      for (const o of [...statics, ...bodies.slice(i + 1)]) {
        if (b.box.l > o.box.r || b.box.r < o.box.l || b.box.t > o.box.b || b.box.b < o.box.t) continue;
        const hit = touch(o, b);
        if (hit) contacts.push(...hit);
      }
    });
    const met = new Set(contacts.flatMap((c) => [c.a, c.b]));
    bodies.forEach((b) => {
      const lean = Math.atan2(Math.sin(b.a), Math.cos(b.a)), far = Math.abs(lean);
      if (b === g?.b) return;
      if (!met.has(b)) b.va = (b.va - lean * 60 * STEP) * Math.exp(-5 * STEP);
      else if (far > 0.8 && far < 2.7) b.va -= Math.sign(lean) * 34 * STEP;
    });
    contacts.forEach((c) => {
      const { a, b, nx, ny } = c;
      c.ax = c.x - a.x; c.ay = c.y - a.y; c.bx = c.x - b.x; c.by = c.y - b.y;
      const mass = (x, y) => 1 / (a.im + b.im + a.ii * (c.ax * y - c.ay * x) ** 2 + b.ii * (c.bx * y - c.by * x) ** 2);
      c.mn = mass(nx, ny); c.mt = mass(-ny, nx);
      const v = speed(c, nx, ny);
      c.want = Math.max(Math.min(260, (0.16 / STEP) * Math.max(0, c.pen - SLOP)), v < -320 ? -0.16 * v : 0);
      const old = cache.get(c.id);
      if (old) { c.pn = old.pn; c.pt = old.pt; }
    });
    contacts.forEach((c) => push(c, c.nx * c.pn - c.ny * c.pt, c.ny * c.pn + c.nx * c.pt));
    const pull = { x: 0, y: 0 };
    let rx, ry, gx, gy, kx, ky, most;
    if (g) {
      const { b } = g, cs = Math.cos(b.a), sn = Math.sin(b.a);
      rx = cs * g.lx - sn * g.ly; ry = sn * g.lx + cs * g.ly;
      gx = (g.x - b.x - rx) * 24; gy = (g.y - b.y - ry) * 24;
      const f = Math.min(1, TOP_SPEED / (Math.hypot(gx, gy) || 1)); gx *= f; gy *= f;
      kx = 1 / (b.im + b.ii * ry * ry); ky = 1 / (b.im + b.ii * rx * rx);
      most = (16000 * STEP) / b.im;
    }
    for (let i = 0; i < ROUNDS; i++) {
      if (g) {
        const { b } = g, ox = pull.x, oy = pull.y;
        pull.x = clamp(ox + (gx - b.vx + b.va * ry) * kx, -most, most);
        b.vx += (pull.x - ox) * b.im; b.va -= (pull.x - ox) * ry * b.ii;
        pull.y = clamp(oy + (gy - b.vy - b.va * rx) * ky, -most, most);
        b.vy += (pull.y - oy) * b.im; b.va += (pull.y - oy) * rx * b.ii;
      }
      contacts.forEach((c) => {
        const t = c.pt, lim = GRIP * c.pn;
        c.pt = clamp(t - speed(c, -c.ny, c.nx) * c.mt, -lim, lim);
        push(c, -c.ny * (c.pt - t), c.nx * (c.pt - t));
        const n = c.pn;
        c.pn = Math.max(0, n + (c.want - speed(c, c.nx, c.ny)) * c.mn);
        push(c, c.nx * (c.pn - n), c.ny * (c.pn - n));
      });
    }
    cache.clear();
    contacts.forEach((c) => cache.set(c.id, c));
    let calm = !g;
    bodies.forEach((b) => {
      const v = Math.hypot(b.vx, b.vy), f = v > TOP_SPEED ? TOP_SPEED / v : 1;
      b.vx *= f; b.vy *= f; b.va = clamp(b.va, -14, 14);
      b.x += b.vx * STEP; b.y += b.vy * STEP; b.a += b.va * STEP;
      if (v > 9 || Math.abs(b.va) > 0.06) calm = false;
      shape(b);
    });
    still = calm ? still + STEP : 0;
    if (still > 0.4) { world.asleep = true; bodies.forEach((b) => { b.vx = b.vy = b.va = 0; }); }
  };
  world.tick = (dt) => {
    spare = Math.min(spare + dt, 0.05);
    while (spare >= STEP) { spare -= STEP; if (!world.asleep) step(); }
  };
  return world;
};
