/* PokerNova — app web mobile-first (vanilla JS) */
(() => {
'use strict';
const $app = document.getElementById('app');
const $sheet = document.getElementById('sheet-root');
const $toast = document.getElementById('toast');

// ───────────────────────── i18n ─────────────────────────
const T = {
  en: {
    lobby: 'Lobby', premium: 'Premium', play: 'Play', wallet: 'Coins', profile: 'Me',
    heroTag: 'SUNDAY MAJOR · $25,000 GUARANTEED', hero1: 'Pull up a seat.', hero2: 'Play to win.',
    heroP: "Hold'em against bots, with friends by invite, or online against real players.", playNow: 'Play Now', howTo: 'How to play',
    jackpot: 'JACKPOT', modes: 'How do you want to play?', solo: 'Play Solo', soloS: 'Against bots, right now', online: 'Online Tables', onlineS: 'Join real players', friend: 'Challenge a Friend', friendS: 'Create a table, share the link', tour: 'Tournaments', tourS: 'Coming soon',
    welcome: 'WELCOME OFFER', welcomeH: '+100% on your first deposit', welcomeP: 'Deposit $50, play with $100 in Cash Chips (bonus up to $500).', doubleBtn: 'Deposit now',
    invite: 'INVITE A FRIEND', inviteH: 'You both get $10 in Cash Chips', inviteP: 'When your friend signs up with your code.', copy: 'Copy', share: 'Share',
    poker: 'Poker', casino: 'Casino Card Games', liveTables: 'Live Tables', soon: 'SOON', liveB: 'LIVE', practice: 'PRACTICE',
    takeSeat: 'Sit', players: 'players', all: 'All',
    signin: 'Sign In', signup: 'Sign Up', username: 'Username', password: 'Password', refCode: 'Referral code (optional)', createAcc: 'Create Account', enter: 'Enter',
    authH1: 'Every hand could', authH2: 'make your night.', authP: 'Practice free with 50,000 Fun Chips, then buy Cash Chips in dollars to play for real money. First deposit +100%.',
    demo: 'DEMO · test environment · deposits and withdrawals are simulated, no card is charged',
    fold: 'Fold', check: 'Check', call: 'Call', raise: 'Raise', bet: 'Bet', allin: 'All-in', halfPot: '½ Pot', potB: 'Pot', yourTurn: 'Your turn', waiting: 'Waiting for players…', nextHand: 'Next hand starting…', leave: 'Leave', chat: 'Chat', send: 'Send', rebuy: 'Rebuy', sitOut: 'Sit out', sitIn: "I'm back", pot: 'POT', wins: 'wins', invited: 'Invite',
    buyIn: 'Buy-in', join: 'Join Table', cancel: 'Cancel', min: 'Min', max: 'Max', insufficient: 'Not enough coins for this table', getCoins: 'Get Coins',
    gcLabel: 'Fun Chips · free practice', scLabel: 'Cash Chips · real money', getGC: 'Buy Cash Chips', firstX2: 'FIRST DEPOSIT +100%', free: 'BONUS', redeem: 'Withdraw', redeemBtn: 'Withdraw', amountSC: 'Amount ($)', method: 'Payout method', activity: 'Recent Activity', demoPay: 'Demo: chips are added instantly, no card is charged.', redeemNote: '1 Cash Chip = $1. Minimum withdrawal $20. Requests are reviewed by the team.',
    premiumH1: 'High stakes.', premiumH2: 'Bigger pots.', premiumP: 'Every table has a minimum balance. Get in with the balance shown.', unlock: 'Get Coins to Unlock', yourTier: 'Your tier',
    createH: 'Create your table', tableName: 'Table name', coins: 'Coins', stakes: 'Stakes', seats: 'Seats', fillBots: 'Fill empty seats with bots', create: 'Create Table', ready: 'TABLE READY', inviteFriends: 'Invite your friends', code: 'Table code', copyLink: 'Copy link', goTable: 'Go to table',
    soloH: 'Play solo vs bots', soloP: 'A private table just for you and the bots. Pick the stakes.', start: 'Start',
    installH: 'Install PokerNova', installP: 'Play from your home screen like a real app.', install: 'Install App', notNow: 'Not now', iosHint: 'On iPhone: tap Share, then "Add to Home Screen".',
    tutSkip: 'Skip guide', next: 'Next', back: 'Back', letsPlay: "Let's play",
    tut1h: "Hi! I'm Jess. Let's play your first hand.", tut1p: 'You get 2 private cards. 5 shared cards land in the middle. Make the best 5-card hand.',
    tut2h: 'On your turn you have 3 moves.', tut2p: 'Fold if your hand is weak, Check/Call to stay in, Raise when you feel strong. You have 20 seconds.',
    tut3h: 'Know which hands win.', tut3p: 'Royal Flush › Straight Flush › Four of a Kind › Full House › Flush › Straight › Three of a Kind › Two Pair › Pair › High Card.',
    tut4h: 'Two kinds of chips.', tut4p: 'Fun Chips are free, for practice. Cash Chips are real money: you buy them, play with them and withdraw your winnings. Switch between them at the top.',
    logout: 'Sign Out', language: 'Language', stats: 'Your stats', hands: 'Hands played', net: 'Net result', yourCode: 'Your invite code', vip: 'VIP tier', referrals: 'Friends invited', seeAllOn: 'Test mode: you can see all cards',
    bjTitle: 'Blackjack · practice', bjP: 'Practice chips, your coins are not used.', deal: 'Deal', hit: 'Hit', stand: 'Stand', dbl: 'Double', dealer: 'DEALER', you: 'YOU', bjWin: 'You win!', bjLose: 'Dealer wins', bjPush: 'Push', bjBJ: 'Blackjack!', chips: 'Practice chips',
    copied: 'Copied!', toPay: 'Opening secure payment…', payOk: 'Payment received · chips added', payWait: 'Payment processing, chips will arrive shortly', payCancel: 'Payment cancelled', payErr: 'Payment unavailable, try again', payTest: 'TEST · Stripe test mode · use card 4242 4242 4242 4242, no real charge', payLive: 'Secure payments by Stripe', bought: 'Chips added', doubled: 'First deposit doubled!', requested: 'Withdrawal requested', errLogin: 'Wrong username or password', errTaken: 'Username already taken', errUser: 'Username: 3-16 letters or numbers', errPass: 'Password: at least 4 characters', offline: 'Reconnecting…', notFound: 'Table not found', locked: 'Premium: balance too low',
  },
  es: {
    lobby: 'Lobby', premium: 'Premium', play: 'Jugar', wallet: 'Monedas', profile: 'Yo',
    heroTag: 'GRAN DOMINGO · $25.000 GARANTIZADOS', hero1: 'Siéntate a la mesa.', hero2: 'Juega para ganar.',
    heroP: "Hold'em contra bots, con amigos por invitación u online contra jugadores reales.", playNow: 'Jugar ahora', howTo: 'Cómo se juega',
    jackpot: 'BOTE', modes: '¿Cómo quieres jugar?', solo: 'Jugar solo', soloS: 'Contra bots, ya', online: 'Mesas online', onlineS: 'Con jugadores reales', friend: 'Reta a un amigo', friendS: 'Crea una mesa, comparte el link', tour: 'Torneos', tourS: 'Muy pronto',
    welcome: 'OFERTA DE BIENVENIDA', welcomeH: '+100% en tu primer depósito', welcomeP: 'Deposita $50 y juega con $100 en Cash Chips (bono hasta $500).', doubleBtn: 'Depositar',
    invite: 'INVITA A UN AMIGO', inviteH: 'Ambos reciben $10 en Cash Chips', inviteP: 'Cuando tu amigo se registra con tu código.', copy: 'Copiar', share: 'Compartir',
    poker: 'Póker', casino: 'Juegos de casino', liveTables: 'Mesas en vivo', soon: 'PRONTO', liveB: 'EN VIVO', practice: 'PRÁCTICA',
    takeSeat: 'Entrar', players: 'jugadores', all: 'Todas',
    signin: 'Entrar', signup: 'Registrarse', username: 'Usuario', password: 'Contraseña', refCode: 'Código de invitación (opcional)', createAcc: 'Crear cuenta', enter: 'Entrar',
    authH1: 'Cada mano puede', authH2: 'cambiar tu noche.', authP: 'Practica gratis con 50.000 Fun Chips y compra Cash Chips en dólares para jugar con dinero real. Primer depósito +100%.',
    demo: 'DEMO · entorno de prueba · depósitos y retiros simulados, sin cargos en la tarjeta',
    fold: 'Retirarse', check: 'Pasar', call: 'Igualar', raise: 'Subir', bet: 'Apostar', allin: 'All-in', halfPot: '½ Bote', potB: 'Bote', yourTurn: 'Tu turno', waiting: 'Esperando jugadores…', nextHand: 'Siguiente mano…', leave: 'Salir', chat: 'Chat', send: 'Enviar', rebuy: 'Recomprar', sitOut: 'Ausente', sitIn: 'Volví', pot: 'BOTE', wins: 'gana', invited: 'Invitar',
    buyIn: 'Buy-in', join: 'Entrar a la mesa', cancel: 'Cancelar', min: 'Mín', max: 'Máx', insufficient: 'No tienes monedas suficientes', getCoins: 'Comprar monedas',
    gcLabel: 'Fun Chips · práctica gratis', scLabel: 'Cash Chips · dinero real', getGC: 'Comprar Cash Chips', firstX2: 'PRIMER DEPÓSITO +100%', free: 'BONO', redeem: 'Retirar', redeemBtn: 'Retirar', amountSC: 'Cantidad ($)', method: 'Método de pago', activity: 'Actividad reciente', demoPay: 'Demo: las fichas se añaden al instante, sin cargo en la tarjeta.', redeemNote: '1 Cash Chip = $1. Retiro mínimo $20. El equipo revisa cada solicitud.',
    premiumH1: 'Apuestas altas.', premiumH2: 'Botes más grandes.', premiumP: 'Cada mesa tiene un saldo mínimo.', unlock: 'Consigue monedas', yourTier: 'Tu nivel',
    createH: 'Crea tu mesa', tableName: 'Nombre de la mesa', coins: 'Monedas', stakes: 'Ciegas', seats: 'Asientos', fillBots: 'Llenar asientos con bots', create: 'Crear mesa', ready: 'MESA LISTA', inviteFriends: 'Invita a tus amigos', code: 'Código', copyLink: 'Copiar link', goTable: 'Ir a la mesa',
    soloH: 'Jugar solo contra bots', soloP: 'Una mesa privada solo para ti y los bots.', start: 'Empezar',
    installH: 'Instala PokerNova', installP: 'Juega desde tu pantalla de inicio como una app.', install: 'Instalar app', notNow: 'Ahora no', iosHint: 'En iPhone: toca Compartir y "Agregar a inicio".',
    tutSkip: 'Saltar guía', next: 'Siguiente', back: 'Atrás', letsPlay: '¡A jugar!',
    tut1h: '¡Hola! Soy Jess. Juguemos tu primera mano.', tut1p: 'Recibes 2 cartas privadas. 5 cartas comunes en el centro. Haz la mejor mano de 5.',
    tut2h: 'En tu turno tienes 3 opciones.', tut2p: 'Retírate si tu mano es débil, iguala para seguir, sube cuando te sientas fuerte. Tienes 20 segundos.',
    tut3h: 'Qué manos ganan.', tut3p: 'Escalera real › Escalera de color › Póker › Full › Color › Escalera › Trío › Doble pareja › Pareja › Carta alta.',
    tut4h: 'Dos tipos de fichas.', tut4p: 'Fun Chips: gratis, para practicar. Cash Chips: dinero real, las compras, juegas y retiras lo que ganas. Cambia arriba.',
    logout: 'Cerrar sesión', language: 'Idioma', stats: 'Tus estadísticas', hands: 'Manos jugadas', net: 'Resultado neto', yourCode: 'Tu código', vip: 'Nivel VIP', referrals: 'Amigos invitados', seeAllOn: 'Modo prueba: ves todas las cartas',
    bjTitle: 'Blackjack · práctica', bjP: 'Fichas de práctica, no usa tus monedas.', deal: 'Repartir', hit: 'Pedir', stand: 'Plantarse', dbl: 'Doblar', dealer: 'CRUPIER', you: 'TÚ', bjWin: '¡Ganas!', bjLose: 'Gana la banca', bjPush: 'Empate', bjBJ: '¡Blackjack!', chips: 'Fichas de práctica',
    copied: '¡Copiado!', toPay: 'Abriendo pago seguro…', payOk: 'Pago recibido · fichas añadidas', payWait: 'Pago en proceso, las fichas llegarán pronto', payCancel: 'Pago cancelado', payErr: 'Pago no disponible, inténtalo de nuevo', payTest: 'TEST · Stripe en modo test · usa la tarjeta 4242 4242 4242 4242, sin cargo real', payLive: 'Pagos seguros con Stripe', bought: 'Fichas añadidas', doubled: '¡Primer depósito duplicado!', requested: 'Retiro solicitado', errLogin: 'Usuario o contraseña incorrectos', errTaken: 'Usuario ya existe', errUser: 'Usuario: 3-16 letras o números', errPass: 'Contraseña: mínimo 4 caracteres', offline: 'Reconectando…', notFound: 'Mesa no encontrada', locked: 'Premium: saldo insuficiente',
  },
  it: {
    lobby: 'Lobby', premium: 'Premium', play: 'Gioca', wallet: 'Monete', profile: 'Io',
    heroTag: 'TORNEO DELLA DOMENICA · 25.000 $ GARANTITI', hero1: 'Il tavolo è aperto.', hero2: 'Siediti e vinci.',
    heroP: "Hold'em contro i bot, con gli amici su invito o online con giocatori reali.", playNow: 'Gioca ora', howTo: 'Come si gioca',
    jackpot: 'JACKPOT', modes: 'Come vuoi giocare?', solo: 'Gioca da solo', soloS: 'Contro i bot, subito', online: 'Tavoli online', onlineS: 'Con giocatori reali', friend: 'Sfida un amico', friendS: 'Crea un tavolo, condividi il link', tour: 'Tornei', tourS: 'In arrivo',
    welcome: 'BONUS DI BENVENUTO', welcomeH: '+100% sul primo deposito', welcomeP: 'Depositi 50 $ e giochi con 100 $ in Cash Chips (bonus fino a 500 $).', doubleBtn: 'Deposita ora',
    invite: 'INVITA UN AMICO', inviteH: 'Ricevete 10 $ in Cash Chips a testa', inviteP: 'Quando il tuo amico si iscrive con il tuo codice.', copy: 'Copia', share: 'Condividi',
    poker: 'Poker', casino: 'Giochi di carte da casinò', liveTables: 'Tavoli live', soon: 'PRESTO', liveB: 'LIVE', practice: 'PROVA',
    takeSeat: 'Siediti', players: 'giocatori', all: 'Tutti',
    signin: 'Accedi', signup: 'Registrati', username: 'Nome utente', password: 'Password', refCode: 'Codice invito (facoltativo)', createAcc: 'Crea account', enter: 'Entra',
    authH1: 'Ogni mano può', authH2: 'cambiarti la serata.', authP: 'Allenati gratis con 50.000 Fun Chips, poi compra le Cash Chips in dollari per giocare con soldi veri. Primo deposito +100%.',
    demo: 'DEMO · ambiente di test · depositi e prelievi simulati, nessun addebito sulla carta',
    fold: 'Passa', check: 'Check', call: 'Vedi', raise: 'Rilancia', bet: 'Punta', allin: 'All-in', halfPot: '½ piatto', potB: 'Piatto', yourTurn: 'Tocca a te', waiting: 'In attesa di giocatori…', nextHand: 'Prossima mano…', leave: 'Esci', chat: 'Chat', send: 'Invia', rebuy: 'Ricompra', sitOut: 'Pausa', sitIn: 'Ci sono', pot: 'PIATTO', wins: 'vince', invited: 'Invita',
    buyIn: 'Buy-in', join: 'Siediti al tavolo', cancel: 'Annulla', min: 'Min', max: 'Max', insufficient: 'Monete insufficienti per questo tavolo', getCoins: 'Prendi monete',
    gcLabel: 'Fun Chips · allenamento gratis', scLabel: 'Cash Chips · soldi veri', getGC: 'Compra Cash Chips', firstX2: 'PRIMO DEPOSITO +100%', free: 'BONUS', redeem: 'Preleva', redeemBtn: 'Preleva', amountSC: 'Importo ($)', method: 'Metodo di pagamento', activity: 'Movimenti recenti', demoPay: 'Demo: le fiches arrivano subito, nessun addebito sulla carta.', redeemNote: '1 Cash Chip = 1 $. Prelievo minimo 20 $. Le richieste sono controllate dal team.',
    premiumH1: 'Tavoli alti.', premiumH2: "Piatti all'altezza.", premiumP: 'Ogni tavolo ha un saldo minimo per entrare.', unlock: 'Prendi monete per sbloccare', yourTier: 'Il tuo livello',
    createH: 'Crea il tuo tavolo', tableName: 'Nome del tavolo', coins: 'Monete', stakes: 'Bui', seats: 'Posti', fillBots: 'Riempi i posti vuoti con bot', create: 'Crea tavolo', ready: 'TAVOLO PRONTO', inviteFriends: 'Invita i tuoi amici', code: 'Codice tavolo', copyLink: 'Copia link', goTable: 'Vai al tavolo',
    soloH: 'Gioca da solo contro i bot', soloP: 'Un tavolo privato solo per te e i bot. Scegli i bui.', start: 'Inizia',
    installH: 'Installa PokerNova', installP: "Gioca dalla schermata Home come una vera app.", install: 'Installa app', notNow: 'Non ora', iosHint: 'Su iPhone: tocca Condividi e poi "Aggiungi alla schermata Home".',
    tutSkip: 'Salta guida', next: 'Avanti', back: 'Indietro', letsPlay: 'Giochiamo',
    tut1h: 'Ciao! Sono Jess. Giochiamo la tua prima mano.', tut1p: 'Ricevi 2 carte coperte. Al centro escono 5 carte comuni. Fai la miglior mano da 5.',
    tut2h: 'Quando tocca a te hai 3 mosse.', tut2p: 'Passa se la mano è debole, Check/Vedi per restare, Rilancia quando sei forte. Hai 20 secondi.',
    tut3h: 'Quali mani vincono.', tut3p: 'Scala reale › Scala colore › Poker › Full › Colore › Scala › Tris › Doppia coppia › Coppia › Carta alta.',
    tut4h: 'Due tipi di fiches.', tut4p: 'Fun Chips: gratis, per allenarti. Cash Chips: soldi veri, le compri, ci giochi e prelevi le vincite. Le cambi dal pulsante in alto.',
    logout: 'Esci', language: 'Lingua', stats: 'Le tue statistiche', hands: 'Mani giocate', net: 'Risultato netto', yourCode: 'Il tuo codice invito', vip: 'Livello VIP', referrals: 'Amici invitati', seeAllOn: 'Modalità test: vedi tutte le carte',
    bjTitle: 'Blackjack · prova', bjP: 'Fiches di prova, le tue monete non vengono usate.', deal: 'Distribuisci', hit: 'Carta', stand: 'Stai', dbl: 'Raddoppia', dealer: 'BANCO', you: 'TU', bjWin: 'Hai vinto!', bjLose: 'Vince il banco', bjPush: 'Pareggio', bjBJ: 'Blackjack!', chips: 'Fiches di prova',
    copied: 'Copiato!', toPay: 'Apertura pagamento sicuro…', payOk: 'Pagamento ricevuto · fiches accreditate', payWait: 'Pagamento in elaborazione, le fiches arrivano a breve', payCancel: 'Pagamento annullato', payErr: 'Pagamento non disponibile, riprova', payTest: 'TEST · Stripe in modalità test · usa la carta 4242 4242 4242 4242, nessun addebito reale', payLive: 'Pagamenti sicuri con Stripe', bought: 'Fiches aggiunte', doubled: 'Primo deposito raddoppiato!', requested: 'Prelievo richiesto', errLogin: 'Nome utente o password errati', errTaken: 'Nome utente già usato', errUser: 'Nome utente: 3-16 lettere o numeri', errPass: 'Password: almeno 4 caratteri', offline: 'Riconnessione…', notFound: 'Tavolo non trovato', locked: 'Premium: saldo insufficiente',
  },
};
const T2 = {
  en: { tourS: 'Sit & Go · win prizes', tourH: 'Sit & Go Tournaments', tourP: '6 players, 1,500 chips, blinds up every 6 hands. Top 2 get paid. Empty seats are filled by bots when the clock runs out.', register: 'Register', registered: 'Registered', startsIn: 'Starts in', prizes: 'Prizes', fee: 'fee', unregister: 'Unregister', level: 'Level', nextLevel: 'next level in', handsW: 'hands', finished: 'You finished', youWon: 'You won', backLobby: 'Back to lobby', running: 'running', waitPlayers: 'Waiting for players', results: 'Results', returnTable: 'Return to table',
    drawBtn: 'Draw', standPat: 'Stand pat', tapDiscard: 'Tap the cards you want to change, then Draw.', street: 'street', drawPhase: 'DRAW', tables: 'Tables', playSolo: 'Play solo', game: 'Game', noTables: 'No tables for this game in this currency yet — start a solo table.',
    casinoP: 'Play against the house with your coins.', deal: 'Deal', again: 'Deal again', bet: 'Bet', ante: 'Ante', pairplus: 'Pair Plus', blind: 'Blind', split: 'Split', playB: 'Play', player: 'Player', banker: 'Banker', tie: 'Tie', paytable: 'Rules & payouts', total: 'Total', lastResult: 'Result', peekT: 'TEST · dealer cards',
    res_win: 'You win!', res_lose: 'Dealer wins', res_push: 'Push', res_fold: 'Folded', res_blackjack: 'Blackjack! 3:2', res_dealer_blackjack: 'Dealer blackjack', res_dealer_not_qualify: "Dealer doesn't qualify", res_bust: 'Bust', res_win_dealer_not_qualify: "You win · dealer doesn't qualify", res_player: 'Player wins', res_banker: 'Banker wins', res_tie: 'Tie',
    casinoStats: 'Casino', sngStats: 'Sit & Go', rounds: 'rounds', played: 'played', itm: 'in the money' },
  es: { tourS: 'Sit & Go · gana premios', tourH: 'Torneos Sit & Go', tourP: '6 jugadores, 1.500 fichas, ciegas suben cada 6 manos. Cobran los 2 primeros. Los asientos vacíos se llenan con bots.', register: 'Inscribirse', registered: 'Inscritos', startsIn: 'Empieza en', prizes: 'Premios', fee: 'tasa', unregister: 'Desinscribirse', level: 'Nivel', nextLevel: 'siguiente nivel en', handsW: 'manos', finished: 'Terminaste', youWon: 'Ganaste', backLobby: 'Volver al lobby', running: 'en juego', waitPlayers: 'Esperando jugadores', results: 'Resultados', returnTable: 'Volver a la mesa',
    drawBtn: 'Cambiar', standPat: 'Me planto', tapDiscard: 'Toca las cartas que quieres cambiar y pulsa Cambiar.', street: 'calle', drawPhase: 'CAMBIO', tables: 'Mesas', playSolo: 'Jugar solo', game: 'Juego', noTables: 'Aún no hay mesas de este juego en esta moneda — juega solo.',
    casinoP: 'Juega contra la banca con tus monedas.', deal: 'Repartir', again: 'Otra vez', bet: 'Apuesta', ante: 'Ante', pairplus: 'Pair Plus', blind: 'Ciega', split: 'Separar', playB: 'Jugar', player: 'Jugador', banker: 'Banca', tie: 'Empate', paytable: 'Reglas y pagos', total: 'Total', lastResult: 'Resultado', peekT: 'TEST · cartas de la banca',
    res_win: '¡Ganas!', res_lose: 'Gana la banca', res_push: 'Empate', res_fold: 'Retirado', res_blackjack: '¡Blackjack! 3:2', res_dealer_blackjack: 'Blackjack de la banca', res_dealer_not_qualify: 'La banca no califica', res_bust: 'Te pasaste', res_win_dealer_not_qualify: 'Ganas · la banca no califica', res_player: 'Gana Jugador', res_banker: 'Gana Banca', res_tie: 'Empate',
    casinoStats: 'Casino', sngStats: 'Sit & Go', rounds: 'rondas', played: 'jugados', itm: 'en premios' },
  it: { tourS: 'Sit & Go · vinci premi', tourH: 'Tornei Sit & Go', tourP: '6 giocatori, 1.500 fiches, bui che salgono ogni 6 mani. Pagati i primi 2. Allo scadere del tempo i posti vuoti si riempiono di bot.', register: 'Iscriviti', registered: 'Iscritti', startsIn: 'Parte tra', prizes: 'Premi', fee: 'commissione', unregister: 'Annulla iscrizione', level: 'Livello', nextLevel: 'prossimo livello tra', handsW: 'mani', finished: 'Sei arrivato', youWon: 'Hai vinto', backLobby: 'Torna alla lobby', running: 'in corso', waitPlayers: 'In attesa di giocatori', results: 'Classifica', returnTable: 'Torna al tavolo',
    drawBtn: 'Cambia', standPat: 'Servito', tapDiscard: 'Tocca le carte da cambiare, poi Cambia.', street: 'strada', drawPhase: 'CAMBIO', tables: 'Tavoli', playSolo: 'Gioca da solo', game: 'Gioco', noTables: 'Ancora nessun tavolo di questo gioco in questa moneta — apri un tavolo da solo.',
    casinoP: 'Gioca contro il banco con le tue monete.', deal: 'Distribuisci', again: 'Rigioca', bet: 'Puntata', ante: 'Ante', pairplus: 'Pair Plus', blind: 'Blind', split: 'Dividi', playB: 'Gioca', player: 'Giocatore', banker: 'Banco', tie: 'Pareggio', paytable: 'Regole e pagamenti', total: 'Totale', lastResult: 'Risultato', peekT: 'TEST · carte del banco',
    res_win: 'Hai vinto!', res_lose: 'Vince il banco', res_push: 'Pareggio', res_fold: 'Hai passato', res_blackjack: 'Blackjack! 3:2', res_dealer_blackjack: 'Blackjack del banco', res_dealer_not_qualify: 'Il banco non si qualifica', res_bust: 'Sballato', res_win_dealer_not_qualify: 'Hai vinto · il banco non si qualifica', res_player: 'Vince Giocatore', res_banker: 'Vince Banco', res_tie: 'Pareggio',
    casinoStats: 'Casinò', sngStats: 'Sit & Go', rounds: 'giocate', played: 'giocati', itm: 'a premio' },
};
const T3 = {
  en: { idH: 'Verify your identity', idP: 'Needed only to withdraw: we check that the account is really yours.', idStep1: 'Tax code & ID', idStep2: 'Document photos', chatEmpty: 'Say hi to the table 👋', chatPh: 'Write a message…', players: 'players', docsH: 'Upload your documents', docsP: 'Clear photos, all four corners visible. Accepted: JPG, PNG or PDF.', fIdFront: 'ID document · front', fIdBack: 'ID document · back', fResidence: 'Proof of residence', fResidenceHint: 'Utility bill, bank statement or residence certificate (last 3 months)', upload: 'Upload', replace: 'Replace', uploaded: 'Uploaded', later: 'Later', docsDone: 'Documents uploaded: we will check them shortly.', docsMissing: 'To withdraw, verify your identity: tax code, ID document and proof of residence.', e_file_type: 'Use a photo (JPG/PNG) or a PDF.', e_file_small: 'The file is too small or unreadable.', e_upload: 'Upload failed, try again.', stepAcc: 'Account', stepMe: 'Personal details', stepDoc: 'Identity document', next: 'Continue', backB: 'Back', userOrEmail: 'Username or email', pwHint: 'At least 8 characters, letters and numbers',
    firstName: 'First name', lastName: 'Last name', birthDate: 'Date of birth', email: 'Email', phone: 'Mobile number', country: 'Country of residence', taxCode: 'Tax code', taxCodeIT: 'Codice fiscale', address: 'Address', city: 'City', zip: 'ZIP / Postal code',
    docType: 'Document type', docId: 'ID card', docPassport: 'Passport', docLicense: 'Driving licence', docNumber: 'Document number', docExpiry: 'Expiry date',
    consent: 'I am over 18 and accept the Terms and the Privacy Policy. My details are true.', kycH: 'Complete your profile', kycP: 'To deposit and play with real money we need your personal details. Identity is checked only when you withdraw.', kycSave: 'Save details',
    kycDone: 'Details saved', kycPending: 'Under review', kycVerified: 'Verified', kycRejected: 'Rejected, contact support', myData: 'Personal details', kycMissing: 'Complete your details to deposit and play for real money.', kycCta: 'Complete now',
    e_kyc_name: 'Enter your first and last name.', e_kyc_birth: 'Check your date of birth.', e_kyc_age: 'You must be at least 18 to play.', e_kyc_email: 'Enter a valid email.', e_kyc_email_taken: 'This email is already registered.', e_kyc_phone: 'Enter a valid mobile number.', e_kyc_country: 'Choose your country.', e_kyc_cf: 'The codice fiscale is not valid or does not match your date of birth.', e_kyc_address: 'Enter your full address.', e_kyc_doc: 'Enter the document details.', e_kyc_doc_expired: 'Your document has expired.', e_kyc_consent: 'Please accept the terms to continue.', e_password8: 'Password: at least 8 characters with letters and numbers.',
    currencyErr: 'This table uses a different currency.', sessionExp: 'Session expired, sign in again.', cardH: 'Pay by card', cardName: 'Cardholder name', payNow: 'Pay', cardSafe: 'Secure payment by Stripe: card details never reach our servers.', iban: 'IBAN', ibanHint: 'Account in your name' },
  es: { idH: 'Verifica tu identidad', idP: 'Solo hace falta para retirar: comprobamos que la cuenta es tuya.', idStep1: 'Número fiscal y documento', idStep2: 'Fotos del documento', chatEmpty: 'Saluda a la mesa 👋', chatPh: 'Escribe un mensaje…', players: 'jugadores', docsH: 'Sube tus documentos', docsP: 'Fotos nítidas, con las cuatro esquinas visibles. Formatos: JPG, PNG o PDF.', fIdFront: 'Documento · anverso', fIdBack: 'Documento · reverso', fResidence: 'Comprobante de domicilio', fResidenceHint: 'Factura, extracto bancario o certificado de residencia (últimos 3 meses)', upload: 'Subir', replace: 'Cambiar', uploaded: 'Subido', later: 'Más tarde', docsDone: 'Documentos subidos: los revisaremos en breve.', docsMissing: 'Para retirar, verifica tu identidad: número fiscal, documento y comprobante de domicilio.', e_file_type: 'Usa una foto (JPG/PNG) o un PDF.', e_file_small: 'El archivo es demasiado pequeño o no se lee.', e_upload: 'Error al subir, inténtalo de nuevo.', stepAcc: 'Cuenta', stepMe: 'Datos personales', stepDoc: 'Documento de identidad', next: 'Continuar', backB: 'Atrás', userOrEmail: 'Usuario o email', pwHint: 'Mínimo 8 caracteres, letras y números',
    firstName: 'Nombre', lastName: 'Apellidos', birthDate: 'Fecha de nacimiento', email: 'Email', phone: 'Móvil', country: 'País de residencia', taxCode: 'Número fiscal', taxCodeIT: 'Codice fiscale', address: 'Dirección', city: 'Ciudad', zip: 'Código postal',
    docType: 'Tipo de documento', docId: 'Documento de identidad', docPassport: 'Pasaporte', docLicense: 'Licencia de conducir', docNumber: 'Número del documento', docExpiry: 'Fecha de vencimiento',
    consent: 'Soy mayor de 18 años y acepto los Términos y la Política de privacidad. Mis datos son verdaderos.', kycH: 'Completa tu perfil', kycP: 'Para depositar y jugar con dinero real necesitamos tus datos. La identidad se verifica solo al retirar.', kycSave: 'Guardar datos',
    kycDone: 'Datos guardados', kycPending: 'En revisión', kycVerified: 'Verificado', kycRejected: 'Rechazado, contacta con soporte', myData: 'Datos personales', kycMissing: 'Completa tus datos para depositar y jugar con dinero real.', kycCta: 'Completar ahora',
    e_kyc_name: 'Escribe nombre y apellidos.', e_kyc_birth: 'Revisa la fecha de nacimiento.', e_kyc_age: 'Debes tener al menos 18 años.', e_kyc_email: 'Escribe un email válido.', e_kyc_email_taken: 'Este email ya está registrado.', e_kyc_phone: 'Escribe un móvil válido.', e_kyc_country: 'Elige tu país.', e_kyc_cf: 'El codice fiscale no es válido o no coincide con la fecha de nacimiento.', e_kyc_address: 'Escribe la dirección completa.', e_kyc_doc: 'Escribe los datos del documento.', e_kyc_doc_expired: 'El documento está vencido.', e_kyc_consent: 'Acepta los términos para continuar.', e_password8: 'Contraseña: mínimo 8 caracteres con letras y números.',
    currencyErr: 'Esta mesa usa otra moneda.', sessionExp: 'Sesión caducada, vuelve a entrar.', cardH: 'Pagar con tarjeta', cardName: 'Titular de la tarjeta', payNow: 'Pagar', cardSafe: 'Pago seguro con Stripe: los datos de la tarjeta no pasan por nuestros servidores.', iban: 'IBAN', ibanHint: 'Cuenta a tu nombre' },
  it: { idH: 'Verifica la tua identità', idP: 'Serve solo per prelevare: controlliamo che l’account sia davvero tuo.', idStep1: 'Codice fiscale e documento', idStep2: 'Foto dei documenti', chatEmpty: 'Saluta il tavolo 👋', chatPh: 'Scrivi un messaggio…', players: 'giocatori', docsH: 'Carica i documenti', docsP: 'Foto nitide, con tutti e quattro gli angoli visibili. Formati: JPG, PNG o PDF.', fIdFront: 'Documento · fronte', fIdBack: 'Documento · retro', fResidence: 'Prova di residenza', fResidenceHint: 'Bolletta, estratto conto o certificato di residenza (ultimi 3 mesi)', upload: 'Carica', replace: 'Sostituisci', uploaded: 'Caricato', later: 'Più tardi', docsDone: 'Documenti caricati: li verificheremo a breve.', docsMissing: 'Per prelevare verifica la tua identità: codice fiscale, documento e prova di residenza.', e_file_type: 'Usa una foto (JPG/PNG) o un PDF.', e_file_small: 'Il file è troppo piccolo o illeggibile.', e_upload: 'Caricamento non riuscito, riprova.', stepAcc: 'Account', stepMe: 'Dati personali', stepDoc: 'Documento d’identità', next: 'Continua', backB: 'Indietro', userOrEmail: 'Nome utente o email', pwHint: 'Almeno 8 caratteri, lettere e numeri',
    firstName: 'Nome', lastName: 'Cognome', birthDate: 'Data di nascita', email: 'Email', phone: 'Cellulare', country: 'Paese di residenza', taxCode: 'Codice fiscale', taxCodeIT: 'Codice fiscale', address: 'Indirizzo', city: 'Città', zip: 'CAP',
    docType: 'Tipo di documento', docId: 'Carta d’identità', docPassport: 'Passaporto', docLicense: 'Patente di guida', docNumber: 'Numero del documento', docExpiry: 'Data di scadenza',
    consent: 'Dichiaro di essere maggiorenne e accetto Termini e Informativa privacy. I miei dati sono veri.', kycH: 'Completa il profilo', kycP: 'Per depositare e giocare con soldi veri servono i tuoi dati personali. L’identità si verifica solo quando prelevi.', kycSave: 'Salva i dati',
    kycDone: 'Dati salvati', kycPending: 'In verifica', kycVerified: 'Verificato', kycRejected: 'Rifiutato, contatta l’assistenza', myData: 'Dati personali', kycMissing: 'Completa i tuoi dati per depositare e giocare con soldi veri.', kycCta: 'Completa ora',
    e_kyc_name: 'Inserisci nome e cognome.', e_kyc_birth: 'Controlla la data di nascita.', e_kyc_age: 'Devi avere almeno 18 anni per giocare.', e_kyc_email: 'Inserisci un’email valida.', e_kyc_email_taken: 'Questa email è già registrata.', e_kyc_phone: 'Inserisci un numero di cellulare valido.', e_kyc_country: 'Scegli il paese.', e_kyc_cf: 'Il codice fiscale non è valido o non corrisponde alla data di nascita.', e_kyc_address: 'Inserisci l’indirizzo completo.', e_kyc_doc: 'Inserisci i dati del documento.', e_kyc_doc_expired: 'Il documento è scaduto.', e_kyc_consent: 'Accetta i termini per continuare.', e_password8: 'Password: almeno 8 caratteri con lettere e numeri.',
    currencyErr: 'Questo tavolo usa un’altra valuta.', sessionExp: 'Sessione scaduta, accedi di nuovo.', cardH: 'Paga con carta', cardName: 'Intestatario della carta', payNow: 'Paga', cardSafe: 'Pagamento sicuro con Stripe: i dati della carta non passano dai nostri server.', iban: 'IBAN', ibanHint: 'Conto intestato a te' },
};
for (const l in T2) Object.assign(T[l], T2[l]);
for (const l in T3) Object.assign(T[l], T3[l]);
const ACT_LABEL = { en: { FOLD: 'FOLD', CHECK: 'CHECK', CALL: 'CALL', BET: 'BET', RAISE: 'RAISE', 'ALL-IN': 'ALL-IN', SB: 'SB', BB: 'BB' }, es: { FOLD: 'RETIRA', CHECK: 'PASA', CALL: 'IGUALA', BET: 'APUESTA', RAISE: 'SUBE', 'ALL-IN': 'ALL-IN', SB: 'CP', BB: 'CG' }, it: { FOLD: 'PASSA', CHECK: 'CHECK', CALL: 'VEDE', BET: 'PUNTA', RAISE: 'RILANCIA', 'ALL-IN': 'ALL-IN', SB: 'SB', BB: 'BB' } };
const HAND_I18N = { es: { 'Three Card Poker': 'Three Card Poker', 'High Card': 'Carta alta', Pair: 'Pareja', 'Two Pair': 'Doble pareja', 'Three of a Kind': 'Trío', Straight: 'Escalera', Flush: 'Color', 'Full House': 'Full', 'Four of a Kind': 'Póker', 'Straight Flush': 'Escalera de color', 'Royal Flush': 'Escalera real' }, it: { 'High Card': 'Carta alta', Pair: 'Coppia', 'Two Pair': 'Doppia coppia', 'Three of a Kind': 'Tris', Straight: 'Scala', Flush: 'Colore', 'Full House': 'Full', 'Four of a Kind': 'Poker', 'Straight Flush': 'Scala colore', 'Royal Flush': 'Scala reale' } };

// ───────────────────────── stato ─────────────────────────
const S = {
  token: sessionStorage.getItem('pn_token') || '', user: null, geoMoney: 'USD', lobby: [], table: null, packs: {}, minRedeem: 5000,
  mode: localStorage.getItem('pn_mode') || 'GC', lang: localStorage.getItem('pn_lang') || (navigator.language || 'en').slice(0, 2),
  authTab: 'signup', sngs: [], cg: localStorage.getItem('pn_cg') || 'blackjack', cr: null, cbusy: false, cbet: {}, discards: new Set(), discKey: '', bacSide: 'banker', pp: true, varFilter: 'all', raiseTo: null, raiseKey: '', ws: null, wsOk: false, installEvt: null, chatOpen: false, created: null, lobbyFilter: 'all',
  pendingCode: new URLSearchParams(location.search).get('t'), ref: new URLSearchParams(location.search).get('ref'),
  offset: 0,
};
if (!T[S.lang]) S.lang = 'en';
try { localStorage.removeItem('pn_token'); } catch (e) { }
const MONEYC = () => (S.user && S.user.money) || S.geoMoney || 'USD';
const SYM = () => (MONEYC() === 'EUR' ? '€' : '$');
const eurify = (v) => typeof v === 'string' ? v.replace(/\$/g, '€').replace(/in dollari/g, 'in euro').replace(/in dollars/g, 'in euros').replace(/en dólares/g, 'en euros').replace(/dollari/g, 'euro').replace(/dollars/g, 'euros').replace(/dólares/g, 'euros') : Array.isArray(v) ? v.map(eurify) : v;
const tRaw = (k) => (T[S.lang] && T[S.lang][k]) || T.en[k] || k;
const t = (k) => { const v = tRaw(k); return MONEYC() === 'EUR' ? eurify(v) : v; };
const hn = (h) => (HAND_I18N[S.lang] && HAND_I18N[S.lang][h]) || h;
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const curL = (c) => (c === 'SC' ? '' : ' FUN');
const curN = (c) => (c === 'SC' ? 'CASH ' + SYM() : 'FUN');
const fmt = (units, cur) => cur === 'SC' ? (units < 0 ? '-' + SYM() : SYM()) + (Math.abs(units) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : Math.round(units).toLocaleString('en-US');
const fmtS = (units, cur) => cur === 'SC' ? SYM() + (units / 100 >= 1000 ? (units / 100000).toFixed(1) + 'K' : (units / 100).toFixed(units % 100 ? 2 : 0)) : units >= 1e6 ? (units / 1e6).toFixed(units % 1e6 ? 1 : 0) + 'M' : units >= 1e4 ? Math.round(units / 1000) + 'K' : units.toLocaleString('en-US');
function toast(msg) { $toast.textContent = msg; $toast.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => $toast.classList.remove('on'), 2200); }
function vib(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } }

// ───────────────────────── grafica ─────────────────────────
function burst(cx, cy, ro, ri, n) { const p = []; for (let i = 0; i < 2 * n; i++) { const r = i % 2 ? ri : ro; const a = (-90 + i * 180 / n) * Math.PI / 180; p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } return p.join(' '); }
const CHIP_INNER = (() => {
  let ins = ''; for (let k = 0; k < 8; k++) ins += `<rect x="47.5" y="12" width="5" height="7" rx="1" fill="#FFF3C4" transform="rotate(${22.5 + 45 * k} 50 50)"/>`;
  return `<defs><linearGradient id="pnG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".45" stop-color="#E9BC52"/><stop offset="1" stop-color="#B8862B"/></linearGradient></defs><polygon points="${burst(50, 50, 49, 37, 16)}" fill="url(#pnG)" opacity=".55"/><circle cx="50" cy="50" r="38" fill="url(#pnG)"/><circle cx="50" cy="50" r="30" fill="#0B3A27"/>${ins}<path d="M50 33 Q54 46 67 50 Q54 54 50 67 Q46 54 33 50 Q46 46 50 33 Z" fill="url(#pnG)"/><circle cx="50" cy="50" r="2.6" fill="#FFF3C4"/>`;
})();
const chip = (s) => `<svg viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true" style="flex-shrink:0">${CHIP_INNER}</svg>`;
const wordmark = (h) => `<span role="img" aria-label="PokerNova" style="display:inline-flex;align-items:center;font-family:'Space Grotesk',sans-serif;font-size:${h}px;font-weight:700;letter-spacing:-.02em;line-height:1;white-space:nowrap"><span style="font-weight:500;color:#fff">poker</span><span class="gold-text">n</span>${chip(Math.round(h * 0.78))}<span class="gold-text">va</span></span>`;
function avatar(a, size, ring) {
  a = a || { skin: '#E8B48A', hair: '#3A2618', bg: '#3DDC97', shirt: '#1E2A3A' };
  const shade = { '#F3D2B5': '#E2B897', '#E8B48A': '#D39C70', '#C68A5E': '#AD7248', '#8D5A3B': '#77482D', '#5E3A26': '#4C2E1D' }[a.skin] || a.skin;
  const longHair = a.long ? `<path d="M22 52 C18 24 34 12 50 12 C66 12 82 24 78 52 L80 84 L20 84 Z" fill="${a.hair}"/>` : '';
  const top = a.long ? `<path d="M29 44 C28 26 40 18 52 19 C64 20 73 28 71 44 C66 34 58 29 48 31 C40 33 34 38 29 44 Z" fill="${a.hair}"/>` : `<path d="M28 42 C26 24 38 16 52 17 C66 18 75 26 72 42 C68 32 60 28 50 30 C40 32 33 34 28 42 Z" fill="${a.hair}"/>`;
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="avatar" style="border-radius:50%;border:${ring || '2px solid #222A38'};box-sizing:border-box;flex-shrink:0;display:block"><rect width="100" height="100" fill="${a.bg}"/>${longHair}<path d="M14 104 C16 80 32 72 50 72 C68 72 84 80 86 104 Z" fill="${a.shirt}"/><rect x="43" y="60" width="14" height="16" rx="6" fill="${shade}"/><ellipse cx="50" cy="46" rx="21" ry="24" fill="${a.skin}"/><ellipse cx="29" cy="48" rx="4" ry="6" fill="${a.skin}"/><ellipse cx="71" cy="48" rx="4" ry="6" fill="${a.skin}"/>${top}<path d="M38 46 Q42 42 46 46" fill="none" stroke="#2A1A12" stroke-width="2.4" stroke-linecap="round"/><path d="M54 46 Q58 42 62 46" fill="none" stroke="#2A1A12" stroke-width="2.4" stroke-linecap="round"/><circle cx="37" cy="54" r="3.5" fill="#FF8A8A" opacity=".45"/><circle cx="63" cy="54" r="3.5" fill="#FF8A8A" opacity=".45"/><path d="M40 55 Q50 67 60 55 Z" fill="#fff" stroke="#7A2E2E" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
}
const JESS = { skin: '#C68A5E', hair: '#1A120C', bg: '#F2C95C', shirt: '#0E4A32', long: true };
const SUIT = { s: '♠', h: '♥', d: '♦', c: '♣' };
function card(c, cls) {
  if (!c) return `<div class="c slot ${cls || ''}"></div>`;
  if (c === '??') return `<div class="c back ${cls || ''}"></div>`;
  const r = c[0] === 'T' ? '10' : c[0]; const s = c[1];
  return `<div class="c ${s === 'h' || s === 'd' ? 'r' : ''} ${cls || ''}"><span>${r}</span><span class="s">${SUIT[s]}</span></div>`;
}
const ICONS = {
  lobby: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  premium: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 8l4 4 5-7 5 7 4-4-2 11H5L3 8Z"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="#1A1405" aria-hidden="true"><path d="M12 3c3 4 7 6 7 10a4 4 0 0 1-7 2.6A4 4 0 0 1 5 13c0-4 4-6 7-10Zm0 12-2 6h4l-2-6Z"/></svg>',
  wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/></svg>',
  profile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5"/></svg>',
  chat: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  share: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.3M8.2 13.2l7.6 4.3"/></svg>',
  back: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
};

// ───────────────────────── API & WebSocket ─────────────────────────
async function api(path, body) {
  const r = await fetch('/pokernova/api' + path, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + S.token }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && S.user && path !== '/login') { toast(t('sessionExp')); logout(); }
  if (r.ok === false && j.error === 'kyc') setTimeout(openKyc, 0);
  if (r.ok === false && j.error === 'docs') setTimeout(() => openDocs(), 0);
  if (!r.ok) throw Object.assign(new Error(j.error || 'error'), { code: j.error, status: r.status });
  return j;
}
let wsTry = 0;
function connect() {
  if (S.ws && S.ws.readyState <= 1) return;
  const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/pokernova/ws');
  S.ws = ws;
  ws.onopen = () => { wsTry = 0; ws.send(JSON.stringify({ type: 'auth', token: S.token })); };
  ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } onMsg(m); };
  ws.onclose = () => { S.wsOk = false; if (S.user) { setTimeout(connect, Math.min(8000, 500 * 2 ** wsTry++)); if (route() === 'table') toast(t('offline')); } };
}
const wsend = (m) => { if (S.ws && S.ws.readyState === 1) S.ws.send(JSON.stringify(m)); };
function onMsg(m) {
  if (m.type === 'auth') { if (!m.ok) return logout(); S.wsOk = true; S.user = m.user; if (S.pendingCode) { wsend({ type: 'join', code: S.pendingCode }); S.pendingCode = null; history.replaceState(null, '', '/pokernova#table'); } return; }
  if (m.type === 'me') { S.user = m.user; if (route() !== 'table') render(true); else renderTableBar(); return; }
  if (m.type === 'lobby') { S.lobby = m.tables; if (m.money && S.user) S.user.money = m.money; if (m.sngs) S.sngs = m.sngs; if (['lobby', 'premium', 'tournaments'].includes(route())) render(true); return; }
  if (m.type === 'sng_result') { showSngResult(m); return; }
  if (m.type === 'table') {
    const prev = S.table; S.table = m.table; S.offset = m.table.now - Date.now();
    if (prev && prev.id === m.table.id && (m.table.chat || []).length > (prev.chat || []).length && !S.chatOpen && !wideChat()) S.chatUnread = (S.chatUnread || 0) + 1;
    if (route() === 'table') setTimeout(() => { dealerAnimate(prev, m.table); chipAnimate(prev, m.table); }, 0);
    const myTurn = m.table.legal && (!prev || prev.toAct !== m.table.toAct || prev.handNo !== m.table.handNo);
    if (myTurn) vib(60);
    if (route() !== 'table') go('table'); else renderTable();
    if (!localStorage.getItem('pn_tut')) showTutorial();
    return;
  }
  if (m.type === 'left') { S.table = null; go('lobby'); return; }
  if (m.type === 'created') { S.created = m; return; }
  if (m.type === 'error') {
    if (m.error === 'kyc') { openKyc(); return; }
    const map = { insufficient: t('insufficient'), not_found: t('notFound'), premium_locked: t('locked'), table_full: 'Table full', started: 'Already started', currency: t('currencyErr') };
    toast(map[m.error] || m.error);
    if (m.error === 'insufficient' || m.error === 'premium_locked') go('wallet');
  }
}

