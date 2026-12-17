// PokerNova — giochi da casinò contro il banco (server autoritativo, wallet reale GC/SC).
// Ogni giocata: addebito delle puntate all'inizio / durante, accredito del totale restituito alla fine.
'use strict';
const H = require('./hands');

const GAMES = {
  blackjack: { name: 'Blackjack', minBet: { GC: 100, SC: 20 }, maxBet: { GC: 500000, SC: 50000 } },
  baccarat: { name: 'Baccarat', minBet: { GC: 100, SC: 20 }, maxBet: { GC: 500000, SC: 50000 } },
  threecard: { name: 'Three Card Poker', minBet: { GC: 100, SC: 20 }, maxBet: { GC: 250000, SC: 25000 } },
  caribbean: { name: 'Caribbean Stud', minBet: { GC: 100, SC: 20 }, maxBet: { GC: 100000, SC: 10000 } },
  casinoholdem: { name: "Casino Hold'em", minBet: { GC: 100, SC: 20 }, maxBet: { GC: 100000, SC: 10000 } },
  uth: { name: "Ultimate Texas Hold'em", minBet: { GC: 100, SC: 20 }, maxBet: { GC: 100000, SC: 10000 } },
};

const isRoyal = (sc) => sc && sc[0] === 8 && sc[1] === 14;

// ───── blackjack helpers ─────
function bjVal(c) { const r = c[0]; if (r === 'A') return 11; if ('TJQK'.includes(r)) return 10; return +r; }
function bjTotal(cards) { let t = 0, aces = 0; for (const c of cards) { t += bjVal(c); if (c[0] === 'A') aces++; } while (t > 21 && aces) { t -= 10; aces--; } return { total: t, soft: aces > 0 }; }
const isBJ = (cards) => cards.length === 2 && bjTotal(cards).total === 21;
function shoe(n) { let d = []; for (let i = 0; i < n; i++) d = d.concat(H.newDeck()); return H.shuffle(d); }

// ───── baccarat ─────
const bacVal = (c) => ('TJQK'.includes(c[0]) ? 0 : c[0] === 'A' ? 1 : +c[0]);
const bacTot = (cs) => cs.reduce((t, c) => t + bacVal(c), 0) % 10;

class Casino {
  constructor(hooks) { this.hooks = hooks; this.rounds = new Map(); }

  get(uid, peek) { const r = this.rounds.get(uid); return r ? this.view(r, peek) : null; }

  start(uid, game, currency, bets, peek) {
    const G = GAMES[game]; if (!G) return { error: 'bad_game' };
    if (!['GC', 'SC'].includes(currency)) return { error: 'bad_currency' };
    const cur = this.rounds.get(uid);
    if (cur && !cur.done) return { error: 'round_in_progress', round: this.view(cur) };
    const n = (x) => Math.max(0, Math.floor(Number(x) || 0));
    const b = {};
    for (const k of Object.keys(bets || {})) b[k] = n(bets[k]);
    const min = G.minBet[currency], max = G.maxBet[currency];
    const chk = (v, opt) => (opt && v === 0) || (v >= min && v <= max);
    let debit = 0;
    if (game === 'blackjack') { if (!chk(b.bet)) return { error: 'bad_bet', min, max }; debit = b.bet; }
    else if (game === 'baccarat') { if (!(b.player || b.banker || b.tie) || !chk(b.player || 0, 1) || !chk(b.banker || 0, 1) || !chk(b.tie || 0, 1)) return { error: 'bad_bet', min, max }; debit = (b.player || 0) + (b.banker || 0) + (b.tie || 0); }
    else if (game === 'threecard') { if (!chk(b.ante) || !chk(b.pairplus || 0, 1)) return { error: 'bad_bet', min, max }; debit = b.ante + (b.pairplus || 0); }
    else if (game === 'uth') { if (!chk(b.ante)) return { error: 'bad_bet', min, max }; debit = b.ante * 2; }
    else { if (!chk(b.ante)) return { error: 'bad_bet', min, max }; debit = b.ante; }
    if (!this.hooks.debit(uid, currency, debit, game)) return { error: 'insufficient' };
    const r = { uid, game, currency, bets: b, wagered: debit, returned: 0, done: false, msg: '', at: Date.now(), deck: game === 'blackjack' || game === 'baccarat' ? shoe(6) : H.newDeck() };
    this.rounds.set(uid, r);
    this['start_' + game](r);
    if (r.done) this.settle(r);
    return { round: this.view(r, peek) };
  }

