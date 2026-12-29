// PokerNova — account, wallet (demo sweepstakes), tavoli in tempo reale (WebSocket) e pannello admin.
// Montato dentro il sito HackWork: app web su /pokernova, API su /pokernova/api, admin su /pokernova/admin.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const { Table, VARIANTS, avatarFor } = require('./engine');
const { Casino, GAMES } = require('./casino');

// Pacchetti Gold Coins (DEMO: nessun pagamento reale, i coin vengono accreditati subito)
const PACKS = {
  starter: { usd: 4.99, gc: 10000, sc: 500 },
  best: { usd: 19.99, gc: 40000, sc: 2000 },
  popular: { usd: 49.99, gc: 100000, sc: 5000 },
  value: { usd: 99.99, gc: 200000, sc: 10000 },
  high: { usd: 249.99, gc: 500000, sc: 25000 },
};
const SIGNUP = { gc: 50000, sc: 0 };        // 50.000 Fun Chips; le Cash Chips ($) si comprano
const DEPOSITS = [10, 25, 50, 100, 250, 500]; // importi rapidi in $ (1 Cash Chip = 1 $)
const MAX_BONUS = 500;                        // bonus primo deposito +100% fino a 500 $
const REFERRAL_SC = 1000;                     // 10 $ a testa
const MIN_REDEEM_SC = 2000;                   // prelievo minimo 20 $
const RAKE = { pct: 0.05, capBB: 3 };         // rake del 5% (max 3 big blind) se si vede il flop
// Sit & Go: 6 giocatori, 1.500 fiches, bui che salgono ogni 6 mani, premi 65% / 35%. Il banco garantisce il montepremi
// (i posti vuoti vengono riempiti da bot) e trattiene una fee del 10% sul buy-in.
const SNG_LEVELS = [[10, 20], [15, 30], [25, 50], [50, 100], [75, 150], [100, 200], [150, 300], [200, 400], [300, 600], [500, 1000], [750, 1500], [1000, 2000], [2000, 4000]];
const SNG_TEMPLATES = [
  { key: 'turbo-gc', name: 'Turbo Sit & Go', variant: 'holdem', currency: 'GC', buyIn: 5000 },
  { key: 'nova-gc', name: 'Nova Sit & Go', variant: 'holdem', currency: 'GC', buyIn: 25000 },
  { key: 'plo-gc', name: 'PLO Sit & Go', variant: 'omaha', currency: 'GC', buyIn: 10000 },
  { key: 'micro-sc', name: 'Micro Sit & Go', variant: 'holdem', currency: 'SC', buyIn: 100 },
  { key: 'gold-sc', name: 'Gold Sit & Go', variant: 'holdem', currency: 'SC', buyIn: 1000 },
  { key: 'short-sc', name: 'Short Deck Sit & Go', variant: 'shortdeck', currency: 'SC', buyIn: 500 },
];
const SNG_FEE = 0.1;
// Valuta dei soldi veri: euro per chi si iscrive dall'Italia, dollari per tutti gli altri (fissata all'iscrizione)
const MONEY = { USD: { sym: '$', code: 'usd' }, EUR: { sym: '€', code: 'eur' } };
const moneyOf = (u) => (u && u.money === 'EUR' ? 'EUR' : 'USD');
const symOf = (u) => MONEY[moneyOf(u)].sym;
// Sessione: dopo 60 minuti senza attività (o 24 ore in tutto) bisogna rimettere la password
const SESSION_IDLE = 60 * 60 * 1000, SESSION_MAX = 24 * 60 * 60 * 1000;
// tavoli cash e Sit & Go in euro: copie di quelli in dollari con nomi italiani
const EU_NAMES = { manhattan: 'Milano', austin: 'Torino Micro', bellagio: 'Sanremo Suite', 'plo-reno': 'Napoli PLO', 'short-sc': 'Venezia Short Deck', 'stud-sc': 'Palermo 7 Stud', 'draw-sc': 'Bari Draw', diamond: 'Diamante High Roller' };