// ───────────────────────── router ─────────────────────────
const route = () => { const r = location.hash.replace('#', '') || 'lobby'; return r.startsWith('casino') ? 'casino' : r; };
function go(r) { if (location.hash.replace('#', '') === r) render(); else location.hash = r; }
window.addEventListener('hashchange', () => { if (route() !== 'table' && S.table && S.table.mySeat < 0) { wsend({ type: 'lobby' }); S.table = null; } render(); });
function render(keepSheet) {
  if (keepSheet !== true) closeSheet();
  if (!S.user) return renderAuth();
  const r = route();
  if (r === 'table') { if (!S.table) { location.hash = 'lobby'; return; } return renderTable(true); }
  if (r === 'casino') { const g = location.hash.split('-')[1]; if (g && CASINO.some((x) => x.k === g)) S.cg = g; }
  const body = { lobby: viewLobby, premium: viewPremium, wallet: viewWallet, profile: viewProfile, create: viewCreate, tournaments: viewTour, casino: viewCasino }[r] || viewLobby;
  const enter = S.lastView !== r; S.lastView = r;
  $app.innerHTML = `<div class="shell ${enter ? 'enter' : ''}">${topbar()}${tabbar(r)}<main class="main">${body()}<p class="footer-note">${esc(t(S.payMode === 'live' ? 'payLive' : S.payMode === 'test' ? 'payTest' : 'demo'))}</p></main></div>`;
  bindCommon();
  maybeInstallBanner();
}
function topbar() {
  const u = S.user;
  return `<header class="topbar"><a href="#lobby" aria-label="PokerNova home" style="display:flex;align-items:center">${wordmark(24)}</a><div class="grow"></div>
  <div class="wallet-pill" role="group" aria-label="Coins">
    <button class="gc ${S.mode === 'GC' ? 'on' : ''}" data-mode="GC" aria-pressed="${S.mode === 'GC'}"><i class="coin coin-gc"></i>${fmtS(u.gc, 'GC')}</button>
    <button class="sc ${S.mode === 'SC' ? 'on' : ''}" data-mode="SC" aria-pressed="${S.mode === 'SC'}"><i class="coin coin-sc"></i>${fmtS(u.sc, 'SC')}</button>
  </div><button class="icon-btn qbtn" data-coins aria-label="${cz().more}">?</button></header>`;
}
function tabbar(r) {
  const items = [['lobby', 'lobby'], ['premium', 'premium'], ['create', 'play'], ['wallet', 'wallet'], ['profile', 'profile']];
  return `<nav class="tabbar" aria-label="Main">${items.map(([k, ic]) => k === 'create'
    ? `<button class="play ${r === k ? 'on' : ''}" data-go="${k}"><span class="ic">${ICONS.play}</span>${t('play')}</button>`
    : `<button class="${r === k ? 'on' : ''}" data-go="${k}" aria-current="${r === k ? 'page' : 'false'}">${ICONS[ic]}${t(k === 'wallet' ? 'wallet' : k)}</button>`).join('')}</nav>`;
}
function bindCommon() {
  $app.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => go(b.dataset.go));
  $app.querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => { S.mode = b.dataset.mode; localStorage.setItem('pn_mode', S.mode); render(); toast(S.mode === 'GC' ? cz().gcT + ' · ' + cz().gcTag : cz().scT + ' · ' + cz().scTag); });
  $app.querySelectorAll('[data-join]').forEach((b) => b.onclick = () => openBuyIn(S.lobby.find((x) => x.id === b.dataset.join)));
  $app.querySelectorAll('[data-copy]').forEach((b) => b.onclick = () => copy(b.dataset.copy));
  $app.querySelectorAll('[data-share]').forEach((b) => b.onclick = () => shareLink(b.dataset.share, b.dataset.title));
  $app.querySelectorAll('[data-solo]').forEach((b) => b.onclick = () => openSolo(b.dataset.solo || 'holdem'));
  $app.querySelectorAll('[data-variant]').forEach((b) => b.onclick = () => openVariant(b.dataset.variant));
  $app.querySelectorAll('[data-casino]').forEach((b) => b.onclick = () => { S.cr = null; go('casino-' + b.dataset.casino); });
  $app.querySelectorAll('[data-vf]').forEach((b) => b.onclick = () => { S.varFilter = b.dataset.vf; render(); setTimeout(() => { const l = document.getElementById('live'); if (l) l.scrollIntoView(); }, 0); });
  $app.querySelectorAll('[data-tut]').forEach((b) => b.onclick = () => showTutorial(true));
  $app.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => setLang(b.dataset.lang));
  $app.querySelectorAll('[data-coins]').forEach((b) => b.onclick = showCoinsInfo);
}
function setLang(l) { S.lang = l; localStorage.setItem('pn_lang', l); document.documentElement.lang = l; if (S.user) api('/lang', { lang: l }).catch(() => { }); render(); }
function copy(txt) { (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast(t('copied')), () => { prompt('', txt); }); }
function shareLink(url, title) { if (navigator.share) navigator.share({ title: title || 'PokerNova', text: title || 'PokerNova', url }).catch(() => { }); else copy(url); }
const base = () => location.origin + '/pokernova';