  action(uid, act, opt, peek) {
    const r = this.rounds.get(uid);
    if (!r || r.done) return { error: 'no_round' };
    const res = this['act_' + r.game](r, String(act), opt || {});
    if (res && res.error) return res;
    if (r.done) this.settle(r);
    return { round: this.view(r, peek) };
  }

  extra(r, amount) { // puntata aggiuntiva durante la mano (double, play, call, raise)
    if (!this.hooks.debit(r.uid, r.currency, amount, r.game)) return false;
    r.wagered += amount; return true;
  }
  settle(r) {
    r.returned = Math.floor(r.returned);
    if (r.returned > 0) this.hooks.credit(r.uid, r.currency, r.returned, r.game);
    r.net = r.returned - r.wagered;
    this.hooks.record && this.hooks.record(r);
  }
  draw(r) { return r.deck.pop(); }

  // ───────── BLACKJACK ─────────
  start_blackjack(r) {
    r.hands = [{ cards: [this.draw(r), this.draw(r)], bet: r.bets.bet, done: false, doubled: false }];
    r.dealer = [this.draw(r), this.draw(r)]; r.active = 0; r.split = false;
    const pBJ = isBJ(r.hands[0].cards), dBJ = isBJ(r.dealer);
    if (pBJ || dBJ) {
      r.done = true; r.reveal = true;
      if (pBJ && dBJ) { r.returned = r.bets.bet; r.msg = 'push'; }
      else if (pBJ) { r.returned = r.bets.bet * 2.5; r.msg = 'blackjack'; }
      else r.msg = 'dealer_blackjack';
      r.hands[0].result = r.msg;
    }
  }
  act_blackjack(r, act) {
    const h = r.hands[r.active];
    if (act === 'hit') { h.cards.push(this.draw(r)); const t = bjTotal(h.cards).total; if (t >= 21) h.done = true; }
    else if (act === 'stand') h.done = true;
    else if (act === 'double') {
      if (h.cards.length !== 2) return { error: 'cannot_double' };
      if (!this.extra(r, h.bet)) return { error: 'insufficient' };
      h.bet *= 2; h.doubled = true; h.cards.push(this.draw(r)); h.done = true;
    } else if (act === 'split') {
      if (r.split || h.cards.length !== 2 || bjVal(h.cards[0]) !== bjVal(h.cards[1])) return { error: 'cannot_split' };
      if (!this.extra(r, h.bet)) return { error: 'insufficient' };
      r.split = true;
      const aces = h.cards[0][0] === 'A';
      const h2 = { cards: [h.cards.pop(), this.draw(r)], bet: h.bet, done: aces, doubled: false };
      h.cards.push(this.draw(r)); if (aces) h.done = true;
      r.hands.push(h2);
    } else return { error: 'bad_action' };
    while (r.active < r.hands.length && r.hands[r.active].done) r.active++;
    if (r.active >= r.hands.length) this.bjDealer(r);
    return null;
  }
  bjDealer(r) {
    r.reveal = true;
    const live = r.hands.some((h) => bjTotal(h.cards).total <= 21);
    if (live) while (true) { const t = bjTotal(r.dealer); if (t.total < 17) r.dealer.push(this.draw(r)); else break; } // in piedi su soft 17
    const d = bjTotal(r.dealer).total;
    r.hands.forEach((h) => {
      const p = bjTotal(h.cards).total;
      if (p > 21) h.result = 'bust';
      else if (d > 21 || p > d) { h.result = 'win'; r.returned += h.bet * 2; }
      else if (p === d) { h.result = 'push'; r.returned += h.bet; }
      else h.result = 'lose';
    });
    r.done = true;
    r.msg = r.hands.map((h) => h.result).join(',');
  }

