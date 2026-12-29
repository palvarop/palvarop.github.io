(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const zoo = $('#zoo'), hero = $('#hero'), paco = $('#paco');
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const small = () => innerWidth <= 900;

  const C = '#ff6b4a', Y = '#ffd166', M = '#5cc79a', P = '#ffb3a0';
  const { shapes, cast, draw: petArt } = window.CAST;
  const art = {
    coffee: '<path class="o" fill="#fff" d="M-12 -24H10V-6Q10 0 4 0H-6Q-12 0 -12 -6Z"/><path class="o" fill="none" d="M10 -19Q19 -19 18 -12Q17 -6 10 -7M-6 -30Q-9 -34 -6 -38M3 -30Q0 -34 3 -38"/><path fill="#5a4234" d="M-10 -22H8V-17H-10Z"/>',
    banana: '<path class="o" fill="#ffd166" d="M-18 -18C-12 -4 6 -2 16 -22L20 -21C20 -2 -2 8 -20 -10Q-23 -15 -18 -18Z"/><path class="o" fill="#5a4234" d="M15 -23L17 -28L21 -27L20 -21Z"/>',
    peel: '<path class="o" fill="#ffd166" d="M0 -12C6 -12 8 -6 18 -2C10 2 4 -2 0 -4C-4 -2 -10 2 -18 -2C-8 -6 -6 -12 0 -12Z"/>',
    duck: '<path class="o" fill="#ffd166" d="M-17 -14C-12 -9 -6 -13 -4 -18C-10 -26 0 -36 9 -30C15 -26 13 -19 10 -16C18 -12 15 0 4 0H-8C-16 0 -20 -8 -17 -14Z"/><path class="o" fill="#ff6b4a" d="M12 -26L21 -23L12 -20Z"/><circle cx="6" cy="-25" r="2.200" fill="#1c2b26"/>',
    balloon: '<path class="o" fill="none" d="M0 0Q4 -10 0 -20"/><path class="o" fill="#ff6b4a" d="M0 -20C-22 -30 -18 -58 0 -58C18 -58 22 -30 0 -20Z"/><path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" d="M-8 -44Q-7 -50 -2 -52"/>',
    deploy: '<path class="o" fill="#fff" d="M-22 -10H22V0H-22Z"/><path class="o cap" fill="#ff6b4a" d="M-14 -10C-14 -24 14 -24 14 -10Z"/>',
    umbrella: '<path class="o" fill="none" d="M20 -20V-84"/><path class="o" fill="#ffd166" d="M-10 -82C-8 -108 48 -108 50 -82Q42 -88 35 -82Q28 -88 20 -82Q12 -88 5 -82Q-2 -88 -10 -82Z"/>',
    laptop: '<path class="o" fill="#fff" d="M14 -26L32 -30V-14L14 -10ZM6 -10H26"/>',
  };
  const svg = (inner, box = '-32 -64 64 66') => `<svg viewBox="${box}">${inner}</svg>`;
  $$('.tray button').forEach((b) => { $('i', b).innerHTML = svg(art[b.dataset.give], { balloon: '-24 -62 48 64', deploy: '-25 -32 50 36' }[b.dataset.give] || '-24 -38 48 42'); });

  const facts = {
    throw: 'Fly, briefly', splat: 'Land on their face', bonk: 'Hit me in the nose', tower: 'Stand on each other', headnap: 'Sleep on my head', argue: 'Argue about nothing', tickle: 'Watch you poke me',
    coffee: 'Drink coffee', turbo: 'Give me the coffee', banana: 'Eat a banana', slip: 'Slip on the peel', snack: 'Share the banana with me', duck: 'Explain a bug to a duck', balloon: 'Leave by balloon', pop: 'Regret the balloon', follow: 'Follow you down the page', push: 'Tidy up my infrastructure', steal: 'Steal each other\'s snacks', fix: 'Fix something that worked',
    moon: 'Deploy the moon', party: 'Deploy a party', ducks: 'Deploy ducks', giant: 'Deploy a big one', clones: 'Deploy more of themselves', night: 'Deploy at night', rollback: 'Roll everything back',
  };
  const keys = Object.keys(facts);
  let got = new Set();
  try { got = new Set(JSON.parse(localStorage.getItem('paco-zoo') || '[]').filter((k) => facts[k])); } catch {}
  let telling;
  const tell = (t) => { const e = $('#tell'); e.textContent = t; e.classList.add('on'); clearTimeout(telling); telling = setTimeout(() => e.classList.remove('on'), 2600); };
  const count = () => { $('#seen').textContent = got.size ? `Seen ${got.size} of ${keys.length} tricks` : `They know ${keys.length} tricks`; };
  const found = (k) => {
    if (got.has(k)) return;
    got.add(k); count();
    try { localStorage.setItem('paco-zoo', JSON.stringify([...got])); } catch {}
    tell(got.size === keys.length ? 'That was the last trick. They have nothing left to hide.' : `New trick: ${facts[k][0].toLowerCase() + facts[k].slice(1)}`);
  };
  count();

  let ledges = [], W0 = 0, H0 = 0, box = null;
  const yardEl = $('#yard'), yard = { a: 0, b: 0, y: 0, top: 0, live: false }, blocks = [], world = window.createBlockWorld();
  const yardBox = () => {
    const r = yardEl.getBoundingClientRect(), y = r.bottom + scrollY - 5, dy = y - yard.y;
    const wide = Math.round(r.width) !== Math.round(yard.b - yard.a);
    yard.top = r.top + scrollY;
    if (!wide && Math.abs(dy) < 0.5 && Math.abs(r.left - yard.a) < 0.5) return;
    Object.assign(yard, { a: r.left, b: r.right, y });
    blocks.forEach((b) => {
      const w = wide ? b.el.offsetWidth : b.w, h = wide ? b.el.offsetHeight : b.h;
      b.y += dy; b.x = clamp(b.x, yard.a + w / 2, Math.max(yard.a + w / 2, yard.b - w / 2));
      if (b.wait) { b.w = w; b.h = h; } else world.resize(b, w, h);
    });
    world.fit(yard.a, yard.b, y);
  };
  const ctx = document.createElement('canvas').getContext('2d');
  const measure = () => {
    W0 = document.documentElement.clientWidth; H0 = document.body.scrollHeight;
    const oy = scrollY, out = [];
    $$('h1,[data-top]').forEach((h) => {
      const s = getComputedStyle(h);
      ctx.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const m = ctx.measureText('H'), r = document.createRange(), off = m.fontBoundingBoxAscent - m.actualBoundingBoxAscent;
      r.selectNodeContents(h);
      [...r.getClientRects()].forEach((c) => c.width > 40 && out.push({ a: c.left, b: c.right, y: c.top + oy + off - 1, text: true }));
    });
    $$('[data-ledge]').forEach((e) => { const c = e.getBoundingClientRect(); out.push({ a: c.left, b: c.right, y: c.top + oy + 2 }); });
    const c = hero.getBoundingClientRect(); out.push({ a: 0, b: W0, y: c.bottom + oy - 4, ground: true });
    out.push({ a: 0, b: W0, y: H0 - 3 });
    const p = paco.getBoundingClientRect(), k = p.width / 400;
    box = { x: p.left, y: p.top + oy, k };
    const arc = (x) => { const u = (x - p.left) / k; return (Math.pow(Math.abs(u - 204) / 74, 2.4) * 22 - 3) * k; };
    out.push({ a: p.left + 126 * k, b: p.left + 276 * k, y: p.top + oy + 30 * k, head: true, dip: arc });
    out.push({ a: p.left + 62 * k, b: p.left + 116 * k, y: p.top + oy + 318 * k, dip: (x) => Math.pow((p.left + 122 * k - x) / (60 * k), 1.6) * 40 * k - 6 * k });
    out.push({ a: p.left + 284 * k, b: p.left + 338 * k, y: p.top + oy + 318 * k, dip: (x) => Math.pow((x - p.left - 278 * k) / (60 * k), 1.6) * 40 * k - 6 * k });
    yardBox();
    out.push({ a: yard.a, b: yard.b, y: yard.y, floor: true });
    blocks.forEach((b) => { out.push(b.ledge); });
    ledges = out;
    pets.forEach((q) => { if (q.on && !q.on.pet && !q.on.block) { q.on = null; q.state = 'air'; } });
    items.forEach((i) => { i.on = null; });
  };

  const setFace = (e, m) => {
    $$('.e', paco).forEach((g) => g.classList.toggle('off', g.dataset.e !== e));
    $$('.m', paco).forEach((g) => g.classList.toggle('off', g.dataset.m !== m));
  };
  let mood, buzz = 0;
  const feel = (e, m, ms) => { setFace(e, m); clearTimeout(mood); mood = setTimeout(() => setFace('open', 'smirk'), ms); };

  const pets = [], items = [], bits = [];
  let gravity = 2300, asleep = false, uid = 0, night = 0, moon = 0;
  const ptr = { x: -999, y: -999, v: 0 };

  const addPet = (who, x, y, extra = {}) => {
    const el = document.createElement('div');
    el.className = 'pet';
    el.innerHTML = `<svg class="hit" viewBox="-32 -66 64 68">${`<g class="sq">${petArt(who)}</g>`}</svg>`;
    zoo.append(el);
    const p = { id: uid++, el, sq: $('.sq', el), who, shape: who.shape, x, y, vx: 0, vy: 0, dir: pick([-1, 1]), state: 'air', t: 0, on: null, face: 'open', s: 1, size: 1, sqz: 0, rot: 0, step: 0, fast: 0, cool: 0, ...extra };
    p.legs = [$('.l1', el), $('.l2', el)]; p.arms = [$('.a1', el), $('.a2', el)]; p.prop = $('.prop', el);
    setMood(p, 'open');
    el.firstChild.addEventListener('pointerdown', (e) => grab(e, p));
    pets.push(p);
    return p;
  };
  const setMood = (p, f) => { if (p.face !== f || !p.el.dataset.face) { p.face = f; p.el.dataset.face = f; } };
  const base = () => (small() ? 0.82 : 1.12);
  const tall = (p) => shapes[p.shape].h * base() * p.size + 12 * base() * p.size;
  const prop = (p, k) => { if (p.has !== k) { p.has = k; p.prop.innerHTML = k ? `<g transform="${{ balloon: 'translate(25 -30)', coffee: 'translate(22 -10) scale(.72)', banana: 'translate(20 -14) scale(.8)' }[k] || ''}">${art[k]}</g>` : ''; } };
  const talk = (p, text, ms = 1500) => {
    p.say?.remove();
    const b = document.createElement('div');
    b.className = 'talk'; b.textContent = text; zoo.append(b); p.say = b;
    const mine = b; setTimeout(() => { mine.remove(); if (p.say === mine) p.say = null; }, ms);
  };
  const lines = ['it was DNS', 'LGTM', 'works on my machine', 'who deployed?', 'I was helping', 'what does this do', 'undo undo undo', 'it compiles!', 'not me', 'hi', 'is this prod?', 'one more retry', 'tests are optional', 'found a semicolon', 'nice beard', 'are we live?', 'I read the docs', 'I did not read the docs'];

  const go = (p, state, t) => { p.state = state; p.t = t; };
  const launch = (p, vx, vy) => { p.on = null; p.vx = vx; p.vy = vy; go(p, 'air', 0); };
  const seen = (y, m = 0) => y > scrollY - m && y < scrollY + innerHeight + m;
  const leap = (p) => {
    const reach = ledges.filter((l) => l !== p.on && !l.off && seen(l.y, -40) && l.b - l.a > 60 && p.y - l.y < 380 && l.y - p.y < 520 && p.x > l.a - 340 && p.x < l.b + 340);
    if (!reach.length) return false;
    const crowd = (r) => pets.filter((q) => q.on === r).length / Math.max(1, (r.b - r.a) / 130) + Math.random() * 0.7;
    const l = reach.sort((a, b) => crowd(a) - crowd(b))[0];
    const tx = clamp(p.x + rnd(-300, 300), l.a + 20, l.b - 20), up = Math.max(p.y - l.y, 0) + rnd(40, 90);
    const v = Math.sqrt(2 * gravity * up), T = v / gravity + Math.sqrt((2 * (up + l.y - p.y)) / gravity);
    p.dir = tx > p.x ? 1 : -1; p.aim = l;
    launch(p, clamp((tx - p.x) / T, -900, 900), -v);
    return true;
  };
  const nearItem = (p) => items.filter((i) => i.on && !i.gone && !i.held && i.kind !== 'peel' && Math.abs(i.y - p.y) < 6 && Math.abs(i.x - p.x) < 620 && p.on && i.x > p.on.a && i.x < p.on.b).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];

  const say = (p, mood, state, t) => { setMood(p, mood); talk(p, pick(p.who.lines), 1700); go(p, state, t); return true; };
  const habits = {
    sleepy: (p, r) => { if (r > 0.4) return false; setMood(p, 'shut'); p.nap = !!p.on?.head; go(p, 'sleep', rnd(4, 8)); return true; },
    dancer: (p, r) => { if (r > 0.34) return false; setMood(p, 'happy'); go(p, 'dance', rnd(2, 4)); if (r < 0.1) talk(p, pick(p.who.lines), 1700); return true; },
    nervous: (p, r) => { if (r > 0.24) return false; p.fast = 1.5; p.dir *= -1; return say(p, 'wow', 'walk', 1.5); },
    fixer: (p, r) => { if (r > 0.3) return false; found('fix'); return say(p, 'mad', 'fix', 1.9); },
    grumpy: (p, r) => r < 0.26 && say(p, 'mad', 'idle', 1.8),
    picky: (p, r) => r < 0.3 && say(p, 'open', 'read', 2.4),
    friendly: (p, r) => r < 0.24 && say(p, 'happy', 'wave', 1.8),
  };
  const lure = (p) => {
    const t = pets.find((q) => q.who.id === 'thief' && q !== p && q.on && !q.on.pet && !q.held && !q.balloon && q.state !== 'eat' && seen(q.y) && Math.abs(q.x - p.x) < 700);
    if (!t || p.who.id === 'thief' || !p.on || p.on.pet || Math.random() < 0.35) return false;
    const l = p.on, tx = clamp(p.x + (t.x > p.x ? 34 : -34), l.a + 10, l.b - 10), up = Math.max(t.y - l.y, 0) + 70;
    const v = Math.sqrt(2 * gravity * up), T = v / gravity + Math.sqrt((2 * (up + l.y - t.y)) / gravity);
    t.rob = p; t.dir = tx > t.x ? 1 : -1; launch(t, clamp((tx - t.x) / T, -1100, 1100), -v);
    return true;
  };
  const rob = (p) => {
    const q = p.rob, k = q.has; p.rob = null;
    if (q.dead || q.state !== 'eat' || q.on !== p.on || Math.abs(q.x - p.x) > 90 || !['coffee', 'banana'].includes(k)) return false;
    const done = q.after; q.after = null; prop(q, null); setMood(q, 'mad'); talk(q, 'HEY', 1200); go(q, 'argue', 1.4);
    prop(p, k); setMood(p, 'happy'); go(p, 'eat', 1.3); found('steal');
    p.after = () => { talk(p, pick(p.who.lines), 1600); done?.(p); };
    return true;
  };
  const choose = (p) => {
    setMood(p, 'open'); prop(p, null); p.want = null;
    if (asleep || calm) { setMood(p, asleep ? 'shut' : 'open'); return go(p, asleep ? 'sleep' : 'idle', 3); }
    const it = nearItem(p);
    if (it && Math.random() < 0.9) { p.want = it; p.dir = it.x > p.x ? 1 : -1; return go(p, 'fetch', 5); }
    if (habits[p.who.id]?.(p, Math.random())) return;
    const r = Math.random();
    if (p.on?.head && r < 0.4) { setMood(p, 'shut'); p.nap = true; return go(p, 'sleep', rnd(4, 7)); }
    if (r < 0.34) { if (Math.random() < 0.5) p.dir *= -1; return go(p, 'walk', rnd(1.2, 4)); }
    if (r < 0.58 && leap(p)) return;
    if (r < 0.66) return go(p, 'idle', rnd(0.6, 1.8));
    if (r < 0.73) { setMood(p, 'happy'); return go(p, 'dance', rnd(1.4, 2.6)); }
    if (r < 0.79) { setMood(p, 'shut'); return go(p, 'sleep', rnd(3, 6)); }
    if (r < 0.86) { prop(p, 'laptop'); p.dir = 1; return go(p, 'type', rnd(2, 4)); }
    if (r < 0.92) { talk(p, pick(Math.random() < 0.6 ? p.who.lines : lines), 1900); return go(p, 'idle', 1.6); }
    const pal = pets.find((q) => q !== p && q.on === p.on && Math.abs(q.x - p.x) < 260 && ['idle', 'walk'].includes(q.state));
    if (pal) {
      p.dir = pal.x > p.x ? 1 : -1; pal.dir = -p.dir;
      if (Math.abs(pal.x - p.x) < 46) p.x = clamp(pal.x - p.dir * 46, p.on.a + 9, p.on.b - 9);
      [p, pal].forEach((q, i) => { setMood(q, 'mad'); go(q, 'argue', 2.4); setTimeout(() => talk(q, pick(i ? ['no', 'tabs', 'never', 'your fault'] : ['yes', 'spaces', 'always', 'your bug']), 1500), i * 700); });
      found('argue'); return;
    }
    return go(p, 'walk', rnd(1, 2));
  };

  const dizzy = (p, t = 1.8) => { setMood(p, 'dizzy'); go(p, 'dizzy', t); p.vx = 0; };
  const land = (p, l) => {
    const hit = p.vy;
    p.on = l; p.y = l.y; p.vy = 0; p.rot = 0; prop(p, null);
    p.sqz = clamp(hit / 1600, 0.12, 0.6);
    if (p.thrown && hit > 1050) { p.thrown = false; dizzy(p); found('splat'); return; }
    p.thrown = false; p.vx = 0;
    if (p.rob && rob(p)) return;
    if (l.pet) { found('tower'); setMood(p, 'happy'); return go(p, 'ride', rnd(1.6, 3)); }
    if (l.head) feel('happy', 'smile', 1100);
    choose(p);
    if (p.state === 'air') return;
    if (p.state !== 'fetch' && !p.nap) go(p, 'idle', rnd(0.2, 0.7));
  };

  const grab = (e, p) => {
    e.preventDefault(); e.stopPropagation();
    if (p.balloon) { pop(p); return; }
    const isItem = !!p.kind;
    try { p.el.setPointerCapture?.(e.pointerId); } catch {}
    p.on = null; p.held = true; p.aim = null;
    if (!isItem) { go(p, 'held', 0); setMood(p, 'wow'); prop(p, null); p.el.classList.add('held'); }
    const lift = isItem ? 14 : tall(p) * 0.55, tr = [];
    let moved = 0, lx = e.pageX, ly = e.pageY;
    const move = (ev) => {
      moved += Math.abs(ev.pageX - lx) + Math.abs(ev.pageY - ly);
      p.vx = ev.pageX - lx; lx = ev.pageX; ly = ev.pageY;
      p.x = clamp(ev.pageX, 10, W0 - 10); p.y = ev.pageY + lift;
      tr.push([performance.now(), ev.pageX, ev.pageY]); if (tr.length > 6) tr.shift();
    };
    const up = () => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      p.held = false; p.el.classList.remove('held');
      const a = tr[0], b = tr[tr.length - 1], dt = a && b ? (b[0] - a[0]) / 1000 : 0, late = b ? performance.now() - b[0] > 90 : true;
      const vx = dt > 0.01 && !late ? clamp((b[1] - a[1]) / dt, -2200, 2200) : 0, vy = dt > 0.01 && !late ? clamp((b[2] - a[2]) / dt, -2200, 2200) : 0;
      if (isItem) { p.vx = vx; p.vy = vy; p.free = true; if (moved < 6) p.vy = -420; return; }
      if (moved < 6) { launch(p, rnd(-160, 160), -620); setMood(p, 'mad'); talk(p, pick(['hey!', 'rude', 'ow', 'again!', 'stop that']), 1100); return; }
      launch(p, vx, vy); setMood(p, 'wow');
      if (Math.hypot(vx, vy) > 500) { p.thrown = true; found('throw'); }
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  };

  const addItem = (kind, x, y) => {
    const el = document.createElement('div');
    el.className = 'item'; el.innerHTML = svg(art[kind]); zoo.append(el);
    const i = { el, kind, x, y, vx: 0, vy: 0, on: null, t: 0, rot: 0, free: true };
    el.addEventListener('pointerdown', (e) => grab(e, i));
    items.push(i);
    const loose = items.filter((q) => !q.gone);
    if (loose.length > 14) drop(loose[0]);
    if (asleep) nap(false);
    return i;
  };
  const drop = (i) => { i.gone = true; i.el.remove(); };
  const confetti = (x, y, n) => {
    if (calm) return;
    for (let k = 0; k < n; k++) {
      const el = document.createElement('div'); el.className = 'bit'; el.style.background = pick([C, Y, M, P]); zoo.append(el);
      bits.push({ el, x, y, vx: rnd(-520, 520), vy: rnd(-1050, -300), r: rnd(0, 360), t: rnd(1.4, 2.4) });
    }
  };
  const pop = (p) => {
    p.balloon = false; prop(p, null); setMood(p, 'wow'); confetti(p.x, p.y - 90, 10); talk(p, 'oh no', 900);
    launch(p, 0, 0); found('pop');
  };

  const bigPlans = {
    moon() { gravity = 420; moon = 9; tell('Deployed: the moon. Gravity is optional.'); pets.forEach((p) => p.on && launch(p, rnd(-120, 120), -rnd(300, 520))); },
    party() { tell('Deployed: a party. Nobody reviewed it.'); confetti(innerWidth / 2, scrollY + innerHeight * 0.6, 46); pets.forEach((p) => { if (p.on) { setMood(p, 'happy'); go(p, 'dance', 6); } }); feel('happy', 'smile', 6000); },
    ducks() { tell('Deployed: ducks. All of them.'); for (let k = 0; k < 9; k++) setTimeout(() => addItem('duck', rnd(40, W0 - 40), scrollY - rnd(20, 200)), k * 130); },
    giant() { const p = pick(pets.filter((q) => seen(q.y) && !q.temp)) || pets[0]; p.size = 2.7; p.shrink = 9; tell('Deployed: one of them, but bigger.'); talk(p, 'I am the main branch', 2200); if (p.on) launch(p, 0, -500); },
    clones() { tell('Deployed: replicas. This should be fine.'); const m = pick(pets.filter((q) => !q.temp)); for (let k = 0; k < 7; k++) addPet(m.who, rnd(60, W0 - 60), scrollY - rnd(20, 260), { temp: rnd(9, 13), size: 0.8 }); },
    night() { tell('Deployed: at night. Classic.'); document.body.classList.add('night'); night = 9; },
    rollback() { tell('Rolled back. Nothing happened here.'); items.slice().forEach((i) => !i.gone && drop(i)); pets.forEach((p) => { p.temp = p.temp ? 0.01 : 0; p.size = 1; launch(p, 0, -720); setMood(p, 'wow'); }); },
  };
  let bag = [];
  const deploy = () => {
    if (!bag.length) bag = Object.keys(bigPlans).sort((a, b) => got.has(a) - got.has(b) || Math.random() - 0.5);
    const k = bag.shift(); bigPlans[k](); got.has(k) || setTimeout(() => found(k), 2700);
  };

  const use = (p, i) => {
    if (i.gone) return choose(p);
    if (i.kind === 'coffee') { drop(i); prop(p, 'coffee'); setMood(p, 'happy'); go(p, 'eat', lure(p) ? 1.9 : 1); p.after = (q = p) => { q.fast = 7; setMood(q, 'wow'); talk(q, 'AAAAAA', 1100); found('coffee'); prop(q, null); go(q, 'walk', 3); }; return; }
    if (i.kind === 'banana') { drop(i); prop(p, 'banana'); setMood(p, 'happy'); go(p, 'eat', lure(p) ? 1.9 : 1.3); p.after = (e = p) => { found('banana'); const q = addItem('peel', e.x, e.y - 30); q.vx = -e.dir * 160; q.vy = -260; q.t = 0; choose(e); }; return; }
    if (i.kind === 'balloon') { drop(i); prop(p, 'balloon'); p.balloon = true; p.on = null; setMood(p, 'happy'); go(p, 'rise', 0); p.vx = rnd(-26, 26); found('balloon'); return; }
    if (i.kind === 'duck') {
      const crowd = pets.filter((q) => q.on === p.on && Math.abs(q.x - i.x) < 420 && q.state !== 'held');
      crowd.forEach((q, n) => { q.seat = i.x + (n % 2 ? -1 : 1) * (44 + Math.floor(n / 2) * 46); q.duck = i; q.dir = q.seat > q.x ? 1 : -1; go(q, 'gather', 7); });
      talk(p, pick(['so, the loop starts here', 'listen, duck', 'and then it returns null']), 2600);
      found('duck'); i.t = 0; i.life = 8; return;
    }
    if (i.kind === 'deploy') { launch(p, (i.x - p.x) * 2.4, -560); p.stomp = i; return; }
    choose(p);
  };

  const pacoHit = (o, isItem) => {
    if (!box) return false;
    const x = (o.x - box.x) / box.k, y = (o.y - 20 - box.y) / box.k;
    if (Math.hypot((x - 200) / 104, (y - 180) / 108) > 1) return false;
    if (isItem) {
      if (o.kind === 'coffee') { drop(o); feel('wide', 'oh', 5200); buzz = 5; found('turbo'); return true; }
      if (o.kind === 'banana') { drop(o); feel('happy', 'smile', 2600); found('snack'); return true; }
      if (Math.hypot(o.vx, o.vy) < 300) return false;
    } else if (!o.thrown || Math.hypot(o.vx, o.vy) < 480) return false;
    o.vx = -o.vx * 0.5 + rnd(-140, 140); o.vy = -Math.abs(o.vy) * 0.3 - 260;
    o.y = Math.min(o.y, box.y + 100 * box.k); o.thrown = true; o.miss = 0.4;
    feel(pick(['squint', 'dizzy']), pick(['wavy', 'flat']), 1700); buzz = 0.35;
    if (!isItem) { setMood(o, 'dizzy'); found('bonk'); }
    return true;
  };

  const fall = (o, dt, isItem) => {
    const y0 = o.y;
    o.vy += gravity * dt * (isItem && o.kind === 'balloon' ? 0.35 : 1);
    o.vy = Math.min(o.vy, 1700);
    o.x += o.vx * dt; o.y += o.vy * dt;
    if (o.x < 22 || o.x > W0 - 22) { o.x = clamp(o.x, 22, W0 - 22); o.vx *= -0.6; o.dir = -o.dir; }
    o.miss = Math.max(0, (o.miss || 0) - dt);
    if (!o.miss && pacoHit(o, isItem)) return null;
    if (o.vy <= 0) return null;
    if (!isItem) {
      const q = pets.find((n) => n !== o && n.on && !n.rider && n.state !== 'held' && Math.abs(n.x - o.x) < 24 * base() * n.size && y0 <= n.y - tall(n) + 4 && o.y >= n.y - tall(n));
      if (q) { q.rider = o; q.sqz = 0.3; return { pet: q, a: q.x - 20, b: q.x + 20, y: q.y - tall(q) }; }
    }
    let best = null;
    for (const l of ledges) if (!l.off && y0 <= l.y + 1 - Math.min(0, l.dy || 0) + Math.max(0, l.dy || 0) && o.y >= l.y && o.x > l.a - 6 && o.x < l.b + 6 && (!best || l.y < best.y)) best = l;
    return best;
  };

  const tickPet = (p, dt) => {
    p.t -= dt; p.cool -= dt;
    if (p.fast > 0) p.fast -= dt;
    if (p.temp) { p.temp -= dt; if (p.temp <= 0 && p.state !== 'held') { confetti(p.x, p.y - 20, 5); p.el.remove(); p.say?.remove(); p.dead = true; return; } }
    if (p.shrink) { p.shrink -= dt; if (p.shrink <= 0) { p.shrink = 0; p.size = 1; } }
    const sp = (p.fast > 0 ? 330 : 74) * base();
    if (p.on?.block) {
      const l = p.on;
      p.x += l.dx || 0; p.y = l.y;
      if (l.off || l.block.held || Math.hypot(l.block.vx, l.block.vy) > 420 || p.x < l.a - 12 || p.x > l.b + 12) { launch(p, l.block.vx * 0.4 + rnd(-90, 90), -rnd(260, 420)); setMood(p, 'wow'); }
    }
    if (p.on?.pet) {
      const q = p.on.pet;
      if (q.dead || !q.on || q.state === 'held') { q.rider = null; launch(p, 0, -120); } else { p.x = q.x; p.y = q.y - tall(q) + 3; if (p.t < 0) { q.rider = null; setMood(q, 'mad'); launch(p, pick([-260, 260]), -480); } }
    } else if (['walk', 'fetch', 'gather'].includes(p.state)) {
      p.step += dt * (p.fast > 0 ? 26 : 11);
      p.x += p.dir * sp * dt * (p.state === 'walk' ? 1 : 1.7);
      if (p.state === 'gather' && Math.abs(p.x - p.seat) < 8) { p.dir = p.duck.x > p.x ? 1 : -1; setMood(p, 'open'); go(p, 'listen', Math.max(1.5, p.t - 1.5)); }
      if (p.state === 'fetch') {
        if (!p.want || p.want.gone || p.want.held || !p.want.on) { p.want = null; choose(p); } else { p.dir = p.want.x > p.x ? 1 : -1; if (Math.abs(p.want.x - p.x) < 22) { const i = p.want; p.want = null; use(p, i); } }
      }
      const peel = items.find((i) => i.kind === 'peel' && !i.gone && i.on && i.t > 1 && Math.abs(i.x - p.x) < 12 && Math.abs(i.y - p.y) < 5);
      if (peel && p.on) { drop(peel); p.thrown = true; p.spin = 900 * p.dir; launch(p, p.dir * 420, -640); setMood(p, 'wow'); found('slip'); }
      if (p.on && !p.on.pet && (p.x < p.on.a + 8 || p.x > p.on.b - 8)) {
        const wall = p.on.a <= 0 || p.on.b >= W0;
        if (wall || p.state !== 'walk' || Math.random() < 0.55) { p.x = clamp(p.x, p.on.a + 9, p.on.b - 9); p.dir *= -1; if (p.state !== 'walk') choose(p); } else if (!leap(p)) { p.x += p.dir * 14; launch(p, p.dir * 130, -220); }
      }
      if (p.on?.floor && p.state === 'walk') {
        const b = blocks.find((n) => !n.wait && !n.held && Math.abs(n.box.b - yard.y) < 4 && p.x + p.dir * 20 > n.box.l && p.x + p.dir * 20 < n.box.r);
        if (b && !loaded(b)) {
          p.shove = (p.shove || 0) + dt;
          b.vx = p.dir * 62; world.wake(); p.x = p.dir > 0 ? b.box.l - 20 : b.box.r + 20;
          if (p.shove > 0.9) found('push');
          if (p.shove > 2.2 || b.box.l < yard.a + 2 || b.box.r > yard.b - 2) { p.shove = 0; if (!leap(p)) p.dir *= -1; }
        }
      }
      if (p.t < 0 && p.on) choose(p);
    } else if (p.state === 'air') {
      if (p.spin) { p.rot += p.spin * dt; } else if (p.thrown) p.rot += clamp(p.vx, -900, 900) * dt * 0.7;
      const l = fall(p, dt, false);
      if (l) {
        p.spin = 0;
        const s = p.stomp; p.stomp = null;
        land(p, l);
        if (s && !s.gone && Math.abs(s.x - p.x) < 40) { drop(s); deploy(); }
      }
    } else if (p.state === 'chute') {
      p.vy = 150; p.y += p.vy * dt; p.x += Math.sin(performance.now() / 420 + p.id) * 34 * dt;
      const l = ledges.find((n) => !n.off && p.y >= n.y && p.y - n.y < 14 && p.x > n.a && p.x < n.b && n.y > scrollY + 120);
      if (l) { p.vy = 200; land(p, l); } else if (p.y > scrollY + innerHeight + 60) { prop(p, null); launch(p, 0, 0); }
    } else if (p.state === 'rise') {
      p.y -= 92 * dt; p.x = clamp(p.x + (p.vx + Math.sin(performance.now() / 500 + p.id) * 22) * dt, 30, W0 - 30);
      if (p.y < Math.max(scrollY + 70, 120)) pop(p);
    } else if (p.state === 'held') {
      p.rot += (clamp(p.vx * 3, -50, 50) - p.rot) * 0.2; p.vx *= 0.8;
    } else if (p.t < 0) {
      if (p.state === 'eat') { const f = p.after; p.after = null; prop(p, null); f ? f() : choose(p); } else {
        if (p.nap) { p.nap = false; if (p.on?.head) found('headnap'); }
        choose(p);
      }
    }
    const wall = p.on && !p.on.pet && p.state !== 'held' && inside(p);
    if (wall) {
      const up = p.y - wall.box.t + 46, side = Math.min(p.x - wall.box.l, wall.box.r - p.x), v = Math.sqrt(2 * gravity * up);
      if (side > 34) { launch(p, 0, -v); setMood(p, 'mad'); talk(p, pick(['ow', 'hey!', 'rude']), 900); } else if (p.state === 'walk' && Math.random() < 0.5) { p.dir = p.x < wall.x ? -1 : 1; p.x = p.dir < 0 ? wall.box.l + 2 : wall.box.r - 2; } else { p.dir = p.x < wall.x ? 1 : -1; launch(p, (p.dir * 60 * gravity) / (2 * v), -v); }
    }
    if (p.on && !p.on.pet && p.cool < 0 && ptr.v > 1500 && Math.hypot(ptr.x - p.x, ptr.y - p.y + 26) < 84 && !['held', 'argue', 'eat', 'listen'].includes(p.state) && !calm && !asleep) {
      p.cool = 3; setMood(p, 'wow'); launch(p, (p.x > ptr.x ? 1 : -1) * rnd(180, 340), -rnd(380, 560));
    }
    if (p.on && !p.on.pet && ['idle', 'sleep', 'type', 'dance', 'fix', 'read', 'wave'].includes(p.state) && !p.nap) {
      const n = pets.find((q) => q !== p && q.on === p.on && q.state !== 'held' && Math.abs(q.x - p.x) < 40 * base());
      if (n) p.x = clamp(p.x + (p.x === n.x ? pick([-1, 1]) : Math.sign(p.x - n.x)) * 34 * dt, p.on.a + 9, p.on.b - 9);
    }
    if (['sleep'].includes(p.state) && Math.random() < dt * 0.35 && !p.say && !asleep) talk(p, 'zzz', 900);
    draw(p, dt);
  };
  const draw = (p, dt) => {
    p.sqz *= Math.pow(0.002, dt);
    const now = performance.now() / 1000 + p.id, st = p.state, u = base() * p.size;
    let bob = 0, tilt = p.rot, sx = 1 + p.sqz, sy = 1 - p.sqz;
    const walk = ['walk', 'fetch', 'gather'].includes(st);
    if (!calm) {
      if (walk) { bob = -Math.abs(Math.sin(p.step)) * 4; tilt += Math.sin(p.step) * 5; }
      if (st === 'dance') { bob = -Math.abs(Math.sin(now * 9)) * 12; tilt += Math.sin(now * 9) * 14; }
      if (st === 'argue') { bob = -Math.abs(Math.sin(now * 14)) * 4; tilt += 5 * p.dir; }
      if (st === 'sleep') { sy *= 0.88 + Math.sin(now * 2.2) * 0.04; sx *= 1.06; }
      if (st === 'idle' || st === 'listen' || st === 'ride') sy *= 1 + Math.sin(now * 4) * 0.02;
      if (st === 'dizzy') tilt += Math.sin(now * 10) * 9;
      if (st === 'type') bob = Math.sin(now * 40) * 0.8;
      if (st === 'rise' || st === 'chute') tilt += Math.sin(now * 2.4) * 8;
      if (p.fast > 0) bob += rnd(-1.6, 1.6);
    }
    if (st === 'air' && !p.thrown) { sy *= 1 + clamp(Math.abs(p.vy) / 6000, 0, 0.14); }
    const flip = p.dir < 0 && st !== 'type' ? -1 : 1;
    p.sq.setAttribute('transform', `translate(0 ${bob}) rotate(${tilt} 0 -26) scale(${sx * flip} ${sy})`);
    const a = walk ? Math.sin(p.step) * 26 : st === 'held' || (st === 'air' && !p.stomp) ? Math.sin(now * 24) * 24 : 0;
    p.legs[0].setAttribute('transform', `rotate(${a} -7 -11)`); p.legs[1].setAttribute('transform', `rotate(${-a} 7 -11)`);
    const up = ['held', 'air', 'dance', 'rise', 'chute'].includes(st) ? 96 + Math.sin(now * 16) * 12 : st === 'argue' ? 60 + Math.sin(now * 16) * 34 : st === 'read' ? 26 : walk ? Math.sin(p.step) * 16 : 0;
    p.arms[0].setAttribute('transform', `rotate(${up} -16 -24)`); p.arms[1].setAttribute('transform', `rotate(${st === 'fix' ? -30 + Math.sin(now * 20) * 38 : st === 'wave' ? -100 + Math.sin(now * 13) * 26 : -up} 16 -24)`);
    const w = 64 * u, h = 68 * u;
    if (p.px !== u) { const s = p.el.firstChild.style; s.width = w + 'px'; s.height = h + 'px'; s.left = -w / 2 + 'px'; s.top = -66 * u + 'px'; p.px = u; }
    const dip = p.on?.dip ? p.on.dip(p.x) : 0;
    p.el.style.transform = `translate3d(${p.x}px,${p.y + dip}px,0)`;
    if (p.say) { p.say.style.visibility = seen(p.y, 0) ? '' : 'hidden'; const hw = p.say.offsetWidth / 2 + 6; p.say.style.transform = `translate(${clamp(p.x, hw, W0 - hw)}px,${Math.max(p.y - tall(p) - 8, scrollY + 44)}px)`; }
  };
  const tickItem = (i, dt) => {
    i.t += dt;
    if (i.life && i.t > i.life) return drop(i);
    if (i.kind === 'peel' && i.t > 22) return drop(i);
    if (!i.held && !i.on) {
      const l = fall(i, dt, true);
      if (i.gone) return;
      if (l) { i.y = l.y; if (i.vy > 460) { i.vy *= -0.38; i.vx *= 0.7; } else { i.on = l; i.vy = 0; i.vx = 0; i.rot = 0; call(i); } } else i.rot += i.vx * dt * 0.35;
      if (i.y > H0 + 200) return drop(i);
    }
    const s = i.on?.block && i.on;
    if (s) { i.x += s.dx; i.y = s.y; if (s.off || s.block.held || i.x < s.a - 6 || i.x > s.b + 6) { i.on = null; i.vx = s.block.vx * 0.4; i.vy = -120; } }
    const u = base() * 1.05;
    if (i.px !== u) { const s = i.el.firstChild.style; s.width = 64 * u + 'px'; s.height = 66 * u + 'px'; s.left = -32 * u + 'px'; s.top = -64 * u + 'px'; i.px = u; }
    i.el.style.transform = `translate3d(${i.x}px,${i.y + (i.on?.dip ? i.on.dip(i.x) : 0)}px,0) rotate(${i.rot}deg)`;
  };
  const call = (i) => {
    if (i.kind === 'peel' || calm) return;
    const near = pets.filter((p) => !p.held && !p.balloon && ['idle', 'walk', 'sleep', 'type', 'dance', 'fix', 'read', 'wave'].includes(p.state)).sort((a, b) => Math.hypot(a.x - i.x, a.y - i.y) - Math.hypot(b.x - i.x, b.y - i.y)).slice(0, 2);
    near.forEach((p, n) => setTimeout(() => {
      if (i.gone || !i.on || p.held || p.dead || !p.on) return;
      setMood(p, 'wow'); talk(p, '!', 600); prop(p, null);
      if (p.on === i.on) { p.want = i; return go(p, 'fetch', 6); }
      const l = i.on, tx = clamp(i.x + (n ? 70 : -60), l.a + 14, l.b - 14), up = Math.max(p.y - l.y, 0) + 70;
      const v = Math.sqrt(2 * gravity * up), T = v / gravity + Math.sqrt((2 * (up + l.y - p.y)) / gravity);
      launch(p, clamp((tx - p.x) / T, -1100, 1100), -v); p.dir = tx > p.x ? 1 : -1;
    }, 160 + n * 260));
  };

  const buildYard = () => {
    const els = $$('li', yardEl);
    if (calm) return;
    yardEl.classList.add('live');
    els.forEach((el) => {
      const b = { el, x: 0, y: 0, w: el.offsetWidth, h: el.offsetHeight, held: false, wait: true };
      b.ledge = { block: b, a: 0, b: 0, y: -9999, off: true, dx: 0, dy: 0 };
      el.style.visibility = 'hidden';
      el.addEventListener('pointerdown', (e) => holdBlock(e, b));
      blocks.push(b);
    });
    measure();
    new IntersectionObserver((en, ob) => {
      if (!en[0].isIntersecting) return;
      ob.disconnect(); yard.live = true;
      let x = 0;
      blocks.forEach((b, n) => setTimeout(() => {
        x = (x + 0.37 + Math.random() * 0.2) % 1;
        b.x = yard.a + b.w / 2 + x * Math.max(0, yard.b - yard.a - b.w); b.y = Math.min(yard.top, scrollY) - b.h; b.vy = 200; b.a = rnd(-0.08, 0.08);
        world.add(b, b.w, b.h); b.wait = false; b.el.style.visibility = '';
      }, n * 230));
    }, { threshold: 0.25 }).observe(yardEl);
  };
  const holdBlock = (e, b) => {
    if (e.button) return;
    e.preventDefault();
    try { b.el.setPointerCapture(e.pointerId); } catch {}
    b.held = true; b.el.classList.add('held');
    world.hold(b, e.pageX, e.pageY);
    let moved = 0;
    const move = (ev) => {
      moved += Math.abs(ev.movementX) + Math.abs(ev.movementY);
      if (world.grip) Object.assign(world.grip, { x: clamp(ev.pageX, yard.a, yard.b), y: clamp(ev.pageY, yard.top - 260, yard.y) });
    };
    const up = () => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      b.held = false; b.el.classList.remove('held'); world.release();
      if (moved < 6) { b.vy = -520; b.va = rnd(-1.6, 1.6); }
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  };
  const tickYard = (dt) => {
    if (!yard.live) return;
    if (world.gravity !== gravity) { world.gravity = gravity; world.wake(); }
    world.tick(dt);
    blocks.forEach((b) => {
      if (b.wait) return;
      const l = b.ledge, k = b.n.reduce((m, n, i) => (n[1] < b.n[m][1] ? i : m), 0), p = b.v[k], q = b.v[(k + 1) % 4];
      const y = world.top(b, b.x);
      l.a = Math.min(p[0], q[0]); l.b = Math.max(p[0], q[0]);
      l.off = b.n[k][1] > -0.93;
      l.dx = l.seen ? b.x - l.x : 0; l.dy = l.seen ? y - l.y : 0; l.x = b.x; l.y = y; l.seen = true;
      l.dip = (x) => world.top(b, clamp(x, l.a, l.b)) - l.y;
      b.el.style.transform = `translate3d(${b.x - yard.a - b.w / 2}px,${b.y - yard.top - b.h / 2}px,0) rotate(${b.a}rad)`;
    });
  };
  const inside = (p) => {
    const foot = p.y + (p.on?.dip ? p.on.dip(p.x) : 0);
    return blocks.find((b) => !b.wait && p.on?.block !== b && p.x > b.box.l + 4 && p.x < b.box.r - 4 && b.box.b > foot - 26 && world.top(b, p.x) < foot - 9);
  };
  const loaded = (b) => blocks.some((o) => o !== b && !o.wait && Math.abs(o.box.b - b.box.t) < 14 && o.box.r > b.box.l && o.box.l < b.box.r);

  let eye = { x: 0, y: 0 };
  const tickPaco = (dt) => {
    if (!box || !seen(box.y + 200 * box.k, 400)) return;
    let tx = ptr.x, ty = ptr.y;
    const star = pets.find((p) => (p.held || p.thrown || p.state === 'rise') && seen(p.y)) || pets.find((p) => p.on?.head);
    if (star) { tx = star.x; ty = star.y - 30; }
    const dx = clamp((tx - box.x - 200 * box.k) / 420, -1, 1), dy = clamp((ty - box.y - 160 * box.k) / 420, -1, 1);
    eye.x += (dx - eye.x) * Math.min(1, dt * 9); eye.y += (dy - eye.y) * Math.min(1, dt * 9);
    ['#p-eyes', '#p-eyes2'].forEach((s) => $(s).setAttribute('transform', `translate(${eye.x * 8} ${eye.y * 7})`));
    $('#p-face').setAttribute('transform', `translate(${eye.x * 7} ${eye.y * 5})`);
    buzz = Math.max(0, buzz - dt);
    const j = buzz && !calm ? rnd(-3, 3) : 0;
    $('#p-head').setAttribute('transform', `translate(${j} ${j ? rnd(-2, 2) : 0}) rotate(${calm ? 0 : eye.x * 2.5} 200 290)`);
  };

  const parade = () => {
    if (asleep || calm) return;
    const free = pets.filter((p) => !p.held && !p.temp && !p.balloon && p.state !== 'chute');
    const here = free.filter((p) => seen(p.y, 40)).length, want = scrollY < hero.offsetHeight * 0.4 ? Math.min(pets.length, 6) : small() ? 2 : 4;
    free.filter((p) => !seen(p.y, 40)).slice(0, Math.max(0, want - here)).forEach((p, n) => {
      if (p.on?.pet) p.on.pet.rider = null;
      p.on = null; p.x = clamp(rnd(0.12, 0.92) * W0, 40, W0 - 40); p.y = Math.max(scrollY - 10 - n * 90, 20); p.rot = 0; p.thrown = false;
      setMood(p, 'happy'); prop(p, 'umbrella'); go(p, 'chute', 0);
      if (scrollY > hero.offsetHeight * 0.6) found('follow');
    });
  };
  let scrolled;
  addEventListener('scroll', () => { clearTimeout(scrolled); scrolled = setTimeout(parade, 180); }, { passive: true });
  let last = [0, 0, 0];
  addEventListener('pointermove', (e) => {
    const n = performance.now(), d = Math.max(8, n - last[0]);
    ptr.v = (Math.hypot(e.pageX - last[1], e.pageY - last[2]) / d) * 1000; last = [n, e.pageX, e.pageY]; ptr.x = e.pageX; ptr.y = e.pageY;
  }, { passive: true });

  $$('.tray button').forEach((b) => {
    let made = false;
    b.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      const x0 = e.clientX, y0 = e.clientY; made = false;
      const move = (ev) => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) { stop(); made = true; const i = addItem(b.dataset.give, ev.pageX, ev.pageY); grab(ev, i); } };
      const stop = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); };
      addEventListener('pointermove', move); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
    });
    b.addEventListener('click', () => {
      if (made) { made = false; return; }
      const den = $('#den').getBoundingClientRect(), left = Math.random() < 0.6 && !small();
      const x = left ? rnd(den.left - 150, den.left - 10) : small() ? pick([rnd(34, den.left), rnd(den.right, W0 - 34)]) : rnd(den.right - 60, W0 - 40);
      addItem(b.dataset.give, clamp(x, 34, W0 - 34), small() ? den.top + scrollY - 30 : scrollY + 90);
      if (small() && den.bottom > innerHeight) $('#den').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'end' });
    });
  });
  let pokes = [];
  $('#poke').addEventListener('click', () => {
    const n = Date.now(); pokes = pokes.filter((t) => n - t < 2600).concat(n);
    if (pokes.length >= 5) { pokes = []; feel('dizzy', 'wavy', 2600); buzz = 0.6; found('tickle'); return; }
    pick([() => feel('happy', 'smile', 1400), () => feel('squint', 'flat', 1200), () => feel('wide', 'oh', 1200), () => feel('closed', 'calm', 1600)])();
    buzz = 0.18;
  });
  const nap = (on) => {
    asleep = on; $('#nap').textContent = on ? 'Wake them up' : 'Let them sleep'; $('#nap').setAttribute('aria-pressed', on);
    pets.forEach((p) => { if (p.on) { if (!on) { setMood(p, 'open'); } choose(p); } });
  };
  $('#nap').addEventListener('click', () => nap(!asleep));

  const book = $('#book');
  $('#seen').addEventListener('click', () => {
    $('#bp').textContent = got.size === keys.length ? 'All of them. You should get some sleep.' : `${got.size} of ${keys.length}. The rest are up to you, them, and the deploy button.`;
    $('#stickers').innerHTML = keys.map((k, n) => (got.has(k) ? `<li class="got"><span><svg viewBox="-30 -66 60 68">${petArt(cast[n % 8], 'happy')}</svg></span><span>${facts[k]}</span></li>` : '<li><span>?</span><span>Not seen yet</span></li>')).join('');
    $$('#stickers .face').forEach((f) => $$('g', f).forEach((g) => { if (!g.matches('.f-open')) g.remove(); }));
    const url = /^(localhost|127\.|\[)/.test(location.hostname) ? '' : location.origin + location.pathname;
    const text = `I was told not to feed the agents. I have now seen ${got.size} of their ${keys.length} tricks.`;
    $('#post').href = 'https://x.com/intent/post?' + new URLSearchParams(url ? { text, url } : { text });
    book.showModal();
  });
  $('#shut').addEventListener('click', () => book.close());
  book.addEventListener('click', (e) => { if (e.target === book) book.close(); });

  let then = 0;
  const loop = (t) => {
    const dt = Math.min(0.034, (t - then) / 1000 || 0.016); then = t;
    if (moon > 0) { moon -= dt; if (moon <= 0) { gravity = 2300; tell('Gravity is back in stock.'); } }
    if (night > 0) { night -= dt; if (night <= 0) document.body.classList.remove('night'); }
    ptr.v *= 0.9;
    tickYard(dt);
    pets.forEach((p) => tickPet(p, dt)); items.forEach((i) => i.gone || tickItem(i, dt));
    for (let k = pets.length; k--;) if (pets[k].dead) pets.splice(k, 1);
    for (let k = items.length; k--;) if (items[k].gone) items.splice(k, 1);
    for (let k = bits.length; k--;) {
      const b = bits[k]; b.t -= dt; b.vy += 1500 * dt; b.vx *= 0.985; b.x += b.vx * dt; b.y += b.vy * dt; b.r += 420 * dt;
      b.el.style.transform = `translate3d(${b.x}px,${b.y}px,0) rotate(${b.r}deg)`;
      if (b.t < 0) { b.el.remove(); bits.splice(k, 1); }
    }
    tickPaco(dt);
    requestAnimationFrame(loop);
  };
  const start = () => {
    measure();
    cast.slice(0, small() ? 6 : 8).forEach((who, n) => addPet(who, clamp(W0 * (0.09 + n * 0.12), 40, W0 - 40), calm ? 100 : -40 - n * 110));
    setFace('open', 'smirk');
    buildYard();
    new ResizeObserver(() => measure()).observe(document.body);
    requestAnimationFrame(loop);
  };
  (document.fonts?.ready || Promise.resolve()).then(start);
})();