// ───────────────────────── AUTH ─────────────────────────
// ───────────── campi anagrafici (iscrizione e completamento profilo) ─────────────
const COUNTRIES = [['IT', 'Italia'], ['US', 'United States'], ['SM', 'San Marino'], ['CH', 'Svizzera / Schweiz'], ['ES', 'España'], ['FR', 'France'], ['DE', 'Deutschland'], ['GB', 'United Kingdom'], ['RO', 'România'], ['AL', 'Shqipëri'], ['EG', 'Egypt'], ['MX', 'México'], ['CA', 'Canada'], ['OT', '—']];
S.kycDraft = S.kycDraft || {};
const KD = (k, d) => esc(S.kycDraft[k] != null ? S.kycDraft[k] : (d || ''));
function personFields() {
  const c = S.kycDraft.country || (MONEYC() === 'EUR' ? 'IT' : 'US');
  return `<div class="grid2"><label class="field">${t('firstName')}<input name="firstName" autocomplete="given-name" required minlength="2" value="${KD('firstName')}"></label><label class="field">${t('lastName')}<input name="lastName" autocomplete="family-name" required minlength="2" value="${KD('lastName')}"></label></div>
  <label class="field">${t('birthDate')}<input name="birthDate" type="date" autocomplete="bday" required value="${KD('birthDate')}" max="${new Date(Date.now() - 18 * 365.25 * 864e5).toISOString().slice(0, 10)}"></label>
  <label class="field">${t('email')}<input name="email" type="email" autocomplete="email" required value="${KD('email')}"></label>
  <label class="field">${t('phone')}<input name="phone" type="tel" autocomplete="tel" required inputmode="tel" placeholder="${c === 'IT' ? '+39 333 123 4567' : '+1 555 123 4567'}" value="${KD('phone')}"></label>
  <label class="field">${t('country')}<select name="country" autocomplete="country">${COUNTRIES.map(([k, n]) => `<option value="${k}" ${k === c ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <label class="field">${t('address')}<input name="address" autocomplete="street-address" required value="${KD('address')}"></label>
  <div class="grid2"><label class="field">${t('city')}<input name="city" autocomplete="address-level2" required value="${KD('city')}"></label><label class="field">${t('zip')}<input name="zip" autocomplete="postal-code" required inputmode="numeric" value="${KD('zip')}"></label></div>
  ${consentField()}`;
}
const consentField = () => `<label style="display:flex;gap:10px;align-items:flex-start;font-size:13px;line-height:1.4;color:var(--muted)"><input type="checkbox" name="consent" ${S.kycDraft.consent ? 'checked' : ''} required style="width:22px;height:22px;flex:none;accent-color:var(--gold);margin-top:1px">${t('consent')}</label>`;
// verifica d'identità (al primo prelievo): codice fiscale se residente in Italia + dati del documento
function idFields() {
  const it = S.user && S.user.kyc && S.user.kyc.country === 'IT';
  return `<label class="field">${it ? t('taxCodeIT') : t('taxCode')}<input name="taxCode" autocapitalize="characters" ${it ? 'required minlength="16" maxlength="16" placeholder="RSSMRA85T10A562S"' : 'maxlength="16"'} value="${KD('taxCode')}" style="text-transform:uppercase"></label>` + docFields();
}
function docFields() {
  const d = S.kycDraft.docType || 'id';
  return `<label class="field">${t('docType')}<select name="docType">${[['id', t('docId')], ['passport', t('docPassport')], ['license', t('docLicense')]].map(([k, n]) => `<option value="${k}" ${k === d ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <label class="field">${t('docNumber')}<input name="docNumber" required minlength="5" autocapitalize="characters" value="${KD('docNumber')}" style="text-transform:uppercase"></label>
  <label class="field">${t('docExpiry')}<input name="docExpiry" type="date" required min="${new Date().toISOString().slice(0, 10)}" value="${KD('docExpiry')}"></label>`;
}
function keepDraft(form) { new FormData(form).forEach((v, k) => { if (k !== 'password') S.kycDraft[k] = v; }); S.kycDraft.consent = !!(form.elements.consent && form.elements.consent.checked); }
function bindCountry(form) {
  const sel = form.elements.country; if (!sel) return;
  sel.onchange = () => { keepDraft(form); const box = form.querySelector('[data-cf]'); if (!box) return; const it = sel.value === 'IT'; box.firstChild.textContent = it ? t('taxCodeIT') : t('taxCode'); const i = box.querySelector('input'); i.required = it; i.minLength = it ? 16 : 0; i.placeholder = it ? 'RSSMRA85T10A562S' : ''; };
}
const kycPayload = () => Object.assign({}, S.kycDraft, { consent: !!S.kycDraft.consent });
const errText = (code) => t('e_' + code) !== 'e_' + code ? t('e_' + code) : ({ login: t('errLogin'), taken: t('errTaken'), username: t('errUser'), password: t('e_password8') }[code] || code);
const steps = (n, list) => `<div class="steps">${(list || [t('stepAcc'), t('stepMe')]).map((l, i) => `<span class="${i + 1 <= n ? 'on' : ''}"><b>${i + 1}</b>${l}</span>`).join('')}</div>`;

function renderAuth(err) {
  const signup = S.authTab === 'signup'; const step = signup ? (S.authStep || 1) : 0;
  $app.innerHTML = `<div class="auth">
  <div class="auth-hero ${step > 1 ? 'mini' : ''}">
    <div style="display:flex;justify-content:space-between;align-items:center">${wordmark(28)}<div class="lang">${['en', 'es', 'it'].map((l) => `<button data-lang="${l}" class="${S.lang === l ? 'on' : ''}" aria-pressed="${S.lang === l}">${l.toUpperCase()}</button>`).join('')}</div></div>
    ${step > 1 ? '' : `<div class="avs"><div style="transform:translateX(14px)">${avatar({ skin: '#F3D2B5', hair: '#C98A3A', bg: '#F08A5D', shirt: '#5A1E2E', long: true }, 76, '3px solid #E9BC52')}</div><div style="position:relative;z-index:1">${avatar({ skin: '#5E3A26', hair: '#0F0A07', bg: '#FFD166', shirt: '#0E4A32' }, 100, '3px solid #E9BC52')}</div><div style="transform:translateX(-14px)">${avatar({ skin: '#E8B48A', hair: '#3A2618', bg: '#7AB8FF', shirt: '#22324A' }, 76, '3px solid #E9BC52')}</div></div>
    <h1>${t('authH1')} <span class="gold-text">${t('authH2')}</span></h1><p>${t('authP')}</p>`}
  </div>
  <form class="auth-form" id="authf" autocomplete="on" novalidate>
    ${step <= 1 ? `<div class="seg" role="tablist"><button type="button" role="tab" data-tab="signin" class="${!signup ? 'on' : ''}" aria-selected="${!signup}">${t('signin')}</button><button type="button" role="tab" data-tab="signup" class="${signup ? 'on' : ''}" aria-selected="${signup}">${t('signup')}</button></div>` : ''}
    ${signup ? steps(step) : ''}
    ${err ? `<div class="err">${esc(err)}</div>` : ''}
    ${!signup ? `<label class="field">${t('userOrEmail')}<input name="username" autocomplete="username" autocapitalize="off" required></label>
      <label class="field">${t('password')}<input name="password" type="password" autocomplete="current-password" required></label>`
    : step === 1 ? `<label class="field">${t('username')}<input name="username" autocomplete="username" autocapitalize="off" required minlength="3" maxlength="16" value="${KD('username')}"></label>
      <label class="field">${t('password')}<input name="password" type="password" autocomplete="new-password" required minlength="8" value="${esc(S.pw || '')}"><small style="color:var(--dim);font-weight:500">${t('pwHint')}</small></label>
      <label class="field">${t('refCode')}<input name="ref" value="${KD('ref', S.ref || '')}" placeholder="NOVA-…" autocapitalize="characters"></label>`
    : personFields()}
    <div style="display:flex;gap:8px">${step > 1 ? `<button class="btn btn-dark" type="button" data-back style="min-height:54px">${t('backB')}</button>` : ''}
    <button class="btn btn-gold btn-block" style="min-height:54px;font-size:16px;flex:1" type="submit">${!signup ? t('enter') : step < 2 ? t('next') : t('createAcc')}</button></div>
    <p class="footer-note" style="text-align:center;margin:0">${esc(t(S.payMode === 'live' ? 'payLive' : S.payMode === 'test' ? 'payTest' : 'demo'))}</p>
  </form></div>`;
  const form = document.getElementById('authf');
  $app.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { S.authTab = b.dataset.tab; S.authStep = 1; renderAuth(); });
  $app.querySelectorAll('[data-lang]').forEach((b) => b.onclick = () => { if (signup) keepDraft(form); S.lang = b.dataset.lang; localStorage.setItem('pn_lang', S.lang); renderAuth(); });
  const bk = form.querySelector('[data-back]'); if (bk) bk.onclick = () => { keepDraft(form); S.authStep = step - 1; renderAuth(); };
  bindCountry(form);
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (signup && step < 2) {
      keepDraft(form); if (step === 1) { S.pw = form.elements.password.value; if (S.pw.length < 8 || !/[A-Za-z]/.test(S.pw) || !/\d/.test(S.pw)) return renderAuth(t('e_password8')); }
      S.authStep = step + 1; renderAuth(); window.scrollTo(0, 0); return;
    }
    if (signup) keepDraft(form);
    const btn = form.querySelector('[type=submit]'); btn.disabled = true;
    try {
      const f = new FormData(form);
      const body = signup ? Object.assign(kycPayload(), { password: S.pw, lang: S.lang, hint: tzHint() }) : { username: f.get('username'), password: f.get('password') };
      const r = await api(signup ? '/register' : '/login', body);
      S.token = r.token; sessionStorage.setItem('pn_token', r.token); S.user = r.user; S.mode = 'GC'; S.pw = ''; S.kycDraft = {}; S.authStep = 1;
      await loadMe(); connect();
      if (signup) { localStorage.removeItem('pn_tut'); go('lobby'); setTimeout(() => showInstall(true), 600); } else go('lobby');
    } catch (x) {
      btn.disabled = false;
      const c = x.code || '';
      if (signup) { S.authStep = /^(username|password|taken)$/.test(c) ? 1 : /^kyc_/.test(c) ? 2 : step; }
      renderAuth(errText(c) || x.message);
    }
  };
}
const tzHint = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Rome' ? 'IT' : ''; } catch (e) { return ''; } };
// completamento dati per chi era già iscritto (richiesto prima di usare soldi veri)
function openKyc(err) {
  if (!S.user || S.user.kyc) return;
  openSheet(`<div class="grab"></div><h3>${t('kycH')}</h3><p style="margin:0;color:var(--muted);font-size:14px">${t('kycP')}</p>
  ${err ? `<div class="err">${esc(err)}</div>` : ''}
  <form id="kycf" class="kycf" novalidate>${personFields()}<button class="btn btn-gold" style="min-height:52px" type="submit">${t('kycSave')}</button></form>`);
  const f = document.getElementById('kycf');
  f.onsubmit = async (e) => {
    e.preventDefault(); if (!f.checkValidity()) { f.reportValidity(); return; }
    keepDraft(f);
    try { const r = await api('/kyc', kycPayload()); S.user = r.user; S.kycDraft = {}; closeSheet(); toast(t('kycDone')); render(); }
    catch (x) { openKyc(errText(x.code)); }
  };
}
const docsMissing = () => S.user && S.user.kyc && (!S.user.kyc.idDone || Object.values(S.user.kyc.files || {}).some((x) => !x));
function docsBanner() { return docsMissing() ? `<div class="card kycban" style="margin:0"><div style="flex:1"><b>${t('idH')}</b><br><small>${t('docsMissing')}</small></div><button class="btn btn-gold" onclick="openDocs()">${t('kycCta')}</button></div>` : ''; }
function kycBanner() { return S.user && !S.user.kyc ? `<div class="card kycban"><div style="flex:1"><b>${t('kycH')}</b><br><small>${t('kycMissing')}</small></div><button class="btn btn-gold" onclick="openKyc()">${t('kycCta')}</button></div>` : ''; }
function kycCard() {
  const k = S.user && S.user.kyc; if (!k) return kycBanner();
  const st = { pending: ['kycPending', 'var(--gold-l)'], verified: ['kycVerified', 'var(--win)'], rejected: ['kycRejected', 'var(--red)'] }[k.status] || ['kycPending', 'var(--gold-l)'];
  return `<div class="card" style="margin-top:10px;display:flex;flex-direction:column;gap:4px"><div style="display:flex;justify-content:space-between;align-items:center"><small style="color:var(--dim)">${t('myData')}</small><span class="chip" style="color:${st[1]};border:1px solid currentColor;background:none">${t(st[0])}</span></div>
  <b>${esc(k.firstName)} ${esc(k.lastName)}</b><small style="color:var(--muted)">${esc(k.email)} · ${esc(k.country)}</small>
  <div class="docrow"><span class="${k.idDone ? 'ok' : ''}">${k.idDone ? '✓' : '•'} ${t('idStep1')}</span>${Object.entries(k.files || {}).map(([f, ok]) => `<span class="${ok ? 'ok' : ''}">${ok ? '✓' : '•'} ${t(docLabel(f))}</span>`).join('')}</div>
  ${docsMissing() ? `<button class="btn btn-gold" style="margin-top:8px" onclick="openDocs()">${t('docsH')}</button>` : `<button class="btn btn-dark" style="margin-top:8px" onclick="openDocs()">${t('docsH')}</button>`}</div>`;
}
// usate dai pulsanti nei riquadri (onclick)
window.openDocs = (...a) => openDocs(...a); window.openKyc = (...a) => openKyc(...a);
const docLabel = (f) => ({ idFront: 'fIdFront', idBack: 'fIdBack', residence: 'fResidence' }[f]);
// caricamento dei documenti (foto ridotte nel telefono prima dell'invio)
function shrink(file) {
  if (file.type === 'application/pdf' || !/^image\//.test(file.type)) return Promise.resolve(file);
  return new Promise((ok) => { const img = new Image(); const url = URL.createObjectURL(file); img.onload = () => { const m = 1800, k = Math.min(1, m / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); c.toBlob((b) => ok(b || file), 'image/jpeg', 0.85); }; img.onerror = () => ok(file); img.src = url; });
}
function openDocs(first, err) {
  const k = S.user && S.user.kyc; if (!k) return openKyc();
  if (!k.idDone) {
    openSheet(`<div class="grab"></div><h3>${t('idH')}</h3><p style="margin:0;color:var(--muted);font-size:14px">${t('idP')}</p>${steps(1, [t('idStep1'), t('idStep2')])}${err ? `<div class="err">${esc(err)}</div>` : ''}
    <form id="idf" class="kycf" novalidate>${idFields()}<button class="btn btn-gold" style="min-height:52px" type="submit">${t('next')}</button></form>`);
    const f = document.getElementById('idf');
    f.onsubmit = async (e) => {
      e.preventDefault(); if (!f.checkValidity()) { f.reportValidity(); return; }
      keepDraft(f);
      try { const r = await api('/kyc/identity', { taxCode: S.kycDraft.taxCode, docType: S.kycDraft.docType, docNumber: S.kycDraft.docNumber, docExpiry: S.kycDraft.docExpiry }); S.user = r.user; S.kycDraft = {}; openDocs(true); }
      catch (x) { openDocs(first, errText(x.code)); }
    };
    return;
  }
  const files = k.files || {};
  openSheet(`<div class="grab"></div><h3>${t('docsH')}</h3>${steps(2, [t('idStep1'), t('idStep2')])}<p style="margin:0;color:var(--muted);font-size:14px">${t('docsP')}</p>${err ? `<div class="err">${esc(err)}</div>` : ''}
  ${Object.keys(files).map((f) => `<label class="docslot ${files[f] ? 'ok' : ''}"><span class="di">${files[f] ? '✓' : f === 'residence' ? '🏠' : '🪪'}</span><span style="flex:1"><b>${t(docLabel(f))}</b><small>${f === 'residence' ? t('fResidenceHint') : files[f] ? t('uploaded') : ''}</small></span><span class="btn ${files[f] ? 'btn-dark' : 'btn-gold'}" style="min-height:40px">${files[f] ? t('replace') : t('upload')}</span><input type="file" accept="image/*,application/pdf" data-kind="${f}" hidden></label>`).join('')}
  <button class="btn ${Object.values(files).every(Boolean) ? 'btn-gold' : 'btn-dark'}" data-close style="min-height:50px">${Object.values(files).every(Boolean) ? 'OK' : t('later')}</button>`);
  $sheet.querySelectorAll('input[data-kind]').forEach((inp) => inp.onchange = async () => {
    const file = inp.files[0]; if (!file) return; const lab = inp.closest('.docslot'); lab.classList.add('busy'); lab.querySelector('.btn').textContent = '…';
    try {
      const blob = await shrink(file);
      const r = await fetch('/pokernova/api/kyc/file?kind=' + inp.dataset.kind, { method: 'POST', headers: { Authorization: 'Bearer ' + S.token, 'Content-Type': blob.type || 'application/octet-stream' }, body: blob });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error), { code: j.error });
      S.user = j.user; vib(30); if (Object.values(S.user.kyc.files).every(Boolean)) { closeSheet(); toast(t('docsDone')); render(); } else openDocs(first);
    } catch (x) { openDocs(first, errText(x.code || 'upload')); }
  });
}
// pagamento con la carta dentro la pagina (modulo di Stripe: i dati della carta vanno solo a Stripe)
let stripeJs = null;
function loadStripeJs() { return stripeJs || (stripeJs = new Promise((ok, ko) => { if (window.Stripe) return ok(); const sc = document.createElement('script'); sc.src = 'https://js.stripe.com/v3/'; sc.onload = ok; sc.onerror = () => { stripeJs = null; ko(new Error('stripe')); }; document.head.appendChild(sc); })); }
async function openCard(r) {
  openSheet(`<div class="grab"></div><h3>${t('cardH')} · ${SYM()}${Number(r.amount).toFixed(2)}</h3>
  <form id="cardf" style="display:flex;flex-direction:column;gap:12px">
    <label class="field">${t('cardName')}<input name="holder" autocomplete="cc-name" required value="${esc(r.name || '')}"></label>
    <div id="pe" style="min-height:160px"><div class="spin" style="margin:40px auto"></div></div>
    <div class="err" id="cerr" style="display:none"></div>
    <button class="btn btn-gold" type="submit" style="min-height:54px;font-size:16px" disabled>${t('payNow')} ${SYM()}${Number(r.amount).toFixed(2)}</button>
    <small style="color:var(--dim);text-align:center;display:flex;gap:6px;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>${t('cardSafe')}</small>
  </form>`);
  try { await loadStripeJs(); } catch (e) { closeSheet(); return toast(t('payErr')); }
  const stripe = window.Stripe(r.publishableKey);
  const elements = stripe.elements({ clientSecret: r.clientSecret, locale: S.lang, appearance: { theme: 'night', variables: { colorPrimary: '#E9BC52', colorBackground: '#151B26', colorText: '#E8ECF2', colorDanger: '#FF8A9A', borderRadius: '12px', fontFamily: 'Inter, system-ui, sans-serif' } } });
  const pe = elements.create('payment', { layout: 'tabs', fields: { billingDetails: { name: 'never', email: 'never' } }, wallets: { applePay: 'auto', googlePay: 'auto' } });
  const box = document.getElementById('pe'); box.innerHTML = ''; pe.mount(box);
  const f = document.getElementById('cardf'); const btn = f.querySelector('[type=submit]'); const ce = document.getElementById('cerr');
  pe.on('ready', () => { btn.disabled = false; });
  f.onsubmit = async (e) => {
    e.preventDefault(); if (!f.elements.holder.value.trim()) { f.reportValidity(); return; }
    btn.disabled = true; ce.style.display = 'none';
    const res = await stripe.confirmPayment({ elements, redirect: 'if_required', confirmParams: { return_url: base() + '?pay=ok&sid=' + r.paymentId, payment_method_data: { billing_details: { name: f.elements.holder.value.trim(), email: r.email } } } });
    if (res.error) { ce.textContent = res.error.message || t('payErr'); ce.style.display = 'block'; btn.disabled = false; return; }
    for (let i = 0; i < 6; i++) {
      try { const c = await api('/deposit/confirm', { sid: r.paymentId }); S.user = c.user; if (c.status === 'paid') { closeSheet(); S.mode = 'SC'; localStorage.setItem('pn_mode', 'SC'); toast(c.doubled ? t('doubled') : t('payOk')); vib(40); render(); return; } } catch (x) { }
      await new Promise((ok) => setTimeout(ok, 1500));
    }
    closeSheet(); toast(t('payWait'));
  };
}
async function loadMe() { const r = await api('/me'); S.user = r.user; S.deposits = r.deposits; S.maxBonus = r.maxBonus; S.minRedeem = r.minRedeem; S.payMode = r.payMode || 'demo'; if (r.user.lang && !localStorage.getItem('pn_lang')) S.lang = r.user.lang; }
function logout() { S.token = ''; S.user = null; sessionStorage.removeItem('pn_token'); try { S.ws && S.ws.close(); } catch (e) { } renderAuth(); }