  // ───────── BACCARAT ─────────
  start_baccarat(r) {
    const p = [this.draw(r), this.draw(r)], b = [this.draw(r), this.draw(r)];
    let pt = bacTot(p), bt = bacTot(b);
    if (pt < 8 && bt < 8) {
      let p3 = null;
      if (pt <= 5) { p3 = this.draw(r); p.push(p3); pt = bacTot(p); }
      let bDraw;
      if (p3 === null) bDraw = bt <= 5;
      else { const v = bacVal(p3); bDraw = bt <= 2 || (bt === 3 && v !== 8) || (bt === 4 && v >= 2 && v <= 7) || (bt === 5 && v >= 4 && v <= 7) || (bt === 6 && (v === 6 || v === 7)); }
      if (bDraw) { b.push(this.draw(r)); bt = bacTot(b); }
    }
    r.player = p; r.banker = b; r.pt = pt; r.bt = bt;
    const out = pt > bt ? 'player' : bt > pt ? 'banker' : 'tie';
    const B = r.bets;
    if (out === 'player') r.returned += (B.player || 0) * 2;
    if (out === 'banker') r.returned += (B.banker || 0) + Math.floor((B.banker || 0) * 0.95);
    if (out === 'tie') r.returned += (B.tie || 0) * 9 + (B.player || 0) + (B.banker || 0);
    r.msg = out; r.done = true; r.reveal = true;
  }
  act_baccarat() { return { error: 'bad_action' }; }

  // ───────── THREE CARD POKER ─────────
  start_threecard(r) { r.player = [this.draw(r), this.draw(r), this.draw(r)]; r.dealer = [this.draw(r), this.draw(r), this.draw(r)]; r.stage = 'decide'; }
  act_threecard(r, act) {
    if (act !== 'fold' && act !== 'play') return { error: 'bad_action' };
    const B = r.bets; const ps = H.eval3(r.player), ds = H.eval3(r.dealer);
    r.pHand = H.name3(ps); r.dHand = H.name3(ds); r.reveal = true;
    const ppPay = [0, 1, 3, 6, 30, 40][ps[0]]; // coppia 1, colore 3, scala 6, tris 30, scala colore 40
    if (B.pairplus) { r.pairplus = ppPay ? B.pairplus * (ppPay + 1) : 0; r.returned += r.pairplus; }
    if (act === 'fold') { r.msg = 'fold'; r.done = true; return null; }
    if (!this.extra(r, B.ante)) { r.returned -= r.pairplus || 0; r.pairplus = 0; r.reveal = false; return { error: 'insufficient' }; }
    r.play = B.ante;
    const bonus = [0, 0, 0, 1, 4, 5][ps[0]]; r.anteBonus = B.ante * bonus; r.returned += r.anteBonus;
    const qual = ds[0] >= 1 || ds[1] >= 12;
    if (!qual) { r.returned += B.ante * 2 + r.play; r.msg = 'dealer_not_qualify'; }
    else { const c = H.cmp(ps, ds); if (c > 0) { r.returned += B.ante * 2 + r.play * 2; r.msg = 'win'; } else if (c === 0) { r.returned += B.ante + r.play; r.msg = 'push'; } else r.msg = 'lose'; }
    r.done = true; return null;
  }

