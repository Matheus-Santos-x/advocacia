import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { MOBILE_BREAKPOINT, STAGE_MODEL, STAGE_POSES } from '../data/site.js';

const DEG2RAD = Math.PI / 180;

const smoothstep = (t) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};

const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOutSine = (t) => -(Math.cos(Math.PI * Math.max(0, Math.min(1, t))) - 1) / 2;
const easeOutQuint = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 5);

// Mola criticamente amortecida: acelera suave E freia suave, sem quicar.
// O damp exponencial arranca na velocidade máxima (o "tranco" no começo de cada movimento);
// a mola começa parada e ganha velocidade, como uma câmera de verdade num trilho.
function springStep(cur, vel, target, omega, dt) {
  const x = cur - target;
  const e = Math.exp(-omega * dt);
  const temp = (vel + omega * x) * dt;
  return [target + (x + temp) * e, (vel - omega * temp) * e];
}

// Desfoque de movimento leve: soma 9 amostras ao longo do deslocamento de cada pixel na tela.
// O deslocamento vem da câmera (translação + zoom), calculado a cada quadro. Só roda quando a câmera anda.
const MOTION_BLUR_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const MOTION_BLUR_FRAG = `
uniform sampler2D tScene;
uniform vec2 uShift;   // deslocamento da tela inteira (uv)
uniform vec2 uCenter;  // centro do zoom (uv)
uniform float uZoom;   // quanto o zoom afasta/aproxima (fração por quadro)
varying vec2 vUv;
void main() {
  vec2 motion = uShift + (vUv - uCenter) * uZoom;
  vec4 sum = vec4(0.0);
  for (int i = 0; i < 9; i++) {
    float t = float(i) / 8.0 - 0.5;
    vec4 c = texture2D(tScene, vUv + motion * t);
    sum += vec4(c.rgb * c.a, c.a);
  }
  sum /= 9.0;
  float a = sum.a;
  gl_FragColor = vec4(a > 0.0001 ? sum.rgb / a : vec3(0.0), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a);
}
`;