// ───────────────────────── LOBBY ─────────────────────────
const VARIANTS = [
  { k: 'holdem', n: "Texas Hold'em", c: ['A♠', 'K♥'], bg: 'linear-gradient(135deg,#0E4A32,#0A2E20)', lim: 'No Limit', max: 9 },
  { k: 'omaha', n: 'Omaha PLO', c: ['Q♦', 'J♣', '10♦', '9♣'], bg: 'linear-gradient(135deg,#123A5C,#0A1F33)', lim: 'Pot Limit', max: 9 },
  { k: 'omahahl', n: 'Omaha Hi-Lo', c: ['5♥', 'A♣', '2♦', 'K♠'], bg: 'linear-gradient(135deg,#3A1F5C,#1E1033)', lim: 'Pot Limit · 8 or better', max: 9 },
  { k: 'stud7', n: 'Seven Card Stud', c: ['7♠', '7♦'], bg: 'linear-gradient(135deg,#5C3A12,#331F0A)', lim: 'Fixed Limit', max: 7 },
  { k: 'shortdeck', n: 'Short Deck 6+', c: ['6♣', 'A♦'], bg: 'linear-gradient(135deg,#5C1229,#330A16)', lim: 'No Limit · Flush > Full', max: 6 },
  { k: 'draw5', n: 'Five Card Draw', c: ['10♥', '10♠'], bg: 'linear-gradient(135deg,#1F4D4D,#0F2A2A)', lim: 'No Limit · 1 draw', max: 6 },
];
const VNAME = Object.fromEntries(VARIANTS.map((v) => [v.k, v.n]));
// colori del panno per ogni gioco (gli stessi delle grafiche nella lobby)
const FELT = { holdem: ['#1FA06A', '#13784F', '#0A3F2A'], omaha: ['#2A7BC0', '#1C5C92', '#0B2440'], omahahl: ['#7A45BD', '#5B2E92', '#24123F'], stud7: ['#B8792A', '#8A5A1C', '#3B240B'], shortdeck: ['#B42A50', '#8C1B3D', '#3A0A18'], draw5: ['#2E9290', '#23706F', '#0E3030'] };
const wideChat = () => window.matchMedia('(min-width: 1100px)').matches;
const CASINO = [
  { k: 'blackjack', n: 'Blackjack', s: '21', bg: '#12593B' }, { k: 'baccarat', n: 'Baccarat', s: '9', bg: '#7A1626' }, { k: 'caribbean', n: 'Caribbean Stud', s: '♠', bg: '#123A5C' },
  { k: 'casinoholdem', n: "Casino Hold'em", s: 'AK', bg: '#3A1F5C' }, { k: 'threecard', n: 'Three Card Poker', s: '3', bg: '#5C3A12' }, { k: 'uth', n: "Ultimate Texas Hold'em", s: 'U', bg: '#1F4D4D' },
];
const redC = (x) => /[♥♦]/.test(x) ? '#D1344B' : '#12161E';
function tableRow(tb) {
  const locked = tb.premium && ((tb.currency === 'GC' ? S.user.gc : S.user.sc) < tb.minBalance);
  return `<div class="trow"><div class="t"><b><span class="dot"></span>${esc(tb.name)}</b><small>${esc(tb.game)} · ${tb.limit === 'PL' ? 'PL' : tb.limit === 'FL' ? 'FL' : 'NL'} · ${tb.seats}/${tb.maxSeats} ${t('players')}</small></div>
  <div class="stake">${fmt(tb.sb, tb.currency)}/${fmt(tb.bb, tb.currency)}<br><small style="color:var(--dim);font-weight:500">${curN(tb.currency)}</small></div>
  <button class="btn ${locked ? 'btn-dark' : 'btn-outline'}" style="min-height:44px;padding:0 14px" data-join="${tb.id}">${locked ? '🔒' : t('takeSeat')}</button></div>`;
}
function viewLobby() {
  const u = S.user;
  const tables = S.lobby.filter((x) => !x.premium && x.currency === S.mode && (S.varFilter === 'all' || x.variant === S.varFilter));
  return `
  <div class="jack"><span style="font-size:11px;font-weight:800;letter-spacing:.12em;color:var(--gold)">${t('jackpot')}</span><b class="sg gold-text">$248,930.40</b></div>
  <section class="hero">
    <span class="chip chip-gold">${t('heroTag')}</span>
    <h1>${t('hero1')}<br><span class="gold-text">${t('hero2')}</span></h1>
    <p>${t('heroP')}</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-gold" data-solo>${t('playNow')}</button><button class="btn btn-dark" data-tut>${t('howTo')}</button></div>
    <img class="hero-girl" src="/pokernova/img/croupier.webp?v=1" alt="" aria-hidden="true">
  </section>
  <div class="sec"><h2>${t('modes')}</h2></div>
  <div class="grid2">
    <button class="mode" data-solo><span class="ic" style="background:#7AB8FF">1</span><b>${t('solo')}</b><small>${t('soloS')}</small></button>
    <button class="mode" onclick="document.getElementById('live').scrollIntoView({behavior:'smooth'})"><span class="ic" style="background:var(--win)">9</span><b>${t('online')}</b><small>${t('onlineS')}</small></button>
    <button class="mode" data-go="create"><span class="ic" style="background:var(--g-grad)">@</span><b>${t('friend')}</b><small>${t('friendS')}</small></button>
    <button class="mode" data-go="tournaments"><span class="ic" style="background:#F08A5D">★</span><b>${t('tour')}</b><small>${t('tourS')}</small></button>
  </div>
  <div class="sec"></div>
  <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
    <div class="promo gold"><span class="k" style="color:var(--gold)">${t('welcome')}</span><h3 class="gold-text">${t('welcomeH')}</h3><p>${t('welcomeP')}</p>${u.firstPurchaseDone ? '' : `<button class="btn btn-gold" style="align-self:flex-start" data-go="wallet">${t('doubleBtn')}</button>`}</div>
    <div class="promo green"><span class="k" style="color:var(--win)">${t('invite')}</span><h3>${t('inviteH')}</h3><p style="color:var(--dim)">${t('inviteP')}</p>
      <div class="refbox"><span>${esc(u.refCode)}</span><button class="btn btn-green" data-share="${base()}?ref=${encodeURIComponent(u.refCode)}" data-title="PokerNova">${ICONS.share}</button></div></div>
  </div>
  <button class="coinsbar" data-coins><span class="pair"><i class="coin coin-gc"></i><i class="coin coin-sc"></i></span><span class="tx"><b>${cz().more}</b><small>${cz().gcT} = ${cz().gcTag.toLowerCase()} · ${cz().scT} = ${cz().scTag.toLowerCase()}</small></span><span class="go">›</span></button>
  <div class="sec"><h2>${t('poker')}</h2></div>
  <div class="hscroll">${VARIANTS.map((v) => { const n = S.lobby.filter((x) => x.variant === v.k).reduce((a, x) => a + x.seats, 0); return `<button class="variant" data-variant="${v.k}"><div class="art img" style="background:url(/pokernova/games/${v.k}.webp?v=1) center/cover,${v.bg}"></div><b>${v.n}</b><small>${v.lim}</small><br><span class="live">${t('liveB')}${n ? ' · ' + n : ''}</span></button>`; }).join('')}</div>
  <div class="sec"><h2>${t('casino')}</h2></div>
  <div class="hscroll">${CASINO.map((g) => `<button class="variant" style="border-top-color:rgba(233,188,82,.4)" data-casino="${g.k}"><div class="art img" style="background:${g.bg} url(/pokernova/games/${g.k}.webp?v=1) center/cover"></div><b>${g.n}</b><span class="live">${t('liveB')}</span></button>`).join('')}</div>
  <div class="sec" id="live"><h2>${t('liveTables')}</h2><small>${S.mode === 'GC' ? 'Fun Chips' : 'Cash Chips ($)'}</small></div>
  <div class="filters">${[['all', t('all')]].concat(VARIANTS.map((v) => [v.k, v.n])).map(([k, l]) => `<button data-vf="${k}" class="${S.varFilter === k ? 'on' : ''}">${l}</button>`).join('')}</div>
  ${tables.map(tableRow).join('') || `<div class="card wait">${t('noTables')}</div>`}`;
}

// ───────────────────────── PREMIUM ─────────────────────────
function viewPremium() {
  const rooms = S.lobby.filter((x) => x.premium);
  const tiers = ['SILVER', 'GOLD', 'PLATINUM', 'DIAMOND'];
  const bgs = ['linear-gradient(135deg,#0E4A32,#0A2E20 60%,#3A2A0A)', 'linear-gradient(135deg,#123A5C,#0A1F33 60%,#3A2A0A)', 'linear-gradient(135deg,#5C1229,#330A16 60%,#3A2A0A)'];
  return `<span class="chip chip-gold">♛ PREMIUM</span>
  <h1 style="margin:12px 0 6px;font-size:36px;line-height:1.02">${t('premiumH1')}<br><span class="gold-text">${t('premiumH2')}</span></h1>
  <p style="color:var(--muted);margin:0 0 14px">${t('premiumP')}</p>
  <div class="tier">${tiers.map((x) => `<div class="${S.user.vip === x ? 'on' : ''}"><b style="color:${x === 'GOLD' ? 'var(--gold-l)' : x === 'DIAMOND' ? '#9FE7FF' : '#D6E2F0'}">${x}</b>${S.user.vip === x ? t('yourTier') : ''}</div>`).join('')}</div>
  <div style="height:14px"></div>
  ${rooms.map((r, i) => { const bal = r.currency === 'GC' ? S.user.gc : S.user.sc; const ok = bal >= r.minBalance; const pct = Math.min(100, Math.round(bal / r.minBalance * 100));
    return `<div class="room"><div class="top" style="background:${bgs[i % 3]}"><div style="display:flex;justify-content:space-between"><span class="chip" style="background:rgba(7,9,13,.6);color:var(--gold-l)">${esc(r.game).toUpperCase()} · ${curN(r.currency)}</span><span class="chip" style="background:rgba(7,9,13,.6)">${r.tier}</span></div><b>${esc(r.name)}</b></div>
    <div class="body"><div class="stats"><div><small>Min</small><b class="gold-text">${fmtS(r.minBalance, r.currency)}${curL(r.currency)}</b></div><div><small>Blinds</small><b>${fmtS(r.sb, r.currency)}/${fmtS(r.bb, r.currency)}</b></div><div><small>${t('seats')}</small><b>${r.seats}/${r.maxSeats}</b></div></div>
    ${ok ? `<button class="btn btn-gold btn-block" data-join="${r.id}">${t('takeSeat')}</button>` : `<div style="height:6px;border-radius:3px;background:var(--line)"><div style="height:100%;width:${pct}%;background:var(--gold);border-radius:3px"></div></div><button class="btn btn-outline btn-block" data-go="wallet">${t('unlock')}</button>`}</div></div>`; }).join('')}`;
}

