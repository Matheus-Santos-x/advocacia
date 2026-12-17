/* =====================================================================
   stage.js: palco 3D fixo e persistente (Three.js)
   - Um canvas só, atrás da página inteira.
   - O caminho do objeto é uma TABELA (CHAPTERS), com posições de PC e de celular.
   - Sincroniza já no carregamento (sem "pulo" no 1º scroll).
   - O objeto só aparece quando está pronto (sem modelo provisório piscando).
   - Some suavemente antes da 1ª seção sem 3D (medido no DOM).
   ===================================================================== */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { molaEstavel } from './mola.js';                 // mola criticamente amortecida (sem tranco no início)
import { scrollSuaveY, assinarScrollSuave, configurarScrollSuave } from './scroll-suave.js';   // inércia no celular

/* -------- CONFIGURAÇÃO -------- */
const MODEL_URL = new URLSearchParams(location.search).get('model') || null;   // ex.: 'models/produto.glb' (meshopt). null = objeto de exemplo. Teste rápido: index.html?model=models/x.glb
const MOBILE_MAX = 899;   // mesmo limite do CSS (max-width: 899px)
const CHAPTERS = [                    // uma linha por [data-chapter] do HTML, na mesma ordem
  { desktop: { pos: [1.55, -0.05, 0], rot: [0.25, -0.5, 0], scale: 0.95 }, mobile: { pos: [0.1, 1.02, 0], rot: [0.2, -0.4, 0], scale: 0.4 } },
  { desktop: { pos: [-1.6, 0, 0], rot: [0.1, 0.9, 0.1], scale: 1.05 },   mobile: { pos: [-0.22, 0.78, 0], rot: [0.1, 0.8, 0], scale: 0.52, swingX: -0.45 } },
  { desktop: { pos: [1.6, 0.05, 0], rot: [-0.15, -0.8, -0.1], scale: 1 }, mobile: { pos: [0.22, 0.8, 0], rot: [-0.1, -0.7, 0], scale: 0.52, swingX: 0.45 } },
];
const EXIT_SELECTOR = '#beneficios';  // 1ª seção sem 3D: o palco some antes dela

/* -------- utilidades -------- */
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------- renderer, cena, câmera, luz -------- */
const canvas = document.querySelector('.stage-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(0, 0, 6);
const keyLight = new THREE.DirectionalLight(0xffffff, 2.2); keyLight.position.set(3, 4, 5); scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0x88aaff, 1.6); rimLight.position.set(-4, 1, -3); scene.add(rimLight);
const warmLight = new THREE.PointLight(0xfb5610, 6, 12); warmLight.position.set(2, -2, 2); scene.add(warmLight);

const pivot = new THREE.Group();    // recebe posição/rotação/escala do capítulo
const spinner = new THREE.Group();  // giro ambiente
pivot.add(spinner); scene.add(pivot);

/* -------- objeto: GLB (se houver) ou exemplo procedural -------- */
let ready = false, appear = 0;
function fitToUnit(obj) {           // normaliza qualquer modelo para caber numa esfera de raio 1
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
  obj.position.sub(center);
  const holder = new THREE.Group(); holder.add(obj);
  holder.scale.setScalar(2 / Math.max(size.x, size.y, size.z));
  return holder;
}
function proceduralModel() {
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xf2f4f8, metalness: 0.85, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 0.6, iridescenceIOR: 1.6 });
  return fitToUnit(new THREE.Mesh(new THREE.TorusKnotGeometry(0.8, 0.27, 220, 36), mat));
}
function mount(obj) { spinner.clear(); spinner.add(obj); ready = true; }
if (MODEL_URL) {
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(MODEL_URL,
    (gltf) => mount(fitToUnit(gltf.scene)),
    undefined,
    (err) => { console.warn('GLB falhou, usando o exemplo:', err); mount(proceduralModel()); });
} else {
  mount(proceduralModel());
}

/* -------- medidas: âncoras dos capítulos e janela de saída -------- */
let anchors = [], exitStart = Infinity, exitEnd = Infinity, isMobile = false;
const sections = [...document.querySelectorAll('[data-chapter]')];
function docTop(el) { return el.getBoundingClientRect().top + scrollY; }
function measure() {
  const vh = canvas.clientHeight || innerHeight;
  isMobile = innerWidth <= MOBILE_MAX;
  anchors = sections.map(docTop);
  anchors[0] = Math.max(anchors[0], 0);
  const exitEl = document.querySelector(EXIT_SELECTOR);
  if (exitEl) { const t = docTop(exitEl); exitStart = t - vh * 0.8; exitEnd = t - vh * 0.35; }
}

