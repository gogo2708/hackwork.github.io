// PokerNova — croupier 3D (modello Meshy, animazioni: idle, deal, wave) disegnata con three.js
import * as THREE from 'three';
import { GLTFLoader } from './vendor/jsm/loaders/GLTFLoader.js';

const D = { ready: false, failed: false, canvas: null, play, mount, dealTo, handPoint, tableLine: 0.62, frame: (dt) => loop(dt) };
window.PNDealer = D;

// orologio: normalmente quello del browser; per girare un video si può guidare a mano (window.PN_FILM)
const NOW = () => (window.PN_FILM ? window.PN_FILM.t : performance.now());
let renderer, scene, camera, mixer, model, actions = {}, current = null, raf = 0, bones = {}, t0 = NOW();
// braccia guidate da me (cinematica inversa): mani appoggiate sul tavolo e gesto di distribuzione verso il posto del giocatore
let tableY = 0, H = 1, arms = null, deck = null, flick = [], tmpV = new THREE.Vector3();
const clipPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const clock = new THREE.Clock();

function init() {
  const canvas = document.createElement('canvas');
  canvas.className = 'dlr3d-canvas';
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch (e) { D.failed = true; return; }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.localClippingEnabled = true;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(26, 1, 0.05, 50);
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x1a2a20, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(1.5, 3, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0xf6d27a, 1.4); rim.position.set(-2, 2.5, -2); scene.add(rim);
  D.canvas = canvas;
  const base = new URL('.', import.meta.url).href;
  new GLTFLoader().load(base + 'models/dealer.glb?v=1', (gltf) => {
    model = gltf.scene;
    model.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => { m.clippingPlanes = [clipPlane]; }); } });
    scene.add(model);
    mixer = new THREE.AnimationMixer(model);
    // niente spostamento del bacino: la croupier resta ferma dietro al tavolo (solo l'altezza può variare)
    gltf.animations.forEach((clip) => {
      clip.tracks.forEach((t) => {
        if (/Hips\.position$/.test(t.name)) { const v = t.values, x0 = v[0], z0 = v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; } }
      });
      actions[clip.name] = mixer.clipAction(clip);
    });
    ['deal', 'wave'].forEach((n) => { if (actions[n]) { actions[n].setLoop(THREE.LoopOnce, 1); actions[n].clampWhenFinished = true; } });
    // posa a riposo: l'ultimo fotogramma di "deal" (in piedi, rilassata), fermo; il respiro lo aggiungo io sopra
    const dealClip = gltf.animations.find((c) => c.name === 'deal');
    if (dealClip) {
      const pose = mixer.clipAction(dealClip.clone(), model);
      pose.play(); pose.timeScale = 0; pose.time = 0.05; // timeScale 0 (non paused): così il mixer riscrive la posa a ogni frame
      actions.idle = pose;
    }
    ['Spine', 'Spine1', 'Spine2', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand', 'Hips'].forEach((n) => { const b = model.getObjectByName('mixamorig' + n); if (b) bones[n] = b; });
    mixer.addEventListener('finished', () => fade('idle'));
    fade('idle', 0);
    mixer.update(0.01);
    // misure: il bordo del tavolo arriva poco sotto la vita; sotto quella linea il corpo non si disegna (è dietro al tavolo)
    const box = new THREE.Box3().setFromObject(model);
    H = box.max.y - box.min.y;
    tableY = box.min.y + H * 0.53;
    clipPlane.constant = -(tableY - H * 0.005);
    model.updateMatrixWorld(true);
    const cx = (box.max.x + box.min.x) / 2;
    const hips = new THREE.Vector3(); bones.Hips.getWorldPosition(hips);
    arms = { cx, cz: hips.z, side: Math.sign(worldPos(bones.LeftHand).x - worldPos(bones.RightHand).x) || 1 };
    // mazzo di carte nella mano sinistra
    const tex = new THREE.CanvasTexture(backTex()); tex.colorSpace = THREE.SRGBColorSpace;
    deck = new THREE.Mesh(new THREE.BoxGeometry(H * 0.036, H * 0.012, H * 0.05), [0, 0, 1, 0, 0, 0].map((i) => i ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }) : new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.7 })));
    scene.add(deck);
    // inquadratura: dalla testa fino a un po' davanti a lei sul tavolo, vista leggermente dall'alto
    const top = box.max.y + H * 0.03, bottom = tableY - H * 0.06;
    const cy = (top + bottom) / 2, span = top - bottom;
    const dist = (span / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(cx, cy + span * 0.55, hips.z + dist * 1.02);
    camera.lookAt(cx, cy - span * 0.04, hips.z + H * 0.08);
    camera.updateMatrixWorld();
    D.tableLine = project(new THREE.Vector3(cx, tableY, hips.z + H * 0.13)).y;
    D.ready = true;
    document.dispatchEvent(new Event('pn-dealer-ready'));
    loop();
  }, undefined, () => { D.failed = true; });
}