module.exports = function attach(app, server, { dataDir, requireAdmin, express }) {
  const FILE = path.join(dataDir, 'pokernova.json');
  const DEFAULTS = () => ({ users: {}, tokens: {}, redemptions: [], purchases: [], payments: {}, house: { rakeGC: 0, rakeSC: 0, hands: 0 }, casinoLog: [], sngLog: [] });
  let db = DEFAULTS();
  try { db = Object.assign(db, JSON.parse(fs.readFileSync(FILE, 'utf8'))); } catch (e) { /* primo avvio */ }
  function prepare() {
    db.house = Object.assign({ rakeGC: 0, rakeSC: 0, hands: 0, casino: { GC: 0, SC: 0 }, casinoWagered: { GC: 0, SC: 0 }, casinoRounds: 0, sng: { GC: 0, SC: 0 }, sngPlayed: 0 }, db.house);
    db.casinoLog = db.casinoLog || []; db.sngLog = db.sngLog || [];
    // Al riavvio: coin rimasti sui tavoli, tornei interrotti e giocate al casinò aperte tornano nei wallet
    Object.values(db.users).forEach((u) => {
      if (u.inPlay && u.inPlay.amount > 0) credit(u, u.inPlay.currency, u.inPlay.amount, 'Table refund (server restart)');
      u.inPlay = null;
      if (u.sng) { credit(u, u.sng.currency, u.sng.buyIn, 'Sit & Go refund (server restart)'); u.sng = null; }
      if (u.casinoOpen) { credit(u, u.casinoOpen.currency, u.casinoOpen.amount, 'Casino round refund (server restart)'); u.casinoOpen = null; }
    });
  }

  // ─── Salvataggio: database Postgres (Neon) se è impostato DATABASE_URL, altrimenti file JSON ───
  const DB_URL = process.env.POKERNOVA_DATABASE_URL || process.env.DATABASE_URL;
  let pool = null;
  let ready = Promise.resolve();
  if (DB_URL) {
    const { Pool } = require('pg');
    pool = new Pool({ connectionString: DB_URL, ssl: /localhost|127\.0\.0\.1/.test(DB_URL) ? false : { rejectUnauthorized: false }, max: 3, idleTimeoutMillis: 30000 });
    pool.on('error', (e) => console.error('PokerNova DB:', e.message));
    ready = (async () => {
      for (let i = 0; i < 5; i++) {
        try {
          await pool.query('CREATE TABLE IF NOT EXISTS pokernova_state (id int PRIMARY KEY, data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())');
          const r = await pool.query('SELECT data FROM pokernova_state WHERE id = 1');
          if (r.rows.length) db = Object.assign(DEFAULTS(), r.rows[0].data);
          prepare();
          await writeDb();
          console.log('PokerNova: dati caricati dal database (' + Object.keys(db.users).length + ' utenti)');
          return;
        } catch (e) { console.error('PokerNova DB, tentativo ' + (i + 1) + ':', e.message); await new Promise((r) => setTimeout(r, 2000 * (i + 1))); }
      }
      console.error('PokerNova: database non raggiungibile, uso il file locale'); pool = null; prepare();
    })();
  } else prepare();

  let saveT = null; let writing = Promise.resolve();
  function writeDb() {
    const json = JSON.stringify(db);
    writing = writing.then(() => pool.query('INSERT INTO pokernova_state (id, data, updated_at) VALUES (1, $1, now()) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()', [json])).catch((e) => console.error('PokerNova DB save:', e.message));
    return writing;
  }
  function flush() {
    clearTimeout(saveT); saveT = null;
    try { fs.mkdirSync(dataDir, { recursive: true }); fs.writeFileSync(FILE + '.tmp', JSON.stringify(db)); fs.renameSync(FILE + '.tmp', FILE); } catch (e) { /* il file è solo una copia */ }
    return pool ? writeDb() : Promise.resolve();
  }
  function save() { if (saveT) return; saveT = setTimeout(flush, 800); }
  // Render manda SIGTERM prima di ogni riavvio: salvo tutto prima di uscire
  let closing = false;
  for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { if (closing) return; closing = true; flush().finally(() => process.exit(0)); setTimeout(() => process.exit(0), 5000); });

  // ─── Dati anagrafici (KYC) ───
  const CF_ODD = { 0: 1, 1: 0, 2: 5, 3: 7, 4: 9, 5: 13, 6: 15, 7: 17, 8: 19, 9: 21, A: 1, B: 0, C: 5, D: 7, E: 9, F: 13, G: 15, H: 17, I: 19, J: 21, K: 2, L: 4, M: 18, N: 20, O: 11, P: 3, Q: 6, R: 8, S: 12, T: 14, U: 16, V: 10, W: 22, X: 25, Y: 24, Z: 23 };
  function checkCF(cf, birth) {
    cf = String(cf || '').toUpperCase().replace(/\s/g, '');
    if (!/^[A-Z]{6}[0-9LMNPQRSTUV]{2}[ABCDEHLMPRST][0-9LMNPQRSTUV]{2}[A-Z][0-9LMNPQRSTUV]{3}[A-Z]$/.test(cf)) return null;
    let sum = 0; for (let i = 0; i < 15; i++) { const c = cf[i]; sum += i % 2 === 0 ? CF_ODD[c] : (/[0-9]/.test(c) ? +c : c.charCodeAt(0) - 65); }
    if (String.fromCharCode(65 + (sum % 26)) !== cf[15]) return null;
    // la data di nascita scritta nel codice deve combaciare con quella inserita
    const dig = (x) => x.replace(/[LMNPQRSTUV]/g, (c) => 'LMNPQRSTUV'.indexOf(c));
    const yy = +dig(cf.slice(6, 8)), mm = 'ABCDEHLMPRST'.indexOf(cf[8]) + 1; let dd = +dig(cf.slice(9, 11)); if (dd > 40) dd -= 40;
    if (birth && (birth.getUTCFullYear() % 100 !== yy || birth.getUTCMonth() + 1 !== mm || birth.getUTCDate() !== dd)) return null;
    return cf;
  }
  const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n || 80);
  // Iscrizione: solo i dati personali (bastano per giocare e depositare)
  function validateKyc(b, selfId) {
    const k = {
      firstName: clean(b.firstName, 40), lastName: clean(b.lastName, 40), birthDate: clean(b.birthDate, 10), email: clean(b.email, 90).toLowerCase(), phone: clean(b.phone, 20).replace(/[^\d+]/g, ''),
      country: clean(b.country, 2).toUpperCase(), address: clean(b.address, 90), city: clean(b.city, 50), zip: clean(b.zip, 10),
    };
    if (k.firstName.length < 2 || k.lastName.length < 2) return { error: 'kyc_name' };
    const bd = new Date(k.birthDate + 'T00:00:00Z'); if (isNaN(bd)) return { error: 'kyc_birth' };
    const now = new Date(); let age = now.getUTCFullYear() - bd.getUTCFullYear(); if (now.getUTCMonth() < bd.getUTCMonth() || (now.getUTCMonth() === bd.getUTCMonth() && now.getUTCDate() < bd.getUTCDate())) age--;
    if (age < 18) return { error: 'kyc_age' }; if (age > 110) return { error: 'kyc_birth' };
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(k.email)) return { error: 'kyc_email' };
    if (Object.values(db.users).some((x) => x.id !== selfId && x.kyc && x.kyc.email === k.email)) return { error: 'kyc_email_taken' };
    if (!/^\+?\d{8,15}$/.test(k.phone)) return { error: 'kyc_phone' };
    if (!/^[A-Z]{2}$/.test(k.country)) return { error: 'kyc_country' };
    if (k.address.length < 4 || k.city.length < 2 || k.zip.length < 3) return { error: 'kyc_address' };
    if (b.consent !== true) return { error: 'kyc_consent' };
    k.submittedAt = Date.now();
    return { kyc: k };
  }
  // Verifica d'identità (richiesta al primo prelievo): codice fiscale e documento, poi le foto
  function validateIdentity(b, kyc) {
    const id = { taxCode: clean(b.taxCode, 16).toUpperCase(), docType: ['id', 'passport', 'license'].includes(b.docType) ? b.docType : '', docNumber: clean(b.docNumber, 20).toUpperCase(), docExpiry: clean(b.docExpiry, 10) };
    if (kyc.country === 'IT') { const cf = checkCF(id.taxCode, new Date(kyc.birthDate + 'T00:00:00Z')); if (!cf) return { error: 'kyc_cf' }; id.taxCode = cf; }
    else id.taxCode = id.taxCode.replace(/[^A-Z0-9-]/g, '');
    const ex = new Date(id.docExpiry + 'T23:59:59Z');
    if (!id.docType || id.docNumber.length < 5 || isNaN(ex)) return { error: 'kyc_doc' };
    if (ex < new Date()) return { error: 'kyc_doc_expired' };
    id.idSubmittedAt = Date.now();
    return { id };
  }
  // documenti caricati: fronte (e retro, tranne il passaporto) e prova di residenza
  const FILE_KINDS = ['idFront', 'idBack', 'residence'];
  const filesNeeded = (u) => (u && u.kyc && u.kyc.docType === 'passport' ? ['idFront', 'residence'] : FILE_KINDS);
  const filesOk = (u) => filesNeeded(u).every((k) => u.kycFiles && u.kycFiles[k]);
  const idOk = (u) => !!(u && u.kyc && u.kyc.docNumber);
  // dati anagrafici: servono per depositare e giocare con soldi veri; i documenti caricati servono per prelevare
  const kycOk = (u) => !!(u && u.kyc);
  // soldi veri (Cash Chips) solo con i dati anagrafici compilati
  const needKyc = (u, cur) => cur === 'SC' && !kycOk(u);

  const hash = (pw, salt) => crypto.scryptSync(String(pw), salt, 32).toString('hex');
  const pub = (u) => ({ id: u.id, username: u.username, money: moneyOf(u), kyc: u.kyc ? { firstName: u.kyc.firstName, lastName: u.kyc.lastName, email: u.kyc.email, country: u.kyc.country, docType: u.kyc.docType || null, idDone: idOk(u), status: u.kycStatus || 'pending', files: Object.fromEntries(filesNeeded(u).map((k) => [k, !!(u.kycFiles && u.kycFiles[k])])) } : null, gc: u.gc, sc: u.sc, refCode: u.refCode, firstPurchaseDone: !!u.firstPurchaseDone, seeAll: !!u.seeAll, avatar: u.avatar, lang: u.lang || 'en', txs: (u.txs || []).slice(-30).reverse(), stats: u.stats || { hands: 0, net: { GC: 0, SC: 0 } }, vip: vipTier(u), redemptions: db.redemptions.filter((r) => r.userId === u.id).slice(-10).reverse() });
  function vipTier(u) { const p = (u.spentUsd || 0); return p >= 500 ? 'DIAMOND' : p >= 150 ? 'PLATINUM' : p >= 20 ? 'GOLD' : 'SILVER'; }
  function tx(u, title, gc, sc) { u.txs = u.txs || []; u.txs.push({ at: Date.now(), title, gc: gc || 0, sc: sc || 0 }); if (u.txs.length > 80) u.txs.shift(); }
  function credit(u, cur, amt, title) { if (cur === 'GC') u.gc += amt; else u.sc += amt; tx(u, title, cur === 'GC' ? amt : 0, cur === 'SC' ? amt : 0); }
  function tokenUser(t) {
    const s = db.tokens[t]; if (!s || typeof s !== 'object') return null; // i vecchi accessi senza scadenza non valgono più
    const now = Date.now(); if (now - s.seen > SESSION_IDLE || now - s.at > SESSION_MAX) { delete db.tokens[t]; return null; }
    const u = db.users[s.u]; if (!u || u.disabled) return null; s.seen = now; return u;
  }
  function userFromReq(req) { return tokenUser((req.headers.authorization || '').replace(/^Bearer /, '')); }
  setInterval(() => { const now = Date.now(); Object.keys(db.tokens).forEach((k) => { const s = db.tokens[k]; if (!s || typeof s !== 'object' || now - s.seen > SESSION_IDLE || now - s.at > SESSION_MAX) delete db.tokens[k]; }); }, 10 * 60 * 1000);
  function newToken(u) { const t = crypto.randomBytes(24).toString('hex'); db.tokens[t] = { u: u.id, at: Date.now(), seen: Date.now() }; return t; }

  // ─── App web (mobile-first, installabile) ───
  const PUB = path.join(__dirname, '..', 'public', 'pokernova');
  // la versione cambia a ogni deploy: il browser scarica subito i file nuovi invece di usare quelli in cache
  const BUILD = Date.now().toString(36);
  const INDEX = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8').replace(/\?v=\d+/g, '?v=' + BUILD);
  app.get('/pokernova/version', (req, res) => { res.setHeader('Cache-Control', 'no-store'); res.json({ v: BUILD }); });
  // locandina per le anteprime dei link (WhatsApp, Telegram, social): iscrizione generica o invito personale ?ref=CODICE
  const SITE = (process.env.POKERNOVA_PUBLIC_URL || 'https://hackwork.space').replace(/\/$/, '');
  const escA = (x) => String(x).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  function shareMeta(req) {
    const ref = String(req.query.ref || '').trim().toUpperCase().slice(0, 30);
    const inviter = ref && Object.values(db.users).find((x) => x.refCode === ref);
    const m = inviter
      ? { title: `${inviter.username} invited you to PokerNova · $10 free for you`, desc: 'Sign up with this invite: $10 in Cash Chips for you, plus +100% on your first deposit (up to $500).', img: 'invite', url: `${SITE}/pokernova?ref=${encodeURIComponent(ref)}` }
      : { title: 'PokerNova · +100% on your first deposit', desc: "Deposit $50, play with $100. Welcome bonus up to $500 on Texas Hold'em, Omaha and casino games.", img: 'signup', url: `${SITE}/pokernova` };
    const img = `${SITE}/pokernova/og/${m.img}.jpg?v=4`;
    return [`<meta property="og:type" content="website">`, `<meta property="og:site_name" content="PokerNova">`, `<meta property="og:title" content="${escA(m.title)}">`, `<meta property="og:description" content="${escA(m.desc)}">`, `<meta property="og:url" content="${escA(m.url)}">`, `<meta property="og:image" content="${img}">`, `<meta property="og:image:width" content="1200">`, `<meta property="og:image:height" content="630">`, `<meta property="og:image:alt" content="PokerNova dealer at a poker table">`, `<meta name="twitter:card" content="summary_large_image">`, `<meta name="twitter:title" content="${escA(m.title)}">`, `<meta name="twitter:description" content="${escA(m.desc)}">`, `<meta name="twitter:image" content="${img}">`].join('\n');
  }
  app.get('/pokernova', (req, res) => ready.then(() => { res.setHeader('Cache-Control', 'no-cache'); res.type('html').send(INDEX.replace('</head>', shareMeta(req) + '\n</head>')); }));
  app.get('/pokernova/sw.js', (req, res) => { res.setHeader('Service-Worker-Allowed', '/pokernova'); res.setHeader('Cache-Control', 'no-cache'); res.sendFile(path.join(__dirname, 'sw.js')); });

  // ─── API giocatori ───
  const api = express.Router();
  api.use((req, res, next) => ready.then(() => next()));
  // paese di chi si collega: Cloudflare (davanti a Render) lo indica nell'intestazione cf-ipcountry; in mancanza uso il fuso orario del telefono
  const countryOf = (req) => { const h = String(req.headers['cf-ipcountry'] || '').toUpperCase(); return /^[A-Z]{2}$/.test(h) && h !== 'XX' && h !== 'T1' ? h : null; };
  const moneyFor = (req, hint) => { const c = countryOf(req) || (hint === 'IT' ? 'IT' : null); return c === 'IT' ? 'EUR' : 'USD'; };
  api.get('/geo', (req, res) => { const c = countryOf(req); res.json({ country: c, money: moneyFor(req, req.query.hint) }); });
  api.post('/register', (req, res) => {
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');
    if (!/^[\w.\-]{3,16}$/.test(username)) return res.status(400).json({ error: 'username' });
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return res.status(400).json({ error: 'password' });
    if (Object.values(db.users).some((u) => u.username.toLowerCase() === username.toLowerCase())) return res.status(409).json({ error: 'taken' });
    const v = validateKyc(req.body); if (v.error) return res.status(400).json({ error: v.error });
    const salt = crypto.randomBytes(12).toString('hex');
    const u = { id: crypto.randomUUID(), username, salt, pass: hash(password, salt), gc: 0, sc: 0, createdAt: Date.now(), lastSeen: Date.now(), refCode: 'NOVA-' + username.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10), avatar: avatarFor(username), lang: ['en', 'es', 'it'].includes(req.body.lang) ? req.body.lang : 'en', stats: { hands: 0, net: { GC: 0, SC: 0 } }, spentUsd: 0,
      money: moneyFor(req, req.body.hint), signupCountry: countryOf(req), kyc: v.kyc, kycStatus: 'pending' };
    credit(u, 'GC', SIGNUP.gc, 'Welcome · Fun Chips'); if (SIGNUP.sc) credit(u, 'SC', SIGNUP.sc, 'Welcome bonus');
    const ref = String(req.body.ref || '').trim().toUpperCase();
    const referrer = ref && Object.values(db.users).find((x) => x.refCode === ref);
    if (referrer) { u.referredBy = referrer.id; credit(u, 'SC', REFERRAL_SC, 'Referral bonus · invited by ' + referrer.username); credit(referrer, 'SC', REFERRAL_SC, 'Referral bonus · ' + username + ' joined'); referrer.referrals = (referrer.referrals || 0) + 1; pushMe(referrer.id); }
    db.users[u.id] = u; const token = newToken(u); save();
    res.json({ token, user: pub(u) });
  });
  // ─── Documenti caricati (foto del documento e prova di residenza): tabella a parte su Neon, oppure file su disco ───
  const KYC_DIR = path.join(dataDir, 'kyc');
  const filesReady = ready.then(() => pool && pool.query('CREATE TABLE IF NOT EXISTS pokernova_files (id text PRIMARY KEY, user_id text NOT NULL, kind text NOT NULL, mime text NOT NULL, data bytea NOT NULL, created_at timestamptz NOT NULL DEFAULT now())')).catch((e) => console.error('PokerNova files:', e.message));
  async function putFile(id, userId, kind, mime, buf) {
    await filesReady;
    if (pool) return pool.query('INSERT INTO pokernova_files (id, user_id, kind, mime, data) VALUES ($1,$2,$3,$4,$5)', [id, userId, kind, mime, buf]);
    fs.mkdirSync(KYC_DIR, { recursive: true }); fs.writeFileSync(path.join(KYC_DIR, id), buf);
  }
  async function getFile(id) {
    await filesReady;
    if (pool) { const r = await pool.query('SELECT mime, data FROM pokernova_files WHERE id = $1', [id]); return r.rows[0] || null; }
    try { return { data: fs.readFileSync(path.join(KYC_DIR, id)) }; } catch (e) { return null; }
  }
  const sniff = (b) => b[0] === 0xFF && b[1] === 0xD8 ? 'image/jpeg' : b[0] === 0x89 && b[1] === 0x50 ? 'image/png' : b.slice(0, 4).toString() === '%PDF' ? 'application/pdf' : b.slice(8, 12).toString() === 'WEBP' ? 'image/webp' : null;
  app.post('/pokernova/api/kyc/file', express.raw({ type: () => true, limit: '6mb' }), (req, res) => ready.then(async () => {
    const u = userFromReq(req); if (!u) return res.status(401).json({ error: 'auth' });
    if (!u.kyc) return res.status(400).json({ error: 'kyc' });
    if (!idOk(u)) return res.status(400).json({ error: 'kyc_doc' });
    const kind = String(req.query.kind || ''); if (!FILE_KINDS.includes(kind)) return res.status(400).json({ error: 'kind' });
    const buf = req.body; if (!Buffer.isBuffer(buf) || buf.length < 2000) return res.status(400).json({ error: 'file_small' });
    const mime = sniff(buf); if (!mime) return res.status(400).json({ error: 'file_type' });
    const id = crypto.randomBytes(16).toString('hex');
    try { await putFile(id, u.id, kind, mime, buf); } catch (e) { console.error('PokerNova upload:', e.message); return res.status(500).json({ error: 'upload' }); }
    u.kycFiles = u.kycFiles || {}; u.kycFiles[kind] = { id, mime, size: buf.length, at: Date.now() };
    if (u.kycStatus === 'rejected') u.kycStatus = 'pending';
    save(); res.json({ user: pub(u) });
  }));
  app.get('/pokernova/admin/api/file/:id', requireAdmin, async (req, res) => {
    const f = await getFile(String(req.params.id).replace(/[^a-f0-9]/g, '')); if (!f) return res.status(404).end();
    res.setHeader('Content-Type', f.mime || sniff(f.data) || 'application/octet-stream'); res.setHeader('Cache-Control', 'private, max-age=3600'); res.setHeader('X-Content-Type-Options', 'nosniff'); res.send(f.data);
  });
  api.post('/kyc/identity', (req, res) => {
    const u = userFromReq(req); if (!u) return res.status(401).json({ error: 'auth' });
    if (!u.kyc) return res.status(403).json({ error: 'kyc' });
    const v = validateIdentity(req.body, u.kyc); if (v.error) return res.status(400).json({ error: v.error });
    Object.assign(u.kyc, v.id); if (u.kycStatus === 'rejected') u.kycStatus = 'pending'; save(); res.json({ user: pub(u) });
  });
  // utenti già iscritti: completano i dati prima di usare soldi veri
  api.post('/kyc', (req, res) => {
    const u = userFromReq(req); if (!u) return res.status(401).json({ error: 'auth' });
    if (u.kyc) return res.status(400).json({ error: 'kyc_done' });
    const v = validateKyc(req.body, u.id); if (v.error) return res.status(400).json({ error: v.error });
    u.kyc = v.kyc; u.kycStatus = 'pending'; save(); res.json({ user: pub(u) });
  });
  api.post('/login', (req, res) => {
    const name = String(req.body.username || '').trim().toLowerCase();
    const u = Object.values(db.users).find((x) => x.username.toLowerCase() === name || (x.kyc && x.kyc.email === name));
    if (!u || u.pass !== hash(req.body.password || '', u.salt)) return res.status(401).json({ error: 'login' });
    if (u.disabled) return res.status(403).json({ error: 'disabled' });
    u.lastSeen = Date.now(); const token = newToken(u); save();
    res.json({ token, user: pub(u) });
  });
  api.get('/me', (req, res) => { const u = userFromReq(req); if (!u) return res.status(401).json({ error: 'auth' }); u.lastSeen = Date.now(); res.json({ user: pub(u), deposits: DEPOSITS, maxBonus: MAX_BONUS, minRedeem: MIN_REDEEM_SC, payMode: payMode(), inlineCard: !!(STRIPE_KEY && STRIPE_PK) }); });
  api.post('/lang', (req, res) => { const u = userFromReq(req); if (!u) return res.status(401).end(); if (['en', 'es', 'it'].includes(req.body.lang)) u.lang = req.body.lang; save(); res.json({ ok: true }); });
  // ─── Depositi: Stripe Checkout se STRIPE_SECRET_KEY è impostata, altrimenti DEMO ───
  const STRIPE_KEY = process.env.STRIPE_SECRET_KEY || '';
  const STRIPE_WH = process.env.STRIPE_WEBHOOK_SECRET || '';
  const PUBLIC_URL = (process.env.POKERNOVA_PUBLIC_URL || 'https://hackwork.space').replace(/\/$/, '');
  const payMode = () => (!STRIPE_KEY ? 'demo' : /_test_/.test(STRIPE_KEY) ? 'test' : 'live');
  async function stripe(method, pathName, params) {
    const r = await fetch('https://api.stripe.com/v1' + pathName, { method, headers: { Authorization: 'Bearer ' + STRIPE_KEY, 'Content-Type': 'application/x-www-form-urlencoded' }, body: params ? new URLSearchParams(params).toString() : undefined });
    const j = await r.json(); if (!r.ok) { const e = new Error((j.error && j.error.message) || 'stripe'); e.stripe = true; throw e; } return j;
  }
  // accredita un deposito una sola volta (bonus +100% sul primo)
  function fulfillDeposit(u, usd, ref, method) {
    const bonus = u.firstPurchaseDone ? 0 : Math.min(usd, MAX_BONUS);
    const cents = Math.round(usd * 100), bonusC = Math.round(bonus * 100); const sym = symOf(u);
    u.sc += cents + bonusC; u.firstPurchaseDone = true; u.spentUsd = +((u.spentUsd || 0) + usd).toFixed(2);
    tx(u, `Deposit ${sym}${usd.toFixed(2)} · ${method}`, 0, cents);
    if (bonusC) tx(u, 'First deposit bonus +100%', 0, bonusC);
    db.purchases.push({ at: Date.now(), userId: u.id, username: u.username, pack: 'deposit', usd, money: moneyOf(u), gc: 0, sc: cents + bonusC, bonus: !!bonusC, method, ref: ref || null });
    save(); pushMe(u.id); return !!bonusC;
  }
  // chiude un pagamento Stripe (Checkout o carta inserita nella pagina) dopo aver controllato importo e valuta
  function settlePayment(id, paid, amount, currency) {
    const p = db.payments[id]; if (!p || p.status === 'paid' || !paid) return p;
    const u = db.users[p.userId]; if (!u) return p;
    if (Math.round(amount) !== Math.round(p.usd * 100) || String(currency || '').toLowerCase() !== MONEY[p.money || 'USD'].code) { p.status = 'mismatch'; save(); return p; }
    p.status = 'paid'; p.paidAt = Date.now(); p.doubled = fulfillDeposit(u, p.usd, id, payMode() === 'live' ? 'Stripe' : 'Stripe test');
    return p;
  }
  const settleSession = (x) => settlePayment(x.id, x.payment_status === 'paid', x.amount_total, x.currency);
  const settleIntent = (x) => settlePayment(x.id, x.status === 'succeeded', x.amount_received || x.amount, x.currency);
  const STRIPE_PK = process.env.STRIPE_PUBLISHABLE_KEY || '';
  api.post('/deposit', async (req, res) => {
    const u = userFromReq(req); if (!u) return res.status(401).json({ error: 'auth' });
    if (!kycOk(u)) return res.status(403).json({ error: 'kyc' });
    const usd = Math.round(Number(req.body.amount) * 100) / 100; const m = moneyOf(u), sym = MONEY[m].sym;
    if (!(usd >= 10 && usd <= 5000)) return res.status(400).json({ error: 'amount' });
    if (!STRIPE_KEY) { const doubled = fulfillDeposit(u, usd, null, 'DEMO'); return res.json({ user: pub(u), doubled }); }
    const name = `PokerNova Cash Chips · ${sym}${usd.toFixed(2)}`;
    const desc = `Game chips for PokerNova online poker and casino games (1 chip = ${sym}1)`;
    const meta = { 'metadata[userId]': u.id, 'metadata[username]': u.username, 'metadata[amount]': usd.toFixed(2), 'metadata[money]': m };
    // con la chiave pubblica: modulo carta di Stripe dentro la pagina (PaymentIntent)
    if (STRIPE_PK && req.body.inline !== false) {
      try {
        const pi = await stripe('POST', '/payment_intents', Object.assign({ amount: Math.round(usd * 100), currency: MONEY[m].code, description: name, 'automatic_payment_methods[enabled]': 'true', 'automatic_payment_methods[allow_redirects]': 'never', receipt_email: u.kyc.email }, meta));
        db.payments[pi.id] = { userId: u.id, username: u.username, usd, money: m, status: 'pending', at: Date.now(), kind: 'card' }; save();
        return res.json({ clientSecret: pi.client_secret, publishableKey: STRIPE_PK, paymentId: pi.id, amount: usd, money: m, name: (u.kyc.firstName + ' ' + u.kyc.lastName).trim(), email: u.kyc.email });
      } catch (e) { console.error('PokerNova Stripe (PaymentIntent), passo al Checkout:', e.message); }
    }
    try {
      const sess = await stripe('POST', '/checkout/sessions', Object.assign({
        mode: 'payment', client_reference_id: u.id, customer_email: u.kyc.email,
        success_url: PUBLIC_URL + '/pokernova?pay=ok&sid={CHECKOUT_SESSION_ID}', cancel_url: PUBLIC_URL + '/pokernova?pay=cancel',
        'line_items[0][quantity]': 1, 'line_items[0][price_data][currency]': MONEY[m].code, 'line_items[0][price_data][unit_amount]': Math.round(usd * 100),
        'line_items[0][price_data][product_data][name]': name,
        'line_items[0][price_data][product_data][description]': desc,
        'payment_intent_data[metadata][userId]': u.id,
      }, meta));
      db.payments[sess.id] = { userId: u.id, username: u.username, usd, money: m, status: 'pending', at: Date.now(), kind: 'checkout' }; save();
      res.json({ checkoutUrl: sess.url });
    } catch (e) { console.error('PokerNova Stripe:', e.message); res.status(502).json({ error: 'payment' }); }
  });
  // conferma al ritorno da Stripe (utile anche se il webhook arriva dopo)
  api.post('/deposit/confirm', async (req, res) => {
    const u = userFromReq(req); if (!u) return res.status(401).json({ error: 'auth' });
    const sid = String(req.body.sid || ''); const p = db.payments[sid];
    if (!STRIPE_KEY || !p || p.userId !== u.id) return res.status(404).json({ error: 'notfound' });
    try { if (p.status !== 'paid') { if (sid.startsWith('pi_')) settleIntent(await stripe('GET', '/payment_intents/' + encodeURIComponent(sid))); else settleSession(await stripe('GET', '/checkout/sessions/' + encodeURIComponent(sid))); } } catch (e) { return res.status(502).json({ error: 'payment' }); }
    res.json({ user: pub(u), status: p.status, doubled: !!p.doubled });
  });
  // webhook Stripe: checkout.session.completed → accredito delle Cash Chips
  app.post('/pokernova/stripe/webhook', (req, res) => ready.then(() => {
    if (!STRIPE_WH || !req.rawBody) return res.status(400).end();
    const parts = Object.fromEntries(String(req.headers['stripe-signature'] || '').split(',').map((x) => x.split('=')).filter((x) => x.length === 2).map(([k, v], i, a) => [k === 'v1' ? 'v1_' + i : k, v]));
    const ts = Number(parts.t); const expected = crypto.createHmac('sha256', STRIPE_WH).update(parts.t + '.' + req.rawBody.toString('utf8')).digest('hex');
    const ok = Object.keys(parts).some((k) => k.startsWith('v1_') && parts[k].length === expected.length && crypto.timingSafeEqual(Buffer.from(parts[k]), Buffer.from(expected)));
    if (!ok || !(Math.abs(Date.now() / 1000 - ts) < 300)) return res.status(400).end();
    const ev = req.body;
    if (ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') settleSession(ev.data.object);
    if (ev.type === 'payment_intent.succeeded') settleIntent(ev.data.object);
    res.json({ received: true });
  }));
  // Ricarica gratuita delle Fun Chips quando sono quasi finite
  api.post('/refill', (req, res) => {
    const u = userFromReq(req); if (!u) return res.status(401).json({ error: 'auth' });
    if (u.gc >= 10000) return res.status(400).json({ error: 'not_needed' });
    credit(u, 'GC', 50000, 'Free Fun Chips refill'); save(); res.json({ user: pub(u) });
  });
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
    if (!kycOk(u)) return res.status(403).json({ error: 'kyc' });
    if (!idOk(u) || !filesOk(u)) return res.status(403).json({ error: 'docs' });
    const amt = Math.round(Number(req.body.amount) * 100);
    if (!(amt >= MIN_REDEEM_SC)) return res.status(400).json({ error: 'min' });
    if (amt > u.sc) return res.status(400).json({ error: 'balance' });
    u.sc -= amt; tx(u, 'Withdrawal requested · ' + (req.body.method || 'ACH'), 0, -amt);
    db.redemptions.push({ id: crypto.randomBytes(5).toString('hex'), at: Date.now(), userId: u.id, username: u.username, sc: amt, money: moneyOf(u), iban: clean(req.body.iban, 40).toUpperCase(), method: String(req.body.method || 'ACH').slice(0, 40), status: 'pending' });
    save(); res.json({ user: pub(u) });
  });
  // ─── Casinò (contro il banco) ───
  const casino = new Casino({
    debit: (uid, cur, amt, game) => { const u = db.users[uid]; const bal = cur === 'GC' ? u.gc : u.sc; if (amt > bal) return false; if (cur === 'GC') u.gc -= amt; else u.sc -= amt; return true; },
    credit: (uid, cur, amt) => { const u = db.users[uid]; if (cur === 'GC') u.gc += amt; else u.sc += amt; },
    record: (r) => {
      const u = db.users[r.uid]; if (!u) return;
      const net = r.returned - r.wagered;
      tx(u, `${GAMES[r.game].name} · bet ${fmtAmt(r.wagered, r.currency, u)} · ${net >= 0 ? 'won' : 'lost'} ${fmtAmt(Math.abs(net), r.currency, u)}`, r.currency === 'GC' ? net : 0, r.currency === 'SC' ? net : 0);
      u.stats = u.stats || { hands: 0, net: { GC: 0, SC: 0 } }; u.stats.casino = u.stats.casino || { rounds: 0, net: { GC: 0, SC: 0 } };
      u.stats.casino.rounds++; u.stats.casino.net[r.currency] += net;
      db.house.casino[r.currency] -= net; db.house.casinoWagered[r.currency] += r.wagered; db.house.casinoRounds++;
      db.casinoLog.push({ at: Date.now(), username: u.username, game: r.game, currency: r.currency, wagered: r.wagered, returned: r.returned }); if (db.casinoLog.length > 300) db.casinoLog.shift();
      save(); pushMe(u.id);
    },
  });
  function fmtAmt(a, cur, u) { return cur === 'GC' ? a.toLocaleString('en-US') + ' FUN' : (u ? symOf(u) : '$') + (a / 100).toFixed(2); }
  api.get('/casino/current', (req, res) => { const u = userFromReq(req); if (!u) return res.status(401).json({ error: 'auth' }); res.json({ round: casino.get(u.id, u.seeAll), games: GAMES }); });
  api.post('/casino/start', (req, res) => {
    const u = userFromReq(req); if (!u) return res.status(401).json({ error: 'auth' });
    if (needKyc(u, req.body.currency === 'SC' ? 'SC' : 'GC')) return res.status(403).json({ error: 'kyc' });
    const r = casino.start(u.id, String(req.body.game), req.body.currency === 'SC' ? 'SC' : 'GC', req.body.bets || {}, u.seeAll);
    if (r.error) return res.status(400).json(r);
    u.casinoOpen = r.round.done ? null : { currency: r.round.currency, amount: r.round.wagered };
    save(); res.json({ round: r.round, user: pub(u) });
  });
  api.post('/casino/action', (req, res) => {
    const u = userFromReq(req); if (!u) return res.status(401).json({ error: 'auth' });
    const r = casino.action(u.id, req.body.action, {}, u.seeAll);
    if (r.error) return res.status(400).json(Object.assign(r, { user: pub(u) }));
    u.casinoOpen = r.round.done ? null : { currency: r.round.currency, amount: r.round.wagered };
    save(); res.json({ round: r.round, user: pub(u) });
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
      if (t.sng) t.seats.forEach((s) => { if (s && !s.bot && db.users[s.userId]) db.users[s.userId].inPlay = null; });
      t.handsPlayed = (t.handsPlayed || 0) + 1; t.potSum = (t.potSum || 0) + t.pot(); t.avgPot = Math.round(t.potSum / t.handsPlayed);
      save();
    },
  };
  hooks.sngStart = (t) => {
    const humans = t.humans().length;
    db.house.sngPlayed++; db.house.sng[t.currency] += humans * t.sng.buyIn; // incassi; i premi vengono sottratti a fine torneo
    openSng(t.sng.tpl); save(); sendLobbyAll();
  };
  hooks.sngUnregister = (t, userId) => { const u = db.users[userId]; if (!u) return; const total = t.sng.buyIn + t.sng.fee; credit(u, t.currency, total, 'Unregistered · ' + t.name); db.house.sng[t.currency] -= t.sng.fee; u.sng = null; save(); pushMe(userId); };
  hooks.sngBust = (t, userId, place) => payPlace(t, userId, place);
  hooks.sngEnd = (t) => {
    const w = t.sng.places.find((p) => p.place === 1); if (w && !w.bot) payPlace(t, w.userId, 1);
    db.sngLog.push({ at: Date.now(), name: t.name, currency: t.currency, buyIn: t.sng.buyIn, places: t.sng.places.map((p) => ({ place: p.place, name: p.name, bot: p.bot })) }); if (db.sngLog.length > 100) db.sngLog.shift();
    save();
    setTimeout(() => { t.destroy(); tables.delete(t.id); }, 180000);
  };
  function payPlace(t, userId, place) {
    const u = db.users[userId]; if (!u) return;
    const prize = Math.round((t.sng.prizePool) * (t.sng.prizes[place - 1] || 0));
    u.sng = null;
    if (prize > 0) { credit(u, t.currency, prize, `${t.name} · finished #${place}`); db.house.sng[t.currency] -= prize; }
    else tx(u, `${t.name} · finished #${place}`, 0, 0);
    u.stats = u.stats || { hands: 0, net: { GC: 0, SC: 0 } }; u.stats.sng = u.stats.sng || { played: 0, itm: 0 }; u.stats.sng.played++; if (prize) u.stats.sng.itm++;
    save(); pushMe(userId);
    sockets.forEach((ws) => { if (ws.user && ws.user.id === userId) send(ws, { type: 'sng_result', place, prize, currency: t.currency, name: t.name }); });
  }
  const SNG_ALL = SNG_TEMPLATES.flatMap((tpl) => tpl.currency === 'SC' ? [Object.assign({ money: 'USD' }, tpl), Object.assign({}, tpl, { key: tpl.key + '-eu', money: 'EUR' })] : [tpl]);
  const sngOpen = {}; // tpl.key -> table in registrazione
  function openSng(tpl) {
    const id = 'sng-' + tpl.key + '-' + crypto.randomBytes(3).toString('hex');
    const startChips = 1500;
    const t = addTable({ id, name: tpl.name, money: tpl.money, currency: tpl.currency, variant: tpl.variant, sb: 10, bb: 20, maxSeats: 6, minBuyIn: 0, maxBuyIn: 0,
      sng: { tpl, buyIn: tpl.buyIn, fee: Math.round(tpl.buyIn * SNG_FEE), currency: tpl.currency, startChips, handsPerLevel: 6, levels: SNG_LEVELS, prizes: [0.65, 0.35], prizePool: tpl.buyIn * 6, waitMs: 25000 } });
    t.money = tpl.money || null; sngOpen[tpl.key] = t; return t;
  }
  function sngList(money) {
    return SNG_ALL.filter((tpl) => tpl.currency === 'GC' || tpl.money === (money || 'USD')).map((tpl) => { const t = sngOpen[tpl.key]; return { key: tpl.key, tableId: t.id, name: tpl.name, variant: tpl.variant, game: VARIANTS[tpl.variant].name, currency: tpl.currency, buyIn: tpl.buyIn, fee: t.sng.fee, prizes: t.sng.prizes.map((p) => Math.round(t.sng.prizePool * p)), registered: t.seated().length, maxPlayers: 6, startAt: t.humans().length ? t.sng.startAt : null, running: [...tables.values()].filter((x) => x.sng && x.sng.tpl.key === tpl.key && x.state !== 'registering' && x.state !== 'finished').length }; });
  }
  function registerSng(ws, key) {
    const u = ws.user; const t = sngOpen[key]; if (!t) return send(ws, { type: 'error', error: 'not_found' });
    if (t.seatOf(u.id) >= 0) return watch(ws, t);
    const busy = [...tables.values()].find((x) => x.sng && x.seatOf(u.id) >= 0 && x.state !== 'finished');
    if (busy) return watch(ws, busy);
    if (needKyc(u, t.currency)) return send(ws, { type: 'error', error: 'kyc' });
    if (t.currency === 'SC' && t.money !== moneyOf(u)) return send(ws, { type: 'error', error: 'currency' });
    const total = t.sng.buyIn + t.sng.fee; const bal = t.currency === 'GC' ? u.gc : u.sc;
    if (bal < total) return send(ws, { type: 'error', error: 'insufficient', need: total, currency: t.currency });
    tables.forEach((o) => { if (!o.sng && o.seatOf(u.id) >= 0) o.leave(u.id); });
    t.sng.startAt = Math.max(t.sng.startAt, Date.now() + (t.humans().length ? 0 : 25000));
    if (!t.humans().length) t.sng.startAt = Date.now() + 25000;
    const r = t.sit(u, 0); if (!r.ok) return send(ws, { type: 'error', error: r.error });
    if (t.currency === 'GC') u.gc -= total; else u.sc -= total;
    tx(u, `Sit & Go registration · ${t.name}`, t.currency === 'GC' ? -total : 0, t.currency === 'SC' ? -total : 0);
    u.sng = { buyIn: total, currency: t.currency, tableId: t.id };
    db.house.sng[t.currency] += t.sng.fee;
    save(); send(ws, { type: 'me', user: pub(u) }); watch(ws, t); sendLobbyAll();
  }
  function sendLobbyAll() { sockets.forEach((ws) => { if (ws.user && !ws.tableId) sendLobby(ws); }); }
  function sendLobby(ws) { const m = moneyOf(ws.user); send(ws, { type: 'lobby', tables: lobby(m), sngs: sngList(m), money: m }); }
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
    { id: 'plo-dallas', name: 'Dallas PLO', variant: 'omaha', currency: 'GC', sb: 500, bb: 1000, maxSeats: 6, bots: 4, minBuyIn: 40000, maxBuyIn: 100000 },
    { id: 'plo-reno', name: 'Reno PLO', variant: 'omaha', currency: 'SC', sb: 10, bb: 20, maxSeats: 6, bots: 4, minBuyIn: 800, maxBuyIn: 2000 },
    { id: 'hilo-denver', name: 'Denver Hi-Lo', variant: 'omahahl', currency: 'GC', sb: 500, bb: 1000, maxSeats: 6, bots: 4, minBuyIn: 40000, maxBuyIn: 100000 },
    { id: 'short-macau', name: 'Macau Short Deck', variant: 'shortdeck', currency: 'GC', sb: 500, bb: 1000, maxSeats: 6, bots: 4, minBuyIn: 40000, maxBuyIn: 100000 },
    { id: 'short-sc', name: 'Seattle Short Deck', variant: 'shortdeck', currency: 'SC', sb: 10, bb: 20, maxSeats: 6, bots: 4, minBuyIn: 800, maxBuyIn: 2000 },
    { id: 'stud-boston', name: 'Boston 7 Stud', variant: 'stud7', currency: 'GC', sb: 250, bb: 500, maxSeats: 7, bots: 4, minBuyIn: 10000, maxBuyIn: 50000 },
    { id: 'stud-sc', name: 'Phoenix 7 Stud', variant: 'stud7', currency: 'SC', sb: 5, bb: 10, maxSeats: 7, bots: 4, minBuyIn: 200, maxBuyIn: 1000 },
    { id: 'draw-memphis', name: 'Memphis Draw', variant: 'draw5', currency: 'GC', sb: 250, bb: 500, maxSeats: 6, bots: 4, minBuyIn: 10000, maxBuyIn: 50000 },
    { id: 'draw-sc', name: 'Tampa Draw', variant: 'draw5', currency: 'SC', sb: 5, bb: 10, maxSeats: 6, bots: 4, minBuyIn: 200, maxBuyIn: 1000 },
    { id: 'diamond', name: 'Diamond High Roller', currency: 'SC', sb: 1000, bb: 2000, maxSeats: 2, bots: 1, minBuyIn: 40000, maxBuyIn: 200000, premium: true, minBalance: 40000, tier: 'DIAMOND' },
  ].forEach((d) => { const t = addTable(d); if (d.currency === 'SC') { t.money = 'USD'; const e = addTable(Object.assign({}, d, { id: d.id + '-eu', name: EU_NAMES[d.id] || d.name })); e.money = 'EUR'; } });
  SNG_ALL.forEach(openSng);

  const bcastT = new Map();
  function scheduleBroadcast(t) { if (bcastT.has(t.id)) return; bcastT.set(t.id, setTimeout(() => { bcastT.delete(t.id); broadcast(t); }, 40)); }
  function broadcast(t) { const set = watchers.get(t.id); if (!set) return; set.forEach((ws) => send(ws, { type: 'table', table: t.view(ws.user && ws.user.id, ws.user && ws.user.seeAll) })); }
  function send(ws, m) { if (ws.readyState === 1) ws.send(JSON.stringify(m)); }
  function lobby(money) { return [...tables.values()].filter((t) => !t.isPrivate && !t.sng && (t.currency === 'GC' || t.money === (money || 'USD'))).map((t) => Object.assign(t.summary(), { money: t.money || null })); }
  const sockets = new Set();
  function pushMe(userId) { sockets.forEach((ws) => { if (ws.user && ws.user.id === userId) send(ws, { type: 'me', user: pub(ws.user) }); }); }
  setInterval(() => { sockets.forEach((ws) => { if (ws.user && !ws.tableId) sendLobby(ws); }); }, 3000);
  // pulizia tavoli privati abbandonati e giocatori disconnessi
  setInterval(() => {
    tables.forEach((t) => {
      t.seats.forEach((s, i) => { if (s && !s.bot && !s.connected && Date.now() - (s.discAt || 0) > 180000 && !t.inPlay() && !t.sng) t.removeSeat(i); });
      if (t.sng && t.state === 'registering' && !t.humans().length) t.sng.startAt = Date.now() + 25000;
      if (t.isPrivate && !t.humans().length && Date.now() - t.lastHuman > 600000) { t.destroy(); tables.delete(t.id); }
      if (t.humans().length) t.lastHuman = Date.now();
    });
  }, 15000);

  function makeCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c; do { c = Array.from({ length: 4 }, () => A[crypto.randomInt(A.length)]).join(''); } while (tables.has('p-' + c)); return c; }
  function seatUser(ws, t, buyIn, seat) {
    const u = ws.user; const cur = t.currency; const bal = cur === 'GC' ? u.gc : u.sc;
    if (t.seatOf(u.id) >= 0) return watch(ws, t);
    if (t.sng) return registerSng(ws, t.sng.tpl.key);
    if (needKyc(u, cur)) return send(ws, { type: 'error', error: 'kyc' });
    if (cur === 'SC' && (t.money || 'USD') !== moneyOf(u)) return send(ws, { type: 'error', error: 'currency' });
    if (t.premium && bal < t.minBalance) return send(ws, { type: 'error', error: 'premium_locked' });
    let amt = Math.round(Number(buyIn) || t.maxBuyIn);
    amt = Math.min(Math.max(amt, t.minBuyIn), t.maxBuyIn, bal);
    if (amt < t.minBuyIn) return send(ws, { type: 'error', error: 'insufficient', need: t.minBuyIn, currency: cur });
    // un giocatore siede a un tavolo per volta
    tables.forEach((o) => { if (o !== t && !o.sng && o.seatOf(u.id) >= 0) o.leave(u.id); });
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
    ws.on('message', async (raw) => {
      let m; try { m = JSON.parse(raw); } catch (e) { return; }
      if (m.type === 'auth') {
        await ready;
        const u = tokenUser(String(m.token || ''));
        if (!u) return send(ws, { type: 'auth', ok: false });
        ws.token = String(m.token);
        ws.user = u; u.lastSeen = Date.now();
        send(ws, { type: 'auth', ok: true, user: pub(u) });
        sendLobby(ws);
        const seated = [...tables.values()].find((t) => { const i = t.seatOf(u.id); return i >= 0 && !t.seats[i].leaving && t.state !== 'finished'; });
        if (seated) watch(ws, seated);
        return;
      }
      if (!ws.user) return;
      { const ss = db.tokens[ws.token]; if (ss && typeof ss === 'object') ss.seen = Date.now(); }
      const u = ws.user; const t = ws.tableId && tables.get(ws.tableId);
      switch (m.type) {
        case 'join': { const tt = tables.get(m.tableId) || tables.get('p-' + String(m.code || '').toUpperCase()); if (!tt) return send(ws, { type: 'error', error: 'not_found' }); if (m.watch) return watch(ws, tt); return seatUser(ws, tt, m.buyIn, m.seat); }
        case 'sit': if (t) seatUser(ws, t, m.buyIn, m.seat); break;
        case 'leave': if (t) { t.leave(u.id); unwatch(ws); send(ws, { type: 'left' }); sendLobby(ws); } break;
        case 'act': if (t) t.act(u.id, m.action, m.amount, m.discards); break;
        case 'sng': registerSng(ws, String(m.key)); break;
        case 'sitout': if (t) t.setSitOut(u.id, !!m.value); break;
        case 'rebuy': if (t) { const cur = t.currency; const bal = cur === 'GC' ? u.gc : u.sc; const amt = Math.min(bal, t.maxBuyIn); if (amt < t.minBuyIn) return send(ws, { type: 'error', error: 'insufficient', need: t.minBuyIn, currency: cur }); if (t.rebuy(u.id, amt)) { if (cur === 'GC') u.gc -= amt; else u.sc -= amt; tx(u, 'Rebuy · ' + t.name, cur === 'GC' ? -amt : 0, cur === 'SC' ? -amt : 0); save(); send(ws, { type: 'me', user: pub(u) }); } } break;
        case 'chat': if (t && String(m.text || '').trim()) t.addChat(u.username, String(m.text).trim()); break;
        case 'create': {
          const cur = m.currency === 'SC' ? 'SC' : 'GC';
          const stakes = cur === 'GC' ? [[100, 200], [500, 1000], [1000, 2000], [5000, 10000]] : [[5, 10], [25, 50], [50, 100], [250, 500]];
          const [sb, bb] = stakes[Math.max(0, Math.min(3, m.stakes | 0))];
          const seats = Math.min([2, 6, 9].includes(m.seats) ? m.seats : 6, VARIANTS[m.variant] ? VARIANTS[m.variant].maxSeats : 9);
          const code = makeCode();
          const variant = VARIANTS[m.variant] ? m.variant : 'holdem';
          if (needKyc(u, cur)) return send(ws, { type: 'error', error: 'kyc' });
          const nt = addTable({ id: 'p-' + code, code, variant, name: String(m.name || (u.username + "'s table")).slice(0, 28), currency: cur, sb, bb, maxSeats: seats, bots: m.solo ? seats - 1 : (m.bots ? Math.max(0, seats - 2) : 0), minBuyIn: bb * 20, maxBuyIn: bb * 100, isPrivate: true, owner: u.id });
          if (cur === 'SC') nt.money = moneyOf(u);
          send(ws, { type: 'created', code, tableId: nt.id });
          seatUser(ws, nt, m.buyIn);
          break;
        }
        case 'lobby': unwatch(ws); sendLobby(ws); break;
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
  app.get('/pokernova/admin/api/state', requireAdmin, async (req, res) => {
    await ready;
    const users = Object.values(db.users).map((u) => ({ id: u.id, username: u.username, gc: u.gc, sc: u.sc, inPlay: u.inPlay, createdAt: u.createdAt, lastSeen: u.lastSeen, spentUsd: u.spentUsd || 0, vip: vipTier(u), stats: u.stats, seeAll: !!u.seeAll, disabled: !!u.disabled, money: moneyOf(u), kyc: u.kyc || null, kycFiles: u.kycFiles || {}, filesNeeded: filesNeeded(u), kycStatus: !u.kyc ? 'missing' : !idOk(u) ? 'noid' : !filesOk(u) ? 'nofiles' : (u.kycStatus || 'pending'), signupCountry: u.signupCountry || null, referrals: u.referrals || 0, referredBy: u.referredBy ? (db.users[u.referredBy] || {}).username : null, online: [...sockets].some((s) => s.user && s.user.id === u.id), txs: (u.txs || []).slice(-15).reverse() }));
    const sum = (k) => users.reduce((t, u) => t + u[k], 0);
    const inPlay = { GC: 0, SC: 0 }; tables.forEach((t) => t.seats.forEach((s) => { if (s && !s.bot && !t.sng) inPlay[t.currency] += s.stack + s.total; }));
    res.json({
      totals: {
        users: users.length, online: users.filter((u) => u.online).length, gcWallets: sum('gc'), scWallets: sum('sc'), inPlay,
        purchasesUsd: +db.purchases.reduce((t, p) => t + p.usd, 0).toFixed(2), purchases: db.purchases.length,
        redeemPending: db.redemptions.filter((r) => r.status === 'pending').reduce((t, r) => t + r.sc, 0),
        redeemPaid: db.redemptions.filter((r) => r.status === 'paid').reduce((t, r) => t + r.sc, 0),
        rakeGC: db.house.rakeGC, rakeSC: db.house.rakeSC, hands: db.house.hands,
        casino: db.house.casino, casinoWagered: db.house.casinoWagered, casinoRounds: db.house.casinoRounds, sng: db.house.sng, sngPlayed: db.house.sngPlayed,
      },
      casinoLog: db.casinoLog.slice().reverse(), sngLog: db.sngLog.slice().reverse(), payMode: payMode(),
      payments: Object.entries(db.payments || {}).map(([id, p]) => ({ id: id.slice(-10), username: p.username, usd: p.usd, money: p.money || 'USD', kind: p.kind || 'checkout', status: p.status, at: p.at, paidAt: p.paidAt || null })).sort((a, b) => b.at - a.at).slice(0, 500),
      users, redemptions: db.redemptions.slice().reverse(), purchases: db.purchases.slice(-1000).reverse(),
      tables: [...tables.values()].filter((t) => !t.sng || t.humans().length).map((t) => Object.assign(t.summary(), { sng: !!t.sng, state: t.state, code: t.code, isPrivate: t.isPrivate, players: t.seated().map((s) => ({ name: s.name, bot: s.bot, stack: s.stack })), hands: t.handsPlayed || 0 })),
    });
  });
  app.post('/pokernova/admin/api/user/:id', requireAdmin, (req, res) => {
    const u = db.users[req.params.id]; if (!u) return res.status(404).json({ error: 'not_found' });
    const b = req.body || {};
    const dg = Math.round(Number(b.gcDelta) || 0), ds = Math.round((Number(b.scDelta) || 0) * 100);
    if (dg || ds) { u.gc = Math.max(0, u.gc + dg); u.sc = Math.max(0, u.sc + ds); tx(u, 'Adjustment by admin' + (b.note ? ' · ' + String(b.note).slice(0, 60) : ''), dg, ds); }
    if (typeof b.seeAll === 'boolean') { u.seeAll = b.seeAll; tables.forEach((t) => { if (t.seatOf(u.id) >= 0) broadcast(t); }); }
    if (typeof b.disabled === 'boolean') { u.disabled = b.disabled; if (u.disabled) { Object.keys(db.tokens).forEach((k) => { const s = db.tokens[k]; if (s === u.id || (s && s.u === u.id)) delete db.tokens[k]; }); tables.forEach((t) => t.leave(u.id)); sockets.forEach((s) => { if (s.user && s.user.id === u.id) s.close(); }); } }
    if (['verified', 'rejected', 'pending'].includes(b.kycStatus) && u.kyc) { u.kycStatus = b.kycStatus; tx(u, 'Identity check · ' + b.kycStatus, 0, 0); }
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

  return { tables, get db() { return db; }, RAKE, ready };
};
module.exports.RAKE = RAKE;