function disposeObject(root) {
  if (!root) return;
  root.traverse((child) => {
    if (child.isMesh) {
      child.geometry?.dispose?.();
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const key of Object.keys(mat)) {
          const val = mat[key];
          if (val && val.isTexture) {
            val.dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

// Níveis de qualidade da cena. O celular começa no 2; se o aparelho não segurar a animação fluida,
// a cena desce de nível sozinha (nunca sobe de volta, para não ficar trocando no meio do scroll).
//   3 = computador: borrão de movimento completo, sombra 2048 suave, nitidez até 2x
//   2 = celular: borrão em resolução menor e sem MSAA, sombra 1024, nitidez até 1.5x
//   1 = celular fraco: sem borrão, sombra 512, nitidez 1.35x
//   0 = mínimo: sem borrão, sem sombra, nitidez 1.25x
const QUALITY_LEVELS = [
  { dpr: 1.25, blur: false, blurScale: 0, msaa: 0, shadow: 0 },
  { dpr: 1.35, blur: false, blurScale: 0, msaa: 0, shadow: 512 },
  { dpr: 1.5, blur: true, blurScale: 0.7, msaa: 0, shadow: 1024 },
  { dpr: 2, blur: true, blurScale: 1, msaa: 4, shadow: 2048 },
];

export class LegalStageScene {
  constructor(canvas, { onStatusChange } = {}) {
    this.canvas = canvas;
    this.onStatusChange = onStatusChange || (() => {});
    this.disposed = false;
    this.rafId = null;
    this.lastTime = performance.now();

    this.isMobile = window.innerWidth < MOBILE_BREAKPOINT;
    // "Reduzir movimento" do aparelho (muitos Android ligam sozinhos na economia de bateria):
    // corta só o que se mexe SOZINHO (respiração, órbita parada, entrada deslizando).
    // O que acontece porque a pessoa rolou (câmera, letras se escrevendo, borrão) continua igual.
    this.calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.camVel = {};

    // ?q=0..3 força um nível (para testar); sem ele, celular começa no 2 e computador no 3
    const params = new URLSearchParams(window.location.search);
    const forcedQ = Number(params.get('q'));
    this.qualityLocked = params.has('q') && Number.isInteger(forcedQ) && forcedQ >= 0 && forcedQ <= 3;
    this.qualityLevel = this.qualityLocked ? forcedQ : this.isMobile ? 2 : 3;
    // Medidor de quadros: janelas de ~1,5 s enquanto a cena está na tela
    this.perf = { time: 0, frames: 0, worst: 0, warmup: 2.5, fps: 0 };

    this.viewW = 1;
    this.viewH = 1;

    this.progress = 0;
    this.sectionVisibility = 1;
    this.inspectMode = false;
    this.isModelReady = false;
    this.appearProgress = 0;
    this.entryProgress = 0;
    this.appliedCanvasOpacity = -1;

    this.targetState = {
      azimuthRad: 0,
      radius: 6.3,
      camY: 0.42,
      screenXFrac: 0.21,
      screenYFrac: 0,
      scale: 0.98,
      tiltRad: -9.5 * DEG2RAD,
      // focus: -1 = prato da esquerda · 1 = prato da direita (desliza entre eles sem tirar o zoom)
      focus: 0,
      // focusWeight: 0 = câmera mira o centro da balança · 1 = mira o prato escolhido em focus
      focusWeight: 0,
    };
    this.currentState = { ...this.targetState };

    this.beamAngle = this.targetState.tiltRad;
    this.prevBeamAngle = this.beamAngle;
    this.panSwingAngle = 0;
    this.panSwingVel = 0;

    this.beamNode = null;
    this.leftPanNode = null;
    this.rightPanNode = null;

    // Letras 3D presas aos pratos (filhas do nó do prato: sobem e descem junto com ele)
    this.textFont = null;
    this.panTextContent = { left: [], right: [] };
    this.panTextLines = { left: [], right: [] };
    this.panTextReveal = { left: [], right: [] };
    this.panTextGroups = [];
    this.panTextMaterials = [];
    // Inclinação extra pedida pelo scroll (os problemas pesam o prato da esquerda; as soluções equilibram)
    this.tiltBiasRad = 0;
    this.tmpVecA = new THREE.Vector3();
    this.tmpVecB = new THREE.Vector3();

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;
    // Planos de corte por linha: fazem as letras 3D "se escreverem" da esquerda para a direita
    this.renderer.localClippingEnabled = true;
    // Sombra só das letras 3D, projetada dentro das bacias (poucos objetos: custa pouco)
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = this.qualityLevel >= 3 ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;

    this.scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new RoomEnvironment();
    this.envRT = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = this.envRT.texture;
    envScene.dispose();
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    this.cameraTarget = new THREE.Vector3(0, 0, 0);
    this.focusPoint = new THREE.Vector3(0, 0, 0);
    this.focusPointRight = new THREE.Vector3(0, 0, 0);
    // Distância (em unidades do modelo original) do ponto onde o prato pendura até o centro do prato
    this.panDrop = 0;

    // Iluminação equilibrada em 360° para manter bronze rico e mármore travertino contrastado em toda a órbita
    const hemi = new THREE.HemisphereLight(0xfff7ea, 0xb7a78e, 0.52);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d8, 1.95);
    keyLight.position.set(4.2, 5.4, 4.6);
    this.scene.add(keyLight);

    // Luz de cima e um pouco de trás: projeta a sombra das letras para a frente, dentro da bacia
    const shadowLight = new THREE.DirectionalLight(0xfff4e2, 1.25);
    shadowLight.position.set(-0.9, 7.2, -2.4);
    shadowLight.castShadow = true;
    const shadowSize = QUALITY_LEVELS[this.qualityLevel].shadow || 512;
    shadowLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.shadowLight = shadowLight;
    if (!QUALITY_LEVELS[this.qualityLevel].shadow) {
      this.renderer.shadowMap.enabled = false;
      shadowLight.castShadow = false;
    }
    shadowLight.shadow.camera.left = -1.5;
    shadowLight.shadow.camera.right = 1.5;
    shadowLight.shadow.camera.top = 1.5;
    shadowLight.shadow.camera.bottom = -1.5;
    shadowLight.shadow.camera.near = 2;
    shadowLight.shadow.camera.far = 16;
    shadowLight.shadow.bias = -0.0004;
    shadowLight.shadow.normalBias = 0.012;
    shadowLight.shadow.radius = 4;
    this.scene.add(shadowLight);

    const sideLight = new THREE.DirectionalLight(0xf6dfb8, 1.35);
    sideLight.position.set(5.2, 3.0, -2.8);
    this.scene.add(sideLight);

    const rimLight = new THREE.DirectionalLight(0xc9d7e2, 1.1);
    rimLight.position.set(-4.6, 2.4, -3.6);
    this.scene.add(rimLight);

    this.pivot = new THREE.Group();
    this.scene.add(this.pivot);

    this.modelRoot = null;
    this.modelNaturalSize = 1;
    this.baseModelScale = 1;
    this.ownedTextures = [];

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enableZoom = false;
    this.controls.enablePan = false;
    this.controls.enabled = false;

    this.loader = new GLTFLoader();
    this.loader.setMeshoptDecoder(MeshoptDecoder);
    this.texLoader = new THREE.TextureLoader();

    // Começa invisível até o GLB + texturas terminarem de carregar (Regra 02)
    this.canvas.style.opacity = '0';

    this.setupMotionBlur();

    this.handleResize = this.resize.bind(this);
    this.handleVisibility = this.onVisibilityChange.bind(this);

    window.addEventListener('resize', this.handleResize);
    document.addEventListener('visibilitychange', this.handleVisibility);

    // A balança acompanha o cursor de leve (só com mouse; no toque o dedo já está rolando a página)
    this.pointerTarget = { x: 0, y: 0 };
    this.pointerNow = { x: 0, y: 0 };
    this.handlePointer = (e) => {
      if (e.pointerType !== 'mouse') return;
      this.pointerTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointerTarget.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    this.handlePointerLeave = () => {
      this.pointerTarget.x = 0;
      this.pointerTarget.y = 0;
    };
    window.addEventListener('pointermove', this.handlePointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', this.handlePointerLeave);

    this.resize();
    this.setProgress(0, { immediate: true });
    this.loadDefaultModel();
    this.loadTextFont();
    this.startLoop();
  }

  setupMotionBlur() {
    // Meio-float guarda a luz sem degraus; se a GPU não desenha nesse formato, usa 8 bits
    const ext = this.renderer.extensions;
    const canHalf = ext.has('EXT_color_buffer_half_float') || ext.has('EXT_color_buffer_float');
    const q = QUALITY_LEVELS[this.qualityLevel];
    this.blurTarget = new THREE.WebGLRenderTarget(2, 2, {
      samples: q.msaa,
      type: canHalf ? THREE.HalfFloatType : THREE.UnsignedByteType,
    });
    this.blurMaterial = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: this.blurTarget.texture },
        uShift: { value: new THREE.Vector2() },
        uCenter: { value: new THREE.Vector2(0.5, 0.5) },
        uZoom: { value: 0 },
      },
      vertexShader: MOTION_BLUR_VERT,
      fragmentShader: MOTION_BLUR_FRAG,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
    });
    this.blurQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.blurMaterial);
    this.blurQuad.frustumCulled = false;
    this.blurScene = new THREE.Scene();
    this.blurScene.add(this.blurQuad);
    this.blurCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    // Dois pontos fixos no mundo (os pratos) medem como a imagem anda entre um quadro e outro
    this.blurRefs = [new THREE.Vector3(), new THREE.Vector3()];
    this.blurPrev = null;
    this.blurShift = new THREE.Vector2();
    this.blurZoom = 0;
    this.blurCenter = new THREE.Vector2(0.5, 0.5);
    this.tmpSize = new THREE.Vector2();
    this.tmpNdcA = new THREE.Vector3();
    this.tmpNdcB = new THREE.Vector3();
  }

  // Calcula o borrão deste quadro a partir do movimento da câmera (normalizado para 60 quadros/s)
  measureMotionBlur(dt) {
    if (!QUALITY_LEVELS[this.qualityLevel].blur || !this.leftPanNode || !this.rightPanNode) {
      this.blurZoom = 0;
      this.blurShift.set(0, 0);
      return false;
    }
    this.leftPanNode.getWorldPosition(this.blurRefs[0]);
    this.rightPanNode.getWorldPosition(this.blurRefs[1]);
    const a = this.tmpNdcA.copy(this.blurRefs[0]).project(this.camera);
    const b = this.tmpNdcB.copy(this.blurRefs[1]).project(this.camera);
    const now = { ax: a.x * 0.5 + 0.5, ay: a.y * 0.5 + 0.5, bx: b.x * 0.5 + 0.5, by: b.y * 0.5 + 0.5 };
    const prev = this.blurPrev;
    this.blurPrev = now;
    if (!prev) return false;

    const frames = Math.max(0.5, dt * 60);
    const midNowX = (now.ax + now.bx) / 2;
    const midNowY = (now.ay + now.by) / 2;
    const distNow = Math.hypot(now.ax - now.bx, now.ay - now.by);
    const distPrev = Math.hypot(prev.ax - prev.bx, prev.ay - prev.by);
    const zoom = distPrev > 1e-4 ? (1 - distPrev / Math.max(1e-4, distNow)) / frames : 0;
    // Deslocamento do ponto médio, descontando o que o zoom já explica
    let shiftX = (midNowX - (prev.ax + prev.bx) / 2) / frames;
    let shiftY = (midNowY - (prev.ay + prev.by) / 2) / frames;

    // Intensidade fraca (como um obturador curto) e com teto, para só dar profundidade
    const shutter = 0.55;
    const maxLen = 0.018;
    shiftX *= shutter;
    shiftY *= shutter;
    let zoomAmt = zoom * shutter;
    const len = Math.hypot(shiftX, shiftY);
    if (len > maxLen) {
      shiftX *= maxLen / len;
      shiftY *= maxLen / len;
    }
    zoomAmt = Math.max(-0.03, Math.min(0.03, zoomAmt));

    // Suaviza para o borrão nascer e sumir sem degrau
    const k = 1 - Math.exp(-14 * dt);
    this.blurShift.x += (shiftX - this.blurShift.x) * k;
    this.blurShift.y += (shiftY - this.blurShift.y) * k;
    this.blurZoom += (zoomAmt - this.blurZoom) * k;
    this.blurCenter.set(midNowX, midNowY);

    const strength = Math.hypot(this.blurShift.x, this.blurShift.y) + Math.abs(this.blurZoom) * 0.5;
    return strength > 0.0006;
  }

  // Desce um nível de qualidade (chamado pelo medidor de quadros)
  setQualityLevel(level) {
    const next = Math.max(0, Math.min(3, level));
    if (next === this.qualityLevel) return;
    const prev = QUALITY_LEVELS[this.qualityLevel];
    const q = QUALITY_LEVELS[next];
    this.qualityLevel = next;

    if (q.shadow !== prev.shadow) {
      const on = q.shadow > 0;
      this.renderer.shadowMap.enabled = on;
      this.renderer.shadowMap.type = next >= 3 ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
      this.shadowLight.castShadow = on;
      if (on) {
        this.shadowLight.shadow.mapSize.set(q.shadow, q.shadow);
        this.shadowLight.shadow.map?.dispose();
        this.shadowLight.shadow.map = null;
      }
      // Os materiais precisam recompilar para ligar/desligar a sombra
      this.scene.traverse((child) => {
        if (!child.isMesh) return;
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const mat of mats) if (mat) mat.needsUpdate = true;
      });
    }
    if (!q.blur) {
      this.blurPrev = null;
      this.blurShift.set(0, 0);
      this.blurZoom = 0;
      this.blurTarget.setSize(2, 2);
    }
    this.resize();
  }

  // Mede a média dos quadros enquanto a cena está na tela; abaixo de ~45 quadros/s, desce um nível
  trackPerformance(rawDt) {
    const p = this.perf;
    if (rawDt > 0.25) return; // aba voltou do fundo ou travada de carregamento: não conta
    if (p.warmup > 0) {
      p.warmup -= rawDt;
      return;
    }
    p.time += rawDt;
    p.frames += 1;
    if (p.time < 1.5) return;
    const avg = p.time / p.frames;
    p.fps = Math.round(1 / avg);
    p.time = 0;
    p.frames = 0;
    if (this.qualityLocked) return;
    // Até o nível 1 basta estar lento; o nível 0 (sem sombra) só quando está muito lento
    const floor = avg > 1 / 26 ? 0 : 1;
    if (avg > 1 / 45 && this.qualityLevel > floor) {
      this.setQualityLevel(this.qualityLevel - 1);
      p.warmup = 0.8; // espera a troca assentar antes de medir de novo
    }
  }

  renderFrame(dt) {
    const blur = this.measureMotionBlur(dt);
    if (!blur) {
      this.renderer.setRenderTarget(null);
      this.renderer.render(this.scene, this.camera);
      return;
    }
    const size = this.renderer.getDrawingBufferSize(this.tmpSize);
    // No celular o quadro borrado é desenhado menor: só aparece durante o movimento, então ninguém nota
    const scale = QUALITY_LEVELS[this.qualityLevel].blurScale || 1;
    const bw = Math.max(2, Math.round(size.x * scale));
    const bh = Math.max(2, Math.round(size.y * scale));
    if (this.blurTarget.width !== bw || this.blurTarget.height !== bh) {
      this.blurTarget.setSize(bw, bh);
    }
    this.renderer.setRenderTarget(this.blurTarget);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    const u = this.blurMaterial.uniforms;
    u.uShift.value.copy(this.blurShift);
    u.uCenter.value.copy(this.blurCenter);
    u.uZoom.value = this.blurZoom;
    this.renderer.render(this.blurScene, this.blurCamera);
  }

  getFitSize() {
    if (this.isMobile) {
      // Escala proporcional à largura estreita (360–430px) para nunca cortar os pratos nas bordas
      const narrowFactor = Math.min(1, Math.max(0.84, this.viewW / 410));
      return STAGE_MODEL.fitSizeMobile * narrowFactor;
    }
    // Em tablets paisagem (960–1280px), reduz levemente o fitSize para nunca invadir o card nem cortar a borda
    const desktopFactor = Math.min(1, Math.max(0.8, this.viewW / 1360));
    return STAGE_MODEL.fitSizeDesktop * desktopFactor;
  }

  resize() {
    if (this.disposed) return;
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (!width || !height) return;

    this.viewW = width;
    this.viewH = height;
    this.isMobile = window.innerWidth < MOBILE_BREAKPOINT;

    const dpr = Math.min(window.devicePixelRatio || 1, QUALITY_LEVELS[this.qualityLevel].dpr);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);

    if (this.canvas.width !== targetW || this.canvas.height !== targetH || this.appliedDpr !== dpr) {
      this.appliedDpr = dpr;
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(width, height, false);
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
    }

    if (this.modelRoot && this.modelNaturalSize) {
      this.baseModelScale = this.getFitSize() / this.modelNaturalSize;
      this.modelRoot.scale.setScalar(this.baseModelScale);
    }

    this.computeTargetState(this.progress);
    this.applyCameraFrame();
  }

  computeTargetState(progress) {
    const maxIndex = STAGE_POSES.length - 1;
    const clamped = Math.max(0, Math.min(maxIndex, progress));
    const i0 = Math.floor(clamped);
    const i1 = Math.min(maxIndex, i0 + 1);
    const localT = clamped - i0;
    const easedT = smoothstep(localT);

    const key = this.isMobile ? 'mobile' : 'desktop';
    const a = STAGE_POSES[i0][key];
    const b = STAGE_POSES[i1][key];

    const azDeg = lerp(a.azimuthDeg, b.azimuthDeg, easedT);
    const radius = lerp(a.radius, b.radius, easedT);
    const camY = lerp(a.camY, b.camY, easedT);
    const scale = lerp(a.scale, b.scale, easedT);
    const tiltDeg = lerp(a.tiltDeg, b.tiltDeg, easedT);
    const focus = lerp(a.focus || 0, b.focus || 0, easedT);
    const focusWeight = lerp(a.focusWeight || 0, b.focusWeight || 0, easedT);

    let screenXFrac;
    let screenYFrac;

    if (this.isMobile) {
      const swing = i0 !== i1 ? (b.swingX || 0) * Math.sin(localT * Math.PI) * 0.24 : 0;
      screenXFrac = Math.max(-0.08, Math.min(0.08, lerp(a.modelX, b.modelX, easedT) * 0.12 + swing));
      // Usa o mobile.modelY configurado em src/data/site.js para encaixar entre o header (60px) e o card (40svh)
      screenYFrac = lerp(a.modelY, b.modelY, easedT);
    } else {
      screenXFrac = lerp(a.modelX, b.modelX, easedT) * 0.165;
      screenYFrac = lerp(a.modelY, b.modelY, easedT) * 0.08;
    }

    this.targetState.azimuthRad = azDeg * DEG2RAD;
    this.targetState.radius = radius;
    this.targetState.camY = camY;
    this.targetState.screenXFrac = screenXFrac;
    this.targetState.screenYFrac = screenYFrac;
    this.targetState.scale = scale;
    this.targetState.tiltRad = tiltDeg * DEG2RAD;
    this.targetState.focus = focus;
    this.targetState.focusWeight = focusWeight;
  }

  setProgress(progress, { immediate = false } = {}) {
    this.progress = progress;
    this.computeTargetState(progress);

    if (immediate) {
      this.currentState = { ...this.targetState, tiltRad: this.targetState.tiltRad + this.tiltBiasRad };
      this.camVel = {};
      this.beamAngle = this.currentState.tiltRad;
      this.prevBeamAngle = this.beamAngle;
      this.panSwingAngle = 0;
      this.panSwingVel = 0;
      this.applyCameraFrame();
      this.applyArticulation();
      // Salto sem animação (carregamento, resize): não conta como movimento para o desfoque
      this.blurPrev = null;
    }
  }

  setTiltBias(deg) {
    this.tiltBiasRad = deg * DEG2RAD;
  }

  // Textos curtos de cada prato (uma linha 3D por item)
  setPanTexts({ left = [], right = [] } = {}) {
    this.panTextContent = { left, right };
    this.buildPanTexts();
  }

  // 0..1 por linha: 0 escondida, 1 escrita por inteiro
  setPanTextReveal(side, values) {
    this.panTextReveal[side] = values;
  }

  async loadTextFont() {
    if (!STAGE_MODEL.textFont) return;
    try {
      const res = await fetch(STAGE_MODEL.textFont);
      if (!res.ok) return;
      const json = await res.json();
      if (this.disposed) return;
      this.textFont = new FontLoader().parse(json);
      this.buildPanTexts();
    } catch (err) {
      console.warn('Fonte das letras 3D não carregou:', err);
    }
  }

  disposePanTexts() {
    for (const group of this.panTextGroups) {
      group.parent?.remove(group);
      group.traverse((child) => child.geometry?.dispose?.());
    }
    for (const mat of this.panTextMaterials) mat.dispose();
    this.panTextGroups = [];
    this.panTextMaterials = [];
    this.panTextLines = { left: [], right: [] };
  }

  buildPanTexts() {
    if (!this.textFont || !this.leftPanNode || !this.rightPanNode) return;
    this.disposePanTexts();

    // Medidas em unidades do próprio prato (iguais no PC e no celular; a escala vem do modelo)
    const T = STAGE_MODEL.panText;
    const build = (side, node, lines, colors) => {
      const group = new THREE.Group();
      group.name = `PanText_${side}`;
      const n = lines.length;
      lines.forEach((text, i) => {
        const geo = new TextGeometry(text, {
          font: this.textFont,
          size: T.size,
          depth: T.depth,
          curveSegments: this.isMobile ? 3 : 4,
          bevelEnabled: true,
          bevelThickness: T.depth * 0.35,
          bevelSize: T.size * 0.03,
          bevelSegments: 1,
        });
        geo.computeBoundingBox();
        const bb = geo.boundingBox;
        geo.translate(-(bb.min.x + bb.max.x) / 2, 0, -T.depth / 2);
        const width = bb.max.x - bb.min.x;
        const fit = Math.min(1, T.maxWidth / width);

        const plane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
        // Frente em prata média (não ofusca), metálica e com um brilho próprio bem fraco para ler sobre o bronze
        const face = new THREE.MeshStandardMaterial({
          color: colors.face,
          metalness: 0.85,
          roughness: 0.32,
          envMapIntensity: 0.75,
          emissive: new THREE.Color(colors.faceGlow),
          emissiveIntensity: 0.06,
          clippingPlanes: [plane],
          clipShadows: true,
        });
        // Borda e espessura em prata alguns tons mais escura: funciona como a sombra que recorta a letra
        const sides = new THREE.MeshStandardMaterial({
          color: colors.side,
          metalness: 0.9,
          roughness: 0.3,
          envMapIntensity: 0.7,
          emissive: new THREE.Color(colors.sideGlow),
          emissiveIntensity: 0.2,
          clippingPlanes: [plane],
          clipShadows: true,
        });
        // Sombra da letra: a mesma letra em prata escura, deslocada para baixo e para trás
        const shadowMat = new THREE.MeshStandardMaterial({
          color: colors.shadow,
          metalness: 0.7,
          roughness: 0.38,
          envMapIntensity: 0.55,
          clippingPlanes: [plane],
          clipShadows: true,
        });
        this.panTextMaterials.push(face, sides, shadowMat);

        const mesh = new THREE.Mesh(geo, [face, sides]);
        mesh.castShadow = true;
        const shadowMesh = new THREE.Mesh(geo, shadowMat);
        shadowMesh.position.set(T.size * 0.045, -T.size * 0.06, -T.depth * 1.4);
        mesh.add(shadowMesh);
        mesh.scale.setScalar(fit);
        const baseY = T.bottomY + (n - 1 - i) * T.lineGap;
        mesh.position.set(0, baseY, T.z);
        mesh.visible = false;
        group.add(mesh);
        this.panTextLines[side].push({ mesh, plane, halfW: (width / 2) * fit, geoHalfW: width / 2, baseY });
      });
      node.add(group);
      this.panTextGroups.push(group);
    };

    const silver = { face: '#8e959e', faceGlow: '#4a5058', side: '#545b63', sideGlow: '#17191c', shadow: '#33383e' };
    build('left', this.leftPanNode, this.panTextContent.left, silver);
    build('right', this.rightPanNode, this.panTextContent.right, silver);
  }

  // Escreve cada linha: o plano de corte anda da esquerda para a direita e a linha assenta de leve
  updatePanTexts() {
    const T = STAGE_MODEL.panText;
    for (const side of ['left', 'right']) {
      const lines = this.panTextLines[side];
      const values = this.panTextReveal[side] || [];
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const r = Math.max(0, Math.min(1, values[i] || 0));
        if (r <= 0.001) {
          line.mesh.visible = false;
          continue;
        }
        line.mesh.visible = true;
        // A linha desce assentando com curva longa (quint) enquanto a escrita corre com seno (sem arranque seco)
        const settle = (1 - easeOutQuint(r)) * T.size * 0.7;
        line.mesh.position.y = line.baseY + settle;
        line.mesh.updateMatrixWorld(true);

        if (r >= 0.999) {
          line.plane.set(this.tmpVecA.set(-1, 0, 0), 1e6);
          continue;
        }
        // Corte em x (coordenadas da geometria): avança da borda esquerda até passar da direita
        const cutX = -line.geoHalfW + (line.geoHalfW * 2 + T.size * 0.4) * easeInOutSine(r);
        const point = this.tmpVecA.set(cutX, 0, 0).applyMatrix4(line.mesh.matrixWorld);
        const normal = this.tmpVecB.setFromMatrixColumn(line.mesh.matrixWorld, 0).normalize().negate();
        line.plane.setFromNormalAndCoplanarPoint(normal, point);
      }
    }
  }

  setSectionVisibility(alpha) {
    this.sectionVisibility = Math.max(0, Math.min(1, alpha));
  }

  setInspectMode(enabled) {
    if (this.inspectMode === enabled) return;
    this.inspectMode = enabled;
    this.controls.enabled = enabled;
    this.canvas.classList.toggle('is-inspecting', enabled);

    if (enabled) {
      this.camera.clearViewOffset();
      this.camera.aspect = this.viewW / this.viewH;
      this.camera.updateProjectionMatrix();
      this.controls.target.set(0, 0, 0);
      this.controls.update();
    } else {
      // Regra 02 (Erro 7): sincroniza azimute, raio, altura E offset centralizado (0,0) para voltar sem salto
      const dx = this.camera.position.x;
      const dz = this.camera.position.z;
      this.currentState.azimuthRad = Math.atan2(dx, dz);
      this.currentState.radius = Math.max(3.8, Math.hypot(dx, dz));
      this.currentState.camY = this.camera.position.y;
      this.currentState.screenXFrac = 0;
      this.currentState.screenYFrac = 0;
      this.currentState.focus = 0;
      this.currentState.focusWeight = 0;
    }
  }

  async loadDefaultModel() {
    this.onStatusChange('Carregando modelo 3D...');
    const preferred = this.isMobile ? STAGE_MODEL.mobileUrl : STAGE_MODEL.desktopUrl;
    const fallback = STAGE_MODEL.desktopUrl;

    // Baixa direto (sem pergunta HEAD antes): aproveita o <link rel="preload"> do index.html
    // e economiza uma ida e volta ao servidor. Só tenta a versão normal se a leve falhar.
    if (await this.loadModelFromUrl(preferred, { applyEditorialTextures: true })) return;
    if (this.disposed || preferred === fallback) return;
    await this.loadModelFromUrl(fallback, { applyEditorialTextures: true });
  }

  async applyEditorialPbrTextures(root) {
    const loadTex = async (url, repeatX, repeatY) => {
      try {
        const tex = await this.texLoader.loadAsync(url);
        if (this.disposed) {
          tex.dispose();
          return null;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
        tex.anisotropy = 4;
        return tex;
      } catch {
        return null;
      }
    };

    const [travTex, bronzeTex] = await Promise.all([
      loadTex(STAGE_MODEL.travertineTexture, 2, 1),
      loadTex(STAGE_MODEL.bronzeTexture, 2, 2),
    ]);

    if (this.disposed) {
      travTex?.dispose();
      bronzeTex?.dispose();
      return [];
    }

    const created = [];
    if (travTex) created.push(travTex);
    if (bronzeTex) created.push(bronzeTex);

    root.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of mats) {
        if (mat.name === 'TravertineMarble' && travTex) {
          mat.map = travTex;
          mat.color.set('#ccb89c');
          mat.roughness = 0.8;
          mat.metalness = 0.02;
          mat.needsUpdate = true;
        } else if (mat.name === 'BrushedSatinBronze' && bronzeTex) {
          mat.map = bronzeTex;
          mat.color.set('#c49f66');
          mat.roughness = 0.3;
          mat.metalness = 0.88;
          mat.needsUpdate = true;
        } else if (mat.name === 'DarkSatinBronze' && bronzeTex) {
          mat.map = bronzeTex;
          mat.color.set('#8f6e3f');
          mat.roughness = 0.36;
          mat.metalness = 0.86;
          mat.needsUpdate = true;
        }
      }
    });

    return created;
  }

  loadModelFromUrl(url, { applyEditorialTextures = false } = {}) {
    return new Promise((resolve) => {
      this.loader.load(
        url,
        async (gltf) => {
          if (this.disposed) {
            disposeObject(gltf.scene);
            resolve(false);
            return;
          }

          let newTextures = [];
          if (applyEditorialTextures) {
            newTextures = await this.applyEditorialPbrTextures(gltf.scene);
          }

          if (this.disposed) {
            disposeObject(gltf.scene);
            for (const tex of newTextures) tex.dispose();
            resolve(false);
            return;
          }

          this.replaceModel(gltf.scene, newTextures);
          this.onStatusChange(`Modelo ativo: ${url.split('/').pop()}`);
          resolve(true);
        },
        undefined,
        (err) => {
          if (this.disposed) {
            resolve(false);
            return;
          }
          console.warn('Falha ao carregar modelo 3D:', err);
          this.onStatusChange('Não foi possível abrir o modelo .glb.');
          resolve(false);
        }
      );
    });
  }

  async loadModelFromFile(file) {
    const objectUrl = URL.createObjectURL(file);
    try {
      this.onStatusChange(`Carregando ${file.name}...`);
      const ok = await this.loadModelFromUrl(objectUrl, { applyEditorialTextures: false });
      if (ok && !this.disposed) {
        this.onStatusChange(`Modelo local carregado: ${file.name}`);
      }
      return ok;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  replaceModel(sceneRoot, newTextures = []) {
    if (this.modelRoot) {
      this.pivot.remove(this.modelRoot);
      disposeObject(this.modelRoot);
      this.modelRoot = null;
    }
    for (const tex of this.ownedTextures) {
      tex.dispose();
    }
    this.ownedTextures = newTextures;

    const box = new THREE.Box3().setFromObject(sceneRoot);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    this.modelNaturalSize = maxDim;
    this.baseModelScale = this.getFitSize() / maxDim;

    const wrapper = new THREE.Group();
    sceneRoot.position.sub(center);
    wrapper.add(sceneRoot);
    wrapper.scale.setScalar(this.baseModelScale);

    this.beamNode = sceneRoot.getObjectByName('ScaleBeam') || null;
    this.leftPanNode = sceneRoot.getObjectByName('LeftPanAssembly') || null;
    this.rightPanNode = sceneRoot.getObjectByName('RightPanAssembly') || null;

    // Mede uma vez quanto o centro do prato fica abaixo do ponto de suspensão (para o take 1)
    this.panDrop = 0;
    if (this.leftPanNode) {
      wrapper.updateMatrixWorld(true);
      const panBox = new THREE.Box3().setFromObject(this.leftPanNode);
      // Mira a região do prato + letras (35% da altura a partir do fundo), não o meio das correntes
      const aimY = panBox.min.y + (panBox.max.y - panBox.min.y) * STAGE_MODEL.panAimFrac;
      const hang = new THREE.Vector3();
      this.leftPanNode.getWorldPosition(hang);
      this.panDrop = (hang.y - aimY) / (this.baseModelScale || 1);
    }

    // As bacias recebem a sombra das letras
    for (const node of [this.leftPanNode, this.rightPanNode]) {
      node?.traverse((child) => {
        if (child.isMesh && /Bowl/i.test(child.name)) child.receiveShadow = true;
      });
    }

    this.modelRoot = wrapper;
    this.pivot.add(wrapper);
    this.buildPanTexts();

    // Regra 02: surge esmaecendo em 0,6s apenas depois de carregado (sem artefato de z-sorting!)
    this.isModelReady = true;
    this.appearProgress = 0;
    this.entryProgress = this.calmMotion ? 1 : 0;
    this.appliedCanvasOpacity = -1;
    this.applyArticulation();
    this.applyCameraFrame();
  }

  applyArticulation() {
    if (this.beamNode) {
      this.beamNode.rotation.z = this.beamAngle;
    }
    if (this.leftPanNode) {
      this.leftPanNode.rotation.z = -this.beamAngle + this.panSwingAngle;
    }
    if (this.rightPanNode) {
      this.rightPanNode.rotation.z = -this.beamAngle + this.panSwingAngle;
    }
  }

  // Centro do prato da esquerda relativo ao pivô (sem o balanço de respiração, que continua visível na tela)
  computeFocusPoint(out, side = -1) {
    out.set(0, 0, 0);
    const node = side < 0 ? this.leftPanNode : this.rightPanNode;
    if (!node || !this.modelRoot) return out;
    this.pivot.updateMatrixWorld(true);
    node.getWorldPosition(out);
    out.sub(this.pivot.position);
    out.y -= this.panDrop * this.baseModelScale * this.pivot.scale.x;
    return out;
  }

  applyCameraFrame(nowMs = performance.now()) {
    if (this.inspectMode) return;

    const { azimuthRad, radius, camY, screenXFrac, screenYFrac, scale, focus, focusWeight } = this.currentState;

    const slideInFrac = (1 - easeOutCubic(this.entryProgress)) * (this.isMobile ? 0.14 : 0.22);

    // Com "reduzir movimento" a balança ainda respira, só mais devagar e menor (nunca fica estática)
    const aliveAmp = this.calmMotion ? 0.6 : 1;
    const circleX = Math.cos(nowMs * 0.00105) * 0.036 * aliveAmp;
    const circleY = Math.sin(nowMs * 0.00145) * 0.042 * aliveAmp;
    const orbitBreath = Math.sin(nowMs * 0.00075) * 0.03 * aliveAmp;

    // A respiração some no close do prato (senão o prato "nada" na tela inteira)
    const weight = Math.max(0, Math.min(1, focusWeight || 0));
    const breathAmp = 1 - weight * 0.75;
    this.pivot.position.set(circleX * breathAmp, circleY * breathAmp, 0);
    this.pivot.scale.setScalar(scale);

    // A câmera gira em volta do alvo: centro da balança (focus 0) ou prato da esquerda (focus 1)
    // Alvo desliza em linha reta do prato da esquerda ao da direita (mesmo zoom), e o peso o leva ao centro
    this.computeFocusPoint(this.focusPoint, -1);
    this.computeFocusPoint(this.focusPointRight, 1);
    const side = (Math.max(-1, Math.min(1, focus || 0)) + 1) / 2;
    this.cameraTarget.copy(this.focusPoint).lerp(this.focusPointRight, side).multiplyScalar(weight);

    const az = azimuthRad + orbitBreath * breathAmp;
    this.camera.position.set(
      this.cameraTarget.x + Math.sin(az) * radius,
      this.cameraTarget.y + camY,
      this.cameraTarget.z + Math.cos(az) * radius
    );
    this.camera.lookAt(this.cameraTarget);

    const offsetX = -(screenXFrac + slideInFrac) * this.viewW;
    const offsetY = screenYFrac * this.viewH;
    this.camera.setViewOffset(this.viewW, this.viewH, offsetX, offsetY, this.viewW, this.viewH);
  }

  applyCanvasOpacity(alpha) {
    const clamped = Math.max(0, Math.min(1, alpha));
    if (Math.abs(clamped - this.appliedCanvasOpacity) < 0.002) return;
    this.appliedCanvasOpacity = clamped;
    this.canvas.style.opacity = clamped.toFixed(3);
  }

  onVisibilityChange() {
    if (!document.hidden) {
      this.lastTime = performance.now();
    }
  }

  startLoop() {
    const tick = (now) => {
      if (this.disposed) return;
      this.rafId = requestAnimationFrame(tick);

      if (document.hidden) return;

      const rawDt = Math.max(0.001, (now - this.lastTime) / 1000);
      const dt = Math.min(0.05, rawDt);
      this.lastTime = now;

      if (!this.isModelReady) return;

      if (this.appearProgress < 1) {
        this.appearProgress = Math.min(1, this.appearProgress + dt / 0.6);
      }
      if (this.entryProgress < 1) {
        this.entryProgress = Math.min(1, this.entryProgress + dt / 1.05);
      }

      const effectiveOpacity = this.inspectMode
        ? this.appearProgress
        : this.appearProgress * this.sectionVisibility;

      this.applyCanvasOpacity(effectiveOpacity);

      // Regra 02: pausa renderização nas seções sem 3D para economizar GPU/bateria
      if (effectiveOpacity <= 0.005) {
        this.blurPrev = null;
        return;
      }

      if (this.inspectMode) {
        this.controls.update();
      } else {
        // Câmera e balança em molas (ω maior = mais grudado no scroll). Passos de no máx. 1/60 s
        // para a mola ficar estável mesmo quando o celular perde quadros.
        const cs = this.currentState;
        const ts = this.targetState;
        const vel = this.camVel;
        let azTarget = ts.azimuthRad;
        while (azTarget - cs.azimuthRad > Math.PI) azTarget -= Math.PI * 2;
        while (azTarget - cs.azimuthRad < -Math.PI) azTarget += Math.PI * 2;
        // Cursor suavizado: a câmera gira uns 4° e sobe/desce um pouco em volta da balança
        const pk = 1 - Math.exp(-dt * (this.calmMotion ? 1.2 : 2.6));
        const pn = this.pointerNow;
        pn.x += (this.pointerTarget.x - pn.x) * pk;
        pn.y += (this.pointerTarget.y - pn.y) * pk;
        const pointerAmp = this.calmMotion ? 0.35 : 1;
        const goals = {
          azimuthRad: [azTarget + pn.x * 0.075 * pointerAmp, 8.5],
          radius: [ts.radius, 8.5],
          camY: [ts.camY - pn.y * 0.14 * pointerAmp, 8.5],
          screenXFrac: [ts.screenXFrac, 8.5],
          screenYFrac: [ts.screenYFrac, 8.5],
          scale: [ts.scale, 8.5],
          focus: [ts.focus, 8.5],
          focusWeight: [ts.focusWeight, 8.5],
          tiltRad: [ts.tiltRad + this.tiltBiasRad, 6.5],
        };
        let remaining = dt;
        while (remaining > 1e-5) {
          const h = Math.min(remaining, 1 / 60);
          remaining -= h;
          for (const key in goals) {
            const [goal, omega] = goals[key];
            const [x, v] = springStep(cs[key], vel[key] || 0, goal, omega, h);
            cs[key] = x;
            vel[key] = v;
          }
        }

        const breathTilt = Math.sin(now * 0.00125) * (this.calmMotion ? 0.011 : 0.018);
        this.prevBeamAngle = this.beamAngle;
        this.beamAngle = this.currentState.tiltRad + breathTilt;

        {
          const beamVel = (this.beamAngle - this.prevBeamAngle) / dt;
          const stiffness = 26;
          const damping = 4.6;
          const accel = -stiffness * this.panSwingAngle - damping * this.panSwingVel + beamVel * 0.55;
          this.panSwingVel += accel * dt;
          this.panSwingAngle = Math.max(-0.14, Math.min(0.14, this.panSwingAngle + this.panSwingVel * dt));
        }

        this.applyArticulation();
        this.applyCameraFrame(now);
        this.updatePanTexts();
      }

      if (this.inspectMode) {
        this.renderer.render(this.scene, this.camera);
      } else {
        this.renderFrame(dt);
        this.trackPerformance(rawDt);
      }
    };

    this.rafId = requestAnimationFrame(tick);
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibility);
    window.removeEventListener('pointermove', this.handlePointer);
    document.documentElement.removeEventListener('pointerleave', this.handlePointerLeave);

    this.controls.dispose();
    this.disposePanTexts();
    if (this.modelRoot) {
      disposeObject(this.modelRoot);
    }
    for (const tex of this.ownedTextures) {
      tex.dispose();
    }
    this.envRT?.dispose?.();
    this.blurTarget?.dispose();
    this.blurMaterial?.dispose();
    this.blurQuad?.geometry.dispose();
    this.renderer.dispose();
  }
}