function worldPos(b) { return b.getWorldPosition(new THREE.Vector3()); }
function project(v) { const p = v.clone().project(camera); return { x: (p.x + 1) / 2, y: (1 - p.y) / 2 }; }
function backTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 90; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 90); g.fillStyle = '#0E4A32'; g.fillRect(4, 4, 56, 82);
  g.strokeStyle = '#E9BC52'; g.lineWidth = 2; g.strokeRect(9, 9, 46, 72); return c;
}
// cinematica inversa a due ossa (spalla-gomito-polso) verso un punto del tavolo
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
function aim(bone, from, to) {
  // ruota l'osso (in spazio mondo) in modo che la direzione from→ diventi to
  _q.setFromUnitVectors(from.clone().normalize(), to.clone().normalize());
  bone.getWorldQuaternion(_q2); const pw = bone.parent.getWorldQuaternion(new THREE.Quaternion());
  bone.quaternion.copy(pw.invert().multiply(_q).multiply(_q2)); bone.updateMatrixWorld(true);
}
function ik(upper, lower, hand, target, pole) {
  const A = worldPos(upper), B = worldPos(lower), C = worldPos(hand);
  const l1 = A.distanceTo(B), l2 = B.distanceTo(C);
  const dir = target.clone().sub(A); let d = Math.min(dir.length(), (l1 + l2) * 0.995); dir.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const pl = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  const E = A.clone().add(dir.clone().multiplyScalar(a)).add(pl.multiplyScalar(h));
  aim(upper, B.clone().sub(A), E.clone().sub(A));
  const B2 = worldPos(lower), C2 = worldPos(hand); const T = A.clone().add(dir.multiplyScalar(d));
  aim(lower, C2.clone().sub(B2), T.clone().sub(B2));
}
const ease = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
// posizione delle mani: a riposo sul tavolo; durante la distribuzione la destra prende la carta dal mazzo e la lancia verso il posto
function hands(t) {
  const s = arms.side, z0 = arms.cz + H * 0.17, y = tableY + H * 0.012;
  const L = new THREE.Vector3(arms.cx + s * H * 0.085, y, z0 + H * 0.02);
  let R = new THREE.Vector3(arms.cx - s * H * 0.06, y + H * 0.004, z0 + H * 0.05);
  const now = NOW();
  flick = flick.filter((f) => now < f.t + f.d);
  const f = D.debug ? { x: D.debug.x, t: 0, d: 1 } : flick[0];
  if (f && now >= f.t) {
    const k = D.debug ? D.debug.k : (now - f.t) / f.d;
    const grab = L.clone().add(new THREE.Vector3(-s * H * 0.03, H * 0.015, H * 0.01));
    const out = new THREE.Vector3(arms.cx - s * H * 0.03 + f.x * H * 0.19 * s, y + H * 0.01, z0 + H * (0.2 + 0.05 * (1 - Math.abs(f.x))));
    if (k < 0.35) R = R.lerp(grab, ease(k / 0.35));
    else if (k < 0.7) R = grab.lerp(out, ease((k - 0.35) / 0.35)).add(new THREE.Vector3(0, Math.sin((k - 0.35) / 0.35 * Math.PI) * H * 0.03, 0));
    else R = out.lerp(R, ease((k - 0.7) / 0.3));
  }
  // piccolo movimento anche a riposo
  L.y += Math.sin(t * 1.6) * H * 0.002; R.x += Math.sin(t * 0.8) * H * 0.003;
  const pole = new THREE.Vector3(0, -0.4, -1);
  if (bones.LeftArm && bones.LeftForeArm && bones.LeftHand) ik(bones.LeftArm, bones.LeftForeArm, bones.LeftHand, L, pole.clone().add(new THREE.Vector3(s * 0.9, 0, 0)));
  if (bones.RightArm && bones.RightForeArm && bones.RightHand) ik(bones.RightArm, bones.RightForeArm, bones.RightHand, R, pole.clone().add(new THREE.Vector3(-s * 0.9, 0, 0)));
  // il polso resta piatto sul tavolo
  [bones.LeftHand, bones.RightHand].forEach((hb) => { if (!hb) return; const pw = hb.parent.getWorldQuaternion(new THREE.Quaternion()); hb.quaternion.copy(pw.invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, hb === bones.LeftHand ? -s * 0.4 : s * 0.4)))); hb.updateMatrixWorld(true); });
  if (deck) { deck.position.copy(worldPos(bones.LeftHand)).add(new THREE.Vector3(0, H * 0.012, H * 0.012)); deck.rotation.set(0, s * 0.35, 0); }
}
// un gesto di distribuzione per ogni carta: x = -1 (sinistra dello schermo) … +1 (destra)
function dealTo(list, gap = 85) { let t = Math.max(NOW(), flick.length ? flick[flick.length - 1].t + flick[flick.length - 1].d : 0); const d = Math.max(240, gap); list.forEach((x) => { flick.push({ x, t, d }); t += d; }); }
// dove si trova (in % del canvas) la mano destra: da lì partono le carte disegnate nella pagina
function handPoint() { if (!D.ready || !bones.RightHand) return { x: 0.5, y: 0.7 }; return project(worldPos(bones.RightHand)); }
function fade(name, dur = 0.35) {
  const next = actions[name]; if (!next) return;
  if (current === next && name === 'idle') return;
  if (name === 'idle') { next.paused = false; next.timeScale = 0; next.time = 0.05; }
  else { next.reset(); next.timeScale = 1; }
  next.enabled = true; next.setEffectiveWeight(1);
  if (current && current !== next) current.crossFadeTo(next, dur, false);
  next.play(); current = next;
}
function play(name) { if (D.ready && actions[name] && current !== actions[name]) fade(name, 0.25); }