// ───────────────────────── WALLET ─────────────────────────
function viewWallet() {
  const u = S.user; const packs = S.packs || {};
  const meta = { starter: 'STARTER', best: 'BEST VALUE', popular: 'POPULAR', value: 'VALUE', high: 'HIGH ROLLER' };
  setTimeout(bindWallet, 0);
  return `${kycBanner()}<div class="grid2">
    <div class="bal gc"><small><i class="coin coin-gc"></i> ${t('gcLabel')}</small><span class="v gold-text">${fmt(u.gc, 'GC')}</span></div>
    <div class="bal sc"><small style="color:#B9E8D0"><i class="coin coin-sc"></i> ${t('scLabel')}</small><span class="v">${fmt(u.sc, 'SC')}</span></div>
  </div>
  <details class="card coinsdet" ${localStorage.getItem('pn_coins_seen') ? '' : 'open'} ontoggle="localStorage.setItem('pn_coins_seen','1')"><summary>${cz().more}</summary>${coinsInfoHtml()}</details>
  <div class="sec"><h2>${t('getGC')}</h2>${u.firstPurchaseDone ? '' : `<span class="chip" style="background:var(--g-grad);color:#1A1405">${t('firstX2')}</span>`}</div>
  <div class="grid3">${(S.deposits || [10, 25, 50, 100, 250, 500]).map((d) => { const bonus = u.firstPurchaseDone ? 0 : Math.min(d, S.maxBonus || 500); return `<button class="pack ${d === 50 ? 'hot' : ''}" data-dep="${d}"><span class="tag">${d === 50 ? 'POPULAR' : d >= 250 ? 'HIGH ROLLER' : 'CASH CHIPS'}</span><b>${fmt((d + bonus) * 100, 'SC')}</b>${bonus ? `<span class="fr">+${fmt(bonus * 100, 'SC')} ${t('free')}</span>` : '<span class="fr">&nbsp;</span>'}<span class="pr">${SYM()}${d}</span></button>`; }).join('')}</div>
  <form id="depf" class="card" style="display:flex;gap:8px;align-items:flex-end;margin-top:10px"><label class="field" style="flex:1">${t('amountSC')}<input name="amount" inputmode="decimal" placeholder="75"></label><button class="btn btn-gold" type="submit" style="min-height:50px">${t('getGC')}</button></form>
  <div class="card" style="display:flex;align-items:center;gap:12px;margin-top:10px"><i class="coin coin-gc" style="width:28px;height:28px"></i><div style="flex:1"><b>Fun Chips</b><br><small style="color:var(--dim)">${t('gcLabel')}</small></div><button class="btn btn-dark" data-refill ${u.gc >= 10000 ? 'disabled style="opacity:.5"' : ''}>+50,000 FUN</button></div>
  <p class="footer-note" style="margin-top:8px">${t('demoPay')}</p>
  <div class="sec"><h2>${t('redeem')}</h2></div>
  ${docsBanner()}
  <form class="card" id="redf" style="display:flex;flex-direction:column;gap:12px">
    <label class="field">${t('amountSC')}<input name="amount" inputmode="decimal" value="${Math.max(20, Math.floor(u.sc / 100))}"></label>
    <label class="field">${t('method')}<select name="method">${(MONEYC() === 'EUR' ? ['Bonifico SEPA', 'PayPal', 'Carta di debito'] : ['Bank transfer (ACH)', 'Debit card', 'PayPal']).map((m) => `<option>${m}</option>`).join('')}</select></label>
    <label class="field">${t('iban')} / PayPal<input name="iban" autocomplete="off" autocapitalize="characters" placeholder="${MONEYC() === 'EUR' ? 'IT60 X054 2811 1010 0000 0123 456' : 'Account / PayPal email'}"><small style="color:var(--dim);font-weight:500">${t('ibanHint')}</small></label>
    <button class="btn btn-green" type="submit">${t('redeemBtn')}</button>
    <small style="color:var(--dim)">${t('redeemNote')}</small>
  </form>
  ${u.redemptions.length ? `<div class="card" style="margin-top:10px">${u.redemptions.map((r) => `<div class="txrow"><div class="t">${esc(r.method)}<small>${new Date(r.at).toLocaleString()}</small></div><div class="amt">${fmt(r.sc, 'SC')}<br><small style="color:${r.status === 'paid' ? 'var(--win)' : r.status === 'rejected' ? 'var(--red)' : 'var(--gold-l)'}">${r.status.toUpperCase()}</small></div></div>`).join('')}</div>` : ''}
  <div class="sec"><h2>${t('activity')}</h2></div>
  <div class="card">${u.txs.map((x) => `<div class="txrow"><div class="t">${esc(x.title)}<small>${new Date(x.at).toLocaleString()}</small></div><div class="amt">${x.gc ? `<span class="${x.gc > 0 ? 'pos' : 'neg'}">${x.gc > 0 ? '+' : ''}${fmt(x.gc, 'GC')} FUN</span><br>` : ''}${x.sc ? `<span class="${x.sc > 0 ? 'pos' : 'neg'}">${x.sc > 0 ? '+' : ''}${fmt(x.sc, 'SC')}</span>` : ''}</div></div>`).join('')}</div>`;
}
function bindWallet() {
  const dep = async (amount, b) => { if (b) b.disabled = true; try { const r = await api('/deposit', { amount }); if (r.clientSecret) { if (b) b.disabled = false; openCard(r); return; } if (r.checkoutUrl) { toast(t('toPay')); location.href = r.checkoutUrl; return; } S.user = r.user; S.mode = 'SC'; localStorage.setItem('pn_mode', 'SC'); toast(r.doubled ? t('doubled') : t('bought')); vib(40); render(); } catch (e) { if (e.code === 'kyc') { if (b) b.disabled = false; return; } toast(e.code === 'amount' ? SYM() + '10 – ' + SYM() + '5,000' : e.code === 'payment' ? t('payErr') : e.message); if (b) b.disabled = false; } };
  $app.querySelectorAll('[data-dep]').forEach((b) => b.onclick = () => dep(+b.dataset.dep, b));
  const df = document.getElementById('depf'); if (df) df.onsubmit = (e) => { e.preventDefault(); dep(+String(df.elements.amount.value).replace(',', '.')); };
  const rf = $app.querySelector('[data-refill]'); if (rf) rf.onclick = async () => { try { const r = await api('/refill', {}); S.user = r.user; toast('+50,000 FUN'); render(); } catch (e) { toast(e.message); } };
  const f = document.getElementById('redf'); if (f) f.onsubmit = async (e) => { e.preventDefault(); const d = new FormData(f); try { const r = await api('/redeem', { amount: d.get('amount'), method: d.get('method'), iban: d.get('iban') }); S.user = r.user; toast(t('requested')); render(); } catch (x) { if (x.code === 'kyc' || x.code === 'docs') return; toast( x.code === 'min' ? 'Min ' + SYM() + '20' : x.code === 'balance' ? t('insufficient') : x.message); } };
}

// ───────────────────────── PROFILO ─────────────────────────
function viewProfile() {
  const u = S.user; const st = u.stats || { hands: 0, net: {} };
  setTimeout(() => { const b = document.getElementById('logout'); if (b) b.onclick = logout; const i = document.getElementById('instbtn'); if (i) i.onclick = () => showInstall(true); }, 0);
  return `<div class="card" style="display:flex;align-items:center;gap:14px">${avatar(u.avatar, 72, '3px solid #E9BC52')}<div><h2 style="margin:0">${esc(u.username)}</h2><span class="chip" style="background:var(--g-grad);color:#1A1405;margin-top:6px">VIP ${u.vip}</span></div></div>
  ${u.seeAll ? `<div class="err" style="margin-top:10px">${t('seeAllOn')}</div>` : ''}
  ${kycCard()}
  <div class="sec"><h2>${t('stats')}</h2></div>
  <div class="grid2"><div class="card"><small style="color:var(--dim)">${t('hands')}</small><div class="sg" style="font-size:26px;font-weight:700">${st.hands}</div></div>
  <div class="card"><small style="color:var(--dim)">${t('net')}</small><div class="sg" style="font-weight:700;font-size:15px"><span class="${(st.net.GC || 0) >= 0 ? 'pos' : 'neg'}">${fmt(st.net.GC || 0, 'GC')} FUN</span><br><span class="${(st.net.SC || 0) >= 0 ? 'pos' : 'neg'}">${fmt(st.net.SC || 0, 'SC')}</span></div></div></div>
  <div class="grid2" style="margin-top:10px"><div class="card"><small style="color:var(--dim)">${t('casinoStats')}</small><div class="sg" style="font-weight:700;font-size:15px">${(st.casino || {}).rounds || 0} ${t('rounds')}<br><span class="${((st.casino || { net: {} }).net.GC || 0) >= 0 ? 'pos' : 'neg'}">${fmt((st.casino || { net: {} }).net.GC || 0, 'GC')} FUN</span> · <span class="${((st.casino || { net: {} }).net.SC || 0) >= 0 ? 'pos' : 'neg'}">${fmt((st.casino || { net: {} }).net.SC || 0, 'SC')}</span></div></div>
  <div class="card"><small style="color:var(--dim)">${t('sngStats')}</small><div class="sg" style="font-weight:700;font-size:15px">${(st.sng || {}).played || 0} ${t('played')}<br>${(st.sng || {}).itm || 0} ${t('itm')}</div></div></div>
  <div class="sec"><h2>${t('yourCode')}</h2></div>
  <div class="refbox"><span>${esc(u.refCode)}</span><button class="btn btn-dark" data-copy="${base()}?ref=${encodeURIComponent(u.refCode)}">${t('copy')}</button><button class="btn btn-green" data-share="${base()}?ref=${encodeURIComponent(u.refCode)}">${ICONS.share}</button></div>
  <div class="sec"><h2>${t('language')}</h2></div>
  <div class="lang" style="align-self:flex-start;display:inline-flex">${['en', 'es', 'it'].map((l) => `<button data-lang="${l}" class="${S.lang === l ? 'on' : ''}" style="min-width:64px;min-height:44px">${l.toUpperCase()}</button>`).join('')}</div>
  <div style="display:flex;flex-direction:column;gap:10px;margin-top:24px">
    <button class="btn btn-dark" data-tut>${t('howTo')}</button>
    <button class="btn btn-outline" id="instbtn">${t('install')}</button>
    <button class="btn btn-red" id="logout">${t('logout')}</button></div>`;
}

