(() => {
  const K = '#1c2b26', C = '#ff6b4a', Y = '#ffd166', M = '#5cc79a', W = '#ffffff', P = '#ffb3a0';
  const dark = { [C]: '#e0523a', [Y]: '#f0b43c', [M]: '#3dab80', [P]: '#f2907a', [W]: '#d5e6de' };
  const o = (d, fill = 'none', w) => `<path class="o" fill="${fill}" d="${d}"${w ? ` style="stroke-width:${w}"` : ''}/>`;
  const dot = (x, y, r = 2.9, fill = K) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const ring = (x, y, r, fill = W, w = 2.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${K}" stroke-width="${w}"/>`;
  const hat = o('M-21 -46C-20 -62 20 -62 21 -46Z', Y) + o('M-25 -46H25M0 -58V-51');
  const shapes = {
    box: { h: 46, d: 'M-18 -44Q-18 -48 -14 -48H14Q18 -48 18 -44V-14Q18 -10 14 -10H-14Q-18 -10 -18 -14Z', e: -32, x: hat, gloss: 'M-12 -30V-38' },
    ball: { h: 44, d: 'M0 -50A20 20 0 0 1 0 -10A20 20 0 0 1 0 -50Z', e: -33, x: o('M0 -50C-1 -58 5 -62 11 -59'), gloss: 'M-13 -34C-12 -39 -9 -43 -5 -45' },
    tall: { h: 62, d: 'M-13 -56C-13 -74 13 -74 13 -56V-14Q13 -10 9 -10H-9Q-13 -10 -13 -14Z', e: -50, x: '', gloss: 'M-7 -58C-7 -62 -5 -65 -2 -66', cheeks: [-8, 9] },
    tri: { h: 46, d: 'M-3 -54Q0 -58 3 -54L22 -16Q24 -10 18 -10H-18Q-24 -10 -22 -16Z', e: -27, x: '', gloss: 'M-9 -34L-4 -43' },
    blob: { h: 40, d: 'M-22 -14C-26 -34 -14 -46 0 -44C14 -48 26 -34 22 -14Q20 -10 14 -10H-14Q-20 -10 -22 -14Z', e: -29, x: o('M-9 -43L-13 -52M9 -44L13 -53'), gloss: 'M-15 -31C-13 -36 -10 -38 -6 -39' },
    ghost: { h: 48, d: 'M-17 -34C-17 -56 17 -56 17 -34V-10L11 -15L5 -10L0 -15L-5 -10L-11 -15L-17 -10Z', e: -35, x: '', gloss: 'M-11 -39C-10 -44 -7 -46 -4 -47' },
  };
  const faces = {
    open: (y) => dot(-6, y) + dot(8, y) + o(`M-2 ${y + 7}Q1 ${y + 10} 4 ${y + 7}`, 'none', 2.4),
    shut: (y) => o(`M-10 ${y}Q-6 ${y + 3} -3 ${y}M5 ${y}Q8 ${y + 3} 12 ${y}`, 'none', 2.6),
    happy: (y) => o(`M-10 ${y + 1}Q-6 ${y - 5} -3 ${y + 1}M5 ${y + 1}Q8 ${y - 5} 12 ${y + 1}`, 'none', 2.6) + o(`M-3 ${y + 5}H5Q4 ${y + 11} 1 ${y + 11}Q-2 ${y + 11} -3 ${y + 5}Z`, '#8d2f2c', 2.2),
    dizzy: (y) => o(`M-10 ${y - 3}L-4 ${y + 3}M-4 ${y - 3}L-10 ${y + 3}M5 ${y - 3}L11 ${y + 3}M11 ${y - 3}L5 ${y + 3}M-3 ${y + 9}H5`, 'none', 2.4),
    mad: (y) => o(`M-11 ${y - 6}L-3 ${y - 3}M13 ${y - 6}L5 ${y - 3}M-3 ${y + 9}Q1 ${y + 5} 5 ${y + 9}`, 'none', 2.6) + dot(-6, y + 1, 2.6) + dot(8, y + 1, 2.6),
    wow: (y) => ring(-6, y, 5) + ring(8, y, 5) + dot(-6, y, 1.7) + dot(8, y, 1.7) + dot(1, y + 10, 2.6),
  };
  const brows = (d) => o(d, 'none', 3);
  const drop = `<path d="M17 -66C20 -62 21 -60 21 -58A3.2 3.2 0 0 1 14.6 -58C14.6 -60 15 -62 17 -66Z" fill="#8fd0ea" stroke="${K}" stroke-width="2"/>`;
  const stache = `<path d="M1 -30C-3 -33 -9 -30 -12 -24C-7 -26 -3 -24 1 -26C5 -24 9 -26 14 -24C11 -30 5 -33 1 -30Z" fill="${K}"/>`;
  const grin = o('M-8 -24H10Q8 -14 1 -14Q-6 -14 -8 -24Z', '#8d2f2c', 2.4) + `<path d="M-2 -23H4V-19H-2Z" fill="${W}"/>`;
  const fang = `<path d="M4 -17L7 -11.5L9 -18.5Z" fill="${W}" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/>`;
  const smirk = o('M-6 -19Q3 -13 11 -21', 'none', 2.6) + fang;
  const arcs = (y) => o(`M-10 ${y + 1}Q-6 ${y - 5} -3 ${y + 1}M5 ${y + 1}Q8 ${y - 5} 12 ${y + 1}`, 'none', 2.6);
  const lids = (y) => o(`M-10 ${y}Q-6 ${y + 3} -3 ${y}M5 ${y}Q8 ${y + 3} 12 ${y}`, 'none', 2.6);
  const slim = (m) => `<g transform="translate(0 -7) scale(.86)">${faces[m](-50)}</g>`;
  const cast = [
    { id: 'fixer', shape: 'box', color: C,
      looks: {
        open: dot(-6, -35, 2.8) + dot(8, -35, 2.8) + brows('M-11 -41L-2 -39M13 -41L4 -39') + stache + o('M-2 -20H4', 'none', 2.4),
        mad: dot(-6, -34, 2.8) + dot(8, -34, 2.8) + brows('M-11 -42L-2 -38M13 -42L4 -38') + stache + o('M-3 -18Q1 -22 5 -18', 'none', 2.4),
        happy: arcs(-36) + stache + o('M-3 -22H5Q4 -16 1 -16Q-2 -16 -3 -22Z', '#8d2f2c', 2.2),
        shut: lids(-36) + stache,
        dizzy: o('M-9 -39L-3 -33M-3 -39L-9 -33M5 -39L11 -33M11 -39L5 -33M-2 -20H4', 'none', 2.4) + stache,
        wow: ring(-6, -37, 5) + ring(8, -37, 5) + dot(-6, -37, 1.7) + dot(8, -37, 1.7) + stache + dot(1, -18.5, 2.6),
      },
      lines: ['clonk', 'it was loose', 'hold this', 'nobody touch it now', 'that noise is normal'] },
    { id: 'dancer', shape: 'ball', color: Y, over: o('M-21 -32C-22 -58 22 -58 21 -32', 'none', 4) + o('M-25 -38H-19V-24H-25ZM19 -38H25V-24H19Z', C, 3),
      looks: { open: ring(-7, -34, 6) + ring(8, -35, 7) + dot(-6, -34, 2.6) + dot(7, -35, 3) + grin, happy: arcs(-33) + grin },
      lines: ['WHAT?', 'this is my song', 'louder', 'sorry, headphones', 'drop incoming'] },
    { id: 'nervous', shape: 'tall', color: M,
      looks: { open: ring(-4, -53, 4.6) + ring(6, -53, 4.6) + dot(-3, -53, 1.7) + dot(5, -53, 1.7) + o('M-3 -43Q-1 -45 1 -43Q3 -41 5 -43', 'none', 2.4) + drop, mad: slim('mad') + drop, wow: slim('wow') + drop, happy: slim('happy'), shut: slim('shut'), dizzy: slim('dizzy') },
      lines: ['is it on fire?', 'I have a meeting', 'who wrote this?', 'it is Friday', 'should it do that?'] },
    { id: 'grumpy', shape: 'tri', color: P, over: `<g transform="translate(8 -43) rotate(52)">${o('M-7 -3H7V3H-7Z', '#fff3d9', 2.2)}${dot(-1.5, 0, 0.9)}${dot(1.5, 0, 0.9)}</g>`,
      looks: { open: dot(-5, -28) + dot(7, -28) + o('M-10 -36L1 -32L12 -36', 'none', 3.4) + o('M-4 -18Q1 -23 6 -18', 'none', 2.6), mad: dot(-5, -28) + dot(7, -28) + o('M-10 -36L1 -32L12 -36', 'none', 3.4) + o('M-3 -17Q1 -24 5 -17', 'none', 2.6), happy: dot(-5, -28) + dot(7, -28) + o('M-10 -36L1 -32L12 -36', 'none', 3.4) + o('M-3 -21Q1 -18 5 -21', 'none', 2.6) },
      lines: ['no', 'I said no', 'it was better before', 'ugh', 'do not poke me'] },
    { id: 'thief', shape: 'blob', color: C,
      looks: { open: ring(-8, -30, 6.5) + dot(-6, -29, 2.7) + dot(9, -30) + o('M5 -37L13 -35', 'none', 2.8) + smirk, happy: arcs(-30) + smirk },
      lines: ['finders keepers', 'I found it like this', 'what banana?', 'mine now', 'you were not using it'] },
    { id: 'sleepy', shape: 'ghost', color: W, over: `<g class="mask">${o('M-16 -43C-6 -47 6 -47 16 -43', 'none', 3)}${o('M-13 -49C-8 -51 -3 -50 -1 -46C1 -50 8 -51 13 -49C15 -43 12 -39 7 -39.5C3 -40 1 -42 0 -43C-1 -42 -3 -40 -7 -39.5C-12 -39 -15 -43 -13 -49Z', C, 2.8)}</g>`,
      looks: { open: brows('M-11 -34H-3M5 -34H13') + `<path d="M-10 -33A3.4 3.4 0 0 0 -3.5 -33ZM5.5 -33A3.4 3.4 0 0 0 12 -33Z" fill="${K}"/><ellipse cx="1" cy="-24" rx="2.8" ry="3.6" fill="${K}"/>` },
      lines: ['five more minutes', 'is it Monday?', 'I was not asleep', 'mmh', 'too bright'] },
    { id: 'friendly', shape: 'ball', color: M, over: o('M10 -59C12 -68 21 -69 25 -66C23 -59 16 -56 10 -59Z', '#a5e6c6', 2.6),
      looks: { open: o('M-11 -31Q-7 -37 -3 -31M5 -31Q9 -37 13 -31', 'none', 2.8) + o('M-3 -25Q-1 -22 1 -25Q3 -22 5 -25', 'none', 2.4) },
      lines: ['nice work', 'I like your cursor', 'we can fix it', 'have you had water?', 'hi friend'] },
    { id: 'picky', shape: 'box', color: Y, under: ring(-7, -31, 6.5, '#fff3d9') + ring(9, -31, 6.5, '#fff3d9') + o('M-0.5 -31H2.5', 'none', 2.4),
      looks: {
        open: dot(-7, -31, 2.4) + dot(9, -31, 2.4) + o('M5 -40L13 -38.5M-3 -20H5', 'none', 2.6),
        mad: dot(-7, -30, 2.4) + dot(9, -30, 2.4) + o('M-11 -41L-3 -38.5M13 -41L5 -38.5M-3 -18Q1 -22 5 -18', 'none', 2.6),
        happy: o('M-10 -30Q-7 -35 -4 -30M6 -30Q9 -35 12 -30M-3 -21Q1 -17 5 -21', 'none', 2.4),
        shut: o('M-10 -31Q-7 -28 -4 -31M6 -31Q9 -28 12 -31M-1 -19H3', 'none', 2.4),
        wow: dot(-7, -31, 1.6) + dot(9, -31, 1.6) + dot(1, -18.5, 2.8),
      },
      lines: ['nit: rename this', 'changes requested', 'see comment', 'where are the tests?', 'approved, I suppose'] },
  ];
  let uid = 0;
  const draw = (who, only, lift = 0) => {
    const s = shapes[who.shape], id = `skin${uid++}`, [a, b] = s.cheeks || [-11, 13], c = who.color;
    const look = (k) => who.looks[k] || faces[k](s.e), face = only ? look(only) : Object.keys(faces).map((k) => `<g class="f-${k}">${look(k)}</g>`).join('');
    const leg = (n, x, shoe) => `<g class="l${n}"><path class="o limb" fill="none" d="M${x} -11V-4"/><path class="shoe" d="${shoe}" fill="${K}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/></g>`;
    const arm = (n, x) => `<g class="a${n}"${lift ? ` transform="rotate(${n === 1 ? lift : -lift} ${x * 16} -24)"` : ''}><path class="o limb" fill="none" d="M${x * 16} -24L${x * 25} -17"/><circle class="o" cx="${x * 25}" cy="-16" r="3.4" fill="${c}" style="stroke-width:2.6"/></g>`;
    return leg(1, -7, 'M-4 0H-13C-14 -6 -5 -7 -4 -4Z') + leg(2, 7, 'M4 0H13C14 -6 5 -7 4 -4Z') + arm(1, -1) + arm(2, 1)
      + `<clipPath id="${id}"><path d="${s.d}"/></clipPath><path d="${s.d}" fill="${dark[c]}"/><g clip-path="url(#${id})"><path d="${s.d}" fill="${c}" transform="translate(-5 -4)"/><path d="${s.gloss}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="${a}" cy="${s.e + 6}" rx="3.6" ry="2.2" fill="${C}" opacity=".45"/><ellipse cx="${b}" cy="${s.e + 6}" rx="3.6" ry="2.2" fill="${C}" opacity=".45"/></g>${o(s.d)}`
      + (who.under || '') + `<g class="face">${face}</g>` + s.x + (who.over || '') + '<g class="prop"></g>';
  };
  window.CAST = { shapes, cast, draw };
})();