function size() {
  const c = D.canvas; const p = c && c.parentElement; if (!p) return;
  const w = p.clientWidth || 150, h = p.clientHeight || 130;
  if (c.width !== Math.round(w * renderer.getPixelRatio()) || c.height !== Math.round(h * renderer.getPixelRatio())) {
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
}
function loop(manualDt) {
  if (window.PN_FILM && manualDt === undefined) return; // in modalità film disegna solo D.frame()
  if (manualDt === undefined) raf = requestAnimationFrame(loop);
  if (manualDt === undefined && (!D.canvas.isConnected || document.hidden)) { clock.getDelta(); return; }
  size();
  // il mixer non riscrive le ossa se la posa non cambia: rimetto la posa "pulita" prima di aggiornare, poi aggiungo il respiro
  for (const k in bones) if (bones[k].userData.q0) bones[k].quaternion.copy(bones[k].userData.q0);
  mixer.update(manualDt !== undefined ? manualDt : Math.min(0.05, clock.getDelta()));
  for (const k in bones) (bones[k].userData.q0 = bones[k].userData.q0 || new THREE.Quaternion()).copy(bones[k].quaternion);
  // respiro e piccoli movimenti della testa, sopra qualunque animazione
  const t = (NOW() - t0) / 1000, br = Math.sin(t * 1.6);
  if (bones.Spine1) bones.Spine1.rotation.x += br * 0.012;
  if (bones.Spine2) bones.Spine2.rotation.x += br * 0.015;
  if (bones.LeftShoulder) bones.LeftShoulder.rotation.z += br * 0.01;
  if (bones.RightShoulder) bones.RightShoulder.rotation.z -= br * 0.01;
  if (bones.Head && current === actions.idle) { bones.Head.rotation.y += Math.sin(t * 0.45) * 0.06; bones.Head.rotation.x += Math.sin(t * 0.7) * 0.03; }
  model.updateMatrixWorld(true);
  if (arms && current !== actions.wave) hands(t);
  renderer.render(scene, camera);
}
// sposta lo stesso canvas nel nuovo segnaposto ogni volta che il tavolo viene ridisegnato
function mount(el) { if (!D.canvas || !el) return; if (D.canvas.parentElement !== el) el.appendChild(D.canvas); }

init();
