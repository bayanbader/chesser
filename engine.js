/* Chesser engine: full chess rules plus a small, deliberately gentle computer player.
   Board is an array of 64 squares, index = row * 8 + col, row 0 is rank 8.
   A piece is a two-letter code: colour (w/b) + type (p n b r q k). 'wx' is a lesson obstacle. */
(function (root) {
  'use strict';
  const R = (s) => s >> 3, C = (s) => s & 7, idx = (r, c) => r * 8 + c;
  const on = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  const sq = (name) => idx(8 - Number(name[1]), name.charCodeAt(0) - 97);

  const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const LINE = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const ALL = DIAG.concat(LINE);
  const JUMP = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const SLIDE = { b: DIAG, r: LINE, q: ALL };
  const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0, x: 0 };

  /* Moves for the piece on square s, ignoring check. */
  function pieceMoves(board, s, ep) {
    const p = board[s], out = [];
    if (!p) return out;
    const col = p[0], t = p[1], r = R(s), c = C(s);
    const add = (to, extra) => out.push(Object.assign({ from: s, to: to, cap: !!board[to] }, extra));
    if (t === 'p') {
      const d = col === 'w' ? -1 : 1, home = col === 'w' ? 6 : 1;
      const promo = (rr) => (rr === 0 || rr === 7 ? { promo: true } : null);
      if (on(r + d, c) && !board[idx(r + d, c)]) {
        add(idx(r + d, c), promo(r + d));
        if (r === home && !board[idx(r + 2 * d, c)]) add(idx(r + 2 * d, c), { dbl: true });
      }
      for (const dc of [-1, 1]) {
        if (!on(r + d, c + dc)) continue;
        const to = idx(r + d, c + dc), q = board[to];
        if (q && q[0] !== col) add(to, promo(r + d));
        else if (!q && to === ep) out.push({ from: s, to: to, cap: true, ep: true });
      }
    } else if (t === 'n' || t === 'k') {
      for (const [dr, dc] of t === 'n' ? JUMP : ALL) {
        if (!on(r + dr, c + dc)) continue;
        const to = idx(r + dr, c + dc), q = board[to];
        if (!q || q[0] !== col) add(to);
      }
    } else if (SLIDE[t]) {
      for (const [dr, dc] of SLIDE[t]) {
        let rr = r + dr, cc = c + dc;
        while (on(rr, cc)) {
          const to = idx(rr, cc), q = board[to];
          if (!q) add(to);
          else { if (q[0] !== col) add(to); break; }
          rr += dr; cc += dc;
        }
      }
    }
    return out;
  }

  /* Is square s attacked by any piece of colour `by`? */
  function attacked(board, s, by) {
    const r = R(s), c = C(s);
    const pr = r + (by === 'w' ? 1 : -1);
    for (const dc of [-1, 1]) if (on(pr, c + dc) && board[idx(pr, c + dc)] === by + 'p') return true;
    for (const [dr, dc] of JUMP) if (on(r + dr, c + dc) && board[idx(r + dr, c + dc)] === by + 'n') return true;
    for (const [dr, dc] of ALL) if (on(r + dr, c + dc) && board[idx(r + dr, c + dc)] === by + 'k') return true;
    for (const [dirs, kinds] of [[DIAG, 'bq'], [LINE, 'rq']]) {
      for (const [dr, dc] of dirs) {
        let rr = r + dr, cc = c + dc;
        while (on(rr, cc)) {
          const q = board[idx(rr, cc)];
          if (q) { if (q[0] === by && kinds.includes(q[1])) return true; break; }
          rr += dr; cc += dc;
        }
      }
    }
    return false;
  }

  function newGame(setup) {
    const board = Array(64).fill(null);
    const back = setup === 'pawns' ? '....k...' : 'rnbqkbnr';
    for (let c = 0; c < 8; c++) {
      if (back[c] !== '.') { board[idx(0, c)] = 'b' + back[c]; board[idx(7, c)] = 'w' + back[c]; }
      board[idx(1, c)] = 'bp'; board[idx(6, c)] = 'wp';
    }
    const full = setup !== 'pawns';
    return { board: board, turn: 'w', castle: { wk: full, wq: full, bk: full, bq: full }, ep: -1, half: 0, hist: [] };
  }

  function make(st, m) {
    const b = st.board, p = b[m.from], col = p[0];
    const u = { m: m, piece: p, captured: b[m.to], capSq: m.to, castle: Object.assign({}, st.castle), ep: st.ep, half: st.half };
    if (m.ep) { u.capSq = idx(R(m.from), C(m.to)); u.captured = b[u.capSq]; b[u.capSq] = null; }
    b[m.to] = m.promo ? col + 'q' : p;
    b[m.from] = null;
    if (m.castle) {
      const row = R(m.from);
      u.rookFrom = idx(row, m.castle === 'k' ? 7 : 0);
      u.rookTo = idx(row, m.castle === 'k' ? 5 : 3);
      b[u.rookTo] = b[u.rookFrom]; b[u.rookFrom] = null;
    }
    const cr = st.castle;
    if (p[1] === 'k') { cr[col + 'k'] = false; cr[col + 'q'] = false; }
    for (const s of [m.from, m.to]) {
      if (s === 63) cr.wk = false; else if (s === 56) cr.wq = false;
      else if (s === 7) cr.bk = false; else if (s === 0) cr.bq = false;
    }
    st.ep = m.dbl ? (m.from + m.to) / 2 : -1;
    st.half = p[1] === 'p' || u.captured ? 0 : st.half + 1;
    st.turn = col === 'w' ? 'b' : 'w';
    st.hist.push(u);
    return u;
  }

  function undo(st) {
    const u = st.hist.pop();
    if (!u) return null;
    const b = st.board, m = u.m;
    b[m.from] = u.piece; b[m.to] = null;
    if (u.captured) b[u.capSq] = u.captured;
    if (m.castle) { b[u.rookFrom] = b[u.rookTo]; b[u.rookTo] = null; }
    st.castle = u.castle; st.ep = u.ep; st.half = u.half; st.turn = u.piece[0];
    return u;
  }

  function inCheck(st, col) {
    const k = st.board.indexOf(col + 'k');
    return k >= 0 && attacked(st.board, k, col === 'w' ? 'b' : 'w');
  }

  function legal(st) {
    const col = st.turn, opp = col === 'w' ? 'b' : 'w', b = st.board, out = [];
    for (let s = 0; s < 64; s++) {
      if (!b[s] || b[s][0] !== col) continue;
      for (const m of pieceMoves(b, s, st.ep)) {
        make(st, m);
        if (!inCheck(st, col)) out.push(m);
        undo(st);
      }
    }
    const home = col === 'w' ? 60 : 4;
    if (b[home] === col + 'k' && !attacked(b, home, opp)) {
      if (st.castle[col + 'k'] && b[home + 3] === col + 'r' && !b[home + 1] && !b[home + 2] &&
        !attacked(b, home + 1, opp) && !attacked(b, home + 2, opp)) out.push({ from: home, to: home + 2, cap: false, castle: 'k' });
      if (st.castle[col + 'q'] && b[home - 4] === col + 'r' && !b[home - 1] && !b[home - 2] && !b[home - 3] &&
        !attacked(b, home - 1, opp) && !attacked(b, home - 2, opp)) out.push({ from: home, to: home - 2, cap: false, castle: 'q' });
    }
    return out;
  }

  /* over: 'mate' | 'stale' | 'draw' | null */
  function status(st) {
    const moves = legal(st), check = inCheck(st, st.turn);
    let over = null;
    if (!moves.length) over = check ? 'mate' : 'stale';
    else if (st.half >= 100 || st.board.every((p) => !p || p[1] === 'k')) over = 'draw';
    return { moves: moves, check: check, over: over };
  }

  function evaluate(st) {
    let score = 0;
    for (let s = 0; s < 64; s++) {
      const p = st.board[s];
      if (!p) continue;
      let v = VALUE[p[1]];
      if (p[1] === 'p') v += 0.04 * (p[0] === 'w' ? 6 - R(s) : R(s) - 1);
      else if (p[1] !== 'k') v += 0.02 * (3.5 - Math.max(Math.abs(R(s) - 3.5), Math.abs(C(s) - 3.5)));
      score += p[0] === st.turn ? v : -v;
    }
    return score;
  }

  function search(st, depth, alpha, beta) {
    const moves = legal(st);
    if (!moves.length) return inCheck(st, st.turn) ? -1000 - depth : 0;
    if (depth === 0) return evaluate(st);
    for (const m of moves) {
      make(st, m);
      const v = -search(st, depth - 1, -beta, -alpha);
      undo(st);
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return alpha;
  }

  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  /* level 0: random. level 1: sometimes grabs pieces. level 2: looks two moves ahead. */
  function best(st, level) {
    const moves = legal(st);
    if (!moves.length) return null;
    if (level === 0 || (level === 1 && Math.random() < 0.4)) return pick(moves);
    const depth = level === 1 ? 0 : 1;
    let top = -Infinity, choices = [];
    for (const m of moves) {
      make(st, m);
      const v = -search(st, depth, -Infinity, Infinity);
      undo(st);
      if (v > top + 0.15) { top = v; choices = [m]; }
      else if (v > top - 0.15) choices.push(m);
    }
    return pick(choices);
  }

  function perft(st, d) {
    if (d === 0) return 1;
    let n = 0;
    for (const m of legal(st)) { make(st, m); n += perft(st, d - 1); undo(st); }
    return n;
  }

  const Engine = { R, C, idx, sq, pieceMoves, attacked, newGame, make, undo, legal, status, best, perft, VALUE };
  if (typeof module !== 'undefined' && module.exports) module.exports = Engine;
  else root.Engine = Engine;
})(typeof window !== 'undefined' ? window : globalThis);