// ───────────────────────── CREA TAVOLO ─────────────────────────
function viewCreate() {
  const c = S.created;
  setTimeout(() => {
    const f = document.getElementById('cf'); if (!f) return;
    f.querySelectorAll('[data-pick]').forEach((b) => b.onclick = () => { f.querySelectorAll(`[data-pick="${b.dataset.pick}"]`).forEach((x) => x.classList.toggle('on', x === b)); f.elements[b.dataset.pick].value = b.dataset.v; });
    f.onsubmit = (e) => { e.preventDefault(); const d = new FormData(f); S.created = null; wsend({ type: 'create', variant: d.get('variant'), name: d.get('name'), currency: d.get('currency'), stakes: +d.get('stakes'), seats: +d.get('seats'), bots: f.elements.bots.checked }); waitCreated(); };
  }, 0);
  const pick = (name, opts, val) => `<input type="hidden" name="${name}" value="${val}"><div class="filters" style="margin:0">${opts.map(([v, l]) => `<button type="button" data-pick="${name}" data-v="${v}" class="${String(v) === String(val) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  return `<h1 style="margin:4px 0 6px;font-size:30px">${t('createH')}</h1>
  <p style="color:var(--muted);margin:0 0 14px">${t('friendS')}</p>
  <form id="cf" class="card" style="display:flex;flex-direction:column;gap:14px">
    <label class="field">${t('tableName')}<input name="name" maxlength="28" value="${esc(S.user.username)}'s table"></label>
    <div class="field">${t('game')}${pick('variant', VARIANTS.map((v) => [v.k, v.n]), 'holdem')}</div>
    <div class="field">${t('coins')}${pick('currency', [['SC', 'Cash Chips (' + SYM() + ')'], ['GC', 'Fun Chips']], S.mode)}</div>
    <div class="field">${t('stakes')}${pick('stakes', S.mode === 'GC' ? [[0, '100/200'], [1, '500/1K'], [2, '1K/2K'], [3, '5K/10K']] : [[0, '0.05/0.10'], [1, '0.25/0.50'], [2, '0.50/1'], [3, '2.50/5']], 1)}</div>
    <div class="field">${t('seats')}${pick('seats', [[2, 'Heads-up'], [6, '6'], [9, '9']], 6)}</div>
    <label style="display:flex;gap:10px;align-items:center;font-size:14px;min-height:44px"><input type="checkbox" name="bots" checked style="width:22px;height:22px;accent-color:var(--gold)">${t('fillBots')}</label>
    <button class="btn btn-gold" type="submit" style="min-height:54px">${t('create')}</button>
  </form>
  <div class="sec"><h2>${t('soloH')}</h2></div>
  <button class="btn btn-dark btn-block" data-solo>${t('solo')}</button>`;
}
function waitCreated() {
  const tm = setInterval(() => { if (S.created) { clearInterval(tm); showShare(S.created.code); } }, 150);
  setTimeout(() => clearInterval(tm), 8000);
}
function showShare(code) {
  const url = base() + '?t=' + code;
  openSheet(`<div class="grab"></div><span class="chip chip-green" style="align-self:flex-start">✓ ${t('ready')}</span><h3>${t('inviteFriends')}</h3>
  <div class="refbox"><span style="font-size:12px;border-style:solid;border-color:var(--line2);overflow:hidden;white-space:nowrap">${esc(url.replace(/^https?:\/\//, ''))}</span><button class="btn btn-gold" data-copy="${url}">${t('copyLink')}</button></div>
  <div style="display:flex;align-items:center;gap:14px"><div><small style="color:var(--dim)">${t('code')}</small><div class="sg gold-text" style="font-size:34px;font-weight:700;letter-spacing:.14em">${code}</div></div></div>
  <div class="grid2"><a class="btn btn-green" href="https://wa.me/?text=${encodeURIComponent('Play poker with me on PokerNova: ' + url)}" target="_blank" rel="noopener">WhatsApp</a><button class="btn btn-dark" data-share="${url}" data-title="PokerNova table ${code}">${t('share')}</button></div>
  <button class="btn btn-outline" data-close>${t('goTable')} →</button>`);
}

// ───────────────────────── sheet / buy-in / solo ─────────────────────────
function openSheet(html) {
  $sheet.innerHTML = `<div class="backdrop" data-close-bg><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  const bd = $sheet.firstChild; bd.onclick = (e) => { if (e.target === bd) closeSheet(); };
  $sheet.querySelectorAll('[data-close]').forEach((b) => b.onclick = closeSheet);
  $sheet.querySelectorAll('[data-copy]').forEach((b) => b.onclick = () => copy(b.dataset.copy));
  $sheet.querySelectorAll('[data-share]').forEach((b) => b.onclick = () => shareLink(b.dataset.share, b.dataset.title));
}
function closeSheet() { $sheet.innerHTML = ''; }
function openBuyIn(tb) {
  if (!tb) return;
  if (tb.sng) return wsend({ type: 'join', tableId: tb.id });
  const bal = tb.currency === 'GC' ? S.user.gc : S.user.sc;
  const minB = tb.minBuyIn || tb.bb * 20; const maxB = Math.min(tb.maxBuyIn || tb.bb * 100, bal);
  if (tb.premium && bal < tb.minBalance) { toast(t('locked')); return go('wallet'); }
  if (bal < minB) { toast(t('insufficient')); return go('wallet'); }
  const step = tb.currency === 'SC' ? 1 : Math.max(1, Math.round(tb.bb / 10));
  openSheet(`<div class="grab"></div><h3>${esc(tb.name)}</h3><small style="color:var(--dim)">${esc(tb.game || "Texas Hold'em")} · ${fmt(tb.sb, tb.currency)}/${fmt(tb.bb, tb.currency)}${curL(tb.currency)}</small>
  <div class="raise"><div class="top"><span>${t('buyIn')}</span><b id="bv">${fmt(maxB, tb.currency)}${curL(tb.currency)}</b></div><input id="br" type="range" min="${minB}" max="${maxB}" step="${step}" value="${maxB}" aria-label="${t('buyIn')}"><div class="top"><small>${t('min')} ${fmt(minB, tb.currency)}</small><small>${t('max')} ${fmt(maxB, tb.currency)}</small></div></div>
  <button class="btn btn-gold btn-block" id="bj" style="min-height:54px">${t('join')}</button><button class="btn btn-dark" data-close>${t('cancel')}</button>`);
  const r = document.getElementById('br'); r.oninput = () => { document.getElementById('bv').textContent = fmt(+r.value, tb.currency) + ' ' + tb.currency; };
  document.getElementById('bj').onclick = () => { wsend({ type: 'join', tableId: tb.id, buyIn: +r.value }); closeSheet(); };
}
function openSolo(variant) {
  const cur = S.mode; let vr = variant || 'holdem';
  const opts = cur === 'GC' ? [[0, '100/200'], [1, '500/1K'], [2, '1K/2K'], [3, '5K/10K']] : [[0, '0.05/0.10'], [1, '0.25/0.50'], [2, '0.50/1'], [3, '2.50/5']];
  openSheet(`<div class="grab"></div><h3>${t('soloH')}</h3><p style="margin:0;color:var(--muted)">${t('soloP')}</p>
  <div class="filters" style="margin:0">${VARIANTS.map((v) => `<button data-vr="${v.k}" class="${v.k === vr ? 'on' : ''}">${v.n}</button>`).join('')}</div>
  <div class="filters" style="margin:0">${opts.map(([v, l]) => `<button data-st="${v}" class="${v === 1 ? 'on' : ''}">${l}${curL(cur)}</button>`).join('')}</div>
  <div class="filters" style="margin:0">${[[2, 'Heads-up'], [6, '6 max'], [9, '9 max']].map(([v, l]) => `<button data-se="${v}" class="${v === 6 ? 'on' : ''}">${l}</button>`).join('')}</div>
  <button class="btn btn-gold btn-block" id="ss" style="min-height:54px">${t('start')}</button><button class="btn btn-dark" data-close>${t('cancel')}</button>`);
  let st = 1, se = 6;
  $sheet.querySelectorAll('[data-vr]').forEach((b) => b.onclick = () => { vr = b.dataset.vr; $sheet.querySelectorAll('[data-vr]').forEach((x) => x.classList.toggle('on', x === b)); });
  $sheet.querySelectorAll('[data-st]').forEach((b) => b.onclick = () => { st = +b.dataset.st; $sheet.querySelectorAll('[data-st]').forEach((x) => x.classList.toggle('on', x === b)); });
  $sheet.querySelectorAll('[data-se]').forEach((b) => b.onclick = () => { se = +b.dataset.se; $sheet.querySelectorAll('[data-se]').forEach((x) => x.classList.toggle('on', x === b)); });
  document.getElementById('ss').onclick = () => { wsend({ type: 'create', solo: true, variant: vr, currency: cur, stakes: st, seats: se, name: 'Solo · ' + VNAME[vr] }); closeSheet(); };
}

// ───────────────────────── TAVOLO ─────────────────────────
function seatPos(n, k) {
  // k = posizione relativa (0 = io, in basso al centro). In alto al centro resta libero il posto della croupier.
  const GAP = 48; let phi = 0;
  if (k > 0) {
    const others = n - 1, R = Math.ceil(others / 2), L = others - R;
    phi = k <= R ? k * (180 - GAP) / R : 360 - (n - k) * (180 - GAP) / Math.max(1, L);
  }
  const a = (90 + phi) * Math.PI / 180;
  return { x: 50 + 42 * Math.cos(a), y: 52 + 36 * Math.sin(a) };
}
function renderTable(full) {
  const tb = S.table; if (!tb) return;
  const me = tb.mySeat; const ref = me >= 0 ? me : 0; const n = tb.maxSeats;
  const showdown = tb.state === 'showdown' || tb.state === 'finished';
  const stud = tb.variant === 'stud7', draw = tb.variant === 'draw5', community = !stud && !draw;
  const sng = tb.sng; const cur = sng ? 'GC' : tb.currency; // nei tornei sono fiches, non monete
  const winSeats = new Set((tb.winners || []).map((w) => w.seat));
  if (draw && S.discKey !== tb.handNo + ':' + tb.state) { S.discKey = tb.handNo + ':' + tb.state; S.discards = new Set(); }
  const seats = tb.seats.map((s, i) => {
    const k = (i - ref + n) % n; const p = seatPos(n, k);
    if (i === me && s) return `${tb.dealer === i && !stud ? `<span class="dealer hero-btn" style="left:${p.x}%;top:${p.y - 6}%">D</span>` : ''}${s.bet ? `<span class="bet" data-bet="${i}" style="left:${50 + (p.x - 50) * 0.56}%;top:${47 + (p.y - 47) * 0.62}%">${fmtS(s.bet, cur)}</span>` : ''}`; if (false) return `<div class="seat ${s.inHand || tb.state === 'waiting' || tb.state === 'registering' ? '' : 'out'}" style="left:${p.x}%;top:${p.y}%">${tb.dealer === i && !stud ? '<span class="dealer">D</span>' : ''}<div class="av ${tb.toAct === i ? 'turn' : ''}">${avatar(s.avatar, 40, '2px solid #E9BC52')}</div><div class="plate" style="border-color:var(--gold)"><b>${esc(s.name)}</b><span>${fmtS(s.stack, cur)}</span></div></div>${s.bet ? `<span class="bet" style="left:50%;top:${47 + (p.y - 47) * 0.62}%">${fmtS(s.bet, cur)}</span>` : ''}`;
    if (!s) return me < 0 && (!sng || tb.state === 'registering') ? `<button class="seat empty" style="left:${p.x}%;top:${p.y}%" data-sit="${i}"><span class="av">+</span><span class="act" style="color:var(--win)">${sng ? t('register') : t('takeSeat')}</span></button>` : '';
    const actCls = winSeats.has(i) && showdown ? 'win' : s.lastAction === 'FOLD' ? 'fold' : /RAISE|BET/.test(s.lastAction) ? 'raise' : s.lastAction === 'ALL-IN' ? 'allin' : '';
    const actTxt = winSeats.has(i) && showdown ? (s.hand ? s.hand.split(' · ').map(hn).join(' · ') : 'WIN') : s.sittingOut ? 'AWAY' : (ACT_LABEL[S.lang] || ACT_LABEL.en)[s.lastAction] || s.lastAction;
    let cards = [];
    if (s.inHand || showdown) {
      if (stud) cards = s.hole.filter((c) => c !== '??').map((c) => [c, 'peek']).concat((s.up || []).map((c) => [c, 'up']));
      else cards = s.hole.map((c) => [c, s.peek && c !== '??' ? 'peek' : '']);
    }
    const many = cards.length > 2;
    const holePos = p.x < 20 || p.x > 80 ? 'left:4px;top:-30px;transform:none' : p.x > 55 ? 'left:auto;right:30px;transform:rotate(-6deg)' : '';
    return `<div class="seat ${s.inHand || tb.state === 'waiting' || tb.state === 'registering' ? '' : 'out'} ${winSeats.has(i) && showdown ? 'winner' : ''}" data-seat="${i}" style="left:${p.x}%;top:${p.y}%">
      ${tb.dealer === i && !stud ? '<span class="dealer">D</span>' : ''}
      <div class="av ${tb.toAct === i ? 'turn' : ''}">${tb.toAct === i ? '<i class="ring"></i>' : ''}${avatar(s.avatar, 40)}${cards.length ? `<div class="hole ${many ? 'many' : ''} ${stud ? 'studc' : ''}" style="${holePos}">${cards.map(([c, cl]) => card(c, cl + (showdown && winSeats.has(i) ? ' win' : ''))).join('')}</div>` : ''}</div>
      <div class="plate"><b>${esc(s.name)}</b><span>${fmtS(s.stack, cur)}</span></div>
      <span class="act ${actCls} ${popCls(i, s.lastAction)}">${esc(actTxt || '')}</span>
    </div>${s.bet ? `<span class="bet" data-bet="${i}" style="left:${50 + (p.x - 50) * 0.56}%;top:${47 + (p.y - 47) * 0.52}%">${fmtS(s.bet, cur)}</span>` : ''}`;
  }).join('');
  const meS = me >= 0 ? tb.seats[me] : null;
  if (community && tb.board && S.boardBase[tb.handNo] == null) S.boardBase[tb.handNo] = tb.board.length;
  const winText = showdown && tb.winners && tb.winners.length ? tb.winners.map((w) => `${esc(w.name)} ${t('wins')} ${fmtS(w.amount, cur)}${w.hand ? ' · ' + w.hand.split(' · ').map(hn).join(' · ') : ''}`).join(' · ') : '';
  const L = tb.legal;
  const key = tb.handNo + ':' + tb.toAct + ':' + tb.street + ':' + (L ? L.minRaiseTo : '');
  if (L && !L.draw && S.raiseKey !== key) { S.raiseKey = key; S.raiseTo = L.minRaiseTo; }
  let actions = '';
  if (meS) {
    if (L && L.draw) {
      const nD = S.discards.size;
      actions = `<div class="tbar-timer"><i id="tmr" style="width:100%"></i></div><div class="wait">${t('tapDiscard')}</div>
      <div class="row"><button class="btn btn-dark" data-a="pat">${t('standPat')}</button><button class="btn btn-gold" data-a="draw" ${nD ? '' : 'disabled'}>${t('drawBtn')} ${nD || ''}</button></div>`;
    } else if (L) {
      const raiseWord = L.canCheck && tb.street !== 'pre' && tb.street !== 'third' ? t('bet') : t('raise');
      const fixed = L.limit === 'FL' || L.minRaiseTo === L.maxRaiseTo;
      actions = `<div class="tbar-timer"><i id="tmr" style="width:100%"></i></div>
      ${L.canRaise && !fixed ? `<div class="raise"><div class="top"><span>${raiseWord}${L.limit === 'PL' ? ' · Pot Limit' : ''}</span><b id="rv">${fmt(S.raiseTo, cur)}</b></div><input id="rr" type="range" min="${L.minRaiseTo}" max="${L.maxRaiseTo}" step="${cur === 'SC' ? 1 : Math.max(1, Math.round(tb.bb / 10))}" value="${S.raiseTo}" aria-label="${raiseWord}">
        <div class="quick"><button data-q="half">${t('halfPot')}</button><button data-q="tq">¾</button><button data-q="pot">${t('potB')}</button><button data-q="all">${L.limit === 'PL' ? 'Max' : t('allin')}</button></div></div>` : ''}
      <div class="row"><button class="btn btn-red" data-a="fold">${t('fold')}</button>
      <button class="btn btn-call" data-a="${L.canCheck ? 'check' : 'call'}">${L.canCheck ? t('check') : `${t('call')}<span class="amt">${fmtS(L.toCall, cur)}</span>`}</button>
      ${L.canRaise ? `<button class="btn btn-gold btn-shine" data-a="raise" id="rb">${raiseWord}<span class="amt">${fmtS(S.raiseTo, cur)}</span></button>` : ''}</div>`;
    } else if (!sng && meS.stack <= 0 && !meS.inHand) {
      actions = `<div class="row"><button class="btn btn-gold" data-a="rebuy">${t('rebuy')}</button><button class="btn btn-dark" data-a="leave">${t('leave')}</button></div>`;
    } else if (meS.sittingOut && tb.state !== 'registering') {
      actions = `<div class="row"><button class="btn btn-gold" data-a="sitin">${t('sitIn')}</button></div>`;
    } else if (tb.state === 'registering') {
      actions = `<div class="row"><button class="btn btn-dark" data-a="leave">${t('unregister')}</button></div>`;
    } else {
      actions = `<div class="wait">${tb.state === 'waiting' ? t('waiting') : showdown ? t('nextHand') : (tb.toAct >= 0 && tb.seats[tb.toAct] ? esc(tb.seats[tb.toAct].name) + '…' : '')}</div>`;
    }
  } else if (sng && tb.state !== 'registering') {
    actions = `<div class="row"><button class="btn btn-gold" data-a="leave">${t('backLobby')}</button></div>`;
  } else {
    actions = `<div class="wait">${sng ? t('register') : t('takeSeat')} ↑</div>`;
  }
  // centro del tavolo
  let middle = '';
  if (community) middle = `<div class="board">${[0, 1, 2, 3, 4].map((i) => tb.board[i] ? `<span class="bc ${fxCls('b' + tb.handNo + ':' + i, 'flipin', 650, (i - (S.boardBase[tb.handNo] ?? i)) * 110)}">${card(tb.board[i])}</span>` : `<span class="bc">${card(null)}</span>`).join('')}</div>`;
  else if (stud && tb.street && tb.state !== 'waiting') middle = `<span class="chip chip-gold">${{ third: '3rd', fourth: '4th', fifth: '5th', sixth: '6th', river: '7th' }[tb.street] || ''} ${t('street').toUpperCase()}</span>`;
  else if (draw && tb.street === 'draw') middle = `<span class="chip chip-gold">${t('drawPhase')}</span>`;
  // overlay torneo
  let sngBox = '';
  if (sng && tb.state === 'registering') sngBox = `<div class="sngbox"><b>${t('startsIn')} <span id="sngcd">…</span></b><small>${t('registered')} ${tb.seats.filter(Boolean).length}/${sng.maxPlayers} · ${t('prizes')} ${sng.prizes.map((p, i) => `${i + 1}° ${fmtS(p, tb.currency)}`).join(' · ')}${curL(tb.currency)}</small></div>`;
  if (sng && tb.state === 'finished') sngBox = `<div class="sngbox"><b>🏆 ${t('results')}</b>${sng.places.map((p) => `<div class="pl ${sng.prizes[p.place - 1] ? 'itm' : ''}"><span>#${p.place}</span><span>${esc(p.name)}</span><span>${sng.prizes[p.place - 1] ? fmtS(sng.prizes[p.place - 1], tb.currency) + ' ' + tb.currency : ''}</span></div>`).join('')}</div>`;
  const chatHtml = S.chatOpen ? `<div class="backdrop" id="chatbd"><div class="sheet"><div class="grab"></div><h3>${t('chat')}</h3><div style="display:flex;flex-direction:column;gap:6px;max-height:40vh;overflow:auto" id="chatlog">${tb.chat.map((c) => `<div style="font-size:14px"><b style="color:var(--gold-l)">${esc(c.name)}</b> <span style="color:#C3CCD8">${esc(c.text)}</span></div>`).join('') || '<small style="color:var(--dim)">…</small>'}</div><form id="chatf" style="display:flex;gap:8px"><input name="m" aria-label="${t('chat')}" maxlength="140" autocomplete="off" style="flex:1;min-height:48px;padding:0 12px;border-radius:12px;background:var(--panel2);border:1px solid var(--line2);color:var(--text)"><button class="btn btn-gold">${t('send')}</button></form></div></div>` : '';
  const lim = tb.limit === 'PL' ? 'PL' : tb.limit === 'FL' ? 'FL' : 'NL';
  const sub = sng ? `${esc(tb.game)} · ${t('level')} ${sng.level} · ${fmt(tb.sb, cur)}/${fmt(tb.bb, cur)}${tb.state !== 'registering' && tb.state !== 'finished' ? ` · ${t('nextLevel')} ${sng.nextLevelIn} ${t('handsW')}` : ''}`
    : `${esc(tb.game)} ${lim} · ${fmt(tb.sb, cur)}/${fmt(tb.bb, cur)}${curL(cur)}${tb.ante && stud ? ' · ante ' + fmt(tb.ante, cur) : ''}${tb.code ? ' · #' + tb.code : ''}`;
  // le mie carte
  let mine = '';
  if (meS && (meS.hole.length || (meS.up || []).length)) {
    const selectable = draw && L && L.draw;
    const myCards = stud ? meS.hole.map((c) => [c, '']).concat((meS.up || []).map((c) => [c, 'up'])) : meS.hole.map((c) => [c, '']);
    const size = myCards.length > 5 ? 'md' : myCards.length > 2 ? 'mdl' : 'lg';
    const nC = myCards.length; const fan = !selectable && nC <= 4;
    mine = `<div class="me-area ${nC > 2 ? 'many' : ''}">${heroBar(tb, meS, cur, showdown, winSeats)}<div class="me-cards ${fan ? 'fan n' + nC : ''}">${myCards.map(([c, cl], i) => selectable ? `<button class="cbtn ${S.discards.has(i) ? 'disc' : ''}" data-disc="${i}" aria-pressed="${S.discards.has(i)}">${card(c, size)}</button>` : `<span class="mc ${fxCls('m' + tb.handNo + ':' + i, 'dealin', 700, 380 + i * 120)}">${card(c, size + ' ' + cl + (showdown && winSeats.has(me) ? ' win' : ''))}</span>`).join('')}${tb.myHand ? `<span class="handpill">${tb.myHand.split(' · ').map(hn).join(' · ')}</span>` : ''}</div></div>`;
  }
  const enterKey = 'table:' + tb.id;
  if (meS && !mine) mine = `<div class="me-area">${heroBar(tb, meS, cur, showdown, winSeats)}</div>`;
  const fc = FELT[tb.variant] || FELT.holdem; const wide = wideChat();
  const chatPanel = `<div class="tchat-h"><b>${t('chat')}</b><small>${tb.seats.filter(Boolean).length} ${t('players') || ''}</small></div><div class="tchat-log" id="chatlog">${tb.chat.map((c) => `<div><b>${esc(c.name)}</b> <span>${esc(c.text)}</span></div>`).join('') || `<small class="tchat-empty">${t('chatEmpty')}</small>`}</div><form id="chatf" class="tchat-f"><input name="m" aria-label="${t('chat')}" maxlength="140" autocomplete="off" placeholder="${t('chatPh')}"><button class="btn btn-gold" aria-label="${t('send')}">➤</button></form>`;
  const html = `<div class="table-screen v-${tb.variant || 'holdem'} ${wide ? 'with-chat' : ''} ${S.lastView !== 'table:' + tb.id ? 'enter' : ''}" style="--f1:${fc[0]};--f2:${fc[1]};--f3:${fc[2]}"><div class="tmain">
    <div class="tbar"><button class="icon-btn" data-a="leave" aria-label="${t('leave')}">${ICONS.back}</button>
      <div class="ti"><b>${esc(tb.name)}</b><small>${sub}</small></div>
      ${tb.code ? `<button class="icon-btn" id="shbtn" aria-label="${t('invited')}">${ICONS.share}</button>` : ''}
      ${wide ? '' : `<button class="icon-btn" id="chbtn" aria-label="${t('chat')}">${ICONS.chat}${S.chatUnread ? '<i class="dotn"></i>' : ''}</button>`}</div>
    ${sng && tb.state !== 'registering' && tb.state !== 'finished' ? `<div class="sngstrip">🏆 ${sng.prizes.map((p, i) => `${i + 1}° <b>${fmtS(p, tb.currency)}${curL(tb.currency)}</b>`).join(' · ')} · ${tb.seats.filter(Boolean).length}/${sng.entrants}</div>` : ''}
    <div class="felt-wrap">
      ${tb.seeAll ? `<span class="peek-tag">TEST · ALL CARDS VISIBLE</span>` : ''}
      ${dealerHtml(tb)}
      <div class="felt"><div><span class="felt-logo">${wordmark(30)}</span><span class="felt-line"></span></div></div>
      ${winText && !sngBox ? `<div class="winbanner">🏆 ${winText}</div>` : ''}
      <div class="center"><div class="pot" data-pot><small>${t('pot')}</small><span class="gold-text" id="potv">${fmt(S.potShown != null && S.potHand === tb.handNo ? S.potShown : tb.pot, cur)}</span></div>${middle}</div>
      ${seats}
      ${sngBox}
    </div>
    ${mine}
    <div class="actions">${actions}</div>
    </div>${wide ? `<aside class="tchat">${chatPanel}</aside>` : chatHtml}
  </div>`;
  const ae = document.activeElement; const typing = ae && ae.name === 'm' ? ae.value : null; const keepFocus = ae && ae.name === 'm';
  const logEl = document.getElementById('chatlog'); const atBottom = !logEl || logEl.scrollTop + logEl.clientHeight >= logEl.scrollHeight - 20;
  $app.innerHTML = html;
  if (typing != null) { const i = $app.querySelector('#chatf input'); if (i) { i.value = typing; if (keepFocus) i.focus(); } }
  { const l = document.getElementById('chatlog'); if (l && atBottom) l.scrollTop = 1e6; }
  load3dDealer();
  if (window.PNDealer && window.PNDealer.ready) window.PNDealer.mount($app.querySelector('.dlr3d'));
  placeDealer();
  S.lastView = enterKey;
  bindTable();
  tweenPot(tb, cur);
}
function renderTableBar() { if (route() === 'table') renderTable(); }
function bindTable() {
  const tb = S.table; const L = tb.legal;
  const cur = tb.sng ? 'GC' : tb.currency;
  $app.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => {
    const a = b.dataset.a;
    if (a === 'leave') { wsend({ type: 'leave' }); S.table = null; go(tb.sng ? 'tournaments' : 'lobby'); return; }
    if (a === 'rebuy') return wsend({ type: 'rebuy' });
    if (a === 'sitin') return wsend({ type: 'sitout', value: false });
    if (a === 'pat') return wsend({ type: 'act', action: 'draw', discards: [] });
    if (a === 'draw') return wsend({ type: 'act', action: 'draw', discards: [...S.discards] });
    if (a === 'raise') return wsend({ type: 'act', action: S.raiseTo >= L.maxRaiseTo && L.limit === 'NL' ? 'allin' : 'raise', amount: S.raiseTo });
    wsend({ type: 'act', action: a });
  });
  $app.querySelectorAll('[data-disc]').forEach((b) => b.onclick = () => { const i = +b.dataset.disc; if (S.discards.has(i)) S.discards.delete(i); else S.discards.add(i); vib(15); renderTable(); });
  $app.querySelectorAll('[data-sit]').forEach((b) => b.onclick = () => openBuyIn(Object.assign({}, tb, { id: tb.id })));
  const r = document.getElementById('rr');
  const upd = () => { const v = document.getElementById('rv'), rb = document.getElementById('rb'); const w = L.canCheck && tb.street !== 'pre' && tb.street !== 'third' ? t('bet') : t('raise'); if (v) v.textContent = fmt(S.raiseTo, cur); if (rb) rb.innerHTML = w + '<span class="amt">' + fmtS(S.raiseTo, cur) + '</span>'; if (r) r.value = S.raiseTo; };
  if (r) r.oninput = () => { S.raiseTo = +r.value; upd(); };
  $app.querySelectorAll('[data-q]').forEach((b) => b.onclick = () => {
    const callAmt = L.toCall; const potAfter = tb.pot + callAmt; const myBet = tb.seats[tb.mySeat].bet;
    const target = b.dataset.q === 'all' ? L.maxRaiseTo : myBet + callAmt + Math.round(potAfter * ({ half: 0.5, tq: 0.75 }[b.dataset.q] || 1));
    S.raiseTo = Math.max(L.minRaiseTo, Math.min(L.maxRaiseTo, target)); upd();
  });
  const ch = document.getElementById('chbtn'); if (ch) ch.onclick = () => { S.chatOpen = true; renderTable(); const l = document.getElementById('chatlog'); if (l) l.scrollTop = 1e6; };
  if (S.chatOpen || wideChat()) S.chatUnread = 0;
  const bd = document.getElementById('chatbd'); if (bd) { bd.onclick = (e) => { if (e.target === bd) { S.chatOpen = false; renderTable(); } }; const l = document.getElementById('chatlog'); if (l) l.scrollTop = 1e6; }
  const cf = document.getElementById('chatf'); if (cf) cf.onsubmit = (e) => { e.preventDefault(); const v = cf.elements.m.value.trim(); if (v) wsend({ type: 'chat', text: v }); cf.elements.m.value = ''; };
  const sh = document.getElementById('shbtn'); if (sh) sh.onclick = () => showShare(tb.code);
}
setInterval(() => {
  const el = document.getElementById('tmr'); const tb = S.table;
  if (el && tb && tb.legal) { const left = Math.max(0, tb.deadline - (Date.now() + S.offset)); el.style.width = (left / 20000 * 100) + '%'; el.style.background = left < 6000 ? '#FF8A9A' : '#3DDC97'; }
  if (tb && tb.deadline) document.querySelectorAll('.av .ring').forEach((r) => { const left = Math.max(0, tb.deadline - (Date.now() + S.offset)); r.style.setProperty('--p', (left / 20000 * 360).toFixed(0) + 'deg'); r.classList.toggle('late', left < 6000); });
  const cd = document.getElementById('sngcd');
  if (cd && tb && tb.sng) { const left = Math.max(0, Math.ceil((tb.sng.startAt - (Date.now() + S.offset)) / 1000)); cd.textContent = left + 's'; }
  document.querySelectorAll('[data-cd]').forEach((x) => { const left = Math.max(0, Math.ceil((+x.dataset.cd - Date.now()) / 1000)); x.textContent = left + 's'; });
}, 250);

// ───────────────────────── ANIMAZIONI DEL TAVOLO ─────────────────────────
// ogni animazione ha un orologio: se il tavolo si ridisegna a metà, riparte dal punto giusto (ritardo negativo) invece che da zero
S.fx = {}; S.boardBase = {};
function fxCls(key, cls, dur, delay) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return '';
  const now = Date.now(); if (Object.keys(S.fx).length > 400) S.fx = {}; if (!S.fx[key]) S.fx[key] = now + (delay || 0);
  const el = now - S.fx[key]; if (el > dur) return '';
  return `${cls}" style="animation-delay:${-el}ms`;
}
function popCls(i, a) { const k = 'a' + i; if (!a) { S.fx['last' + k] = ''; return ''; } if (S.fx['last' + k] !== a) { S.fx['last' + k] = a; delete S.fx[k]; } return fxCls(k, 'pop', 600, 0); }
function heroBar(tb, s, cur, showdown, winSeats) {
  const win = showdown && winSeats.has(tb.mySeat); const turn = tb.toAct === tb.mySeat;
  const act = win ? (s.hand ? s.hand.split(' · ').map(hn).join(' · ') : 'WIN') : s.sittingOut ? 'AWAY' : (ACT_LABEL[S.lang] || ACT_LABEL.en)[s.lastAction] || s.lastAction || '';
  return `<div class="herob ${win ? 'winner' : ''} ${turn ? 'myturn' : ''}" data-seat="${tb.mySeat}"><div class="av ${turn ? 'turn' : ''}">${turn ? '<i class="ring"></i>' : ''}${avatar(s.avatar, 46, '2px solid #E9BC52')}</div>
    <div class="hero-plate"><b>${esc(s.name)}</b><span>${fmt(s.stack, cur)}</span></div>${act ? `<span class="act ${win ? 'win' : ''} ${popCls(tb.mySeat, s.lastAction)}">${esc(act)}</span>` : ''}</div>`;
}
// la croupier sta dietro al tavolo: la linea del bordo nel suo disegno coincide con il bordo superiore del panno
function placeDealer() {
  const d = $app.querySelector('.dlr.has3d'), felt = $app.querySelector('.felt'), wrap = $app.querySelector('.felt-wrap');
  if (!d || !felt || !wrap || !window.PNDealer) return;
  const box = d.querySelector('.dlr3d'); const fr = felt.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
  const room = fr.top - wr.top + 14 - 2; // spazio sopra il bordo del tavolo: la testa non deve uscire
  let w = Math.max(180, Math.min(fr.width * 0.36, 400)), h = w * 0.81;
  if (h * window.PNDealer.tableLine > room) { h = Math.max(120, room / window.PNDealer.tableLine); w = h / 0.81; }
  box.style.width = w + 'px'; box.style.height = h + 'px';
  d.style.top = (fr.top - wr.top + 14 - window.PNDealer.tableLine * h) + 'px';
}
window.addEventListener('resize', () => { if (route() === 'table' && S.table) { clearTimeout(S.rsz); S.rsz = setTimeout(() => renderTable(), 120); } });
function tweenPot(tb, cur) {
  const el = document.getElementById('potv'); if (!el) return;
  const from = S.potHand === tb.handNo && S.potShown != null ? S.potShown : tb.pot; const to = tb.pot;
  S.potHand = tb.handNo; cancelAnimationFrame(S.potRaf);
  if (from === to) { S.potShown = to; return; }
  const t0 = performance.now(), dur = 600;
  const step = (now) => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); S.potShown = Math.round(from + (to - from) * e); const x = document.getElementById('potv'); if (x) x.textContent = fmt(S.potShown, cur); if (k < 1) S.potRaf = requestAnimationFrame(step); else { const p = document.querySelector('[data-pot]'); if (p && to > from) p.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' }); } };
  S.potRaf = requestAnimationFrame(step);
}
// fiches che si muovono sopra al tavolo (in un livello a parte, così non spariscono quando il tavolo si aggiorna)
function chipFly(from, to, opts) {
  if (!from || !to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); const o = opts || {};
  const n = o.n || 3;
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i'); c.className = 'flychip ' + (o.cls || ''); document.body.appendChild(c);
    const sx = a.left + a.width / 2, sy = a.top + a.height / 2, dx = b.left + b.width / 2 - sx, dy = b.top + b.height / 2 - sy;
    c.style.left = sx + 'px'; c.style.top = sy + 'px';
    const arc = -Math.min(60, Math.hypot(dx, dy) * 0.18);
    c.animate([{ transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 }, { opacity: 1, offset: 0.1 }, { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 + arc}px)) scale(1.05)`, offset: 0.5 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.9)`, opacity: 1, offset: 0.92 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.6)`, opacity: 0 }],
      { duration: o.dur || 520, delay: (o.delay || 0) + i * 55, easing: 'cubic-bezier(.3,.6,.25,1)', fill: 'both' }).onfinish = () => c.remove();
  }
}
const seatEl = (i) => $app.querySelector(`[data-seat="${i}"] .av`) || $app.querySelector(`[data-seat="${i}"]`) || $app.querySelector(`[data-bet="${i}"]`);
function chipAnimate(prev, tb) {
  if (!prev || prev.id !== tb.id) return;
  const pot = $app.querySelector('[data-pot]');
  const same = prev.handNo === tb.handNo;
  // puntate nuove: dalle fiches del giocatore al punto della puntata
  tb.seats.forEach((s, i) => { const p = prev.seats[i]; if (s && same && s.bet > ((p && p.bet) || 0)) chipFly(seatEl(i), $app.querySelector(`[data-bet="${i}"]`) || pot, { n: 2, dur: 380 }); });
  // fine giro: tutte le puntate vanno nel piatto
  if (same && prev.seats.some((p) => p && p.bet) && !tb.seats.some((s) => s && s.bet) && pot) {
    prev.seats.forEach((p, i) => { if (p && p.bet) chipFly(seatEl(i), pot, { n: 3, dur: 520, delay: 60 }); });
  }
  // vincitore: il piatto va a chi vince
  if (prev.state !== 'showdown' && tb.state === 'showdown' && tb.winners && pot) {
    tb.winners.forEach((w, j) => chipFly(pot, seatEl(w.seat), { n: 6, dur: 820, delay: 250 + j * 120, cls: 'win' }));
    if ((tb.winners || []).some((w) => w.seat === tb.mySeat)) confetti();
  }
}
function confetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cols = ['#F6D27A', '#E9BC52', '#3DDC97', '#FFFFFF', '#FF8A9A'];
  for (let i = 0; i < 46; i++) {
    const c = document.createElement('i'); c.className = 'confetto'; c.style.background = cols[i % cols.length];
    c.style.left = (50 + (Math.random() - 0.5) * 30) + 'vw'; c.style.top = '58vh'; document.body.appendChild(c);
    const dx = (Math.random() - 0.5) * 70, dy = -(30 + Math.random() * 40), rot = Math.random() * 720;
    c.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx}vw,${dy}vh) rotate(${rot / 2}deg)`, opacity: 1, offset: 0.45 }, { transform: `translate(${dx * 1.2}vw,${dy + 60}vh) rotate(${rot}deg)`, opacity: 0 }], { duration: 1600 + Math.random() * 600, easing: 'cubic-bezier(.2,.6,.4,1)', delay: Math.random() * 150 }).onfinish = () => c.remove();
  }
}

