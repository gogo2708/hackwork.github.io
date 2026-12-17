// PokerNova — valutazione delle mani per tutte le varianti
'use strict';
const crypto = require('crypto');
const RANKS = '23456789TJQKA';
const rv = (c) => RANKS.indexOf(c[0]) + 2;

function newDeck(short) {
  const d = [];
  for (let r = 0; r < 13; r++) { if (short && r < 4) continue; for (const s of 'shdc') d.push(RANKS[r] + s); }
  return shuffle(d);
}
function shuffle(d) { for (let i = d.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [d[i], d[j]] = [d[j], d[i]]; } return d; }

// 5 carte → [categoria, ...spareggi]. Categorie: 0 carta alta … 8 scala colore.
// Short Deck: il colore batte il full, e A-6-7-8-9 è una scala.
function eval5(cs, short) {
  const r = cs.map(rv).sort((a, b) => b - a);
  const flush = cs.every((c) => c[1] === cs[0][1]);
  const uniq = [...new Set(r)];
  let sh = 0;
  if (uniq.length === 5) {
    if (r[0] - r[4] === 4) sh = r[0];
    else if (!short && r[0] === 14 && r[1] === 5 && r[4] === 2) sh = 5;
    else if (short && r[0] === 14 && r[1] === 9 && r[4] === 6) sh = 9;
  }
  const cnt = {}; r.forEach((x) => { cnt[x] = (cnt[x] || 0) + 1; });
  const g = Object.entries(cnt).map(([k, v]) => [v, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const by = g.map((x) => x[1]);
  const FL = short ? 6 : 5, FH = short ? 5 : 6;
  if (sh && flush) return [8, sh];
  if (g[0][0] === 4) return [7, ...by];
  if (g[0][0] === 3 && g[1][0] === 2) return [FH, ...by];
  if (flush) return [FL, ...r];
  if (sh) return [4, sh];
  if (g[0][0] === 3) return [3, ...by];
  if (g[0][0] === 2 && g[1][0] === 2) return [2, ...by];
  if (g[0][0] === 2) return [1, ...by];
  return [0, ...r];
}
function cmp(a, b) { if (!a && !b) return 0; if (!a) return -1; if (!b) return 1; for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; }
function combos(arr, k) { const out = []; const rec = (s, cur) => { if (cur.length === k) { out.push(cur.slice()); return; } for (let i = s; i < arr.length; i++) { cur.push(arr[i]); rec(i + 1, cur); cur.pop(); } }; rec(0, []); return out; }
function best(cards, short) { if (cards.length < 5) return null; let top = null; for (const c of combos(cards, 5)) { const s = eval5(c, short); if (!top || cmp(s, top) > 0) top = s; } return top; }
function omahaBest(hole, board) {
  if (board.length < 3) return null; let top = null;
  for (const h of combos(hole, 2)) for (const b of combos(board, 3)) { const s = eval5([...h, ...b]); if (!top || cmp(s, top) > 0) top = s; }
  return top;
}
// Low 8-or-better: 5 ranghi diversi ≤ 8 (A = 1). Restituisce i ranghi dal più alto; più basso = migliore.
function low5(cs) { const r = cs.map((c) => (c[0] === 'A' ? 1 : rv(c))); if (new Set(r).size !== 5 || Math.max(...r) > 8) return null; return r.sort((a, b) => b - a); }
function cmpLow(a, b) { if (!a && !b) return 0; if (!a) return 1; if (!b) return -1; for (let i = 0; i < 5; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; } // negativo = a migliore
function omahaLow(hole, board) {
  if (board.length < 5) return null; let top = null;
  for (const h of combos(hole, 2)) for (const b of combos(board, 3)) { const l = low5([...h, ...b]); if (l && (!top || cmpLow(l, top) < 0)) top = l; }
  return top;
}
// 3 carte (Three Card Poker): 5 scala colore, 4 tris, 3 scala, 2 colore, 1 coppia, 0 carta alta
function eval3(cs) {
  const r = cs.map(rv).sort((a, b) => b - a);
  const flush = cs.every((c) => c[1] === cs[0][1]);
  let st = 0; if (new Set(r).size === 3) { if (r[0] - r[2] === 2) st = r[0]; else if (r[0] === 14 && r[1] === 3 && r[2] === 2) st = 3; }
  if (st && flush) return [5, st];
  if (r[0] === r[2]) return [4, r[0]];
  if (st) return [3, st];
  if (flush) return [2, ...r];
  if (r[0] === r[1]) return [1, r[0], r[2]];
  if (r[1] === r[2]) return [1, r[1], r[0]];
  return [0, ...r];
}
const NAMES = ['High Card', 'Pair', 'Two Pair', 'Three of a Kind', 'Straight', 'Flush', 'Full House', 'Four of a Kind', 'Straight Flush'];
function handName(sc, short) {
  if (!sc) return '';
  if (sc[0] === 8 && sc[1] === 14) return 'Royal Flush';
  if (short && sc[0] === 6) return 'Flush';
  if (short && sc[0] === 5) return 'Full House';
  return NAMES[sc[0]];
}
const NAMES3 = ['High Card', 'Pair', 'Flush', 'Straight', 'Three of a Kind', 'Straight Flush'];
const name3 = (s) => NAMES3[s[0]];
const lowName = (l) => (l ? l.map((x) => (x === 1 ? 'A' : x)).join('-') + ' low' : '');

module.exports = { RANKS, rv, newDeck, shuffle, eval5, eval3, cmp, combos, best, omahaBest, low5, omahaLow, cmpLow, handName, name3, lowName };