  // ───────── CARIBBEAN STUD ─────────
  start_caribbean(r) { r.player = Array.from({ length: 5 }, () => this.draw(r)); r.dealer = Array.from({ length: 5 }, () => this.draw(r)); r.stage = 'decide'; }
  act_caribbean(r, act) {
    const B = r.bets; r.reveal = true;
    const ps = H.eval5(r.player), ds = H.eval5(r.dealer);
    r.pHand = H.handName(ps); r.dHand = H.handName(ds);
    if (act === 'fold') { r.msg = 'fold'; r.done = true; return null; }
    if (act !== 'call') { r.reveal = false; return { error: 'bad_action' }; }
    if (!this.extra(r, B.ante * 2)) { r.reveal = false; return { error: 'insufficient' }; }
    r.call = B.ante * 2;
    const qual = ds[0] >= 1 || (ds[1] === 14 && ds[2] === 13);
    if (!qual) { r.returned += B.ante * 2 + r.call; r.msg = 'dealer_not_qualify'; }
    else {
      const c = H.cmp(ps, ds);
      if (c > 0) { const pay = isRoyal(ps) ? 100 : [1, 1, 2, 3, 4, 5, 7, 20, 50][ps[0]]; r.returned += B.ante * 2 + r.call * (pay + 1); r.msg = 'win'; }
      else if (c === 0) { r.returned += B.ante + r.call; r.msg = 'push'; }
      else r.msg = 'lose';
    }
    r.done = true; return null;
  }

  // ───────── CASINO HOLD'EM ─────────
  start_casinoholdem(r) { r.player = [this.draw(r), this.draw(r)]; r.dealer = [this.draw(r), this.draw(r)]; r.board = [this.draw(r), this.draw(r), this.draw(r)]; r.stage = 'decide'; }
  act_casinoholdem(r, act) {
    const B = r.bets;
    if (act === 'fold') { r.msg = 'fold'; r.done = true; r.reveal = true; r.board.push(this.draw(r), this.draw(r)); this.chNames(r); return null; }
    if (act !== 'call') return { error: 'bad_action' };
    if (!this.extra(r, B.ante * 2)) return { error: 'insufficient' };
    r.call = B.ante * 2; r.board.push(this.draw(r), this.draw(r)); r.reveal = true;
    const { ps, ds } = this.chNames(r);
    const antePay = isRoyal(ps) ? 100 : [1, 1, 1, 1, 1, 2, 3, 10, 20][ps[0]];
    const qual = ds[0] >= 2 || (ds[0] === 1 && ds[1] >= 4);
    if (!qual) { r.returned += B.ante * (antePay + 1) + r.call; r.msg = 'dealer_not_qualify'; }
    else {
      const c = H.cmp(ps, ds);
      if (c > 0) { r.returned += B.ante * (antePay + 1) + r.call * 2; r.msg = 'win'; }
      else if (c === 0) { r.returned += B.ante + r.call; r.msg = 'push'; }
      else r.msg = 'lose';
    }
    r.done = true; return null;
  }
  chNames(r) { const ps = H.best([...r.player, ...r.board]), ds = H.best([...r.dealer, ...r.board]); r.pHand = H.handName(ps); r.dHand = H.handName(ds); return { ps, ds }; }

  // ───────── ULTIMATE TEXAS HOLD'EM ─────────
  start_uth(r) { r.player = [this.draw(r), this.draw(r)]; r.dealer = [this.draw(r), this.draw(r)]; r.full = Array.from({ length: 5 }, () => this.draw(r)); r.board = []; r.stage = 'pre'; r.play = 0; }
  act_uth(r, act) {
    const A = r.bets.ante;
    const bet = (mult) => { if (!this.extra(r, A * mult)) return false; r.play = A * mult; return true; };
    if (r.stage === 'pre') {
      if (act === 'raise4' || act === 'raise3') { if (!bet(act === 'raise4' ? 4 : 3)) return { error: 'insufficient' }; return this.uthShow(r); }
      if (act !== 'check') return { error: 'bad_action' };
      r.board = r.full.slice(0, 3); r.stage = 'flop'; return null;
    }
    if (r.stage === 'flop') {
      if (act === 'raise2') { if (!bet(2)) return { error: 'insufficient' }; return this.uthShow(r); }
      if (act !== 'check') return { error: 'bad_action' };
      r.board = r.full.slice(); r.stage = 'river'; return null;
    }
    if (r.stage === 'river') {
      if (act === 'raise1') { if (!bet(1)) return { error: 'insufficient' }; return this.uthShow(r); }
      if (act === 'fold') { r.board = r.full.slice(); r.reveal = true; this.chNames(r); r.msg = 'fold'; r.done = true; return null; }
      return { error: 'bad_action' };
    }
    return { error: 'bad_action' };
  }
  uthShow(r) {
    const A = r.bets.ante;
    r.board = r.full.slice(); r.reveal = true;
    const { ps, ds } = this.chNames(r);
    const qual = ds[0] >= 1;
    const c = H.cmp(ps, ds);
    const blindPay = isRoyal(ps) ? 500 : [0, 0, 0, 0, 1, 1.5, 3, 10, 50][ps[0]];
    if (c > 0) {
      r.returned += r.play * 2 + (qual ? A * 2 : A) + (blindPay ? A + A * blindPay : A);
      r.msg = qual ? 'win' : 'win_dealer_not_qualify';
    } else if (c === 0) { r.returned += r.play + A * 2; r.msg = 'push'; }
    else { r.returned += qual ? 0 : A; r.msg = 'lose'; }
    r.done = true; return null;
  }