// ───────────────────────── CROUPIER ANIMATA ─────────────────────────
// Croupier 3D (Meshy): caricata solo quando si apre un tavolo; se il WebGL non c'è resta quella disegnata
let dealer3dLoading = false;
function load3dDealer() {
  if (dealer3dLoading) return; dealer3dLoading = true;
  const v = ((document.querySelector('script[src*="app.js"]') || {}).src || '').split('v=')[1] || '1';
  document.addEventListener('pn-dealer-ready', () => { if (route() === 'table') renderTable(); });
  import('/pokernova/dealer3d.js?v=' + v).catch(() => { });
}
const dealerPlay = (n) => { try { window.PNDealer && window.PNDealer.play(n); } catch (e) { } };
// Ritardo negativo calcolato sull'orologio: le animazioni continue non ripartono da zero a ogni aggiornamento del tavolo
const phase = (sec) => `animation-delay:-${((Date.now() / 1000) % sec).toFixed(2)}s`;
function dealerSvg(dealing) {
  return `<svg class="dlr-svg" viewBox="0 0 160 130" width="150" height="122" aria-hidden="true">
  <defs><linearGradient id="dh" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5A3418"/><stop offset="1" stop-color="#3A2010"/></linearGradient>
  <linearGradient id="dv" x1="0" x2="1"><stop offset="0" stop-color="#14161C"/><stop offset=".5" stop-color="#262A34"/><stop offset="1" stop-color="#14161C"/></linearGradient></defs>
  <g class="dlr-body" style="${phase(4)}">
    <path d="M44 34 C36 64 34 96 40 124 L120 124 C126 96 124 64 116 34 Z" fill="url(#dh)"/>
    <path d="M26 130 C28 100 46 90 80 90 C114 90 132 100 134 130 Z" fill="#F4F1EC"/>
    <path d="M40 130 C42 104 54 94 70 92 L80 118 L90 92 C106 94 118 104 120 130 Z" fill="url(#dv)"/>
    <path d="M70 92 L80 118 L90 92 L86 91 L80 104 L74 91 Z" fill="#F4F1EC"/>
    <path d="M71 95 L80 99 L71 103 Z M89 95 L80 99 L89 103 Z" fill="#C8102E"/><circle cx="80" cy="99" r="2.6" fill="#8A0B20"/>
    <circle cx="80" cy="112" r="1.6" fill="#E9BC52"/><circle cx="80" cy="121" r="1.6" fill="#E9BC52"/>
    <path d="M104 100 l7 0 l0 6 l-7 0 Z" fill="#E9BC52"/>
    <rect x="72" y="72" width="16" height="20" rx="7" fill="#D9A27A"/>
    <ellipse cx="80" cy="55" rx="23" ry="27" fill="#ECC09C"/>
    <ellipse cx="57" cy="58" rx="4" ry="6" fill="#ECC09C"/><ellipse cx="103" cy="58" rx="4" ry="6" fill="#ECC09C"/>
    <circle cx="57" cy="66" r="2" fill="#E9BC52"/><circle cx="103" cy="66" r="2" fill="#E9BC52"/>
    <path d="M56 54 C52 26 68 16 82 17 C98 18 110 30 104 56 C100 40 92 32 80 33 C70 34 62 40 56 54 Z" fill="url(#dh)"/>
    <path d="M58 48 C64 36 78 30 92 34 C84 34 72 40 66 52 Z" fill="#6E4122" opacity=".7"/>
    <g class="dlr-eyes" style="${phase(5)}">
      <ellipse cx="71" cy="55" rx="3.4" ry="4" fill="#2A1A12"/><ellipse cx="89" cy="55" rx="3.4" ry="4" fill="#2A1A12"/>
      <circle cx="72.2" cy="53.6" r="1.1" fill="#fff"/><circle cx="90.2" cy="53.6" r="1.1" fill="#fff"/>
    </g>
    <path d="M65 47 Q71 44 76 47 M84 47 Q89 44 95 47" fill="none" stroke="#4A2A16" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="66" cy="64" r="4" fill="#FF8A8A" opacity=".35"/><circle cx="94" cy="64" r="4" fill="#FF8A8A" opacity=".35"/>
    <path d="M72 66 Q80 74 88 66 Q80 70 72 66 Z" fill="#B8364A"/><path d="M73 66.5 Q80 69 87 66.5" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/>
  </g>
  <g class="dlr-arm ${dealing ? 'deal' : ''}" style="${dealing ? '' : phase(4)}">
    <path d="M118 104 C130 108 136 116 132 126 L114 126 C112 118 112 110 118 104 Z" fill="#F4F1EC"/>
    <ellipse cx="124" cy="124" rx="8" ry="5" fill="#ECC09C"/>
    <g class="dlr-card"><rect x="118" y="112" width="12" height="16" rx="2" fill="#1E3A8A" stroke="#fff" stroke-width="1.4" transform="rotate(-18 124 120)"/></g>
  </g>
  <path d="M42 104 C30 108 24 116 28 126 L46 126 C48 118 48 110 42 104 Z" fill="#F4F1EC"/>
  <ellipse cx="36" cy="124" rx="8" ry="5" fill="#ECC09C"/>
  <g transform="translate(22 112)"><rect width="16" height="12" rx="2" fill="#1E3A8A" stroke="#fff" stroke-width="1.2"/><rect x="2" y="-2" width="16" height="12" rx="2" fill="#1E3A8A" stroke="#fff" stroke-width="1.2"/></g>
  </svg>`;
}
const DEALER_LINES = {
  en: { new: 'Good luck, everyone!', yours: 'Your move!', win: 'wins the pot!', wait: 'Waiting for players…', draw: 'Pick your cards to change', reg: 'The tournament starts soon!' },
  es: { new: '¡Suerte a todos!', yours: '¡Te toca!', win: 'gana el bote!', wait: 'Esperando jugadores…', draw: 'Elige las cartas a cambiar', reg: '¡El torneo empieza pronto!' },
  it: { new: 'Buona fortuna a tutti!', yours: 'Tocca a te!', win: 'vince il piatto!', wait: 'Aspettiamo i giocatori…', draw: 'Scegli le carte da cambiare', reg: 'Il torneo sta per iniziare!' },
};
function dealerHtml(tb) {
  const L = DEALER_LINES[S.lang] || DEALER_LINES.en;
  const dealing = Date.now() < (S.dealUntil || 0);
  let say = '';
  if (tb.state === 'registering') say = L.reg;
  else if (tb.state === 'waiting') say = L.wait;
  else if ((tb.state === 'showdown' || tb.state === 'finished') && tb.winners && tb.winners[0]) say = esc(tb.winners[0].name) + ' ' + L.win;
  else if (tb.legal && tb.legal.draw) say = L.draw;
  else if (tb.legal) say = L.yours;
  else if (dealing) say = L.new;
  const has3d = window.PNDealer && window.PNDealer.ready;
  return `<div class="dlr ${has3d ? 'has3d' : ''}"><div class="dlr3d"></div>${has3d ? '' : dealerSvg(dealing)}${say ? `<span class="dlr-say">${say}</span>` : ''}</div>`;
}
// carte che volano dalla croupier ai giocatori (in un livello sopra al tavolo, così non spariscono quando il tavolo si aggiorna)
function flyCards(tb, targets, gap) {
  const wrap = document.querySelector('.felt-wrap'); if (!wrap || !targets.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gap = gap || 140;
  const r = wrap.getBoundingClientRect();
  // le carte partono dalla mano della croupier 3D (o dal centro in alto se non c'è)
  const cv = document.querySelector('.dlr3d canvas'); let sx = r.left + r.width * 0.5, sy = r.top + 70;
  if (cv && window.PNDealer && window.PNDealer.ready) { const cr = cv.getBoundingClientRect(); const hp = window.PNDealer.handPoint(); sx = cr.left + cr.width * hp.x; sy = cr.top + cr.height * hp.y; }
  try { if (window.PNDealer && window.PNDealer.ready) window.PNDealer.dealTo(targets.map((t) => Math.max(-1, Math.min(1, (t.x - 50) / 40))), gap); } catch (e) { }
  targets.forEach((t, i) => {
    const c = document.createElement('div'); c.className = 'flycard' + (t.face ? ' face' : '');
    c.style.left = sx + 'px'; c.style.top = sy + 'px';
    document.body.appendChild(c);
    const hero = t.hero && document.querySelector('.me-area');
    const tx = hero ? hero.getBoundingClientRect().left + hero.getBoundingClientRect().width / 2 : r.left + r.width * t.x / 100;
    const ty = hero ? hero.getBoundingClientRect().top + 40 : r.top + r.height * t.y / 100;
    const dx = tx - sx, dy = ty - sy;
    const rot = (Math.random() * 30 - 15).toFixed(0), spin = dx < 0 ? -360 : 360;
    c.animate([{ transform: 'translate(-50%,-50%) scale(.5) rotate(0deg)', opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: `translate(calc(-50% + ${dx * 0.55}px), calc(-50% + ${dy * 0.5 - 24}px)) scale(1.05) rotate(${spin * 0.6}deg)`, offset: 0.55 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${spin + +rot}deg)`, opacity: 1, offset: 0.9 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.9) rotate(${spin + +rot}deg)`, opacity: 0 }],
      { duration: 560, delay: i * gap + gap * 0.45, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }).onfinish = () => c.remove();
  });
}
function dealerAnimate(prev, tb) {
  if (tb.mySeat >= 0 && (!prev || prev.id !== tb.id || prev.mySeat < 0)) dealerPlay('wave');
  if (prev && prev.state !== 'showdown' && tb.state === 'showdown' && (tb.winners || []).some((w) => w.seat === tb.mySeat)) dealerPlay('wave');
  const newHand = tb.handNo && (!prev || prev.handNo !== tb.handNo || prev.id !== tb.id) && tb.state !== 'waiting' && tb.state !== 'showdown';
  const n = tb.maxSeats; const ref = tb.mySeat >= 0 ? tb.mySeat : 0;
  if (newHand) {
    const seats = tb.seats.map((s, i) => (s && s.inHand ? i : -1)).filter((i) => i >= 0);
    const rounds = Math.min(2, Math.max(1, (tb.seats[seats[0]] || { hole: [] }).hole.length || 2));
    const targets = [];
    for (let r = 0; r < rounds; r++) seats.forEach((i) => { const p = seatPos(n, (i - ref + n) % n); targets.push({ x: p.x, y: p.y, hero: i === tb.mySeat }); });
    S.dealUntil = Date.now() + 500 + targets.length * 140;
    flyCards(tb, targets, 140);
    setTimeout(() => { if (route() === 'table') renderTable(); }, S.dealUntil - Date.now() + 30);
  } else if (prev && prev.id === tb.id && prev.handNo === tb.handNo && (tb.board || []).length > (prev.board || []).length) {
    const add = tb.board.length - prev.board.length;
    S.dealUntil = Date.now() + 500;
    flyCards(tb, Array.from({ length: add }, (_, j) => ({ x: 50 + (prev.board.length + j - 2) * 11, y: 52, face: true })));
  } else if (prev && prev.id === tb.id && prev.handNo === tb.handNo && prev.street !== tb.street && tb.variant === 'stud7') {
    const targets = tb.seats.map((s, i) => (s && s.inHand ? seatPos(n, (i - ref + n) % n) : null)).filter(Boolean);
    S.dealUntil = Date.now() + 500; flyCards(tb, targets.map((p) => ({ x: p.x, y: p.y })));
  }
}

