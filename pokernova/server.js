// PokerNova — account, wallet (demo sweepstakes), tavoli in tempo reale (WebSocket) e pannello admin.
// Montato dentro il sito HackWork: app web su /pokernova, API su /pokernova/api, admin su /pokernova/admin.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const { Table, avatarFor } = require('./engine');

// Pacchetti Gold Coins (DEMO: nessun pagamento reale, i coin vengono accreditati subito)
const PACKS = {
  starter: { usd: 4.99, gc: 10000, sc: 500 },
  best: { usd: 19.99, gc: 40000, sc: 2000 },
  popular: { usd: 49.99, gc: 100000, sc: 5000 },
  value: { usd: 99.99, gc: 200000, sc: 10000 },
  high: { usd: 249.99, gc: 500000, sc: 25000 },
};
const SIGNUP = { gc: 50000, sc: 500 };      // 50.000 GC + 5 SC
const REFERRAL_SC = 1000;                     // 10 SC a testa
const MIN_REDEEM_SC = 5000;                   // 50 SC
const RAKE = { pct: 0.05, capBB: 3 };         // rake del 5% (max 3 big blind) se si vede il flop

module.exports = function attach(app, server, { dataDir, requireAdmin, express }) {
  const FILE = path.join(dataDir, 'pokernova.json');
  let db = { users: {}, tokens: {}, redemptions: [], purchases: [], house: { rakeGC: 0, rakeSC: 0, hands: 0 } };
  try { db = Object.assign(db, JSON.parse(fs.readFileSync(FILE, 'utf8'))); } catch (e) { /* primo avvio */ }
  // Al riavvio i coin rimasti sui tavoli tornano nei wallet
  Object.values(db.users).forEach((u) => { if (u.inPlay && u.inPlay.amount > 0) { credit(u, u.inPlay.currency, u.inPlay.amount, 'Table refund (server restart)'); } u.inPlay = null; });
  let saveT = null;
  function save() { clearTimeout(saveT); saveT = setTimeout(() => { fs.mkdirSync(dataDir, { recursive: true }); fs.writeFileSync(FILE + '.tmp', JSON.stringify(db)); fs.renameSync(FILE + '.tmp', FILE); }, 400); }

  const hash = (pw, salt) => crypto.scryptSync(String(pw), salt, 32).toString('hex');
  const pub = (u) => ({ id: u.id, username: u.username, gc: u.gc, sc: u.sc, refCode: u.refCode, firstPurchaseDone: !!u.firstPurchaseDone, seeAll: !!u.seeAll, avatar: u.avatar, lang: u.lang || 'en', txs: (u.txs || []).slice(-30).reverse(), stats: u.stats || { hands: 0, net: { GC: 0, SC: 0 } }, vip: vipTier(u), redemptions: db.redemptions.filter((r) => r.userId === u.id).slice(-10).reverse() });
  function vipTier(u) { const p = (u.spentUsd || 0); return p >= 500 ? 'DIAMOND' : p >= 150 ? 'PLATINUM' : p >= 20 ? 'GOLD' : 'SILVER'; }
  function tx(u, title, gc, sc) { u.txs = u.txs || []; u.txs.push({ at: Date.now(), title, gc: gc || 0, sc: sc || 0 }); if (u.txs.length > 80) u.txs.shift(); }
  function credit(u, cur, amt, title) { if (cur === 'GC') u.gc += amt; else u.sc += amt; tx(u, title, cur === 'GC' ? amt : 0, cur === 'SC' ? amt : 0); }
  function userFromReq(req) { const t = (req.headers.authorization || '').replace(/^Bearer /, ''); const id = db.tokens[t]; const u = id && db.users[id]; return u && !u.disabled ? u : null; }
  function newToken(u) { const t = crypto.randomBytes(24).toString('hex'); db.tokens[t] = u.id; return t; }

  // ─── App web (mobile-first, installabile) ───
  const PUB = path.join(__dirname, '..', 'public', 'pokernova');
  app.get('/pokernova', (req, res) => res.sendFile(path.join(PUB, 'index.html')));
  app.get('/pokernova/sw.js', (req, res) => { res.setHeader('Service-Worker-Allowed', '/pokernova'); res.setHeader('Cache-Control', 'no-cache'); res.sendFile(path.join(__dirname, 'sw.js')); });

  // ─── API giocatori ───
  const api = express.Router();
  api.post('/register', (req, res) => {
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');
    if (!/^[\w.\-]{3,16}$/.test(username)) return res.status(400).json({ error: 'username' });
    if (password.length < 4) return res.status(400).json({ error: 'password' });
    if (Object.values(db.users).some((u) => u.username.toLowerCase() === username.toLowerCase())) return res.status(409).json({ error: 'taken' });
    const salt = crypto.randomBytes(12).toString('hex');
    const u = { id: crypto.randomUUID(), username, salt, pass: hash(password, salt), gc: 0, sc: 0, createdAt: Date.now(), lastSeen: Date.now(), refCode: 'NOVA-' + username.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10), avatar: avatarFor(username), lang: ['en', 'es', 'it'].includes(req.body.lang) ? req.body.lang : 'en', stats: { hands: 0, net: { GC: 0, SC: 0 } }, spentUsd: 0 };
    credit(u, 'GC', SIGNUP.gc, 'Welcome bonus'); credit(u, 'SC', SIGNUP.sc, 'Welcome bonus');
    const ref = String(req.body.ref || '').trim().toUpperCase();
    const referrer = ref && Object.values(db.users).find((x) => x.refCode === ref);
    if (referrer) { u.referredBy = referrer.id; credit(u, 'SC', REFERRAL_SC, 'Referral bonus · invited by ' + referrer.username); credit(referrer, 'SC', REFERRAL_SC, 'Referral bonus · ' + username + ' joined'); referrer.referrals = (referrer.referrals || 0) + 1; }
    db.users[u.id] = u; const token = newToken(u); save();
    res.json({ token, user: pub(u) });
  });
  api.post('/login', (req, res) => {
    const name = String(req.body.username || '').trim().toLowerCase();
    const u = Object.values(db.users).find((x) => x.username.toLowerCase() === name);
    if (!u || u.pass !== hash(req.body.password || '', u.salt)) return res.status(401).json({ error: 'login' });
    if (u.disabled) return res.status(403).json({ error: 'disabled' });
    u.lastSeen = Date.now(); const token = newToken(u); save();
    res.json({ token, user: pub(u) });
  });
  api.get('/me', (req, res) => { const u = userFromReq(req); if (!u) return res.status(401).json({ error: 'auth' }); u.lastSeen = Date.now(); res.json({ user: pub(u), packs: PACKS, minRedeem: MIN_REDEEM_SC }); });
  api.post('/lang', (req, res) => { const u = userFromReq(req); if (!u) return res.status(401).end(); if (['en', 'es', 'it'].includes(req.body.lang)) u.lang = req.body.lang; save(); res.json({ ok: true }); });
  api.post('/buy', (req, res) => {
    const u = userFromReq(req); if (!u) return res.status(401).json({ error: 'auth' });
    const p = PACKS[req.body.pack]; if (!p) return res.status(400).json({ error: 'pack' });
    const mult = u.firstPurchaseDone ? 1 : 2;
    u.gc += p.gc * mult; u.sc += p.sc * mult; u.firstPurchaseDone = true; u.spentUsd = +((u.spentUsd || 0) + p.usd).toFixed(2);
    tx(u, `Purchased ${(p.gc * mult).toLocaleString('en-US')} GC${mult === 2 ? ' (first purchase +100%)' : ''} · $${p.usd} DEMO`, p.gc * mult, p.sc * mult);
    db.purchases.push({ at: Date.now(), userId: u.id, username: u.username, pack: req.body.pack, usd: p.usd, gc: p.gc * mult, sc: p.sc * mult, bonus: mult === 2 });
    save(); res.json({ user: pub(u), doubled: mult === 2 });
  });
  api.post('/redeem', (req, res) => {
    const u = userFromReq(req); if (!u) return res.status(401).json({ error: 'auth' });
    const amt = Math.round(Number(req.body.amount) * 100);
    if (!(amt >= MIN_REDEEM_SC)) return res.status(400).json({ error: 'min' });
    if (amt > u.sc) return res.status(400).json({ error: 'balance' });
    u.sc -= amt; tx(u, 'Prize redemption requested · ' + (req.body.method || 'ACH'), 0, -amt);
    db.redemptions.push({ id: crypto.randomBytes(5).toString('hex'), at: Date.now(), userId: u.id, username: u.username, sc: amt, method: String(req.body.method || 'ACH').slice(0, 40), status: 'pending' });
    save(); res.json({ user: pub(u) });
  });
  app.use('/pokernova/api', api);

  // ─── Tavoli ───
  const tables = new Map();
  const watchers = new Map(); // tableId -> Set(ws)
  const hooks = {
    onChange: (t) => scheduleBroadcast(t),
    cashOut: (userId, amount, currency) => { const u = db.users[userId]; if (!u) return; u.inPlay = null; if (amount > 0) credit(u, currency, amount, 'Cashed out · ' + tableName(userId)); save(); pushMe(userId); },
    onHandEnd: (t, winners, rake) => {
      db.house.hands++;
      if (rake) { if (t.currency === 'GC') db.house.rakeGC += rake; else db.house.rakeSC += rake; }
      t.seats.forEach((s, i) => {
        if (!s || s.bot) return; const u = db.users[s.userId]; if (!u) return;
        u.stats = u.stats || { hands: 0, net: { GC: 0, SC: 0 } }; u.stats.hands++;
        u.stats.net[t.currency] = (u.stats.net[t.currency] || 0) + (winners[i] || 0) - s.total;
        u.inPlay = { currency: t.currency, amount: s.stack };
      });
      t.handsPlayed = (t.handsPlayed || 0) + 1; t.potSum = (t.potSum || 0) + t.pot(); t.avgPot = Math.round(t.potSum / t.handsPlayed);
      save();
    },
  };
  const lastTable = {};
  function tableName(userId) { return lastTable[userId] || 'table'; }
  function addTable(o) { const t = new Table(o, hooks); tables.set(t.id, t); return t; }
  [
    { id: 'vegas', name: 'Vegas Nights', currency: 'GC', sb: 500, bb: 1000, maxSeats: 9, bots: 5, minBuyIn: 20000, maxBuyIn: 100000 },
    { id: 'miami', name: 'Miami Heads-Up', currency: 'GC', sb: 1000, bb: 2000, maxSeats: 2, bots: 1, minBuyIn: 40000, maxBuyIn: 200000 },
    { id: 'manhattan', name: 'Manhattan', currency: 'SC', sb: 25, bb: 50, maxSeats: 6, bots: 4, minBuyIn: 1000, maxBuyIn: 5000 },
    { id: 'austin', name: 'Austin Micro', currency: 'SC', sb: 5, bb: 10, maxSeats: 9, bots: 5, minBuyIn: 200, maxBuyIn: 1000 },
    { id: 'chicago', name: 'Chicago Fast', currency: 'GC', sb: 100, bb: 200, maxSeats: 6, bots: 4, minBuyIn: 4000, maxBuyIn: 20000 },
    { id: 'bellagio', name: 'Bellagio Suite', currency: 'SC', sb: 250, bb: 500, maxSeats: 6, bots: 3, minBuyIn: 10000, maxBuyIn: 50000, premium: true, minBalance: 10000, tier: 'GOLD' },
    { id: 'fifth', name: 'Fifth Avenue', currency: 'GC', sb: 10000, bb: 20000, maxSeats: 6, bots: 3, minBuyIn: 400000, maxBuyIn: 2000000, premium: true, minBalance: 400000, tier: 'PLATINUM' },
    { id: 'diamond', name: 'Diamond High Roller', currency: 'SC', sb: 1000, bb: 2000, maxSeats: 2, bots: 1, minBuyIn: 40000, maxBuyIn: 200000, premium: true, minBalance: 40000, tier: 'DIAMOND' },
  ].forEach(addTable);

  const bcastT = new Map();
  function scheduleBroadcast(t) { if (bcastT.has(t.id)) return; bcastT.set(t.id, setTimeout(() => { bcastT.delete(t.id); broadcast(t); }, 40)); }
  function broadcast(t) { const set = watchers.get(t.id); if (!set) return; set.forEach((ws) => send(ws, { type: 'table', table: t.view(ws.user && ws.user.id, ws.user && ws.user.seeAll) })); }
  function send(ws, m) { if (ws.readyState === 1) ws.send(JSON.stringify(m)); }
  function lobby() { return [...tables.values()].filter((t) => !t.isPrivate).map((t) => t.summary()); }
  const sockets = new Set();
  function pushMe(userId) { sockets.forEach((ws) => { if (ws.user && ws.user.id === userId) send(ws, { type: 'me', user: pub(ws.user) }); }); }
  setInterval(() => { const L = lobby(); sockets.forEach((ws) => { if (ws.user && !ws.tableId) send(ws, { type: 'lobby', tables: L }); }); }, 3000);
  // pulizia tavoli privati abbandonati e giocatori disconnessi
  setInterval(() => {
    tables.forEach((t) => {
      t.seats.forEach((s, i) => { if (s && !s.bot && !s.connected && Date.now() - (s.discAt || 0) > 180000 && t.state !== 'preflop' && t.state !== 'flop' && t.state !== 'turn' && t.state !== 'river') t.removeSeat(i); });
      if (t.isPrivate && !t.humans().length && Date.now() - t.lastHuman > 600000) { t.destroy(); tables.delete(t.id); }
      if (t.humans().length) t.lastHuman = Date.now();
    });
  }, 15000);

  function makeCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c; do { c = Array.from({ length: 4 }, () => A[crypto.randomInt(A.length)]).join(''); } while (tables.has('p-' + c)); return c; }
  function seatUser(ws, t, buyIn, seat) {
    const u = ws.user; const cur = t.currency; const bal = cur === 'GC' ? u.gc : u.sc;
    if (t.seatOf(u.id) >= 0) return watch(ws, t);
    if (t.premium && bal < t.minBalance) return send(ws, { type: 'error', error: 'premium_locked' });
    let amt = Math.round(Number(buyIn) || t.maxBuyIn);
    amt = Math.min(Math.max(amt, t.minBuyIn), t.maxBuyIn, bal);
    if (amt < t.minBuyIn) return send(ws, { type: 'error', error: 'insufficient', need: t.minBuyIn, currency: cur });
    // un giocatore siede a un tavolo per volta
    tables.forEach((o) => { if (o !== t && o.seatOf(u.id) >= 0) o.leave(u.id); });
    const r = t.sit(u, amt, seat);
    if (!r.ok) return send(ws, { type: 'error', error: r.error });
    if (cur === 'GC') u.gc -= amt; else u.sc -= amt;
    tx(u, 'Buy-in · ' + t.name, cur === 'GC' ? -amt : 0, cur === 'SC' ? -amt : 0);
    u.inPlay = { currency: cur, amount: amt }; lastTable[u.id] = t.name; save();
    send(ws, { type: 'me', user: pub(u) });
    watch(ws, t);
  }
  function watch(ws, t) {
    unwatch(ws); ws.tableId = t.id; if (!watchers.has(t.id)) watchers.set(t.id, new Set()); watchers.get(t.id).add(ws);
    const i = t.seatOf(ws.user.id); if (i >= 0) { t.seats[i].connected = true; t.seats[i].discAt = 0; }
    send(ws, { type: 'table', table: t.view(ws.user.id, ws.user.seeAll) });
  }
  function unwatch(ws) { if (ws.tableId && watchers.has(ws.tableId)) watchers.get(ws.tableId).delete(ws); ws.tableId = null; }

  const wss = new WebSocketServer({ noServer: true });
  server.on('upgrade', (req, socket, head) => {
    if (!req.url.startsWith('/pokernova/ws')) return socket.destroy();
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
  });
  wss.on('connection', (ws) => {
    sockets.add(ws); ws.isAlive = true; ws.on('pong', () => { ws.isAlive = true; });
    ws.on('message', (raw) => {
      let m; try { m = JSON.parse(raw); } catch (e) { return; }
      if (m.type === 'auth') {
        const id = db.tokens[m.token]; const u = id && db.users[id];
        if (!u || u.disabled) return send(ws, { type: 'auth', ok: false });
        ws.user = u; u.lastSeen = Date.now();
        send(ws, { type: 'auth', ok: true, user: pub(u) });
        send(ws, { type: 'lobby', tables: lobby() });
        const seated = [...tables.values()].find((t) => t.seatOf(u.id) >= 0);
        if (seated) watch(ws, seated);
        return;
      }
      if (!ws.user) return;
      const u = ws.user; const t = ws.tableId && tables.get(ws.tableId);
      switch (m.type) {
        case 'join': { const tt = tables.get(m.tableId) || tables.get('p-' + String(m.code || '').toUpperCase()); if (!tt) return send(ws, { type: 'error', error: 'not_found' }); if (m.watch) return watch(ws, tt); return seatUser(ws, tt, m.buyIn, m.seat); }
        case 'sit': if (t) seatUser(ws, t, m.buyIn, m.seat); break;
        case 'leave': if (t) { t.leave(u.id); unwatch(ws); send(ws, { type: 'left' }); send(ws, { type: 'lobby', tables: lobby() }); } break;
        case 'act': if (t) t.act(u.id, m.action, m.amount); break;
        case 'sitout': if (t) t.setSitOut(u.id, !!m.value); break;
        case 'rebuy': if (t) { const cur = t.currency; const bal = cur === 'GC' ? u.gc : u.sc; const amt = Math.min(bal, t.maxBuyIn); if (amt < t.minBuyIn) return send(ws, { type: 'error', error: 'insufficient', need: t.minBuyIn, currency: cur }); if (t.rebuy(u.id, amt)) { if (cur === 'GC') u.gc -= amt; else u.sc -= amt; tx(u, 'Rebuy · ' + t.name, cur === 'GC' ? -amt : 0, cur === 'SC' ? -amt : 0); save(); send(ws, { type: 'me', user: pub(u) }); } } break;
        case 'chat': if (t && String(m.text || '').trim()) t.addChat(u.username, String(m.text).trim()); break;
        case 'create': {
          const cur = m.currency === 'SC' ? 'SC' : 'GC';
          const stakes = cur === 'GC' ? [[100, 200], [500, 1000], [1000, 2000], [5000, 10000]] : [[5, 10], [25, 50], [50, 100], [250, 500]];
          const [sb, bb] = stakes[Math.max(0, Math.min(3, m.stakes | 0))];
          const seats = [2, 6, 9].includes(m.seats) ? m.seats : 6;
          const code = makeCode();
          const nt = addTable({ id: 'p-' + code, code, name: String(m.name || (u.username + "'s table")).slice(0, 28), currency: cur, sb, bb, maxSeats: seats, bots: m.solo ? seats - 1 : (m.bots ? Math.max(0, seats - 2) : 0), minBuyIn: bb * 20, maxBuyIn: bb * 100, isPrivate: true, owner: u.id });
          send(ws, { type: 'created', code, tableId: nt.id });
          seatUser(ws, nt, m.buyIn);
          break;
        }
        case 'lobby': unwatch(ws); send(ws, { type: 'lobby', tables: lobby() }); break;
      }
    });
    ws.on('close', () => {
      sockets.delete(ws);
      if (ws.user && ws.tableId) { const t = tables.get(ws.tableId); const i = t ? t.seatOf(ws.user.id) : -1; const still = [...sockets].some((o) => o.user && o.user.id === ws.user.id); if (i >= 0 && !still) { t.seats[i].connected = false; t.seats[i].discAt = Date.now(); } }
      unwatch(ws);
    });
  });
  setInterval(() => { wss.clients.forEach((ws) => { if (!ws.isAlive) return ws.terminate(); ws.isAlive = false; ws.ping(); }); }, 30000);

  // ─── Pannello admin (stessa password dell'area riservata del sito) ───
  app.get('/pokernova/admin', requireAdmin, (req, res) => res.sendFile(path.join(__dirname, 'admin.html')));
  app.get('/pokernova/admin/api/state', requireAdmin, (req, res) => {
    const users = Object.values(db.users).map((u) => ({ id: u.id, username: u.username, gc: u.gc, sc: u.sc, inPlay: u.inPlay, createdAt: u.createdAt, lastSeen: u.lastSeen, spentUsd: u.spentUsd || 0, vip: vipTier(u), stats: u.stats, seeAll: !!u.seeAll, disabled: !!u.disabled, referrals: u.referrals || 0, referredBy: u.referredBy ? (db.users[u.referredBy] || {}).username : null, online: [...sockets].some((s) => s.user && s.user.id === u.id), txs: (u.txs || []).slice(-15).reverse() }));
    const sum = (k) => users.reduce((t, u) => t + u[k], 0);
    const inPlay = { GC: 0, SC: 0 }; tables.forEach((t) => t.seats.forEach((s) => { if (s && !s.bot) inPlay[t.currency] += s.stack + s.total; }));
    res.json({
      totals: {
        users: users.length, online: users.filter((u) => u.online).length, gcWallets: sum('gc'), scWallets: sum('sc'), inPlay,
        purchasesUsd: +db.purchases.reduce((t, p) => t + p.usd, 0).toFixed(2), purchases: db.purchases.length,
        redeemPending: db.redemptions.filter((r) => r.status === 'pending').reduce((t, r) => t + r.sc, 0),
        redeemPaid: db.redemptions.filter((r) => r.status === 'paid').reduce((t, r) => t + r.sc, 0),
        rakeGC: db.house.rakeGC, rakeSC: db.house.rakeSC, hands: db.house.hands,
      },
      users, redemptions: db.redemptions.slice().reverse(), purchases: db.purchases.slice(-50).reverse(),
      tables: [...tables.values()].map((t) => Object.assign(t.summary(), { state: t.state, code: t.code, isPrivate: t.isPrivate, players: t.seated().map((s) => ({ name: s.name, bot: s.bot, stack: s.stack })), hands: t.handsPlayed || 0 })),
    });
  });
  app.post('/pokernova/admin/api/user/:id', requireAdmin, (req, res) => {
    const u = db.users[req.params.id]; if (!u) return res.status(404).json({ error: 'not_found' });
    const b = req.body || {};
    const dg = Math.round(Number(b.gcDelta) || 0), ds = Math.round((Number(b.scDelta) || 0) * 100);
    if (dg || ds) { u.gc = Math.max(0, u.gc + dg); u.sc = Math.max(0, u.sc + ds); tx(u, 'Adjustment by admin' + (b.note ? ' · ' + String(b.note).slice(0, 60) : ''), dg, ds); }
    if (typeof b.seeAll === 'boolean') { u.seeAll = b.seeAll; tables.forEach((t) => { if (t.seatOf(u.id) >= 0) broadcast(t); }); }
    if (typeof b.disabled === 'boolean') { u.disabled = b.disabled; if (u.disabled) { Object.keys(db.tokens).forEach((k) => { if (db.tokens[k] === u.id) delete db.tokens[k]; }); tables.forEach((t) => t.leave(u.id)); sockets.forEach((s) => { if (s.user && s.user.id === u.id) s.close(); }); } }
    if (b.password && String(b.password).length >= 4) { u.salt = crypto.randomBytes(12).toString('hex'); u.pass = hash(b.password, u.salt); }
    save(); pushMe(u.id); res.json({ ok: true });
  });
  app.post('/pokernova/admin/api/redemption/:id', requireAdmin, (req, res) => {
    const r = db.redemptions.find((x) => x.id === req.params.id); if (!r) return res.status(404).end();
    const st = req.body.status;
    if (r.status === 'pending' && st === 'paid') r.status = 'paid';
    else if (r.status === 'pending' && st === 'rejected') { r.status = 'rejected'; const u = db.users[r.userId]; if (u) { u.sc += r.sc; tx(u, 'Redemption rejected · refunded', 0, r.sc); pushMe(u.id); } }
    r.updatedAt = Date.now(); save(); res.json({ ok: true });
  });
  app.post('/pokernova/admin/api/bot-tables', requireAdmin, (req, res) => { res.json({ ok: true }); });

  return { tables, db, RAKE };
};
module.exports.RAKE = RAKE;