  // ───── vista per il client ─────
  view(r, peek) {
    const hide = (cs) => cs.map(() => '??');
    const v = { game: r.game, name: GAMES[r.game].name, currency: r.currency, bets: r.bets, wagered: r.wagered, returned: r.done ? r.returned : 0, net: r.done ? r.returned - r.wagered : null, done: r.done, msg: r.msg, stage: r.stage || null };
    if (r.game === 'blackjack') {
      v.hands = r.hands.map((h) => ({ cards: h.cards, bet: h.bet, total: bjTotal(h.cards).total, soft: bjTotal(h.cards).soft, done: h.done, result: h.result || null }));
      v.active = r.active;
      v.dealer = r.reveal ? r.dealer : [r.dealer[0], '??'];
      v.dealerTotal = r.reveal ? bjTotal(r.dealer).total : bjVal(r.dealer[0]);
      const h = r.hands[r.active];
      v.can = r.done ? {} : { hit: true, stand: true, double: h.cards.length === 2, split: !r.split && h.cards.length === 2 && bjVal(h.cards[0]) === bjVal(h.cards[1]) };
    } else if (r.game === 'baccarat') {
      Object.assign(v, { player: r.player, banker: r.banker, pt: r.pt, bt: r.bt });
    } else {
      v.player = r.player; v.board = r.board || [];
      if (r.game === 'caribbean') v.dealer = r.reveal ? r.dealer : [r.dealer[0], '??', '??', '??', '??'];
      else v.dealer = r.reveal ? r.dealer : hide(r.dealer);
      v.pHand = r.reveal ? r.pHand : this.liveName(r); v.dHand = r.reveal ? r.dHand : '';
      Object.assign(v, { play: r.play || 0, call: r.call || 0, pairplus: r.pairplus, anteBonus: r.anteBonus });
      if (!r.done) v.can = r.game === 'threecard' ? ['play', 'fold'] : r.game === 'caribbean' || r.game === 'casinoholdem' ? ['call', 'fold'] : r.stage === 'pre' ? ['raise4', 'raise3', 'check'] : r.stage === 'flop' ? ['raise2', 'check'] : ['raise1', 'fold'];
    }
    // modalità test (admin): mostra le carte coperte del banco e le prossime carte comuni
    if (peek && !r.done) v.peek = { dealer: r.dealer, board: r.full || (r.game === 'casinoholdem' ? r.board.concat(r.deck.slice(-2).reverse()) : null), next: r.game === 'blackjack' ? r.deck.slice(-3).reverse() : null };
    return v;
  }
  liveName(r) {
    if (r.game === 'threecard') return H.name3(H.eval3(r.player));
    if (r.game === 'caribbean') return H.handName(H.eval5(r.player));
    const cards = [...r.player, ...(r.board || [])];
    if (cards.length >= 5) return H.handName(H.best(cards));
    return r.player[0][0] === r.player[1][0] ? 'Pair' : 'High Card';
  }
}

module.exports = { Casino, GAMES };
