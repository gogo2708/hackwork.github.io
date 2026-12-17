// PokerNova — motore Texas Hold'em No Limit (server autoritativo)
// Tutti gli importi sono interi in "unità": GC = 1 coin, SC = 1 centesimo.
'use strict';
const crypto = require('crypto');

const RANKS = '23456789TJQKA';
const SUITS = 'shdc';
const ACT_MS = 20000;
const BOT_NAMES = ['VegasAce', 'sara.vip', 'Teo88', 'giulia_r', 'Luca_M', 'marco.p', 'RiverQueen', 'BigSlick', 'TexasTom', 'LadyLuck', 'NutsHunter', 'MiamiMike', 'Jess_K', 'CardShark', 'PocketRockets', 'DallasDee'];

function newDeck() {
  const d = [];
  for (let r = 0; r < 13; r++) for (let s = 0; s < 4; s++) d.push(RANKS[r] + SUITS[s]);
  for (let i = d.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
const rv = (c) => RANKS.indexOf(c[0]) + 2;

// Valuta 5 carte → array confrontabile [categoria, ...spareggi]
function eval5(cs) {
  const r = cs.map(rv).sort((a, b) => b - a);
  const flush = cs.every((c) => c[1] === cs[0][1]);
  const uniq = [...new Set(r)];
  let straightHigh = 0;
  if (uniq.length === 5) {
    if (r[0] - r[4] === 4) straightHigh = r[0];
    else if (r[0] === 14 && r[1] === 5 && r[4] === 2) straightHigh = 5;
  }
  const cnt = {}; r.forEach((x) => { cnt[x] = (cnt[x] || 0) + 1; });
  const groups = Object.entries(cnt).map(([k, v]) => [v, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const byGroup = groups.map((g) => g[1]);
  if (straightHigh && flush) return [8, straightHigh];
  if (groups[0][0] === 4) return [7, ...byGroup];
  if (groups[0][0] === 3 && groups[1][0] === 2) return [6, ...byGroup];
  if (flush) return [5, ...r];
  if (straightHigh) return [4, straightHigh];
  if (groups[0][0] === 3) return [3, ...byGroup];
  if (groups[0][0] === 2 && groups[1][0] === 2) return [2, ...byGroup];
  if (groups[0][0] === 2) return [1, ...byGroup];
  return [0, ...r];
}
function cmp(a, b) { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; }
function best(cards) {
  let top = null;
  const n = cards.length;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) for (let e = d + 1; e < n; e++) {
    const s = eval5([cards[a], cards[b], cards[c], cards[d], cards[e]]);
    if (!top || cmp(s, top) > 0) top = s;
  }
  return top;
}
const HAND_NAMES = ['High Card', 'Pair', 'Two Pair', 'Three of a Kind', 'Straight', 'Flush', 'Full House', 'Four of a Kind', 'Straight Flush'];
function handName(score) { if (!score) return ''; if (score[0] === 8 && score[1] === 14) return 'Royal Flush'; return HAND_NAMES[score[0]]; }

// Forza grezza della mano (0..1) per i bot
function strength(hole, board) {
  if (!board.length) {
    const [a, b] = hole.map(rv).sort((x, y) => y - x);
    const suited = hole[0][1] === hole[1][1];
    let s = (a + b) / 28;
    if (a === b) s = 0.5 + a / 28;
    if (suited) s += 0.06;
    if (a - b === 1) s += 0.04;
    return Math.min(1, s);
  }
  const sc = best([...hole, ...board]);
  const base = [0.15, 0.42, 0.62, 0.74, 0.8, 0.85, 0.92, 0.97, 1][sc[0]];
  const kick = (sc[1] || 0) / 14 * 0.08;
  return Math.min(1, base + kick);
}

function avatarFor(name) {
  const h = crypto.createHash('md5').update(name).digest();
  const skins = ['#F3D2B5', '#E8B48A', '#C68A5E', '#8D5A3B', '#5E3A26'];
  const hairs = ['#1A120C', '#3A2618', '#7A3A1A', '#C98A3A', '#6B6B6B', '#0F0A07'];
  const bgs = ['#7AB8FF', '#F08A5D', '#3DDC97', '#C59BFF', '#FFD166', '#FF8A9A', '#E9BC52'];
  const shirts = ['#22324A', '#5A1E2E', '#1E3A2A', '#2A1F45', '#3A2A0A', '#1E2A3A'];
  return { skin: skins[h[0] % 5], hair: hairs[h[1] % 6], bg: bgs[h[2] % 7], shirt: shirts[h[3] % 6], long: h[4] % 2 === 0 };
}

class Table {
  constructor(o, hooks) {
    Object.assign(this, {
      id: o.id, code: o.code || null, name: o.name, currency: o.currency || 'GC', sb: o.sb, bb: o.bb,
      maxSeats: o.maxSeats || 6, minBuyIn: o.minBuyIn || o.bb * 20, maxBuyIn: o.maxBuyIn || o.bb * 100,
      isPrivate: !!o.isPrivate, premium: !!o.premium, minBalance: o.minBalance || 0, tier: o.tier || null,
      botTarget: o.bots || 0, owner: o.owner || null, game: "Texas Hold'em",
    });
    this.hooks = hooks; // { onChange(table), cashOut(userId, amount, currency) }
    this.seats = new Array(this.maxSeats).fill(null);
    this.dealer = -1; this.state = 'waiting'; this.board = []; this.deck = [];
    this.handNo = 0; this.toAct = -1; this.deadline = 0; this.currentBet = 0; this.minRaise = this.bb;
    this.log = []; this.chat = []; this.lastWinners = []; this.timer = null; this.createdAt = Date.now(); this.lastHuman = Date.now();
    this.fillBots();
  }
  humans() { return this.seats.filter((s) => s && !s.bot); }
  seated() { return this.seats.filter(Boolean); }
  fillBots() {
    const humans = this.humans().length;
    let bots = this.seats.filter((s) => s && s.bot).length;
    const target = Math.min(this.botTarget, this.maxSeats - humans - (humans < this.maxSeats ? 1 : 0));
    const used = new Set(this.seated().map((s) => s.name));
    while (bots < target) {
      const idx = this.seats.findIndex((s) => !s);
      if (idx < 0) break;
      const name = BOT_NAMES.find((n) => !used.has(n)) || 'Bot' + crypto.randomInt(999);
      used.add(name);
      const stack = Math.round(this.maxBuyIn * (0.5 + Math.random() * 0.5));
      this.seats[idx] = this.mkSeat({ id: 'bot:' + name, name, bot: true, stack });
      bots++;
    }
  }
  mkSeat({ id, name, bot, stack, avatar }) {
    return { userId: id, name, bot: !!bot, stack, avatar: avatar || avatarFor(name), hole: [], inHand: false, allIn: false, bet: 0, total: 0, acted: false, lastAction: '', sittingOut: false, timeouts: 0, leaving: false, shown: false, connected: true };
  }
  seatOf(userId) { return this.seats.findIndex((s) => s && s.userId === userId); }

  sit(user, buyIn, seatIdx) {
    if (this.seatOf(user.id) >= 0) return { ok: true };
    let idx = Number.isInteger(seatIdx) && seatIdx >= 0 && seatIdx < this.maxSeats && !this.seats[seatIdx] ? seatIdx : this.seats.findIndex((s) => !s);
    if (idx < 0) {
      // fai posto: togli un bot che non è in mano
      const b = this.seats.findIndex((s) => s && s.bot && !s.inHand);
      if (b < 0) return { ok: false, error: 'table_full' };
      this.seats[b] = null; idx = b;
    }
    this.seats[idx] = this.mkSeat({ id: user.id, name: user.username, stack: buyIn, avatar: user.avatar });
    this.lastHuman = Date.now();
    this.say(`${user.username} sat down`);
    this.trimBots();
    this.maybeStart();
    this.changed();
    return { ok: true, seat: idx };
  }
  trimBots() {
    // lascia sempre almeno un posto libero per altri umani
    while (this.seats.every(Boolean)) {
      const b = this.seats.findIndex((s) => s && s.bot && !s.inHand);
      if (b < 0) break;
      this.seats[b] = null;
    }
  }
  leave(userId) {
    const i = this.seatOf(userId);
    if (i < 0) return 0;
    const s = this.seats[i];
    if (s.inHand && this.state !== 'waiting' && this.state !== 'showdown') {
      s.leaving = true;
      if (!s.allIn) { s.inHand = false; s.lastAction = 'FOLD'; if (this.toAct === i) this.advance(); else if (this.seats.filter((x) => x && x.inHand).length === 1) this.finish(); }
      this.changed();
      return -1; // uscirà a fine mano
    }
    return this.removeSeat(i);
  }
  removeSeat(i) {
    const s = this.seats[i];
    if (!s) return 0;
    this.seats[i] = null;
    if (!s.bot) { this.hooks.cashOut(s.userId, s.stack, this.currency, this); this.say(`${s.name} left`); }
    this.changed();
    return s.stack;
  }
  rebuy(userId, amount) {
    const i = this.seatOf(userId); if (i < 0) return false;
    this.seats[i].stack += amount; this.seats[i].sittingOut = false; this.seats[i].timeouts = 0;
    this.maybeStart(); this.changed(); return true;
  }
  setSitOut(userId, v) { const i = this.seatOf(userId); if (i >= 0) { this.seats[i].sittingOut = v; if (!v) this.seats[i].timeouts = 0; this.maybeStart(); this.changed(); } }

  say(t) { this.log.push({ t, at: Date.now() }); if (this.log.length > 40) this.log.shift(); }
  addChat(name, text) { this.chat.push({ name, text: String(text).slice(0, 140), at: Date.now() }); if (this.chat.length > 40) this.chat.shift(); this.changed(); }
  changed() { this.hooks.onChange(this); }

  eligible() { return this.seats.map((s, i) => (s && s.stack > 0 && !s.sittingOut && !s.leaving ? i : -1)).filter((i) => i >= 0); }
  maybeStart() {
    if (this.state !== 'waiting' || this.timer) return;
    if (!this.humans().some((h) => !h.sittingOut)) return; // senza umani il tavolo si ferma
    if (this.eligible().length < 2) return;
    this.timer = setTimeout(() => { this.timer = null; this.startHand(); }, 1200);
  }
  nextIdx(from, pred) { for (let k = 1; k <= this.maxSeats; k++) { const i = (from + k) % this.maxSeats; if (this.seats[i] && pred(this.seats[i], i)) return i; } return -1; }

  startHand() {
    // pulizia tra una mano e l'altra
    this.seats.forEach((s, i) => { if (s && s.leaving) this.removeSeat(i); });
    this.seats.forEach((s) => { if (s && s.bot && (s.stack < this.bb * 10 || s.stack > this.maxBuyIn * 3)) s.stack = Math.round(this.maxBuyIn * (0.6 + Math.random() * 0.4)); });
    this.seats.forEach((s) => { if (s && !s.bot && s.stack <= 0) s.sittingOut = true; });
    this.fillBots(); this.trimBots();
    const el = this.eligible();
    if (el.length < 2 || !this.humans().some((h) => !h.sittingOut)) { this.state = 'waiting'; this.changed(); return; }
    this.handNo++; this.deck = newDeck(); this.board = []; this.lastWinners = [];
    this.seats.forEach((s) => { if (!s) return; Object.assign(s, { hole: [], inHand: false, allIn: false, bet: 0, total: 0, acted: false, lastAction: '', shown: false, best: null }); });
    el.forEach((i) => { this.seats[i].inHand = true; });
    this.dealer = this.nextIdx(this.dealer < 0 ? -1 : this.dealer, (s) => s.inHand);
    const heads = el.length === 2;
    const sbI = heads ? this.dealer : this.nextIdx(this.dealer, (s) => s.inHand);
    const bbI = this.nextIdx(sbI, (s) => s.inHand);
    this.post(sbI, this.sb, 'SB'); this.post(bbI, this.bb, 'BB');
    for (let r = 0; r < 2; r++) el.forEach((i) => this.seats[i].hole.push(this.deck.pop()));
    this.state = 'preflop'; this.currentBet = this.bb; this.minRaise = this.bb;
    this.sbI = sbI; this.bbI = bbI;
    this.say(`Hand #${this.handNo}`);
    this.setTurn(this.nextIdx(bbI, (s) => s.inHand && !s.allIn));
  }
  post(i, amt, label) {
    const s = this.seats[i]; const a = Math.min(amt, s.stack);
    s.stack -= a; s.bet += a; s.total += a; s.lastAction = label; if (s.stack === 0) s.allIn = true;
  }
  setTurn(i) {
    clearTimeout(this.turnTimer);
    this.toAct = i;
    if (i < 0) { this.endRound(); return; }
    const s = this.seats[i];
    this.deadline = Date.now() + (s.bot ? 0 : ACT_MS);
    if (s.bot) this.turnTimer = setTimeout(() => this.botAct(i), 550 + Math.random() * 900);
    else if (!s.connected || s.sittingOut) this.turnTimer = setTimeout(() => this.timeout(i), 1500);
    else this.turnTimer = setTimeout(() => this.timeout(i), ACT_MS);
    this.changed();
  }
  timeout(i) {
    if (this.toAct !== i) return;
    const s = this.seats[i];
    if (!s) return;
    s.timeouts++;
    if (s.timeouts >= 2) s.sittingOut = true;
    this.apply(i, s.bet === this.currentBet ? 'check' : 'fold');
  }
  legal(i) {
    const s = this.seats[i];
    const toCall = Math.max(0, this.currentBet - s.bet);
    const maxTo = s.bet + s.stack;
    const minTo = Math.min(maxTo, this.currentBet + this.minRaise);
    return { canCheck: toCall === 0, toCall: Math.min(toCall, s.stack), minRaiseTo: minTo, maxRaiseTo: maxTo, canRaise: maxTo > this.currentBet };
  }
  act(userId, type, amount) {
    const i = this.seatOf(userId);
    if (i < 0 || i !== this.toAct) return false;
    this.seats[i].timeouts = 0;
    return this.apply(i, type, amount);
  }
  apply(i, type, amount) {
    const s = this.seats[i]; const L = this.legal(i);
    if (type === 'check' && !L.canCheck) type = 'call';
    if (type === 'fold') { s.inHand = false; s.lastAction = 'FOLD'; }
    else if (type === 'check') { s.lastAction = 'CHECK'; }
    else if (type === 'call') { const a = L.toCall; s.stack -= a; s.bet += a; s.total += a; s.lastAction = a ? 'CALL' : 'CHECK'; if (s.stack === 0) { s.allIn = true; s.lastAction = 'ALL-IN'; } }
    else if (type === 'raise' || type === 'allin') {
      let to = type === 'allin' ? L.maxRaiseTo : Math.round(Number(amount) || 0);
      to = Math.max(L.minRaiseTo, Math.min(L.maxRaiseTo, to));
      if (to <= this.currentBet) return this.apply(i, 'call');
      const raiseSize = to - this.currentBet;
      const add = to - s.bet; s.stack -= add; s.bet = to; s.total += add;
      const wasBet = this.currentBet > 0;
      if (raiseSize >= this.minRaise) { this.minRaise = raiseSize; this.seats.forEach((o) => { if (o && o !== s) o.acted = false; }); }
      this.currentBet = to;
      s.lastAction = s.stack === 0 ? 'ALL-IN' : (wasBet ? 'RAISE' : 'BET');
      if (s.stack === 0) s.allIn = true;
    } else return false;
    s.acted = true;
    this.advance();
    return true;
  }
  advance() {
    const live = this.seats.filter((s) => s && s.inHand);
    if (live.length === 1) { this.finish(); return; }
    const pending = (s) => s && s.inHand && !s.allIn && (!s.acted || s.bet < this.currentBet);
    const nxt = this.nextIdx(this.toAct, (s) => pending(s));
    if (nxt >= 0) this.setTurn(nxt); else this.endRound();
  }
  endRound() {
    clearTimeout(this.turnTimer);
    this.seats.forEach((s) => { if (s) { s.bet = 0; s.acted = false; if (s.inHand && !s.allIn && s.lastAction !== 'FOLD') s.lastAction = ''; } });
    this.currentBet = 0; this.minRaise = this.bb;
    const canAct = this.seats.filter((s) => s && s.inHand && !s.allIn).length;
    const order = { preflop: 'flop', flop: 'turn', turn: 'river', river: 'showdown' };
    const next = order[this.state];
    if (next === 'flop') { this.deck.pop(); this.board.push(this.deck.pop(), this.deck.pop(), this.deck.pop()); }
    else if (next === 'turn' || next === 'river') { this.deck.pop(); this.board.push(this.deck.pop()); }
    this.state = next;
    if (next === 'showdown') { this.finish(); return; }
    if (canAct < 2) { this.toAct = -1; this.changed(); this.turnTimer = setTimeout(() => this.endRound(), 1100); return; }
    this.setTurn(this.nextIdx(this.dealer, (s) => s.inHand && !s.allIn));
  }
  finish() {
    clearTimeout(this.turnTimer);
    this.toAct = -1;
    const all = this.seats.map((s, i) => ({ s, i })).filter((x) => x.s && x.s.total > 0);
    const live = all.filter((x) => x.s.inHand);
    const winners = {};
    const totalPot = all.reduce((t, x) => t + x.s.total, 0);
    let rake = this.board.length >= 3 ? Math.min(Math.floor(totalPot * 0.05), this.bb * 3) : 0;
    this.lastRake = rake;
    if (live.length === 1) {
      const pot = totalPot - rake;
      live[0].s.stack += pot; winners[live[0].i] = pot;
      this.lastWinners = [{ seat: live[0].i, name: live[0].s.name, amount: pot, hand: '' }];
      this.say(`${live[0].s.name} wins ${pot}`);
    } else {
      while (this.board.length < 5) this.board.push(this.deck.pop());
      live.forEach((x) => { x.s.best = best([...x.s.hole, ...this.board]); x.s.shown = true; });
      const levels = [...new Set(all.map((x) => x.s.total))].sort((a, b) => a - b);
      const pots = []; let prev = 0;
      for (const L of levels) {
        const amt = all.reduce((t, x) => t + Math.min(x.s.total, L) - Math.min(x.s.total, prev), 0);
        const elig = live.filter((x) => x.s.total >= L);
        if (!amt) { prev = L; continue; }
        if (!elig.length) { if (pots.length) pots[pots.length - 1].amt += amt; prev = L; continue; }
        const key = elig.map((x) => x.i).join(',');
        if (pots.length && pots[pots.length - 1].key === key) pots[pots.length - 1].amt += amt; else pots.push({ amt, elig, key });
        prev = L;
      }
      for (const p of pots) { const take = Math.min(rake, p.amt); p.amt -= take; rake -= take; if (!rake) break; }
      for (const p of pots) {
        let top = null; let ws = [];
        p.elig.forEach((x) => { const c = top ? cmp(x.s.best, top) : 1; if (c > 0) { top = x.s.best; ws = [x]; } else if (c === 0) ws.push(x); });
        const share = Math.floor(p.amt / ws.length); let rem = p.amt - share * ws.length;
        ws.sort((a, b) => ((a.i - this.dealer + this.maxSeats) % this.maxSeats) - ((b.i - this.dealer + this.maxSeats) % this.maxSeats));
        ws.forEach((x) => { const g = share + (rem > 0 ? 1 : 0); if (rem > 0) rem--; x.s.stack += g; winners[x.i] = (winners[x.i] || 0) + g; });
      }
      this.lastWinners = Object.entries(winners).map(([i, amount]) => ({ seat: +i, name: this.seats[i].name, amount, hand: handName(this.seats[i].best) }));
      this.lastWinners.forEach((w) => this.say(`${w.name} wins ${w.amount} with ${w.hand}`));
    }
    this.state = 'showdown';
    this.hooks.onHandEnd && this.hooks.onHandEnd(this, winners, this.lastRake);
    this.changed();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { this.timer = null; this.state = 'waiting'; this.startHand(); }, live.length === 1 ? 2500 : 5000);
  }
  botAct(i) {
    if (this.toAct !== i) return;
    const s = this.seats[i]; const L = this.legal(i);
    const st = strength(s.hole, this.board) + (Math.random() - 0.5) * 0.18;
    const pot = this.seats.reduce((t, x) => t + (x ? x.total : 0), 0);
    const priceRatio = L.toCall / Math.max(1, pot + L.toCall);
    const heated = this.currentBet > this.bb * 6;
    if (heated && st < 0.9) { if (st > 0.55 || priceRatio < 0.2) return this.apply(i, L.canCheck ? 'check' : 'call'); return this.apply(i, L.canCheck ? 'check' : 'fold'); }
    if (st > 0.82 && L.canRaise && Math.random() < 0.6) return this.apply(i, 'raise', this.currentBet + Math.max(this.minRaise, Math.round(pot * (0.4 + Math.random() * 0.4))));
    if (st > 0.62) {
      if (L.canRaise && Math.random() < 0.15) return this.apply(i, 'raise', this.currentBet + Math.max(this.minRaise, Math.round(pot * 0.5)));
      return this.apply(i, L.canCheck ? 'check' : 'call');
    }
    if (L.canCheck) { if (Math.random() < 0.06 && L.canRaise) return this.apply(i, 'raise', this.currentBet + Math.max(this.minRaise, Math.round(pot * 0.6))); return this.apply(i, 'check'); }
    if (st > 0.38 && priceRatio < 0.3) return this.apply(i, 'call');
    if (priceRatio < 0.12 && Math.random() < 0.6) return this.apply(i, 'call');
    return this.apply(i, 'fold');
  }

  pot() { return this.seats.reduce((t, s) => t + (s ? s.total : 0), 0); }
  view(forUserId, seeAll) {
    const me = this.seatOf(forUserId);
    return {
      id: this.id, code: this.code, name: this.name, currency: this.currency, sb: this.sb, bb: this.bb, maxSeats: this.maxSeats,
      minBuyIn: this.minBuyIn, maxBuyIn: this.maxBuyIn, isPrivate: this.isPrivate, premium: this.premium, state: this.state, handNo: this.handNo,
      board: this.board, pot: this.pot(), dealer: this.dealer, toAct: this.toAct, deadline: this.deadline, now: Date.now(), mySeat: me,
      winners: this.lastWinners, seeAll: !!seeAll, chat: this.chat.slice(-25), log: this.log.slice(-8),
      seats: this.seats.map((s, i) => s && ({
        name: s.name, bot: s.bot, stack: s.stack, bet: s.bet, inHand: s.inHand, allIn: s.allIn, lastAction: s.lastAction, sittingOut: s.sittingOut, avatar: s.avatar,
        hole: i === me || seeAll || (s.shown && this.state === 'showdown') ? s.hole : s.hole.length ? ['??', '??'] : [],
        peek: !!seeAll && i !== me,
        hand: s.best && this.state === 'showdown' ? handName(s.best) : '',
      })),
      legal: me >= 0 && this.toAct === me ? this.legal(me) : null,
      myHand: me >= 0 && this.seats[me].hole.length && this.board.length ? handName(best([...this.seats[me].hole, ...this.board])) : '',
    };
  }
  summary() {
    return { id: this.id, name: this.name, currency: this.currency, sb: this.sb, bb: this.bb, seats: this.seated().length, maxSeats: this.maxSeats, humans: this.humans().length, premium: this.premium, minBalance: this.minBalance, tier: this.tier, minBuyIn: this.minBuyIn, game: this.game, avgPot: this.avgPot || this.bb * 8 };
  }
  destroy() { clearTimeout(this.timer); clearTimeout(this.turnTimer); }
}

module.exports = { Table, best, eval5, cmp, handName, newDeck, avatarFor };
