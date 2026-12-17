// PokerNova — croupier 3D (modello Meshy, animazioni: idle, deal, wave) disegnata con three.js
import * as THREE from 'three';
import { GLTFLoader } from './vendor/jsm/loaders/GLTFLoader.js';

const D = { ready: false, failed: false, canvas: null, play, mount };
window.PNDealer = D;

let renderer, scene, camera, mixer, model, actions = {}, current = null, raf = 0, bones = {}, t0 = performance.now();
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
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(26, 1, 0.05, 50);
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x1a2a20, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(1.5, 3, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0xf6d27a, 1.4); rim.position.set(-2, 2.5, -2); scene.add(rim);
  D.canvas = canvas;
  const base = new URL('.', import.meta.url).href;
  new GLTFLoader().load(base + 'models/dealer.glb?v=1', (gltf) => {
    model = gltf.scene;
    model.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; } });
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
    ['Spine', 'Spine1', 'Spine2', 'Head', 'LeftShoulder', 'RightShoulder'].forEach((n) => { const b = model.getObjectByName('mixamorig' + n); if (b) bones[n] = b; });
    mixer.addEventListener('finished', () => fade('idle'));
    fade('idle', 0);
    mixer.update(0.01);
    // inquadratura a mezzo busto: dalla vita in su, come dietro al tavolo
    const box = new THREE.Box3().setFromObject(model);
    const h = box.max.y - box.min.y;
    const top = box.max.y + h * 0.04, bottom = box.min.y + h * 0.4;
    const cy = (top + bottom) / 2, span = top - bottom;
    const dist = (span / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const cx = (box.max.x + box.min.x) / 2, cz = (box.max.z + box.min.z) / 2;
    camera.position.set(cx, cy + span * 0.12, cz + dist * 1.02);
    camera.lookAt(cx, cy, cz);
    D.ready = true;
    document.dispatchEvent(new Event('pn-dealer-ready'));
    loop();
  }, undefined, () => { D.failed = true; });
}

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
function loop() {
  raf = requestAnimationFrame(loop);
  if (!D.canvas.isConnected || document.hidden) { clock.getDelta(); return; }
  size();
  // il mixer non riscrive le ossa se la posa non cambia: rimetto la posa "pulita" prima di aggiornare, poi aggiungo il respiro
  for (const k in bones) if (bones[k].userData.q0) bones[k].quaternion.copy(bones[k].userData.q0);
  mixer.update(Math.min(0.05, clock.getDelta()));
  for (const k in bones) (bones[k].userData.q0 = bones[k].userData.q0 || new THREE.Quaternion()).copy(bones[k].quaternion);
  // respiro e piccoli movimenti della testa, sopra qualunque animazione
  const t = (performance.now() - t0) / 1000, br = Math.sin(t * 1.6);
  if (bones.Spine1) bones.Spine1.rotation.x += br * 0.012;
  if (bones.Spine2) bones.Spine2.rotation.x += br * 0.015;
  if (bones.LeftShoulder) bones.LeftShoulder.rotation.z += br * 0.01;
  if (bones.RightShoulder) bones.RightShoulder.rotation.z -= br * 0.01;
  if (bones.Head && current === actions.idle) { bones.Head.rotation.y += Math.sin(t * 0.45) * 0.06; bones.Head.rotation.x += Math.sin(t * 0.7) * 0.03; }
  renderer.render(scene, camera);
}
// sposta lo stesso canvas nel nuovo segnaposto ogni volta che il tavolo viene ridisegnato
function mount(el) { if (!D.canvas || !el) return; if (D.canvas.parentElement !== el) el.appendChild(D.canvas); }

init();
