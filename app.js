/* Chesser UI: home, piece lessons, and play screens, in English and Arabic.
   Everything is tap-driven and spoken aloud so a child who cannot read yet can still follow along. */
(function () {
  'use strict';
  const E = window.Engine, R = E.R, C = E.C;
  const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  const BOT_FACES = ['🐣', '🐱', '🦊'];
  const LESSONS = [
    { t: 'r', levels: [
      { at: 'a1', stars: ['a5', 'e5'] },
      { at: 'd4', stars: ['d8', 'h8', 'h1'], trees: ['d2'] },
      { at: 'a1', trees: ['a4', 'd1'], stars: ['c1', 'c6'], foes: ['h6', 'h2'] }] },
    { t: 'b', levels: [
      { at: 'c1', stars: ['a3', 'c5', 'f8'] },
      { at: 'f1', stars: ['h3', 'e6', 'c8', 'a6'] },
      { at: 'c1', foes: ['g5', 'd8', 'a5'], trees: ['b2'] }] },
    { t: 'q', levels: [
      { at: 'd1', stars: ['d5', 'h5', 'e8'] },
      { at: 'd4', stars: ['a1', 'a8', 'h8'] },
      { at: 'd1', trees: ['d4'], foes: ['a4', 'd7', 'h7'], stars: ['h4'] }] },
    { t: 'k', levels: [
      { at: 'e1', stars: ['e2', 'f3', 'g4'] },
      { at: 'd4', stars: ['c5', 'd6', 'e5', 'e3'] },
      { at: 'e1', foes: ['d2', 'c3'], stars: ['c4', 'b5'] }] },
    { t: 'n', levels: [
      { at: 'b1', stars: ['c3', 'e4', 'f6'] },
      { at: 'g1', trees: ['f2', 'g2', 'h2'], stars: ['f3', 'e5', 'c4'] },
      { at: 'd4', foes: ['f5', 'e7', 'c6', 'b4'] }] },
    { t: 'p', levels: [
      { at: 'e2', stars: ['e3', 'e5', 'e8'] },
      { at: 'c2', foes: ['d3', 'e4'], stars: ['e8'] },
      { at: 'd2', foes: ['e3', 'f4', 'g5'], trees: ['e4', 'f5'], stars: ['g8'] }] },
  ];

  /* ---------- words, in both languages ---------- */
  const STRINGS = {
    en: {
      voice: 'en-US',
      piece: { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' },
      Piece: { k: 'King', q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight', p: 'Pawn' },
      side: { w: 'White', b: 'Black' },
      bots: [{ name: 'Chick', about: 'Just learning' }, { name: 'Cat', about: 'Likes to catch pieces' }, { name: 'Fox', about: 'Thinks ahead' }],
      tips: {
        r: ['The rook rolls in straight lines. Up, down, and sideways! Catch the stars.', 'The rook cannot go through trees. Go around!', 'Land on a black pawn to capture it!'],
        b: ['The bishop slides on slanted lines, corner to corner. Catch the stars!', 'Zig and zag! The bishop always stays on the same colour.', 'Capture all the black pawns with your bishop!'],
        q: ['The queen is the strongest piece. She moves straight and slanted, as far as she likes!', 'The queen can cross the whole board in one move!', 'Capture the pawns and catch the star!'],
        k: ['The king is the most important piece. He takes one small step, any way he likes.', 'One step at a time. Catch all the stars!', 'The king can capture too. Step onto the pawns!'],
        n: ['The knight is a horse. It hops in an L shape: two squares, then one to the side.', 'The knight can jump over trees! No other piece can do that.', 'Hop onto the black pawns to capture them!'],
        p: ['Pawns walk forward, one step. On their first move they can take two steps. Reach the top!', 'Pawns capture slanted, one step forward to the side. Catch the black pawns!', 'A pawn cannot walk through a tree. Capture slanted to get past!'],
      },
      hi: 'Hi! I am Hoot. Let us learn chess together!',
      back: 'Welcome back! What shall we do today?',
      learn: 'Learn the pieces', starsOf: (n) => n + ' of 18 stars',
      play: 'Play a game', playSub: 'With a robot or together',
      note: 'For grown-ups: tap the owl to hear a message again. Green dots are safe moves, orange dots mean the piece could be captured there.',
      noVoice: 'This device has no English voice installed, so the owl cannot talk. Add one in the device\'s text-to-speech settings.',
      pick: 'Pick a piece to meet!',
      again: 'Again', next: 'Next', more: 'More pieces', startOver: 'Start over',
      stuck: 'Oops, stuck! Let us try again.',
      queenUp: 'Wow! Your pawn reached the top and became a queen!',
      earned: 'You did it! You earned a star!',
      knows: (p) => 'You know how the ' + p + ' moves!',
      who: 'Who do you want to play with?',
      playWith: 'Play with', which: 'Which game',
      together: 'Together', togetherSub: 'Two players, one screen',
      pawns: 'Pawn battle', pawnsSub: 'Only pawns and kings',
      full: 'Big game', fullSub: 'All the pieces',
      start: 'Start',
      youWhite: 'You are white. Tap a piece to see where it can go!',
      whiteFirst: 'White goes first. Tap a piece to see where it can go!',
      kingInCheck: 'Your king is in check! Find a move that keeps it safe.',
      cantMove: 'That piece cannot move right now. Try another piece!',
      thinking: (n) => n + ' is thinking…',
      promo: 'Wow! Your pawn became a queen!',
      checkGive: 'Check! You are attacking the king!',
      took: (p) => 'Great! You captured a ' + p + '!',
      checkGet: 'Check! Your king is in danger. Keep it safe!',
      botTook: (n, p) => n + ' took your ' + p + '. Your turn!',
      yourTurn: 'Your turn!',
      check: 'Check! ',
      took2p: (s, p) => s + ' captured a ' + p + '. ',
      turn2p: (s) => s + "'s turn.",
      tie: 'It is a tie! Nobody wins this time.',
      mate2p: (s) => 'Checkmate! ' + s + ' wins!',
      youWin: 'Checkmate! You win!',
      botWin: (n) => 'Checkmate. ' + n + ' won this time. Good game!',
      playAgain: 'Play again', home: 'Home',
      hint: (p) => 'Try moving your ' + p + ' here!',
      tryOther: 'Okay, try a different move!',
      help: 'Help me', takeBack: 'Take back', newGame: 'New',
      youAnd: (n) => 'You and ' + n, playTogether: 'Play together',
      soundOff: 'Turn sound off', soundOn: 'Turn sound on', goBack: 'Go back', sayAgain: 'Say it again',
      switchTo: 'ع', switchLabel: 'العربية',
    },
    ar: {
      voice: 'ar-SA',
      piece: { k: 'الملك', q: 'الوزير', r: 'القلعة', b: 'الفيل', n: 'الحصان', p: 'الجندي' },
      Piece: { k: 'الملك', q: 'الوزير', r: 'القلعة', b: 'الفيل', n: 'الحصان', p: 'الجندي' },
      side: { w: 'الأبيض', b: 'الأسود' },
      bots: [{ name: 'الكتكوت', about: 'يتعلم الآن' }, { name: 'القط', about: 'يحب أخذ القطع' }, { name: 'الثعلب', about: 'يفكر قبل أن يلعب' }],
      tips: {
        r: ['القلعة تمشي في خطوط مستقيمة: إلى الأعلى والأسفل واليمين واليسار. اجمع النجوم!', 'القلعة لا تستطيع المرور من خلال الأشجار. دُر حولها!', 'قف على الجندي الأسود لتأخذه!'],
        b: ['الفيل يمشي في خطوط مائلة، من زاوية إلى زاوية. اجمع النجوم!', 'يمين ثم يسار! الفيل يبقى دائماً على نفس اللون.', 'خذ كل الجنود السوداء بالفيل!'],
        q: ['الوزير أقوى قطعة. يمشي مستقيماً ومائلاً، وإلى أي مسافة يريد!', 'الوزير يستطيع عبور الرقعة كلها في حركة واحدة!', 'خذ الجنود واجمع النجمة!'],
        k: ['الملك أهم قطعة. يمشي خطوة واحدة صغيرة في أي اتجاه.', 'خطوة خطوة. اجمع كل النجوم!', 'الملك يستطيع أن يأخذ أيضاً. قف على الجنود!'],
        n: ['الحصان يقفز على شكل حرف L: مربعين ثم مربعاً إلى الجانب.', 'الحصان يستطيع القفز فوق الأشجار! لا توجد قطعة أخرى تفعل ذلك.', 'اقفز على الجنود السوداء لتأخذها!'],
        p: ['الجندي يمشي إلى الأمام خطوة واحدة. في أول حركة له يستطيع أن يمشي خطوتين. اوصل إلى الأعلى!', 'الجندي يأخذ بشكل مائل، خطوة إلى الأمام نحو الجانب. خذ الجنود السوداء!', 'الجندي لا يستطيع المرور من خلال الشجرة. خذ بشكل مائل لتتجاوزها!'],
      },
      hi: 'مرحباً! أنا بومة. هيا نتعلم الشطرنج معاً!',
      back: 'أهلاً بعودتك! ماذا نفعل اليوم؟',
      learn: 'تعلّم القطع', starsOf: (n) => n + ' من 18 نجمة',
      play: 'العب مباراة', playSub: 'مع روبوت أو مع صديق',
      note: 'للكبار: اضغط على البومة لسماع الرسالة مرة أخرى. النقاط الخضراء حركات آمنة، والنقاط البرتقالية تعني أن القطعة قد تؤخذ هناك.',
      noVoice: 'لا يوجد صوت عربي على هذا الجهاز، لذلك لن تتكلم البومة. أضف صوتاً عربياً من إعدادات تحويل النص إلى كلام في الجهاز.',
      pick: 'اختر قطعة لتتعرف عليها!',
      again: 'مرة أخرى', next: 'التالي', more: 'قطع أخرى', startOver: 'من البداية',
      stuck: 'أوه، علقنا! هيا نحاول مرة أخرى.',
      queenUp: 'رائع! وصل الجندي إلى الأعلى وصار وزيراً!',
      earned: 'أحسنت! ربحت نجمة!',
      knows: (p) => 'أحسنت! أنت الآن تعرف حركة ' + p + '!',
      who: 'مع من تريد أن تلعب؟',
      playWith: 'العب مع', which: 'أي لعبة',
      together: 'معاً', togetherSub: 'لاعبان على شاشة واحدة',
      pawns: 'معركة الجنود', pawnsSub: 'جنود وملوك فقط',
      full: 'اللعبة الكبيرة', fullSub: 'كل القطع',
      start: 'ابدأ',
      youWhite: 'أنت تلعب بالأبيض. اضغط على قطعة لترى أين تستطيع أن تذهب!',
      whiteFirst: 'الأبيض يبدأ. اضغط على قطعة لترى أين تستطيع أن تذهب!',
      kingInCheck: 'كش ملك! ابحث عن حركة تحمي الملك.',
      cantMove: 'هذه القطعة لا تستطيع الحركة الآن. جرّب قطعة أخرى!',
      thinking: (n) => n + ' يفكر…',
      promo: 'رائع! الجندي صار وزيراً!',
      checkGive: 'كش ملك! أنت تهاجم الملك!',
      took: (p) => 'رائع! أخذتَ ' + p + '!',
      checkGet: 'كش ملك! ملكك في خطر. احمِه!',
      botTook: (n, p) => n + ' أخذ ' + p + '. دورك الآن!',
      yourTurn: 'دورك!',
      check: 'كش ملك! ',
      took2p: (s, p) => s + ' أخذ ' + p + '. ',
      turn2p: (s) => 'دور ' + s + '.',
      tie: 'تعادل! لا أحد يفوز هذه المرة.',
      mate2p: (s) => 'كش مات! ' + s + ' فاز!',
      youWin: 'كش مات! أنت الفائز!',
      botWin: (n) => 'كش مات. ' + n + ' فاز هذه المرة. مباراة جميلة!',
      playAgain: 'العب مرة أخرى', home: 'البداية',
      hint: (p) => 'جرّب أن تحرّك ' + p + ' إلى هنا!',
      tryOther: 'حسناً، جرّب حركة أخرى!',
      help: 'ساعدني', takeBack: 'تراجع', newGame: 'جديد',
      youAnd: (n) => 'أنت و' + n, playTogether: 'نلعب معاً',
      soundOff: 'أوقف الصوت', soundOn: 'شغّل الصوت', goBack: 'رجوع', sayAgain: 'أعد الكلام',
      switchTo: 'En', switchLabel: 'English',
    },
  };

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
  let lang = store.get('lang', /^ar/i.test(navigator.language || '') ? 'ar' : 'en');
  if (!STRINGS[lang]) lang = 'en';
  let S = STRINGS[lang];
  let gen = 0; // bumped on every screen change so stale timers do nothing
  const fwd = () => (lang === 'ar' ? '◀' : '▶');
  function applyLang() {
    S = STRINGS[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }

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

  /* Speech: use a voice that matches the chosen language when the device has one. */
  function voices() { try { return window.speechSynthesis.getVoices() || []; } catch (e) { return []; } }
  const voiceFor = () => voices().find((v) => (v.lang || '').toLowerCase().replace('_', '-').startsWith(lang));
  function speak(text) {
    try {
      const s = window.speechSynthesis;
      if (!s) return;
      s.cancel();
      if (!soundOn || !text) return;
      const u = new SpeechSynthesisUtterance(text), v = voiceFor();
      u.lang = S.voice;
      if (v) u.voice = v;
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
    const paint = () => { snd.textContent = soundOn ? '🔊' : '🔇'; snd.setAttribute('aria-label', soundOn ? S.soundOff : S.soundOn); };
    snd.addEventListener('click', () => { soundOn = !soundOn; store.set('sound', soundOn); paint(); if (soundOn) sfx.tap(); else speak(''); });
    paint();
    const first = back
      ? h('button', { class: 'icon', type: 'button', 'aria-label': S.goBack, onclick: back, text: lang === 'ar' ? '▶' : '◀' })
      : h('button', { class: 'icon lang', type: 'button', id: 'lang-toggle', 'aria-label': S.switchLabel, text: S.switchTo,
        onclick: () => { lang = lang === 'ar' ? 'en' : 'ar'; store.set('lang', lang); applyLang(); show(home); } });
    return h('header', { class: 'top' }, first, h('h1', { text: title }), snd);
  }

  function Bubble() {
    const t = h('p', { class: 'say', 'aria-live': 'polite' });
    const el = h('button', { class: 'bubble', type: 'button', 'aria-label': S.sayAgain, onclick: () => speak(t.textContent) },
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
    const el = h('div', { class: 'board', dir: 'ltr' }, grid, layer, veil);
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
        veil.append(h('div', { class: 'card', dir: lang === 'ar' ? 'rtl' : 'ltr' },
          h('div', { class: 'face', text: face }), h('p', { text: text }), h('div', { class: 'row' }, buttons)));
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
    bubble.say(stars ? S.back : S.hi);
    const warn = h('p', { class: 'note warn', text: S.noVoice, hidden: '' });
    const checkVoice = () => { warn.hidden = !voices().length || !!voiceFor(); };
    checkVoice();
    try { window.speechSynthesis.addEventListener('voiceschanged', checkVoice, { once: true }); } catch (e) { /* no speech */ }
    return [
      Top('Chesser'),
      h('main', { class: 'home' },
        h('div', { class: 'parade', 'aria-hidden': 'true', dir: 'ltr' },
          'rnbqkp'.split('').map((t, i) => h('div', { class: 'piece ' + (i % 2 ? 'b' : 'w') }, h('span', { text: GLYPH[t] + '︎' })))),
        bubble.el,
        h('div', { class: 'menu' },
          h('button', { class: 'big learn', type: 'button', onclick: () => show(learnMenu) },
            h('span', { class: 'emo', 'aria-hidden': 'true', text: '⭐' }),
            h('span', {}, h('strong', { text: S.learn }), h('small', { text: S.starsOf(stars) }))),
          h('button', { class: 'big play', type: 'button', onclick: () => show(playSetup) },
            h('span', { class: 'emo', 'aria-hidden': 'true', text: '🎲' }),
            h('span', {}, h('strong', { text: S.play }), h('small', { text: S.playSub })))),
        warn,
        h('p', { class: 'note', text: S.note })),
    ];
  }

  /* ---------- lessons ---------- */
  function learnMenu() {
    const bubble = Bubble();
    bubble.say(S.pick);
    return [
      Top(S.learn, () => show(home)),
      h('main', { class: 'learn' },
        bubble.el,
        h('div', { class: 'cards' }, LESSONS.map((L, i) => {
          const got = progress[L.t] || 0;
          return h('button', { class: 'pcard', type: 'button', onclick: () => show(() => lesson(i, Math.min(got, 2))) },
            h('div', { class: 'piece w' }, h('span', { text: GLYPH[L.t] + '︎' })),
            h('strong', { text: S.Piece[L.t] }),
            h('span', { class: 'stars', dir: 'ltr', 'aria-label': got + ' / 3', text: '★'.repeat(got) + '☆'.repeat(3 - got) }));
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
    const my = gen, L = LESSONS[li], D = L.levels[lv], tip = S.tips[L.t][lv];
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
      if (done) return;
      if (s === hero) { bubble.say(tip); return; }
      if (!moves.some((m) => m.to === s)) { sfx.oops(); board.wiggle(hero); return; }
      let got = false;
      if (L.t !== 'n') between(hero, s).forEach((q) => { if (stars.delete(q)) got = true; });
      else if (stars.delete(s)) got = true;
      const captured = foes.delete(s);
      b[s] = b[hero]; b[hero] = null; board.move(hero, s); hero = s;
      if (b[s] === 'wp' && R(s) === 0) {
        b[s] = 'wq'; board.morph(s, 'wq');
        bubble.say(S.queenUp);
      }
      if (got) sfx.star(); else if (captured) sfx.cap(); else sfx.move();
      if (!stars.size && !foes.size) return win();
      draw();
      if (!moves.length) {
        done = true;
        bubble.say(S.stuck);
        setTimeout(() => { if (my === gen) { setup(); bubble.say(tip, false); } }, 1800);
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
      const text = last ? S.knows(S.piece[L.t]) : S.earned;
      bubble.say(text);
      setTimeout(() => {
        if (my !== gen) return;
        board.finish('🌟', text, [
          Btn(S.again, setup, 'soft'),
          last ? Btn(S.more, () => show(learnMenu)) : Btn(S.next + ' ' + fwd(), () => show(() => lesson(li, lv + 1))),
        ]);
      }, 900);
    }

    setup();
    bubble.say(tip);
    return [
      Top(S.Piece[L.t], () => show(learnMenu)),
      h('main', { class: 'stage' },
        bubble.el,
        board.el,
        h('div', { class: 'bar' },
          h('span', { class: 'stars big-stars', dir: 'ltr', 'aria-label': (lv + 1) + ' / 3', text: '★'.repeat(lv) + '●' + '☆'.repeat(2 - lv) }),
          Btn('🔄 ' + S.startOver, () => { setup(); sfx.tap(); }, 'soft'))),
    ];
  }

  /* ---------- play ---------- */
  function playSetup() {
    const cfg = { level: store.get('level', 0), setup: store.get('setup', 'pawns') };
    const bubble = Bubble();
    bubble.say(S.who);
    function group(label, key, options) {
      const row = h('div', { class: 'choices', role: 'group', 'aria-label': label });
      options.forEach((o) => {
        const btn = h('button', { class: 'choice', type: 'button', 'aria-pressed': String(cfg[key] === o.v) },
          h('span', { class: 'emo', 'aria-hidden': 'true', text: o.face }), h('strong', { text: o.name }), h('small', { text: o.about }));
        btn.addEventListener('click', () => {
          cfg[key] = o.v; store.set(key, o.v); sfx.tap();
          row.querySelectorAll('.choice').forEach((x) => x.setAttribute('aria-pressed', String(x === btn)));
          bubble.say(o.name + '. ' + o.about + '.');
        });
        row.append(btn);
      });
      return h('section', {}, h('h2', { text: label }), row);
    }
    return [
      Top(S.play, () => show(home)),
      h('main', { class: 'setup' },
        bubble.el,
        group(S.playWith, 'level', S.bots.map((b, i) => ({ v: i, face: BOT_FACES[i], name: b.name, about: b.about }))
          .concat([{ v: null, face: '🧑‍🤝‍🧑', name: S.together, about: S.togetherSub }])),
        group(S.which, 'setup', [
          { v: 'pawns', face: '♟︎', name: S.pawns, about: S.pawnsSub },
          { v: 'full', face: '♛︎', name: S.full, about: S.fullSub },
        ]),
        Btn(S.start + ' ' + fwd(), () => show(() => play(cfg)), 'go')),
    ];
  }

  function play(cfg) {
    const my = gen, robot = cfg.level != null, bot = robot ? S.bots[cfg.level] : null, face = BOT_FACES[cfg.level];
    const bubble = Bubble(), board = Board(tap);
    const trayTop = h('div', { class: 'tray', dir: 'ltr' }), trayBot = h('div', { class: 'tray', dir: 'ltr' });
    let st, sel, moves, check, busy, over;

    function start() {
      st = E.newGame(cfg.setup); sel = -1; busy = false; over = false;
      board.unfinish(); board.set(st.board); refresh();
      bubble.say(robot ? S.youWhite : S.whiteFirst);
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
        if (moves.some((x) => x.from === s)) { sfx.tap(); select(s); bubble.say(S.Piece[p[1]]); return; }
        sfx.oops(); board.wiggle(s);
        bubble.say(check ? S.kingInCheck : S.cantMove);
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
      const took = u.captured && S.piece[u.captured[1]];
      if (!robot) {
        bubble.say((info.check ? S.check : took ? S.took2p(S.side[who], took) : '') + S.turn2p(S.side[st.turn]), !!(info.check || took));
      } else if (who === 'w') {
        const msg = m.promo ? S.promo : info.check ? S.checkGive : took ? S.took(took) : null;
        if (msg) bubble.say(msg); else bubble.say(S.thinking(bot.name), false);
        busy = true;
        setTimeout(() => { if (my !== gen) return; busy = false; move(E.best(st, cfg.level)); }, msg ? 2200 : 900);
      } else {
        const msg = info.check ? S.checkGet : took ? S.botTook(bot.name, took) : S.yourTurn;
        bubble.say(msg, msg !== S.yourTurn);
      }
    }
    function finish(info, who) {
      over = true;
      let icon = '🤝', text = S.tie;
      if (info.over === 'mate') {
        const youWon = !robot || who === 'w';
        icon = youWon ? '🏆' : face;
        text = !robot ? S.mate2p(S.side[who]) : youWon ? S.youWin : S.botWin(bot.name);
        if (youWon) { sfx.win(); confetti(); }
      }
      bubble.say(text);
      setTimeout(() => {
        if (my === gen && over) board.finish(icon, text, [Btn(S.playAgain, start), Btn(S.home, () => show(home), 'soft')]);
      }, 1200);
    }
    function hint() {
      if (busy || over) return;
      const m = E.best(st, 2);
      if (!m) return;
      sel = -1; board.clear('sel', 'dot', 'cap', 'risky', 'hint');
      board.mark(m.from, 'hint'); board.mark(m.to, 'hint');
      sfx.tap();
      bubble.say(S.hint(S.piece[st.board[m.from][1]]));
    }
    function takeBack() {
      if (busy || !st.hist.length) return;
      E.undo(st);
      if (robot && st.turn !== 'w') E.undo(st);
      over = false; sel = -1;
      board.unfinish(); board.set(st.board); refresh(); sfx.tap();
      bubble.say(S.tryOther);
    }

    start();
    return [
      Top(robot ? S.youAnd(bot.name) + ' ' + face : S.playTogether, () => show(playSetup)),
      h('main', { class: 'stage' },
        bubble.el, trayTop, board.el, trayBot,
        h('div', { class: 'bar' },
          Btn('💡 ' + S.help, hint, 'soft'), Btn('↩ ' + S.takeBack, takeBack, 'soft'), Btn('🔄 ' + S.newGame, start, 'soft'))),
    ];
  }

  applyLang();
  show(home);
})();