// ───────────────────────── TUTORIAL ─────────────────────────
function showTutorial(force) {
  if (!force && (localStorage.getItem('pn_tut') || document.querySelector('.tut'))) return;
  let i = 0;
  const box = document.createElement('div'); box.className = 'tut'; document.body.appendChild(box);
  const steps = [[t('tut1h'), t('tut1p'), `<div style="display:flex;gap:5px;align-items:center">${card('As', 'lg')}${card('Kh', 'lg')}<span style="color:var(--dim);padding:0 4px">+</span>${card('Qc')}${card('Js')}${card('Td')}<b style="color:var(--win);font-size:13px;margin-left:6px">Straight!</b></div>`],
    [t('tut2h'), t('tut2p'), `<div style="display:flex;gap:6px;flex-wrap:wrap"><span class="btn btn-red" style="min-height:40px">${t('fold')}</span><span class="btn btn-dark" style="min-height:40px">${t('call')}</span><span class="btn btn-gold" style="min-height:40px">${t('raise')}</span></div>`],
    [t('tut3h'), t('tut3p'), ''], [t('tut4h'), t('tut4p'), `<div class="coins-two"><div class="cbox gc"><span class="ctag">${cz().gcTag}</span><b><i class="coin coin-gc"></i> Fun Chips</b><ul><li>${cz().gc[2]}</li></ul></div><div class="cbox sc"><span class="ctag">${cz().scTag}</span><b><i class="coin coin-sc"></i> Cash Chips</b><ul><li>${cz().sc[2]}</li></ul></div></div>`]];
  const done = () => { localStorage.setItem('pn_tut', '1'); box.remove(); };
  const draw = () => {
    const [h, p, x] = steps[i];
    box.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-label="Guide"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:11px;font-weight:800;letter-spacing:.12em;color:var(--gold)">GUIDE · ${i + 1}/4</span><button class="btn btn-dark" style="min-height:40px;padding:0 14px" id="tskip">${t('tutSkip')} ✕</button></div>
    <div style="display:flex;gap:14px;align-items:center"><img src="/pokernova/img/croupier-face.webp?v=1" alt="" width="64" height="64" style="border-radius:50%;border:3px solid #E9BC52;object-fit:cover;flex-shrink:0"><h2>${h}</h2></div><p>${p}</p>${x}
    <div style="display:flex;justify-content:space-between;align-items:center"><div class="dots">${steps.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
    <div style="display:flex;gap:8px">${i ? `<button class="btn btn-dark" id="tback">${t('back')}</button>` : ''}<button class="btn btn-gold" id="tnext">${i < 3 ? t('next') : t('letsPlay')}</button></div></div></div>`;
    box.querySelector('#tskip').onclick = done;
    box.querySelector('#tnext').onclick = () => { if (i < 3) { i++; draw(); } else done(); };
    const b = box.querySelector('#tback'); if (b) b.onclick = () => { i--; draw(); };
  };
  draw();
}

// ───────────────────────── INSTALLA APP (PWA) ─────────────────────────
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); S.installEvt = e; maybeInstallBanner(); });
function maybeInstallBanner() {
  if (standalone() || document.querySelector('.install') || !S.user) return;
  const last = +localStorage.getItem('pn_inst_dismiss') || 0;
  if (Date.now() - last < 3 * 864e5) return;
  if (!S.installEvt && !isIOS) return;
  setTimeout(() => { if (route() !== 'table') showInstall(false); }, 1500);
}
function showInstall(force) {
  if (standalone()) return; if (document.querySelector('.install')) return;
  if (!force && !S.installEvt && !isIOS) return;
  const el = document.createElement('div'); el.className = 'install'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', t('installH'));
  const canPrompt = !!S.installEvt;
  el.innerHTML = `<div class="r"><div style="width:52px;height:52px;border-radius:13px;background:radial-gradient(80% 80% at 50% 30%,#17704A,#0A2E20 60%,#050B08);border:2px solid var(--gold);display:flex;align-items:center;justify-content:center;flex-shrink:0">${chip(38)}</div><div style="flex:1"><b class="sg" style="font-size:17px">${t('installH')}</b><div style="font-size:13px;color:#C3CCD8">${t('installP')}</div></div></div>
  ${canPrompt ? '' : `<div style="font-size:13px;color:var(--gold-l)">${t('iosHint')}</div>`}
  <div style="display:flex;gap:8px"><button class="btn btn-dark" style="flex:1" id="inno">${t('notNow')}</button>${canPrompt ? `<button class="btn btn-gold" style="flex:1.4" id="inyes">${t('install')}</button>` : ''}</div>`;
  document.body.appendChild(el);
  el.querySelector('#inno').onclick = () => { localStorage.setItem('pn_inst_dismiss', Date.now()); el.remove(); };
  const y = el.querySelector('#inyes'); if (y) y.onclick = async () => { el.remove(); S.installEvt.prompt(); try { await S.installEvt.userChoice; } catch (e) { } S.installEvt = null; };
}
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/pokernova/sw.js', { scope: '/pokernova' }).catch(() => { }));

// ───────────────────────── VARIANTI (scheda) ─────────────────────────
const RULES = {
  holdem: { en: '2 private cards + 5 shared. Best 5-card hand wins. Bet any amount (No Limit).', es: '2 cartas privadas + 5 comunes. Gana la mejor mano de 5. Apuesta libre (No Limit).', it: '2 carte private + 5 comuni. Vince la miglior mano da 5. Puntata libera (No Limit).' },
  omaha: { en: '4 private cards: you must use exactly 2 of them + 3 from the board. Max bet = the pot (Pot Limit).', es: '4 cartas privadas: usas exactamente 2 + 3 del centro. Apuesta máxima = el bote.', it: '4 carte private: ne usi esattamente 2 + 3 del tavolo. Puntata massima = il piatto (Pot Limit).' },
  omahahl: { en: 'Like Omaha, but the pot is split between the best high hand and the best low hand (five different cards 8 or lower).', es: 'Como Omaha, pero el bote se divide entre la mejor mano alta y la mejor baja (cinco cartas distintas de 8 o menos).', it: 'Come Omaha, ma il piatto si divide tra la mano più alta e la mano più bassa (cinque carte diverse da 8 in giù).' },
  stud7: { en: 'No board: 7 cards each, 3 face down and 4 face up. Antes, bring-in and fixed bets. Best 5 of 7 wins.', es: 'Sin cartas comunes: 7 cartas, 3 tapadas y 4 descubiertas. Ante, bring-in y apuestas fijas.', it: 'Niente carte comuni: 7 carte a testa, 3 coperte e 4 scoperte. Ante, bring-in e puntate fisse. Vince la miglior 5 su 7.' },
  shortdeck: { en: "Hold'em with a 36-card deck (6 to Ace). A flush beats a full house; A-6-7-8-9 is a straight.", es: "Hold'em con baraja de 36 cartas (del 6 al As). El color gana al full.", it: "Hold'em con mazzo da 36 carte (dal 6 all'Asso). Il colore batte il full; A-6-7-8-9 è scala." },
  draw5: { en: '5 private cards, a betting round, then change up to 5 cards once, then a final betting round.', es: '5 cartas privadas, una ronda de apuestas, cambias hasta 5 cartas una vez, y última ronda.', it: '5 carte private, un giro di puntate, poi cambi fino a 5 carte una volta, e ultimo giro di puntate.' },
};
const rule = (k) => (RULES[k] && (RULES[k][S.lang] || RULES[k].en)) || '';
function openVariant(k) {
  const v = VARIANTS.find((x) => x.k === k); if (!v) return;
  const rows = S.lobby.filter((x) => x.variant === k && !x.premium && x.currency === S.mode);
  openSheet(`<div class="grab"></div><div style="display:flex;gap:10px;align-items:center"><div class="art" style="background:url(/pokernova/games/${v.k}.webp?v=1) center/cover,${v.bg};width:82px;height:48px;border-radius:10px"></div><div><h3>${v.n}</h3><small style="color:var(--dim)">${v.lim} · max ${v.max}</small></div></div>
  <p style="margin:0;color:#C3CCD8;line-height:1.5">${rule(k)}</p>
  <button class="btn btn-gold btn-block" data-vsolo="${k}" style="min-height:52px">${t('playSolo')}</button>
  <div class="sec" style="margin:0"><h2 style="font-size:17px">${t('tables')}</h2><small>${S.mode}</small></div>
  ${rows.map(tableRow).join('') || `<div class="wait">${t('noTables')}</div>`}`);
  $sheet.querySelectorAll('[data-vsolo]').forEach((b) => b.onclick = () => openSolo(k));
  $sheet.querySelectorAll('[data-join]').forEach((b) => b.onclick = () => openBuyIn(S.lobby.find((x) => x.id === b.dataset.join)));
}

// ───────────────────────── TORNEI ─────────────────────────
function viewTour() {
  setTimeout(() => $app.querySelectorAll('[data-sng]').forEach((b) => b.onclick = () => { b.disabled = true; wsend({ type: 'sng', key: b.dataset.sng }); setTimeout(() => { b.disabled = false; }, 2000); }), 0);
  const inSng = S.table && S.table.sng && S.table.mySeat >= 0 && S.table.state !== 'finished';
  return `<span class="chip chip-gold">★ SIT & GO</span>
  <h1 style="margin:12px 0 6px;font-size:32px;line-height:1.05">${t('tourH')}</h1>
  <p style="color:var(--muted);margin:0 0 14px">${t('tourP')}</p>
  ${inSng ? `<button class="btn btn-green btn-block" data-go="table" style="margin-bottom:12px">${t('returnTable')} →</button>` : ''}
  ${S.sngs.map((g) => `<div class="room"><div class="top" style="background:${g.currency === 'SC' ? 'linear-gradient(135deg,#12593B,#0A2E20 60%,#3A2A0A)' : 'linear-gradient(135deg,#3A2A0A,#17140B 60%,#0F131B)'}">
      <div style="display:flex;justify-content:space-between;gap:8px"><span class="chip" style="background:rgba(7,9,13,.6);color:var(--gold-l)">${esc(g.game).toUpperCase()} · ${curN(g.currency)}</span>${g.running ? `<span class="chip" style="background:rgba(7,9,13,.6)">${g.running} ${t('running')}</span>` : ''}</div><b>${esc(g.name)}</b></div>
    <div class="body"><div class="stats"><div><small>${t('buyIn')}</small><b class="gold-text">${fmt(g.buyIn, g.currency)}</b><small>+${fmt(g.fee, g.currency)} ${t('fee')}</small></div><div><small>${t('prizes')}</small><b>${g.prizes.map((p) => fmt(p, g.currency)).join(" / ")}</b></div><div><small>${t('registered')}</small><b>${g.registered}/${g.maxPlayers}</b>${g.startAt ? `<small>${t('startsIn')} <span data-cd="${g.startAt}">…</span></small>` : `<small>${t('waitPlayers')}</small>`}</div></div>
    <div style="height:6px;border-radius:3px;background:var(--line)"><div style="height:100%;width:${Math.round(g.registered / g.maxPlayers * 100)}%;background:var(--win);border-radius:3px"></div></div>
    <button class="btn btn-gold btn-block" data-sng="${g.key}">${t("register")} · ${fmt(g.buyIn + g.fee, g.currency)}${curL(g.currency)}</button></div></div>`).join('')}`;
}
function showSngResult(m) {
  vib(m.prize ? 120 : 40);
  openSheet(`<div class="grab"></div><span class="chip ${m.prize ? 'chip-green' : 'chip-gold'}" style="align-self:flex-start">${esc(m.name)}</span>
  <h3 style="font-size:28px">${t('finished')} #${m.place}</h3>
  ${m.prize ? `<div class="sg gold-text" style="font-size:34px;font-weight:700">${t('youWon')} ${fmt(m.prize, m.currency)}${curL(m.currency)}</div>` : ''}
  <button class="btn btn-gold btn-block" id="sngnext">${t('tourH')}</button><button class="btn btn-dark" data-close>OK</button>`);
  const b = document.getElementById('sngnext'); if (b) b.onclick = () => { closeSheet(); if (S.table) { wsend({ type: 'leave' }); S.table = null; } go('tournaments'); };
}

// ───────────────────────── CASINÒ ─────────────────────────
const CBETS = { GC: [100, 500, 1000, 5000, 25000], SC: [20, 100, 500, 1000, 5000] };
const CRULES = {
  blackjack: { en: 'Get closer to 21 than the dealer without going over. Blackjack pays 3:2. Dealer stands on all 17s. Double on any 2 cards, split once.', es: 'Acércate a 21 más que la banca sin pasarte. Blackjack paga 3:2. La banca se planta en 17. Doblar con 2 cartas, separar una vez.', it: 'Avvicinati a 21 più del banco senza sballare. Il blackjack paga 3:2. Il banco sta su 17. Raddoppio su 2 carte, split una volta.' },
  baccarat: { en: 'Bet on Player, Banker or Tie. Closest to 9 wins. Player 1:1, Banker 1:1 minus 5%, Tie 8:1 (Player/Banker bets push on a tie).', es: 'Apuesta a Jugador, Banca o Empate. Gana quien se acerca más a 9. Jugador 1:1, Banca 1:1 menos 5%, Empate 8:1.', it: 'Punta su Giocatore, Banco o Pareggio. Vince chi si avvicina di più a 9. Giocatore 1:1, Banco 1:1 meno 5%, Pareggio 8:1.' },
  threecard: { en: '3 cards each. Play (= ante) or fold. Dealer needs Queen-high. Ante bonus: straight 1:1, trips 4:1, straight flush 5:1. Pair Plus: pair 1, flush 3, straight 6, trips 30, straight flush 40.', es: '3 cartas cada uno. Jugar (= ante) o retirarse. La banca califica con Q. Bonus y Pair Plus según tabla.', it: '3 carte a testa. Gioca (= ante) o passa. Il banco si qualifica con Donna. Bonus ante: scala 1, tris 4, scala colore 5. Pair Plus: coppia 1, colore 3, scala 6, tris 30, scala colore 40.' },
  caribbean: { en: '5 cards each, one dealer card face up. Call (2× ante) or fold. Dealer needs A-K. Call pays: pair 1, two pair 2, trips 3, straight 4, flush 5, full 7, quads 20, straight flush 50, royal 100.', es: '5 cartas, una de la banca descubierta. Igualar (2× ante) o retirarse. La banca califica con A-K.', it: '5 carte a testa, una del banco scoperta. Vedi (2× ante) o passa. Il banco si qualifica con A-K. La puntata pagata: coppia 1, doppia 2, tris 3, scala 4, colore 5, full 7, poker 20, scala colore 50, reale 100.' },
  casinoholdem: { en: '2 cards each + flop. Call (2× ante) or fold. Dealer needs a pair of 4s. Ante pays 1:1 up to straight, flush 2, full 3, quads 10, straight flush 20, royal 100.', es: '2 cartas + flop. Igualar (2× ante) o retirarse. La banca califica con pareja de 4.', it: '2 carte + flop. Vedi (2× ante) o passa. Il banco si qualifica con coppia di 4. Ante paga 1:1 fino alla scala, colore 2, full 3, poker 10, scala colore 20, reale 100.' },
  uth: { en: 'Ante + equal Blind. Raise 4× or 3× before the flop, 2× on the flop, 1× on the river (or fold). Dealer needs a pair for the ante to play. Blind pays on straight or better (1 to 500).', es: 'Ante + Ciega igual. Sube 4×/3× antes del flop, 2× en el flop, 1× en el river o retírate.', it: 'Ante + Blind uguale. Rilancia 4× o 3× prima del flop, 2× al flop, 1× al river (o passa). Il banco deve avere almeno una coppia. Il Blind paga da scala in su (fino a 500).' },
};
const CLBL = { hit: 'hit', stand: 'stand', double: 'dbl', split: 'split', play: 'playB', call: 'call', fold: 'fold', check: 'check', raise4: '4×', raise3: '3×', raise2: '2×', raise1: '1×' };
function resTxt(r) {
  if (r.game === 'baccarat') return t('res_' + r.msg);
  if (r.game === 'blackjack' && r.hands.length > 1) return r.hands.map((h) => t('res_' + h.result)).join(' · ');
  return t('res_' + (r.game === 'blackjack' ? (r.hands[0].result || r.msg) : r.msg));
}
function viewCasino() {
  if (!S.cLoaded) { S.cLoaded = true; api('/casino/current').then((x) => { if (x.round && !x.round.done) { S.cr = x.round; S.cg = x.round.game; if (route() === 'casino') render(); } }).catch(() => { }); }
  if (S.cr && !S.cr.done && S.cr.game !== S.cg) S.cg = S.cr.game;
  localStorage.setItem('pn_cg', S.cg);
  const g = CASINO.find((x) => x.k === S.cg) || CASINO[0];
  const r = S.cr && S.cr.game === g.k ? S.cr : null;
  const live = r && !r.done;
  const cur = live ? r.currency : S.mode;
  const amounts = CBETS[cur];
  const amt = S.cbet[g.k + cur] || amounts[1];
  setTimeout(bindCasino, 0);
  let felt = '';
  if (g.k === 'blackjack') {
    felt = `<span class="lbl">${t('dealer')}${r ? ' · ' + r.dealerTotal : ''}</span><div class="hand">${r ? r.dealer.map((c) => card(c, 'lg')).join('') : card(null, 'lg') + card(null, 'lg')}</div>
    <div class="cres">${r && r.done ? resTxt(r) : ''}</div>
    ${r ? r.hands.map((h, i) => `<div class="bjh ${live && i === r.active && r.hands.length > 1 ? 'on' : ''}"><div class="hand">${h.cards.map((c) => card(c, 'lg')).join('')}</div><span class="lbl">${t('you')} · ${h.total}${h.soft && h.total < 21 ? ' soft' : ''} · ${fmtS(h.bet, cur)}</span></div>`).join('') : `<div class="hand">${card(null, 'lg') + card(null, 'lg')}</div><span class="lbl">${t('you')}</span>`}`;
  } else if (g.k === 'baccarat') {
    felt = `<div class="bac"><div><span class="lbl">${t('player').toUpperCase()}${r ? ' · ' + r.pt : ''}</span><div class="hand">${r ? r.player.map((c) => card(c, 'lg')).join('') : card(null, 'lg') + card(null, 'lg')}</div></div>
    <div><span class="lbl">${t('banker').toUpperCase()}${r ? ' · ' + r.bt : ''}</span><div class="hand">${r ? r.banker.map((c) => card(c, 'lg')).join('') : card(null, 'lg') + card(null, 'lg')}</div></div></div>
    <div class="cres">${r ? resTxt(r) : ''}</div>`;
  } else {
    const nC = g.k === 'threecard' ? 3 : g.k === 'caribbean' ? 5 : 2;
    const sz = nC === 5 ? 'md' : 'lg';
    const empty = (k) => Array.from({ length: k }, () => card(null, sz)).join('');
    const hasBoard = g.k === 'casinoholdem' || g.k === 'uth';
    felt = `<span class="lbl">${t('dealer')}${r && r.dHand ? ' · ' + hn(r.dHand) : ''}</span><div class="hand">${r ? r.dealer.map((c) => card(c, sz)).join('') : empty(nC)}</div>
    ${hasBoard ? `<div class="hand board">${[0, 1, 2, 3, 4].map((i) => card(r && r.board[i])).join('')}</div>` : ''}
    <div class="cres">${r && r.done ? resTxt(r) : ''}</div>
    <div class="hand">${r ? r.player.map((c) => card(c, sz)).join('') : empty(nC)}</div><span class="lbl">${t('you')}${r && r.pHand ? ' · ' + hn(r.pHand) : ''}</span>`;
  }
  let ctrl;
  if (live) {
    const acts = g.k === 'blackjack' ? ['hit', 'stand', 'double', 'split'].filter((a) => r.can[a]) : r.can;
    ctrl = `<div class="cbtns">${acts.map((a) => `<button class="btn ${a === 'fold' ? 'btn-red' : /stand|play|call|raise/.test(a) ? 'btn-gold' : 'btn-dark'}" data-ca="${a}">${/raise/.test(a) ? t('raise') + ' ' + CLBL[a] : t(CLBL[a])}${/raise/.test(a) ? ' · ' + fmtS(r.bets.ante * +a.slice(5), cur) : a === 'call' ? ' · ' + fmtS(r.bets.ante * 2, cur) : a === 'play' ? ' · ' + fmtS(r.bets.ante, cur) : a === 'double' || a === 'split' ? ' · ' + fmtS(r.hands[r.active].bet, cur) : ''}</button>`).join('')}</div>
    <small style="color:var(--dim)">${t('bet')}: ${fmt(r.wagered, cur)}${curL(cur)}</small>`;
  } else {
    const need = g.k === 'uth' ? amt * 6 : g.k === 'caribbean' || g.k === 'casinoholdem' ? amt * 3 : g.k === 'threecard' ? amt * (S.pp ? 3 : 2) : g.k === 'blackjack' ? amt : amt;
    const label = g.k === 'blackjack' || g.k === 'baccarat' ? t('bet') : t('ante');
    ctrl = `${r && r.done ? `<div class="cnet ${r.net > 0 ? 'pos' : r.net < 0 ? 'neg' : ''}">${t('lastResult')}: ${r.net > 0 ? '+' : ''}${fmt(r.net, cur)}${curL(cur)}</div>` : ''}
    ${g.k === 'baccarat' ? `<div class="filters" style="margin:0">${['player', 'banker', 'tie'].map((sd) => `<button data-side="${sd}" class="${S.bacSide === sd ? 'on' : ''}">${t(sd)} ${sd === 'tie' ? '8:1' : sd === 'banker' ? '0.95:1' : '1:1'}</button>`).join('')}</div>` : ''}
    ${g.k === 'threecard' ? `<label style="display:flex;gap:10px;align-items:center;font-size:14px;min-height:40px"><input type="checkbox" id="ppchk" ${S.pp ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--gold)">${t('pairplus')} (= ${t('ante')})</label>` : ''}
    ${g.k === 'uth' ? `<small style="color:var(--dim)">${t('ante')} + ${t('blind')} = ${fmtS(amt * 2, cur)}${curL(cur)}</small>` : ''}
    <div class="betchips">${amounts.map((a) => `<button data-amt="${a}" class="${a === amt ? 'on' : ''}"><i class="coin ${cur === 'GC' ? 'coin-gc' : 'coin-sc'}"></i>${fmtS(a, cur)}</button>`).join('')}</div>
    <button class="btn btn-gold btn-block" data-deal style="min-height:54px">${r ? t('again') : t('deal')} · ${label} ${fmtS(amt, cur)}${curL(cur)}</button>
    <small style="color:var(--dim)">max ${fmt(need, cur)}${curL(cur)} · ${cur === 'GC' ? t('gcLabel') : t('scLabel')}</small>`;
  }
  const peek = live && r.peek ? `<div class="peekbox"><b>${t('peekT')}</b><div class="hand">${(r.peek.dealer || []).map((c) => card(c, 'peek')).join('')}${r.peek.board ? '<span style="width:8px"></span>' + r.peek.board.map((c) => card(c, 'peek')).join('') : ''}${r.peek.next ? '<span style="width:8px"></span>' + r.peek.next.map((c) => card(c, 'peek')).join('') : ''}</div></div>` : '';
  return `<div class="filters">${CASINO.map((x) => `<button data-cgo="${x.k}" class="${x.k === g.k ? 'on' : ''}" ${live && x.k !== g.k ? 'disabled style="opacity:.4"' : ''}>${x.n}</button>`).join('')}</div>
  <h1 style="margin:4px 0 4px;font-size:28px">${g.n}</h1><p style="margin:0 0 12px;color:var(--muted)">${t('casinoP')}</p>
  <div class="bj cas">${felt}</div>
  ${peek}
  <div class="card" style="margin-top:12px;display:flex;flex-direction:column;gap:10px">${ctrl}</div>
  <details class="card rules" style="margin-top:10px"><summary>${t('paytable')}</summary><p>${(CRULES[g.k][S.lang] || CRULES[g.k].en)}</p></details>`;
}
function bindCasino() {
  const g = S.cg; const cur = S.cr && !S.cr.done ? S.cr.currency : S.mode;
  $app.querySelectorAll('[data-cgo]').forEach((b) => b.onclick = () => { if (S.cr && !S.cr.done) return; S.cr = null; location.hash = 'casino-' + b.dataset.cgo; });
  $app.querySelectorAll('[data-amt]').forEach((b) => b.onclick = () => { S.cbet[g + cur] = +b.dataset.amt; render(); });
  $app.querySelectorAll('[data-side]').forEach((b) => b.onclick = () => { S.bacSide = b.dataset.side; render(); });
  const pp = document.getElementById('ppchk'); if (pp) pp.onchange = () => { S.pp = pp.checked; render(); };
  const deal = $app.querySelector('[data-deal]');
  if (deal) deal.onclick = async () => {
    if (S.cbusy) return; S.cbusy = true; deal.disabled = true;
    const a = S.cbet[g + cur] || CBETS[cur][1];
    const bets = g === 'blackjack' ? { bet: a } : g === 'baccarat' ? { [S.bacSide]: a } : g === 'threecard' ? { ante: a, pairplus: S.pp ? a : 0 } : { ante: a };
    try { const x = await api('/casino/start', { game: g, currency: cur, bets }); S.cr = x.round; S.user = x.user; vib(20); }
    catch (e) { toast(e.code === 'insufficient' ? t('insufficient') : e.code === 'round_in_progress' ? '…' : e.code === 'bad_bet' ? 'Bet limits' : e.message); if (e.code === 'insufficient') setTimeout(() => go('wallet'), 900); }
    S.cbusy = false; render();
  };
  $app.querySelectorAll('[data-ca]').forEach((b) => b.onclick = async () => {
    if (S.cbusy) return; S.cbusy = true; b.disabled = true;
    try { const x = await api('/casino/action', { action: b.dataset.ca }); S.cr = x.round; S.user = x.user; if (x.round.done) vib(x.round.net > 0 ? 80 : 30); }
    catch (e) { toast(e.code === 'insufficient' ? t('insufficient') : e.message); }
    S.cbusy = false; render();
  });
}

// ───────────────────────── COME FUNZIONANO LE MONETE (sweepstakes) ─────────────────────────
const COINS = {
  en: { title: 'How chips work', sub: 'Two kinds of chips. Switch between them with the button at the top.',
    gcT: 'Fun Chips', gcTag: 'FREE PRACTICE', gc: ['Free chips to learn and practise every game.', 'You get 50,000 on signup and can top them up for free.', 'They have no money value: you cannot buy or withdraw them.'],
    scT: 'Cash Chips', scTag: 'REAL MONEY', sc: ['Casino chips in dollars: 1 chip = $1.', 'You buy them with a deposit (first deposit +100%) and sit at the cash tables, casino games and tournaments.', 'What you win stays in your balance and you can withdraw it (minimum $20).'],
    flowT: 'How it works', flow: ['Deposit dollars', 'Get Cash Chips', 'Play and win', 'Withdraw your winnings'],
    whyT: 'Why two kinds?', why: 'Fun Chips let you try every game risk-free. When you are ready, switch to Cash Chips to play for real money.',
    rows: [['', 'Fun Chips', 'Cash Chips'], ['What for', 'Practice', 'Real money'], ['How you get them', 'Free', 'Deposit in $'], ['Withdrawable', 'No', 'Yes, 1 chip = $1'], ['On signup', '50,000', 'First deposit +100%']],
    more: 'How chips work', ok: 'Got it' },
  es: { title: 'Cómo funcionan las fichas', sub: 'Dos tipos de fichas. Cambia entre ellas con el botón de arriba.',
    gcT: 'Fun Chips', gcTag: 'PRÁCTICA GRATIS', gc: ['Fichas gratis para aprender y practicar todos los juegos.', 'Recibes 50.000 al registrarte y puedes recargarlas gratis.', 'No valen dinero: no se compran ni se retiran.'],
    scT: 'Cash Chips', scTag: 'DINERO REAL', sc: ['Fichas de casino en dólares: 1 ficha = $1.', 'Las compras con un depósito (primer depósito +100%) y juegas en las mesas de dinero, el casino y los torneos.', 'Lo que ganas queda en tu saldo y lo puedes retirar (mínimo $20).'],
    flowT: 'Cómo funciona', flow: ['Deposita dólares', 'Recibe Cash Chips', 'Juega y gana', 'Retira tus ganancias'],
    whyT: '¿Por qué dos tipos?', why: 'Con las Fun Chips pruebas todos los juegos sin riesgo. Cuando quieras, pasas a las Cash Chips para jugar con dinero real.',
    rows: [['', 'Fun Chips', 'Cash Chips'], ['Para qué', 'Práctica', 'Dinero real'], ['Cómo se obtienen', 'Gratis', 'Depósito en $'], ['Retirables', 'No', 'Sí, 1 ficha = $1'], ['Al registrarte', '50.000', 'Primer depósito +100%']],
    more: 'Cómo funcionan las fichas', ok: 'Entendido' },
  it: { title: 'Come funzionano le fiches', sub: 'Due tipi di fiches. Passi dall\u2019uno all\u2019altro con il pulsante in alto.',
    gcT: 'Fun Chips', gcTag: 'ALLENAMENTO GRATIS', gc: ['Fiches gratis per imparare e allenarti con tutti i giochi.', 'Ne ricevi 50.000 all\u2019iscrizione e le ricarichi gratis.', 'Non valgono soldi: non si comprano e non si prelevano.'],
    scT: 'Cash Chips', scTag: 'SOLDI VERI', sc: ['Fiches da casinò in dollari: 1 fiche = 1 $.', 'Le compri con un deposito (primo deposito +100%) e ti siedi ai tavoli cash, al casinò e nei tornei.', 'Quello che vinci resta nel saldo e lo puoi prelevare (minimo 20 $).'],
    flowT: 'Come funziona', flow: ['Depositi dollari', 'Ricevi Cash Chips', 'Giochi e vinci', 'Prelevi le vincite'],
    whyT: 'Perché due tipi?', why: 'Con le Fun Chips provi tutti i giochi senza rischi. Quando sei pronto passi alle Cash Chips e giochi con soldi veri.',
    rows: [['', 'Fun Chips', 'Cash Chips'], ['A cosa servono', 'Allenamento', 'Soldi veri'], ['Come si ottengono', 'Gratis', 'Deposito in $'], ['Prelevabili', 'No', 'Sì, 1 fiche = 1 $'], ['All\u2019iscrizione', '50.000', 'Primo deposito +100%']],
    more: 'Come funzionano le fiches', ok: 'Ho capito' },
};
const cz = () => { const c = COINS[S.lang] || COINS.en; if (MONEYC() !== 'EUR') return c; const o = {}; for (const k in c) o[k] = eurify(c[k]); return o; };
function coinsInfoHtml() {
  const c = cz();
  return `<div class="coins-two">
    <div class="cbox gc"><span class="ctag">${c.gcTag}</span><b><i class="coin coin-gc"></i> ${c.gcT}</b><ul>${c.gc.map((x) => `<li>${x}</li>`).join('')}</ul></div>
    <div class="cbox sc"><span class="ctag">${c.scTag}</span><b><i class="coin coin-sc"></i> ${c.scT}</b><ul>${c.sc.map((x) => `<li>${x}</li>`).join('')}</ul></div>
  </div>
  <div><h4 class="ch4">${c.flowT}</h4><ol class="cflow">${c.flow.map((x, i) => `<li><span>${i + 1}</span>${x}</li>`).join('')}</ol></div>
  <table class="ctab">${c.rows.map((r, i) => `<tr>${r.map((x, j) => i === 0 ? `<th class="${j === 1 ? 'g' : j === 2 ? 's' : ''}">${x}</th>` : j === 0 ? `<th>${x}</th>` : `<td>${x}</td>`).join('')}</tr>`).join('')}</table>
  <div class="cwhy"><h4 class="ch4">${c.whyT}</h4><p>${c.why}</p></div>`;
}
function showCoinsInfo() {
  const c = cz();
  openSheet(`<div class="grab"></div><h3>${c.title}</h3><p style="margin:0;color:var(--muted)">${c.sub}</p>${coinsInfoHtml()}<button class="btn btn-gold btn-block" data-close>${c.ok}</button>`);
}

// ───────────────────────── avvio ─────────────────────────
// se il server ha una versione più nuova di quella caricata, ricarico una volta (niente file vecchi in cache)
(() => {
  const me = (document.querySelector('script[src*="app.js"]') || {}).src || ''; const v = (me.match(/v=([a-z0-9]+)/) || [])[1];
  fetch('/pokernova/version', { cache: 'no-store' }).then((r) => r.json()).then((x) => {
    if (x.v && v && x.v !== v && sessionStorage.getItem('pn_reload') !== x.v) { sessionStorage.setItem('pn_reload', x.v); location.reload(); }
  }).catch(() => { });
})();
document.documentElement.lang = S.lang;
(async () => {
  try { const g = await fetch('/pokernova/api/geo?hint=' + tzHint()).then((x) => x.json()); if (g && g.money) S.geoMoney = g.money; } catch (e) { }
  if (S.token) { try { await loadMe(); connect(); render(); payReturn(); return; } catch (e) { S.token = ''; sessionStorage.removeItem('pn_token'); } }
  S.authTab = 'signup'; renderAuth();
})();
})();

// ritorno dal checkout Stripe
async function payReturn() {
  const q = new URLSearchParams(location.search); const pay = q.get('pay'); if (!pay) return;
  history.replaceState(null, '', location.pathname);
  if (pay === 'cancel') return toast(t('payCancel'));
  const sid = q.get('sid'); if (!sid) return;
  for (let i = 0; i < 5; i++) {
    try { const r = await api('/deposit/confirm', { sid }); S.user = r.user; if (r.status === 'paid') { S.mode = 'SC'; localStorage.setItem('pn_mode', 'SC'); toast(r.doubled ? t('doubled') : t('payOk')); vib(40); render(); return; } } catch (e) { break; }
    await new Promise((ok) => setTimeout(ok, 2000));
  }
  toast(t('payWait'));
}
