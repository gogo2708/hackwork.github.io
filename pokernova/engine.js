// PokerNova — motore dei tavoli (server autoritativo) per tutte le varianti e i tornei Sit & Go.
// Importi interi in "unità": GC = 1 coin, SC = 1 centesimo. Nei tornei le unità sono fiches di torneo.
'use strict';
const crypto = require('crypto');
const H = require('./hands');

const ACT_MS = 20000;
const BOT_NAMES = ['VegasAce', 'sara.vip', 'Teo88', 'giulia_r', 'Luca_M', 'marco.p', 'RiverQueen', 'BigSlick', 'TexasTom', 'LadyLuck', 'NutsHunter', 'MiamiMike', 'Jess_K', 'CardShark', 'PocketRockets', 'DallasDee', 'AceOfSpades', 'LuckyLou'];

// Varianti: carte in mano, strade, struttura di puntata
const VARIANTS = {
  holdem: { name: "Texas Hold'em", hole: 2, streets: ['pre', 'flop', 'turn', 'river'], bet: 'NL', maxSeats: 9 },
  omaha: { name: 'Omaha PLO', hole: 4, streets: ['pre', 'flop', 'turn', 'river'], bet: 'PL', maxSeats: 9 },
  omahahl: { name: 'Omaha Hi-Lo', hole: 4, streets: ['pre', 'flop', 'turn', 'river'], bet: 'PL', maxSeats: 9, hilo: true },
  shortdeck: { name: 'Short Deck 6+', hole: 2, streets: ['pre', 'flop', 'turn', 'river'], bet: 'NL', maxSeats: 6, short: true },
  stud7: { name: 'Seven Card Stud', hole: 0, streets: ['third', 'fourth', 'fifth', 'sixth', 'river'], bet: 'FL', maxSeats: 7, stud: true },
  draw5: { name: 'Five Card Draw', hole: 5, streets: ['pre', 'draw', 'post'], bet: 'NL', maxSeats: 6, draw: true },
};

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
    const V = VARIANTS[o.variant || 'holdem'];
    Object.assign(this, {
      id: o.id, code: o.code || null, name: o.name, currency: o.currency || 'GC', variant: o.variant || 'holdem', V,
      sb: o.sb, bb: o.bb, ante: o.ante || 0,
      maxSeats: Math.min(o.maxSeats || 6, V.maxSeats), minBuyIn: o.minBuyIn || o.bb * 20, maxBuyIn: o.maxBuyIn || o.bb * 100,
      isPrivate: !!o.isPrivate, premium: !!o.premium, minBalance: o.minBalance || 0, tier: o.tier || null,
      botTarget: o.bots || 0, owner: o.owner || null, game: V.name, sng: o.sng || null,
    });
    if (V.stud && !this.ante) this.ante = Math.max(1, Math.round(this.bb / 5));
    this.hooks = hooks;
    this.seats = new Array(this.maxSeats).fill(null);
    this.dealer = -1; this.state = this.sng ? 'registering' : 'waiting'; this.street = -1; this.board = []; this.deck = []; this.muck = [];
    this.handNo = 0; this.toAct = -1; this.deadline = 0; this.currentBet = 0; this.minRaise = this.bb; this.raises = 0;
    this.log = []; this.chat = []; this.lastWinners = []; this.timer = null; this.createdAt = Date.now(); this.lastHuman = Date.now();
    if (this.sng) { this.sng.level = 0; this.sng.places = []; this.sng.startAt = Date.now() + (this.sng.waitMs || 20000); this.sb = this.sng.levels[0][0]; this.bb = this.sng.levels[0][1]; }
    else this.fillBots();
  }
  humans() { return this.seats.filter((s) => s && !s.bot); }
  seated() { return this.seats.filter(Boolean); }
  seatOf(userId) { return this.seats.findIndex((s) => s && s.userId === userId); }
  mkSeat({ id, name, bot, stack, avatar }) {
    return { userId: id, name, bot: !!bot, stack, avatar: avatar || avatarFor(name), hole: [], up: [], inHand: false, allIn: false, bet: 0, total: 0, acted: false, lastAction: '', sittingOut: false, timeouts: 0, leaving: false, shown: false, connected: true, drew: null };
  }
  botName() { const used = new Set(this.seated().map((s) => s.name)); return BOT_NAMES.find((n) => !used.has(n)) || 'Bot' + crypto.randomInt(999); }
  fillBots() {
    if (this.sng) return;
    const humans = this.humans().length;
    let bots = this.seats.filter((s) => s && s.bot).length;
    const target = Math.min(this.botTarget, this.maxSeats - humans - (humans < this.maxSeats ? 1 : 0));
    while (bots < target) {
      const idx = this.seats.findIndex((s) => !s); if (idx < 0) break;
      const name = this.botName();
      this.seats[idx] = this.mkSeat({ id: 'bot:' + name, name, bot: true, stack: Math.round(this.maxBuyIn * (0.5 + Math.random() * 0.5)) });
      bots++;
    }
  }
  trimBots() { if (this.sng) return; while (this.seats.every(Boolean)) { const b = this.seats.findIndex((s) => s && s.bot && !s.inHand); if (b < 0) break; this.seats[b] = null; } }

  sit(user, buyIn, seatIdx) {
    if (this.seatOf(user.id) >= 0) return { ok: true };
    if (this.sng && this.state !== 'registering') return { ok: false, error: 'started' };
    let idx = Number.isInteger(seatIdx) && seatIdx >= 0 && seatIdx < this.maxSeats && !this.seats[seatIdx] ? seatIdx : this.seats.findIndex((s) => !s);
    if (idx < 0) { const b = this.seats.findIndex((s) => s && s.bot && !s.inHand); if (b < 0) return { ok: false, error: 'table_full' }; this.seats[b] = null; idx = b; }
    this.seats[idx] = this.mkSeat({ id: user.id, name: user.username, stack: this.sng ? this.sng.startChips : buyIn, avatar: user.avatar });
    this.lastHuman = Date.now();
    this.say(`${user.username} sat down`);
    this.trimBots();
    if (this.sng) { if (this.seated().length >= this.maxSeats) this.sng.startAt = Date.now() + 1500; this.scheduleSng(); }
    else this.maybeStart();
    this.changed();
    return { ok: true, seat: idx };
  }
  scheduleSng() {
    clearTimeout(this.sngTimer);
    this.sngTimer = setTimeout(() => this.startSng(), Math.max(0, this.sng.startAt - Date.now()));
  }
  startSng() {
    if (this.state !== 'registering') return;
    if (!this.humans().length) return;
    while (this.seats.some((s) => !s)) { const i = this.seats.findIndex((s) => !s); const name = this.botName(); this.seats[i] = this.mkSeat({ id: 'bot:' + name, name, bot: true, stack: this.sng.startChips }); }
    this.sng.entrants = this.seated().length; this.sng.startedAt = Date.now();
    this.hooks.sngStart && this.hooks.sngStart(this);
    this.state = 'waiting'; this.say('Tournament started');
    this.startHand();
  }
  leave(userId) {
    const i = this.seatOf(userId);
    if (i < 0) return 0;
    const s = this.seats[i];
    if (this.sng) {
      if (this.state === 'registering') { this.seats[i] = null; this.hooks.sngUnregister && this.hooks.sngUnregister(this, s.userId); this.changed(); return 0; }
      s.sittingOut = true; this.changed(); return -1; // in torneo resti seduto (fold automatico) finché non sei eliminato
    }
    if (s.inHand && this.inPlay()) {
      s.leaving = true;
      if (!s.allIn) { s.inHand = false; s.lastAction = 'FOLD'; if (this.toAct === i) this.advance(); else if (this.live().length === 1) this.finish(); }
      this.changed(); return -1;
    }
    return this.removeSeat(i);
  }
  removeSeat(i) {
    const s = this.seats[i]; if (!s) return 0;
    this.seats[i] = null;
    if (!s.bot && !this.sng) { this.hooks.cashOut(s.userId, s.stack, this.currency, this); this.say(`${s.name} left`); }
    this.changed(); return s.stack;
  }
  rebuy(userId, amount) { if (this.sng) return false; const i = this.seatOf(userId); if (i < 0) return false; this.seats[i].stack += amount; this.seats[i].sittingOut = false; this.seats[i].timeouts = 0; this.maybeStart(); this.changed(); return true; }
  setSitOut(userId, v) { const i = this.seatOf(userId); if (i >= 0) { this.seats[i].sittingOut = v; if (!v) this.seats[i].timeouts = 0; this.maybeStart(); this.changed(); } }
  say(t) { this.log.push({ t, at: Date.now() }); if (this.log.length > 40) this.log.shift(); }
  addChat(name, text) { this.chat.push({ name, text: String(text).slice(0, 140), at: Date.now() }); if (this.chat.length > 40) this.chat.shift(); this.changed(); }
  changed() { this.hooks.onChange(this); }
  inPlay() { return !['waiting', 'showdown', 'registering', 'finished'].includes(this.state); }
  live() { return this.seats.filter((s) => s && s.inHand); }
  eligible() { return this.seats.map((s, i) => (s && s.stack > 0 && (this.sng || !s.sittingOut) && !s.leaving ? i : -1)).filter((i) => i >= 0); }
  maybeStart() {
    if (this.state !== 'waiting' || this.timer || this.sng) return;
    if (!this.humans().some((h) => !h.sittingOut)) return;
    if (this.eligible().length < 2) return;
    this.timer = setTimeout(() => { this.timer = null; this.startHand(); }, 1200);
  }
  nextIdx(from, pred) { for (let k = 1; k <= this.maxSeats; k++) { const i = (((from + k) % this.maxSeats) + this.maxSeats) % this.maxSeats; if (this.seats[i] && pred(this.seats[i], i)) return i; } return -1; }
  draw1() { if (!this.deck.length) { this.deck = H.shuffle(this.muck); this.muck = []; } return this.deck.pop(); }

  // ───── mano ─────
  startHand() {
    if (!this.sng) {
      this.seats.forEach((s, i) => { if (s && s.leaving) this.removeSeat(i); });
      this.seats.forEach((s) => { if (s && s.bot && (s.stack < this.bb * 10 || s.stack > this.maxBuyIn * 3)) s.stack = Math.round(this.maxBuyIn * (0.6 + Math.random() * 0.4)); });
      this.seats.forEach((s) => { if (s && !s.bot && s.stack <= 0) s.sittingOut = true; });
      this.fillBots(); this.trimBots();
    }
    const el = this.eligible();
    if (el.length < 2 || (!this.sng && !this.humans().some((h) => !h.sittingOut))) { this.state = 'waiting'; this.changed(); return; }
    if (this.sng) { const lv = Math.min(this.sng.levels.length - 1, Math.floor(this.handNo / this.sng.handsPerLevel)); if (lv !== this.sng.level) { this.sng.level = lv; this.say(`Blinds up: ${this.sng.levels[lv][0]}/${this.sng.levels[lv][1]}`); } [this.sb, this.bb] = this.sng.levels[lv]; this.minRaise = this.bb; }
    this.handNo++; this.deck = H.newDeck(this.V.short); this.muck = []; this.board = []; this.lastWinners = []; this.raises = 0;
    this.seats.forEach((s) => { if (s) Object.assign(s, { hole: [], up: [], inHand: false, allIn: false, bet: 0, total: 0, acted: false, lastAction: '', shown: false, best: null, low: null, drew: null }); });
    el.forEach((i) => { this.seats[i].inHand = true; });
    this.dealer = this.nextIdx(this.dealer, (s) => s.inHand);
    this.street = 0; this.state = this.V.streets[0];
    this.say(`Hand #${this.handNo}`);
    if (this.V.stud) {
      el.forEach((i) => this.post(i, this.ante, 'ANTE', true));
      el.forEach((i) => { const s = this.seats[i]; s.hole.push(this.draw1(), this.draw1()); s.up.push(this.draw1()); });
      // bring-in: carta scoperta più bassa (a parità, seme più basso: ♣ < ♦ < ♥ < ♠)
      const suitRank = { c: 0, d: 1, h: 2, s: 3 };
      let bi = el[0]; el.forEach((i) => { const a = this.seats[i].up[0], b = this.seats[bi].up[0]; if (H.rv(a) < H.rv(b) || (H.rv(a) === H.rv(b) && suitRank[a[1]] < suitRank[b[1]])) bi = i; });
      if (this.seats[bi].stack > 0) this.post(bi, Math.max(1, Math.round(this.bb / 2)), 'BRING-IN');
      this.currentBet = Math.max(...el.map((i) => this.seats[i].bet)); this.minRaise = this.bb;
      if (this.seats.filter((s) => s && s.inHand && !s.allIn).length < 2) { this.toAct = -1; this.changed(); this.turnTimer = setTimeout(() => this.endRound(), 1100); return; }
      this.setTurn(this.nextIdx(bi, (s) => s.inHand && !s.allIn));
      return;
    }
    const heads = el.length === 2;
    const sbI = heads ? this.dealer : this.nextIdx(this.dealer, (s) => s.inHand);
    const bbI = this.nextIdx(sbI, (s) => s.inHand);
    this.post(sbI, this.sb, 'SB'); this.post(bbI, this.bb, 'BB');
    for (let r = 0; r < this.V.hole; r++) el.forEach((i) => this.seats[i].hole.push(this.draw1()));
    this.currentBet = this.bb; this.minRaise = this.bb;
    const first = this.nextIdx(bbI, (s) => s.inHand && !s.allIn);
    const canAct = this.seats.filter((s) => s && s.inHand && !s.allIn);
    if (!canAct.length || (canAct.length === 1 && canAct[0].bet >= this.currentBet)) { this.toAct = -1; this.changed(); this.turnTimer = setTimeout(() => this.endRound(), 1100); return; }
    this.setTurn(first);
  }
  post(i, amt, label, dead) {
    const s = this.seats[i]; const a = Math.min(amt, s.stack);
    s.stack -= a; s.total += a; if (!dead) s.bet += a; s.lastAction = label; if (s.stack === 0) s.allIn = true;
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
    if (this.toAct !== i) return; const s = this.seats[i]; if (!s) return;
    s.timeouts++; if (s.timeouts >= 2) s.sittingOut = true;
    if (this.state === 'draw') return this.doDraw(i, []);
    this.apply(i, s.bet === this.currentBet ? 'check' : 'fold');
  }
  potTotal() { return this.seats.reduce((t, s) => t + (s ? s.total : 0), 0); }
  betUnit() { return this.street >= 2 ? this.bb * 2 : this.bb; }
  legal(i) {
    const s = this.seats[i];
    if (this.state === 'draw') return { draw: true };
    const toCall = Math.max(0, this.currentBet - s.bet);
    const maxStack = s.bet + s.stack;
    let minTo, maxTo, canRaise;
    if (this.V.bet === 'FL') {
      const unit = this.betUnit();
      const to = this.currentBet < unit && this.street === 0 ? unit : this.currentBet + unit;
      minTo = maxTo = Math.min(maxStack, to);
      canRaise = maxStack > this.currentBet && this.raises < 4;
    } else {
      maxTo = maxStack;
      if (this.V.bet === 'PL') maxTo = Math.min(maxStack, this.currentBet + this.potTotal() + toCall);
      minTo = Math.min(maxStack, this.currentBet + this.minRaise, maxTo);
      canRaise = maxStack > this.currentBet;
    }
    return { canCheck: toCall === 0, toCall: Math.min(toCall, s.stack), minRaiseTo: minTo, maxRaiseTo: maxTo, canRaise, limit: this.V.bet };
  }
  act(userId, type, amount, discards) {
    const i = this.seatOf(userId);
    if (i < 0 || i !== this.toAct) return false;
    this.seats[i].timeouts = 0;
    if (type === 'draw') return this.doDraw(i, Array.isArray(discards) ? discards : []);
    if (this.state === 'draw') return false;
    return this.apply(i, type, amount);
  }
  doDraw(i, discards) {
    if (this.state !== 'draw' || this.toAct !== i) return false;
    const s = this.seats[i];
    const idx = [...new Set(discards.map(Number).filter((x) => Number.isInteger(x) && x >= 0 && x < s.hole.length))].sort((a, b) => b - a).slice(0, 5);
    idx.forEach((k) => { this.muck.push(s.hole[k]); s.hole.splice(k, 1); });
    while (s.hole.length < 5) s.hole.push(this.draw1());
    s.drew = idx.length; s.lastAction = idx.length ? 'DRAWS ' + idx.length : 'STANDS PAT'; s.acted = true;
    const nxt = this.nextIdx(i, (x) => x.inHand && !x.acted);
    if (nxt >= 0) this.setTurn(nxt); else this.endRound();
    return true;
  }
  apply(i, type, amount) {
    const s = this.seats[i]; const L = this.legal(i);
    if (type === 'check' && !L.canCheck) type = 'call';
    if (type === 'fold') { s.inHand = false; s.lastAction = 'FOLD'; }
    else if (type === 'check') { s.lastAction = 'CHECK'; }
    else if (type === 'call') { const a = L.toCall; s.stack -= a; s.bet += a; s.total += a; s.lastAction = a ? 'CALL' : 'CHECK'; if (s.stack === 0) { s.allIn = true; s.lastAction = 'ALL-IN'; } }
    else if (type === 'raise' || type === 'allin') {
      if (!L.canRaise) return this.apply(i, 'call');
      let to = type === 'allin' ? L.maxRaiseTo : Math.round(Number(amount) || 0);
      to = Math.max(L.minRaiseTo, Math.min(L.maxRaiseTo, to));
      if (to <= this.currentBet) return this.apply(i, 'call');
      const raiseSize = to - this.currentBet; const wasBet = this.currentBet > 0;
      const add = to - s.bet; s.stack -= add; s.bet = to; s.total += add;
      if (raiseSize >= this.minRaise || this.V.bet === 'FL') { if (this.V.bet !== 'FL') this.minRaise = raiseSize; this.seats.forEach((o) => { if (o && o !== s) o.acted = false; }); }
      this.currentBet = to; this.raises++;
      s.lastAction = s.stack === 0 ? 'ALL-IN' : (wasBet ? 'RAISE' : 'BET');
      if (s.stack === 0) s.allIn = true;
    } else return false;
    s.acted = true;
    this.advance();
    return true;
  }
  advance() {
    if (this.live().length === 1) { this.finish(); return; }
    const pending = (s) => s && s.inHand && !s.allIn && (!s.acted || s.bet < this.currentBet);
    const nxt = this.nextIdx(this.toAct, (s) => pending(s));
    if (nxt >= 0) this.setTurn(nxt); else this.endRound();
  }
  firstToAct() {
    if (this.V.stud) {
      let bestI = -1, bestS = null;
      this.seats.forEach((s, i) => { if (!s || !s.inHand || s.allIn) return; const sc = upScore(s.up); if (!bestS || H.cmp(sc, bestS) > 0) { bestS = sc; bestI = i; } });
      return bestI;
    }
    return this.nextIdx(this.dealer, (s) => s.inHand && !s.allIn);
  }
  endRound() {
    clearTimeout(this.turnTimer);
    this.seats.forEach((s) => { if (s) { s.bet = 0; s.acted = false; if (s.inHand && !s.allIn && s.lastAction !== 'FOLD') s.lastAction = ''; } });
    this.currentBet = 0; this.minRaise = this.bb; this.raises = 0;
    this.street++;
    const next = this.V.streets[this.street];
    if (!next) { this.state = 'showdown'; this.finish(); return; }
    this.state = next;
    if (this.V.stud) {
      this.seats.forEach((s) => { if (s && s.inHand) { if (next === 'river') s.hole.push(this.draw1()); else s.up.push(this.draw1()); } });
    } else if (next === 'flop') { this.draw1(); this.board.push(this.draw1(), this.draw1(), this.draw1()); }
    else if (next === 'turn' || next === 'river') { this.draw1(); this.board.push(this.draw1()); }
    if (next === 'draw') {
      this.seats.forEach((s) => { if (s) s.acted = false; });
      this.setTurn(this.nextIdx(this.dealer, (s) => s.inHand)); return;
    }
    const canAct = this.seats.filter((s) => s && s.inHand && !s.allIn).length;
    if (canAct < 2) { this.toAct = -1; this.changed(); this.turnTimer = setTimeout(() => this.endRound(), 1100); return; }
    this.setTurn(this.firstToAct());
  }
  scoreOf(s) {
    const v = this.variant;
    if (v === 'omaha' || v === 'omahahl') return H.omahaBest(s.hole, this.board);
    if (v === 'draw5') return H.eval5(s.hole);
    if (v === 'stud7') return H.best([...s.hole, ...s.up]);
    return H.best([...s.hole, ...this.board], this.V.short);
  }
  finish() {
    clearTimeout(this.turnTimer);
    this.toAct = -1;
    const all = this.seats.map((s, i) => ({ s, i })).filter((x) => x.s && x.s.total > 0);
    const live = all.filter((x) => x.s.inHand);
    const winners = {}; const wHands = {};
    const totalPot = all.reduce((t, x) => t + x.s.total, 0);
    const sawFlop = this.V.stud || this.V.draw ? this.street >= 1 : this.board.length >= 3;
    let rake = !this.sng && sawFlop ? Math.min(Math.floor(totalPot * 0.05), this.bb * 3) : 0;
    this.lastRake = rake;
    const give = (x, g, label) => { x.s.stack += g; winners[x.i] = (winners[x.i] || 0) + g; if (label) wHands[x.i] = wHands[x.i] ? (wHands[x.i].includes(label) ? wHands[x.i] : wHands[x.i] + ' / ' + label) : label; };
    if (live.length === 1) {
      give(live[0], totalPot - rake, '');
    } else {
      if (!this.V.stud && !this.V.draw) while (this.board.length < 5) this.board.push(this.draw1());
      if (this.V.stud) live.forEach((x) => { while (x.s.up.length < 4) x.s.up.push(this.draw1()); while (x.s.hole.length < 3) x.s.hole.push(this.draw1()); });
      live.forEach((x) => { x.s.best = this.scoreOf(x.s); x.s.shown = true; if (this.V.hilo) x.s.low = H.omahaLow(x.s.hole, this.board); });
      const levels = [...new Set(all.map((x) => x.s.total))].sort((a, b) => a - b);
      const pots = []; let prev = 0;
      for (const L of levels) {
        const amt = all.reduce((t, x) => t + Math.min(x.s.total, L) - Math.min(x.s.total, prev), 0);
        const elig = live.filter((x) => x.s.total >= L);
        if (amt) {
          if (!elig.length) { if (pots.length) pots[pots.length - 1].amt += amt; }
          else { const key = elig.map((x) => x.i).join(','); if (pots.length && pots[pots.length - 1].key === key) pots[pots.length - 1].amt += amt; else pots.push({ amt, elig, key }); }
        }
        prev = L;
      }
      for (const p of pots) { const take = Math.min(rake, p.amt); p.amt -= take; rake -= take; if (!rake) break; }
      const order = (a, b) => ((a.i - this.dealer + this.maxSeats) % this.maxSeats) - ((b.i - this.dealer + this.maxSeats) % this.maxSeats);
      const split = (amt, ws, label) => { ws.sort(order); const share = Math.floor(amt / ws.length); let rem = amt - share * ws.length; ws.forEach((x) => { const g = share + (rem > 0 ? 1 : 0); if (rem > 0) rem--; give(x, g, label(x)); }); };
      for (const p of pots) {
        let top = null; let hi = [];
        p.elig.forEach((x) => { const c = top ? H.cmp(x.s.best, top) : 1; if (c > 0) { top = x.s.best; hi = [x]; } else if (c === 0) hi.push(x); });
        if (this.V.hilo) {
          let lo = null; let lows = [];
          p.elig.forEach((x) => { if (!x.s.low) return; const c = lo ? H.cmpLow(x.s.low, lo) : -1; if (c < 0) { lo = x.s.low; lows = [x]; } else if (c === 0) lows.push(x); });
          if (lows.length) { const hiAmt = Math.ceil(p.amt / 2); split(hiAmt, hi, (x) => H.handName(x.s.best)); split(p.amt - hiAmt, lows, (x) => H.lowName(x.s.low)); continue; }
        }
        split(p.amt, hi, (x) => H.handName(x.s.best, this.V.short));
      }
    }
    this.lastWinners = Object.entries(winners).map(([i, amount]) => ({ seat: +i, name: this.seats[i].name, amount, hand: wHands[i] || '' }));
    this.lastWinners.forEach((w) => this.say(`${w.name} wins ${w.amount}${w.hand ? ' with ' + w.hand : ''}`));
    this.state = 'showdown';
    this.hooks.onHandEnd && this.hooks.onHandEnd(this, winners, this.lastRake);
    const liveCount = live.length;
    if (this.sng) {
      // le eliminazioni avvengono dopo lo showdown, così le carte restano visibili per qualche secondo
      clearTimeout(this.timer);
      this.changed();
      this.timer = setTimeout(() => { this.timer = null; this.sngAfterHand(); this.changed(); if (this.state !== 'finished') { this.state = 'waiting'; this.startHand(); } }, liveCount === 1 ? 2500 : 5000);
      return;
    }
    this.changed();
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { this.timer = null; this.state = 'waiting'; this.startHand(); }, liveCount === 1 ? 2500 : 5000);
  }
  sngAfterHand() {
    const busted = this.seats.map((s, i) => ({ s, i })).filter((x) => x.s && x.s.stack <= 0);
    const remaining = this.seats.filter((s) => s && s.stack > 0).length;
    busted.sort((a, b) => a.s.total - b.s.total);
    busted.forEach((x, k) => {
      const place = remaining + busted.length - k;
      this.sng.places.push({ place, name: x.s.name, userId: x.s.userId, bot: x.s.bot });
      this.say(`${x.s.name} finishes #${place}`);
      this.seats[x.i] = null;
      if (!x.s.bot && this.hooks.sngBust) this.hooks.sngBust(this, x.s.userId, place);
    });
    if (remaining <= 1) {
      const w = this.seats.find((s) => s && s.stack > 0);
      if (w) this.sng.places.push({ place: 1, name: w.name, userId: w.userId, bot: w.bot });
      this.sng.places.sort((a, b) => a.place - b.place);
      this.state = 'finished'; this.toAct = -1;
      this.hooks.sngEnd && this.hooks.sngEnd(this);
    }
  }

  // ───── bot ─────
  strength(s) {
    const v = this.variant;
    const cat = (sc) => [0.15, 0.42, 0.62, 0.74, 0.8, 0.85, 0.92, 0.97, 1][sc[0]] + (sc[1] || 0) / 14 * 0.08;
    if (v === 'draw5') return Math.min(1, cat(H.eval5(s.hole)) + 0.05);
    if (v === 'stud7') {
      const cards = [...s.hole, ...s.up];
      if (cards.length >= 5) return Math.min(1, cat(H.best(cards)));
      const r = cards.map(H.rv); const pair = new Set(r).size < r.length; const suited = new Set(cards.map((c) => c[1])).size === 1;
      return (pair ? 0.62 : 0.25) + Math.max(...r) / 60 + (suited ? 0.08 : 0);
    }
    if (this.board.length >= 3) {
      let b = cat(this.scoreOf(s));
      if (v === 'omaha' || v === 'omahahl') b -= 0.1;
      if (v === 'omahahl' && this.board.length === 5 && H.omahaLow(s.hole, this.board)) b += 0.12;
      return Math.min(1, b);
    }
    let top = 0;
    for (const [a0, b0] of H.combos(s.hole, 2)) {
      const [a, b] = [H.rv(a0), H.rv(b0)].sort((x, y) => y - x);
      let sc = a === b ? 0.5 + a / 28 : (a + b) / 28;
      if (a0[1] === b0[1]) sc += 0.06; if (a - b === 1) sc += 0.04;
      top = Math.max(top, sc);
    }
    if (s.hole.length === 4) top -= 0.06;
    return Math.min(1, top);
  }
  botDiscards(s) {
    const r = s.hole.map(H.rv); const cnt = {}; r.forEach((x) => { cnt[x] = (cnt[x] || 0) + 1; });
    const sc = H.eval5(s.hole);
    if (sc[0] >= 4) return [];
    if (sc[0] >= 1) return s.hole.map((c, i) => (cnt[H.rv(c)] >= 2 ? -1 : i)).filter((i) => i >= 0);
    const suits = {}; s.hole.forEach((c) => { suits[c[1]] = (suits[c[1]] || 0) + 1; });
    const fs = Object.keys(suits).find((k) => suits[k] === 4);
    if (fs) return s.hole.map((c, i) => (c[1] === fs ? -1 : i)).filter((i) => i >= 0);
    const order = s.hole.map((c, i) => [H.rv(c), i]).sort((a, b) => b[0] - a[0]);
    const keep = order[0][0] >= 13 ? [order[0][1]] : [];
    return s.hole.map((c, i) => i).filter((i) => !keep.includes(i));
  }
  botAct(i) {
    if (this.toAct !== i) return;
    const s = this.seats[i];
    if (this.state === 'draw') return this.doDraw(i, this.botDiscards(s));
    const L = this.legal(i);
    const st = this.strength(s) + (Math.random() - 0.5) * 0.18;
    const pot = this.potTotal();
    const priceRatio = L.toCall / Math.max(1, pot + L.toCall);
    const sizeTo = (f) => this.currentBet + Math.max(this.minRaise, Math.round(pot * f));
    const heated = this.raises >= 2 || (this.V.bet !== 'FL' && this.currentBet > this.bb * 6);
    if (heated && st < 0.9) { if (st > 0.55 || priceRatio < 0.2) return this.apply(i, L.canCheck ? 'check' : 'call'); return this.apply(i, L.canCheck ? 'check' : 'fold'); }
    if (st > 0.82 && L.canRaise && Math.random() < 0.6) return this.apply(i, 'raise', sizeTo(0.4 + Math.random() * 0.4));
    if (st > 0.62) {
      if (L.canRaise && Math.random() < 0.15) return this.apply(i, 'raise', sizeTo(0.5));
      return this.apply(i, L.canCheck ? 'check' : 'call');
    }
    if (L.canCheck) { if (Math.random() < 0.06 && L.canRaise) return this.apply(i, 'raise', sizeTo(0.6)); return this.apply(i, 'check'); }
    if (st > 0.38 && priceRatio < 0.3) return this.apply(i, 'call');
    if (priceRatio < 0.12 && Math.random() < 0.6) return this.apply(i, 'call');
    return this.apply(i, 'fold');
  }

  // ───── viste ─────
  pot() { return this.potTotal(); }
  myHandName(s) {
    let sc = null;
    if (this.variant === 'draw5') sc = H.eval5(s.hole);
    else if (this.variant === 'stud7') { const c = [...s.hole, ...s.up]; sc = c.length >= 5 ? H.best(c) : null; if (!sc && new Set(c.map(H.rv)).size < c.length) return 'Pair'; }
    else if (this.variant === 'omaha' || this.variant === 'omahahl') sc = H.omahaBest(s.hole, this.board);
    else if (this.board.length) sc = H.best([...s.hole, ...this.board], this.V.short);
    let n = sc ? H.handName(sc, this.V.short) : '';
    if (this.V.hilo && this.board.length === 5) { const lo = H.omahaLow(s.hole, this.board); if (lo) n += ' · ' + H.lowName(lo); }
    return n;
  }
  view(forUserId, seeAll) {
    const me = this.seatOf(forUserId);
    const showdown = this.state === 'showdown' || this.state === 'finished';
    return {
      id: this.id, code: this.code, name: this.name, currency: this.currency, variant: this.variant, game: this.game, limit: this.V.bet,
      sb: this.sb, bb: this.bb, ante: this.ante, maxSeats: this.maxSeats, minBuyIn: this.minBuyIn, maxBuyIn: this.maxBuyIn,
      isPrivate: this.isPrivate, premium: this.premium, state: this.state, street: this.V.streets[this.street] || '', handNo: this.handNo,
      board: this.board, pot: this.pot(), dealer: this.dealer, toAct: this.toAct, deadline: this.deadline, now: Date.now(), mySeat: me,
      winners: this.lastWinners, seeAll: !!seeAll, chat: this.chat.slice(-25), log: this.log.slice(-8),
      sng: this.sng ? { buyIn: this.sng.buyIn, currency: this.sng.currency, level: this.sng.level + 1, levels: this.sng.levels.length, startAt: this.sng.startAt, entrants: this.sng.entrants || this.seated().length, maxPlayers: this.maxSeats, prizes: this.sng.prizes.map((p) => Math.round((this.sng.prizePool || this.sng.buyIn * this.maxSeats) * p)), places: this.sng.places.map((p) => ({ place: p.place, name: p.name, bot: p.bot })), nextLevelIn: this.sng.handsPerLevel - (this.handNo % this.sng.handsPerLevel), startChips: this.sng.startChips } : null,
      seats: this.seats.map((s, i) => s && ({
        name: s.name, bot: s.bot, stack: s.stack, bet: s.bet, inHand: s.inHand, allIn: s.allIn, lastAction: s.lastAction, sittingOut: s.sittingOut, avatar: s.avatar,
        hole: i === me || seeAll || (s.shown && showdown) ? s.hole : s.hole.map(() => '??'),
        up: s.up, peek: !!seeAll && i !== me, drew: s.drew,
        hand: s.best && showdown ? H.handName(s.best, this.V.short) + (s.low ? ' · ' + H.lowName(s.low) : '') : '',
      })),
      legal: me >= 0 && this.toAct === me ? this.legal(me) : null,
      myHand: me >= 0 && (this.seats[me].hole.length || this.seats[me].up.length) ? this.myHandName(this.seats[me]) : '',
    };
  }
  summary() {
    return { id: this.id, name: this.name, currency: this.currency, variant: this.variant, game: this.game, limit: this.V.bet, sb: this.sb, bb: this.bb, seats: this.seated().length, maxSeats: this.maxSeats, humans: this.humans().length, premium: this.premium, minBalance: this.minBalance, tier: this.tier, minBuyIn: this.minBuyIn, maxBuyIn: this.maxBuyIn, avgPot: this.avgPot || this.bb * 8 };
  }
  destroy() { clearTimeout(this.timer); clearTimeout(this.turnTimer); clearTimeout(this.sngTimer); }
}

// punteggio delle carte scoperte (Stud): coppie/tris prima, poi carte alte
function upScore(up) {
  const r = up.map(H.rv).sort((a, b) => b - a); const cnt = {}; r.forEach((x) => { cnt[x] = (cnt[x] || 0) + 1; });
  const g = Object.entries(cnt).map(([k, v]) => [v, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  return [g[0][0], ...g.map((x) => x[1])];
}

module.exports = { Table, VARIANTS, avatarFor, H };