/* scrollY → progresso contínuo entre capítulos (com "pausa" em cada um) */
function progressAt(y) {
  if (y <= anchors[0]) return 0;
  for (let i = 0; i < anchors.length - 1; i++) {
    if (y < anchors[i + 1]) {
      const t = (y - anchors[i]) / (anchors[i + 1] - anchors[i]);
      return i + clamp01((t - 0.12) / 0.76);     // 12% parado no começo e no fim de cada trecho
    }
  }
  return anchors.length - 1;
}
function poseAt(p) {
  const i = Math.min(Math.floor(p), CHAPTERS.length - 1), j = Math.min(i + 1, CHAPTERS.length - 1);
  const t = smooth(p - i), key = isMobile ? 'mobile' : 'desktop';
  const a = CHAPTERS[i][key], b = CHAPTERS[j][key];
  let x = lerp(a.pos[0], b.pos[0], t);
  if (isMobile && b.swingX !== undefined && i !== j) {      // balanço: passa do ponto e volta ao alvo
    x = t < 0.7 ? lerp(a.pos[0], b.swingX, t / 0.7) : lerp(b.swingX, b.pos[0], (t - 0.7) / 0.3);
  }
  return {
    x, y: lerp(a.pos[1], b.pos[1], t), z: lerp(a.pos[2], b.pos[2], t),
    rx: lerp(a.rot[0], b.rot[0], t), ry: lerp(a.rot[1], b.rot[1], t), rz: lerp(a.rot[2], b.rot[2], t),
    s: lerp(a.scale, b.scale, t),
  };
}
function exitFade(y) { return 1 - smooth(clamp01((y - exitStart) / (exitEnd - exitStart))); }

/* -------- tamanho: medir o CANVAS (100lvh), não a janela -------- */
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const dpr = Math.min(devicePixelRatio, w <= MOBILE_MAX ? 1.5 : 2);
  if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
  const size = renderer.getSize(new THREE.Vector2());
  if (size.x !== w || size.y !== h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  measure();
}

/* -------- estado e loop -------- */
const cur = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 };
const vel = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 0 };
configurarScrollSuave({ limiteCelular: MOBILE_MAX + 1 });
assinarScrollSuave(() => {});                                       // liga a inércia do celular
const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', (e) => { pointer.tx = e.clientX / innerWidth - 0.5; pointer.ty = e.clientY / innerHeight - 0.5; }, { passive: true });

function sync(immediate) {
  const target = poseAt(progressAt(scrollSuaveY()));   // celular: scroll com inércia; PC: real
  if (immediate) { Object.assign(cur, target); for (const k in vel) vel[k] = 0; }
  return target;
}
let lastT = performance.now(), spin = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  const target = sync(false);
  for (const k in cur) [cur[k], vel[k]] = molaEstavel(cur[k], vel[k], target[k], k.startsWith('r') ? 6.5 : 8.5, dt);
  if (ready) appear = Math.min(1, appear + dt / 0.6);
  const fade = exitFade(scrollY) * smooth(appear);
  canvas.style.opacity = fade.toFixed(3);
  if (fade <= 0.001 || document.hidden) return;           // invisível: não renderiza

  spin += dt * (REDUCED ? 0.1 : 0.25);                    // reduzir movimento: gira mais calmo, não para
  pointer.x = damp(pointer.x, pointer.tx, 3, dt); pointer.y = damp(pointer.y, pointer.ty, 3, dt);
  pivot.position.set(cur.x, cur.y, cur.z);
  pivot.rotation.set(cur.rx + pointer.y * 0.25, cur.ry + pointer.x * 0.35, cur.rz);
  pivot.scale.setScalar(cur.s * (0.92 + 0.08 * smooth(appear)));
  spinner.rotation.y = spin;
  renderer.render(scene, camera);
}

resize();
sync(true);                                               // sem pulo: já começa na pose certa
addEventListener('resize', resize);
addEventListener('load', resize);
document.fonts?.ready.then(resize);
if (window.ScrollTrigger) window.ScrollTrigger.addEventListener('refresh', measure);   // pins mudam as alturas
if (window.gsap) window.gsap.ticker.add(() => frame(performance.now()));
else renderer.setAnimationLoop(frame);

window.__stage = { measure, progressAt, get ready() { return ready; } };   // para depurar no console
