/* Chesser UI: home, piece lessons, and play screens. Everything is tap-driven and spoken aloud
   so a child who cannot read yet can still follow along. */
(function () {
  'use strict';
  const E = window.Engine, R = E.R, C = E.C;
  const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  const NAME = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
  const BOTS = [
    { name: 'Chick', face: '🐣', about: 'Just learning' },
    { name: 'Cat', face: '🐱', about: 'Likes to catch pieces' },
    { name: 'Fox', face: '🦊', about: 'Thinks ahead' },
  ];
  const LESSONS = [
    { t: 'r', name: 'Rook', tip: 'The rook rolls in straight lines. Up, down, and sideways! Catch the stars.',
      levels: [
        { at: 'a1', stars: ['a5', 'e5'] },
        { at: 'd4', stars: ['d8', 'h8', 'h1'], trees: ['d2'], tip: 'The rook cannot go through trees. Go around!' },
        { at: 'a1', trees: ['a4', 'd1'], stars: ['c1', 'c6'], foes: ['h6', 'h2'], tip: 'Land on a black pawn to capture it!' },
      ] },
    { t: 'b', name: 'Bishop', tip: 'The bishop slides on slanted lines, corner to corner. Catch the stars!',
      levels: [
        { at: 'c1', stars: ['a3', 'c5', 'f8'] },
        { at: 'f1', stars: ['h3', 'e6', 'c8', 'a6'], tip: 'Zig and zag! The bishop always stays on the same colour.' },
        { at: 'c1', foes: ['g5', 'd8', 'a5'], trees: ['b2'], tip: 'Capture all the black pawns with your bishop!' },
      ] },
    { t: 'q', name: 'Queen', tip: 'The queen is the strongest piece. She moves straight and slanted, as far as she likes!',
      levels: [
        { at: 'd1', stars: ['d5', 'h5', 'e8'] },
        { at: 'd4', stars: ['a1', 'a8', 'h8'], tip: 'The queen can cross the whole board in one move!' },
        { at: 'd1', trees: ['d4'], foes: ['a4', 'd7', 'h7'], stars: ['h4'], tip: 'Capture the pawns and catch the star!' },
      ] },
    { t: 'k', name: 'King', tip: 'The king is the most important piece. He takes one small step, any way he likes.',
      levels: [
        { at: 'e1', stars: ['e2', 'f3', 'g4'] },
        { at: 'd4', stars: ['c5', 'd6', 'e5', 'e3'], tip: 'One step at a time. Catch all the stars!' },
        { at: 'e1', foes: ['d2', 'c3'], stars: ['c4', 'b5'], tip: 'The king can capture too. Step onto the pawns!' },
      ] },
    { t: 'n', name: 'Knight', tip: 'The knight is a horse. It hops in an L shape: two squares, then one to the side.',
      levels: [
        { at: 'b1', stars: ['c3', 'e4', 'f6'] },
        { at: 'g1', trees: ['f2', 'g2', 'h2'], stars: ['f3', 'e5', 'c4'], tip: 'The knight can jump over trees! No other piece can do that.' },
        { at: 'd4', foes: ['f5', 'e7', 'c6', 'b4'], tip: 'Hop onto the black pawns to capture them!' },
      ] },
    { t: 'p', name: 'Pawn', tip: 'Pawns walk forward, one step. On their first move they can take two steps. Reach the top!',
      levels: [
        { at: 'e2', stars: ['e3', 'e5', 'e8'] },
        { at: 'c2', foes: ['d3', 'e4'], stars: ['e8'], tip: 'Pawns capture slanted, one step forward to the side. Catch the black pawns!' },
        { at: 'd2', foes: ['e3', 'f4', 'g5'], trees: ['e4', 'f5'], stars: ['g8'], tip: 'A pawn cannot walk through a tree. Capture slanted to get past!' },
      ] },
  ];

  /* ---------- small helpers ---------- */
  const app = document.getElementById('app');
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const k in props || {}) {
      if (k === 'class') e.className = props[k];
      else if (k === 'text') e.textContent = props[k];
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), props[k]);
      else e.setAttribute(k, props[k]);
    }
    for (const kid of kids.flat()) if (kid != null) e.append(kid);
    return e;
  }
  const store = {
    get(k, d) { try { const v = localStorage.getItem('chesser.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('chesser.' + k, JSON.stringify(v)); } catch (e) { /* storage is optional */ } },
  };
  let soundOn = store.get('sound', true);
  let progress = store.get('progress', {});
  let gen = 0; // bumped on every screen change so stale timers do nothing

  let actx = null;
  function tone(freq, dur, when, type, vol) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + (when || 0);
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.15, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(actx.destination);
      o.start(t); o.stop(t + dur);
    } catch (e) { /* no audio available */ }
  }
  const sfx = {
    tap: () => tone(520, 0.06, 0, 'triangle', 0.08),
    move: () => tone(330, 0.12, 0, 'triangle'),
    cap: () => { tone(240, 0.14, 0, 'square', 0.07); tone(170, 0.2, 0.09, 'square', 0.07); },
    star: () => { tone(880, 0.15); tone(1175, 0.25, 0.1); },
    check: () => { tone(660, 0.12); tone(660, 0.12, 0.18); },
    oops: () => tone(170, 0.22, 0, 'sawtooth', 0.05),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, i * 0.14, 'triangle')),
  };
  function speak(text) {
    try {
      const s = window.speechSynthesis;
      if (!s) return;
      s.cancel();
      if (!soundOn) return;
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.9; u.pitch = 1.15;
      s.speak(u);
    } catch (e) { /* no speech available */ }
  }

  function confetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
    for (let i = 0; i < 30; i++) {
      const s = h('span', { text: ['⭐', '🎉', '✨', '🌟'][i % 4] });
      s.style.left = Math.random() * 100 + '%';
      s.style.animationDelay = Math.random() * 0.8 + 's';
      s.style.animationDuration = 1.8 + Math.random() * 1.4 + 's';
      box.append(s);
    }
    document.body.append(box);
    setTimeout(() => box.remove(), 4200);
  }

  /* ---------- shared pieces of UI ---------- */
  function show(build) {
    gen++;
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    app.textContent = '';
    app.append(...build());
    window.scrollTo(0, 0);
  }

  function Top(title, back) {
    const snd = h('button', { class: 'icon', type: 'button', id: 'sound-toggle' });
    const paint = () => { snd.textContent = soundOn ? '🔊' : '🔇'; snd.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on'); };
    snd.addEventListener('click', () => { soundOn = !soundOn; store.set('sound', soundOn); paint(); if (soundOn) sfx.tap(); else speak(''); });
    paint();
    return h('header', { class: 'top' },
      back ? h('button', { class: 'icon', type: 'button', 'aria-label': 'Go back', onclick: back, text: '◀' }) : h('span', { class: 'icon ghost' }),
      h('h1', { text: title }), snd);
  }

  function Bubble() {
    const t = h('p', { class: 'say', 'aria-live': 'polite' });
    const el = h('button', { class: 'bubble', type: 'button', 'aria-label': 'Say it again', onclick: () => speak(t.textContent) },
      h('span', { class: 'owl', 'aria-hidden': 'true', text: '🦉' }), t);
    return { el: el, say(text, voice) { t.textContent = text; if (voice !== false) speak(text); } };
  }

  function Board(onTap) {
    const sqs = [], pieces = new Map();
    const grid = h('div', { class: 'grid' }), layer = h('div', { class: 'layer' });
    for (let s = 0; s < 64; s++) {
      const b = h('button', { class: 'sq ' + ((R(s) + C(s)) % 2 ? 'dk' : 'lt'), type: 'button', 'aria-label': 'abcdefgh'[C(s)] + (8 - R(s)) });
      b.addEventListener('click', () => onTap(s));
      sqs.push(b); grid.append(b);
    }
    const veil = h('div', { class: 'end', hidden: '' });
    const el = h('div', { class: 'board' }, grid, layer, veil);
    const pos = (p, s) => { p.style.transform = 'translate(' + C(s) * 100 + '%,' + R(s) * 100 + '%)'; };
    const glyph = (code) => GLYPH[code[1]] + '︎';
    return {
      el: el,
      set(board) {
        layer.textContent = ''; pieces.clear();
        board.forEach((code, s) => {
          if (!code || !GLYPH[code[1]]) return;
          const p = h('div', { class: 'piece ' + code[0] }, h('span', { text: glyph(code) }));
          pos(p, s); layer.append(p); pieces.set(s, p);
        });
      },
      move(a, b) {
        this.remove(b);
        const p = pieces.get(a);
        if (!p) return;
        pieces.delete(a); pieces.set(b, p); pos(p, b);
      },
      remove(s) {
        const p = pieces.get(s);
        if (!p) return;
        pieces.delete(s); p.classList.add('gone');
        setTimeout(() => p.remove(), 260);
      },
      morph(s, code) {
        const p = pieces.get(s);
        if (p) { p.className = 'piece ' + code[0] + ' pop'; p.firstChild.textContent = glyph(code); }
      },
      wiggle(s) {
        const p = pieces.get(s);
        if (p) { p.classList.remove('wig'); void p.offsetWidth; p.classList.add('wig'); }
      },
      mark(s, cls) { if (s >= 0) sqs[s].classList.add(cls); },
      clear(...cls) { sqs.forEach((q) => q.classList.remove(...cls)); },
      deco(s, text) { sqs[s].textContent = text || ''; },
      finish(face, text, buttons) {
        veil.textContent = '';
        veil.append(h('div', { class: 'card' }, h('div', { class: 'face', text: face }), h('p', { text: text }), h('div', { class: 'row' }, buttons)));
        veil.hidden = false;
      },
      unfinish() { veil.hidden = true; },
    };
  }

  const Btn = (label, fn, cls) => h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: fn }, label);

  /* ---------- home ---------- */
  function home() {
    const stars = LESSONS.reduce((n, L) => n + (progress[L.t] || 0), 0);
    const bubble = Bubble();
    bubble.say(stars ? 'Welcome back! What shall we do today?' : 'Hi! I am Hoot. Let us learn chess together!', false);
    return [
      Top('Chesser'),
      h('main', { class: 'home' },
        h('div', { class: 'parade', 'aria-hidden': 'true' },
          'rnbqkp'.split('').map((t, i) => h('div', { class: 'piece ' + (i % 2 ? 'b' : 'w') }, h('span', { text: GLYPH[t] + '︎' })))),
        bubble.el,
        h('div', { class: 'menu' },
          h('button', { class: 'big learn', type: 'button', onclick: () => show(learnMenu) },
            h('span', { class: 'emo', 'aria-hidden': 'true', text: '⭐' }),
            h('span', {}, h('strong', { text: 'Learn the pieces' }), h('small', { text: stars + ' of 18 stars' }))),
          h('button', { class: 'big play', type: 'button', onclick: () => show(playSetup) },
            h('span', { class: 'emo', 'aria-hidden': 'true', text: '🎲' }),
            h('span', {}, h('strong', { text: 'Play a game' }), h('small', { text: 'With a robot or together' })))),
        h('p', { class: 'note', text: 'For grown-ups: tap the owl to hear a message again. Green dots are safe moves, orange dots mean the piece could be captured there.' })),
    ];
  }

  /* ---------- lessons ---------- */
  function learnMenu() {
    const bubble = Bubble();
    bubble.say('Pick a piece to meet!', false);
    return [
      Top('Learn the pieces', () => show(home)),
      h('main', { class: 'learn' },
        bubble.el,
        h('div', { class: 'cards' }, LESSONS.map((L, i) => {
          const got = progress[L.t] || 0;
          return h('button', { class: 'pcard', type: 'button', onclick: () => show(() => lesson(i, Math.min(got, 2))) },
            h('div', { class: 'piece w' }, h('span', { text: GLYPH[L.t] + '︎' })),
            h('strong', { text: L.name }),
            h('span', { class: 'stars', 'aria-label': got + ' of 3 stars', text: '★'.repeat(got) + '☆'.repeat(3 - got) }));
        }))),
    ];
  }

  function between(a, b) {
    const dr = R(b) - R(a), dc = C(b) - C(a);
    if (dr && dc && Math.abs(dr) !== Math.abs(dc)) return [b];
    const out = [], step = Math.sign(dr) * 8 + Math.sign(dc);
    for (let s = a + step; s !== b; s += step) out.push(s);
    out.push(b);
    return out;
  }

  function lesson(li, lv) {
    const my = gen, L = LESSONS[li], D = L.levels[lv];
    const bubble = Bubble(), board = Board(tap);
    let b, hero, stars, foes, moves, done;

    function setup() {
      done = false;
      b = Array(64).fill(null);
      hero = E.sq(D.at); b[hero] = 'w' + L.t;
      stars = new Set((D.stars || []).map(E.sq));
      foes = new Set((D.foes || []).map(E.sq));
      (D.trees || []).forEach((n) => { b[E.sq(n)] = 'wx'; });
      foes.forEach((s) => { b[s] = 'bp'; });
      board.unfinish(); board.set(b); draw();
    }
    function draw() {
      board.clear('sel', 'dot', 'cap');
      for (let s = 0; s < 64; s++) board.deco(s, stars.has(s) ? '⭐' : b[s] === 'wx' ? '🌳' : '');
      board.mark(hero, 'sel');
      moves = E.pieceMoves(b, hero, -1);
      moves.forEach((m) => board.mark(m.to, m.cap ? 'cap' : 'dot'));
    }
    function tap(s) {
      if (done || s === hero) return;
      if (!moves.some((m) => m.to === s)) { sfx.oops(); board.wiggle(hero); return; }
      let got = false;
      if (L.t !== 'n') between(hero, s).forEach((q) => { if (stars.delete(q)) got = true; });
      else if (stars.delete(s)) got = true;
      const captured = foes.delete(s);
      b[s] = b[hero]; b[hero] = null; board.move(hero, s); hero = s;
      if (b[s] === 'wp' && R(s) === 0) {
        b[s] = 'wq'; board.morph(s, 'wq');
        bubble.say('Wow! Your pawn reached the top and became a queen!');
      }
      if (got) sfx.star(); else if (captured) sfx.cap(); else sfx.move();
      if (!stars.size && !foes.size) return win();
      draw();
      if (!moves.length) {
        done = true;
        bubble.say('Oops, stuck! Let us try again.');
        setTimeout(() => { if (my === gen) { setup(); bubble.say(D.tip || L.tip, false); } }, 1800);
      }
    }
    function win() {
      done = true;
      board.clear('sel', 'dot', 'cap');
      for (let s = 0; s < 64; s++) if (b[s] !== 'wx') board.deco(s, '');
      progress[L.t] = Math.max(progress[L.t] || 0, lv + 1);
      store.set('progress', progress);
      sfx.win(); confetti();
      const last = lv === L.levels.length - 1;
      const text = last ? 'You know how the ' + L.name.toLowerCase() + ' moves!' : 'You did it! You earned a star!';
      bubble.say(text);
      setTimeout(() => {
        if (my !== gen) return;
        board.finish('🌟', text, [
          Btn('Again', setup, 'soft'),
          last ? Btn('More pieces', () => show(learnMenu)) : Btn('Next ▶', () => show(() => lesson(li, lv + 1))),
        ]);
      }, 900);
    }

    setup();
    bubble.say(D.tip || L.tip);
    return [
      Top(L.name, () => show(learnMenu)),
      h('main', { class: 'stage' },
        bubble.el,
        board.el,
        h('div', { class: 'bar' },
          h('span', { class: 'stars big-stars', 'aria-label': 'Level ' + (lv + 1) + ' of 3', text: '★'.repeat(lv) + '●' + '☆'.repeat(2 - lv) }),
          Btn('🔄 Start over', () => { setup(); sfx.tap(); }, 'soft'))),
    ];
  }

  /* ---------- play ---------- */
  function playSetup() {
    const cfg = { level: store.get('level', 0), setup: store.get('setup', 'pawns') };
    const bubble = Bubble();
    bubble.say('Who do you want to play with?', false);
    function group(label, key, options) {
      const row = h('div', { class: 'choices', role: 'group', 'aria-label': label });
      options.forEach((o) => {
        const btn = h('button', { class: 'choice', type: 'button', 'aria-pressed': String(cfg[key] === o.v) },
          h('span', { class: 'emo', 'aria-hidden': 'true', text: o.face }), h('strong', { text: o.name }), h('small', { text: o.about }));
        btn.addEventListener('click', () => {
          cfg[key] = o.v; store.set(key, o.v); sfx.tap();
          row.querySelectorAll('.choice').forEach((x) => x.setAttribute('aria-pressed', String(x === btn)));
        });
        row.append(btn);
      });
      return h('section', {}, h('h2', { text: label }), row);
    }
    return [
      Top('Play a game', () => show(home)),
      h('main', { class: 'setup' },
        bubble.el,
        group('Play with', 'level', BOTS.map((b, i) => ({ v: i, face: b.face, name: b.name, about: b.about }))
          .concat([{ v: null, face: '🧑‍🤝‍🧑', name: 'Together', about: 'Two players, one screen' }])),
        group('Which game', 'setup', [
          { v: 'pawns', face: '♟︎', name: 'Pawn battle', about: 'Only pawns and kings' },
          { v: 'full', face: '♛︎', name: 'Big game', about: 'All the pieces' },
        ]),
        Btn('Start ▶', () => show(() => play(cfg)), 'go')),
    ];
  }

  function play(cfg) {
    const my = gen, robot = cfg.level != null, bot = BOTS[cfg.level];
    const bubble = Bubble(), board = Board(tap);
    const trayTop = h('div', { class: 'tray' }), trayBot = h('div', { class: 'tray' });
    let st, sel, moves, check, busy, over;
    const side = (c) => (c === 'w' ? 'White' : 'Black');

    function start() {
      st = E.newGame(cfg.setup); sel = -1; busy = false; over = false;
      board.unfinish(); board.set(st.board); refresh();
      bubble.say(robot ? 'You are white. Tap a piece to see where it can go!' : 'White goes first. Tap a piece to see where it can go!');
    }
    function refresh() {
      board.clear('sel', 'dot', 'cap', 'risky', 'last', 'check', 'hint');
      const info = E.status(st);
      moves = info.moves; check = info.check;
      const last = st.hist[st.hist.length - 1];
      if (last) { board.mark(last.m.from, 'last'); board.mark(last.m.to, 'last'); }
      if (check) board.mark(st.board.indexOf(st.turn + 'k'), 'check');
      const lost = { w: [], b: [] };
      st.hist.forEach((u) => { if (u.captured) lost[u.captured[0]].push(u.captured); });
      for (const [tray, col] of [[trayTop, 'w'], [trayBot, 'b']]) {
        tray.textContent = '';
        lost[col].sort((x, y) => E.VALUE[y[1]] - E.VALUE[x[1]])
          .forEach((code) => tray.append(h('span', { class: 'piece ' + col }, h('span', { text: GLYPH[code[1]] + '︎' }))));
      }
      return info;
    }
    function select(s) {
      sel = s;
      board.clear('sel', 'dot', 'cap', 'risky', 'hint');
      board.mark(s, 'sel');
      const isKing = st.board[s][1] === 'k';
      moves.filter((m) => m.from === s).forEach((m) => {
        board.mark(m.to, m.cap ? 'cap' : 'dot');
        if (isKing) return;
        E.make(st, m);
        if (E.attacked(st.board, m.to, st.turn)) board.mark(m.to, 'risky');
        E.undo(st);
      });
    }
    function tap(s) {
      if (busy || over) return;
      const m = sel >= 0 && moves.find((x) => x.from === sel && x.to === s);
      if (m) return move(m);
      const p = st.board[s];
      if (p && p[0] === st.turn) {
        if (moves.some((x) => x.from === s)) { sfx.tap(); select(s); return; }
        sfx.oops(); board.wiggle(s);
        bubble.say(check ? 'Your king is in check! Find a move that keeps it safe.' : 'That ' + NAME[p[1]] + ' cannot move right now. Try another piece!');
      } else {
        sel = -1; board.clear('sel', 'dot', 'cap', 'risky', 'hint');
        if (p) board.wiggle(s);
      }
    }
    function move(m) {
      const who = st.turn, u = E.make(st, m);
      sel = -1;
      board.move(m.from, m.to);
      if (m.ep) board.remove(u.capSq);
      if (m.castle) board.move(u.rookFrom, u.rookTo);
      if (m.promo) board.morph(m.to, who + 'q');
      const info = refresh();
      if (info.check && !info.over) sfx.check(); else if (u.captured) sfx.cap(); else sfx.move();
      if (info.over) return finish(info, who);
      const took = u.captured && NAME[u.captured[1]];
      if (!robot) {
        bubble.say((info.check ? 'Check! ' : took ? side(who) + ' captured a ' + took + '. ' : '') + side(st.turn) + "'s turn.", !!(info.check || took));
      } else if (who === 'w') {
        const msg = m.promo ? 'Wow! Your pawn became a queen!' : info.check ? 'Check! You are attacking the king!' : took ? 'Great! You captured a ' + took + '!' : null;
        if (msg) bubble.say(msg); else bubble.say(bot.name + ' is thinking…', false);
        busy = true;
        setTimeout(() => { if (my !== gen) return; busy = false; move(E.best(st, cfg.level)); }, msg ? 1900 : 900);
      } else {
        const msg = info.check ? 'Check! Your king is in danger. Keep it safe!' : took ? bot.name + ' took your ' + took + '. Your turn!' : 'Your turn!';
        bubble.say(msg, msg !== 'Your turn!');
      }
    }
    function finish(info, who) {
      over = true;
      let face = '🤝', text = 'It is a tie! Nobody wins this time.';
      if (info.over === 'mate') {
        const youWon = !robot || who === 'w';
        face = youWon ? '🏆' : bot.face;
        text = !robot ? 'Checkmate! ' + side(who) + ' wins!' : youWon ? 'Checkmate! You win!' : 'Checkmate. ' + bot.name + ' won this time. Good game!';
        if (youWon) { sfx.win(); confetti(); }
      }
      bubble.say(text);
      setTimeout(() => {
        if (my === gen && over) board.finish(face, text, [Btn('Play again', start), Btn('Home', () => show(home), 'soft')]);
      }, 1200);
    }
    function hint() {
      if (busy || over) return;
      const m = E.best(st, 2);
      if (!m) return;
      sel = -1; board.clear('sel', 'dot', 'cap', 'risky', 'hint');
      board.mark(m.from, 'hint'); board.mark(m.to, 'hint');
      sfx.tap();
      bubble.say('Try moving your ' + NAME[st.board[m.from][1]] + ' here!');
    }
    function takeBack() {
      if (busy || !st.hist.length) return;
      E.undo(st);
      if (robot && st.turn !== 'w') E.undo(st);
      over = false; sel = -1;
      board.unfinish(); board.set(st.board); refresh(); sfx.tap();
      bubble.say('Okay, try a different move!', false);
    }

    start();
    return [
      Top(robot ? 'You and ' + bot.name + ' ' + bot.face : 'Play together', () => show(playSetup)),
      h('main', { class: 'stage' },
        bubble.el, trayTop, board.el, trayBot,
        h('div', { class: 'bar' },
          Btn('💡 Help me', hint, 'soft'), Btn('↩ Take back', takeBack, 'soft'), Btn('🔄 New', start, 'soft'))),
    ];
  }

  show(home);
})();
