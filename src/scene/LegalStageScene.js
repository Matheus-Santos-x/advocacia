import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MOBILE_BREAKPOINT, STAGE_MODEL, STAGE_POSES } from '../data/site.js';

const DEG2RAD = Math.PI / 180;

const smoothstep = (t) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};

const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const dampAngle = (a, b, k, dt) => {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * (1 - Math.exp(-k * dt));
};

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

export class LegalStageScene {
  constructor(canvas, { onStatusChange } = {}) {
    this.canvas = canvas;
    this.onStatusChange = onStatusChange || (() => {});
    this.disposed = false;
    this.rafId = null;
    this.lastTime = performance.now();

    this.isMobile = window.innerWidth < MOBILE_BREAKPOINT;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
      // 0 = câmera mira o centro da balança · 1 = mira o prato da esquerda (take 1)
      focus: 0,
    };
    this.currentState = { ...this.targetState };

    this.beamAngle = this.targetState.tiltRad;
    this.prevBeamAngle = this.beamAngle;
    this.panSwingAngle = 0;
    this.panSwingVel = 0;

    this.beamNode = null;
    this.leftPanNode = null;
    this.rightPanNode = null;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;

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
    // Distância (em unidades do modelo original) do ponto onde o prato pendura até o centro do prato
    this.panDrop = 0;

    // Iluminação equilibrada em 360° para manter bronze rico e mármore travertino contrastado em toda a órbita
    const hemi = new THREE.HemisphereLight(0xfff7ea, 0xb7a78e, 0.52);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d8, 1.95);
    keyLight.position.set(4.2, 5.4, 4.6);
    this.scene.add(keyLight);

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

    this.handleResize = this.resize.bind(this);
    this.handleVisibility = this.onVisibilityChange.bind(this);

    window.addEventListener('resize', this.handleResize);
    document.addEventListener('visibilitychange', this.handleVisibility);

    this.resize();
    this.setProgress(0, { immediate: true });
    this.loadDefaultModel();
    this.startLoop();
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

    const dpr = Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);

    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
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
  }

  setProgress(progress, { immediate = false } = {}) {
    this.progress = progress;
    this.computeTargetState(progress);

    if (immediate || this.reducedMotion) {
      this.currentState = { ...this.targetState };
      this.beamAngle = this.targetState.tiltRad;
      this.prevBeamAngle = this.beamAngle;
      this.panSwingAngle = 0;
      this.panSwingVel = 0;
      this.applyCameraFrame();
      this.applyArticulation();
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
    }
  }

  async checkAssetExists(url) {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (!res.ok) return false;
      const contentType = res.headers.get('content-type') || '';
      if (/text\/html/i.test(contentType)) return false;
      return true;
    } catch {
      return false;
    }
  }

  async loadDefaultModel() {
    this.onStatusChange('Carregando modelo 3D...');
    const preferred = this.isMobile ? STAGE_MODEL.mobileUrl : STAGE_MODEL.desktopUrl;
    const fallback = STAGE_MODEL.desktopUrl;

    let urlToLoad = null;
    if (await this.checkAssetExists(preferred)) {
      urlToLoad = preferred;
    } else if (!this.disposed && preferred !== fallback && (await this.checkAssetExists(fallback))) {
      urlToLoad = fallback;
    }

    if (this.disposed) return;

    if (!urlToLoad) {
      this.onStatusChange('Nenhum .glb encontrado em public/models/ (site operando limpo).');
      return;
    }

    await this.loadModelFromUrl(urlToLoad, { applyEditorialTextures: true });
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
      const panCenter = new THREE.Vector3();
      panBox.getCenter(panCenter);
      const hang = new THREE.Vector3();
      this.leftPanNode.getWorldPosition(hang);
      this.panDrop = (hang.y - panCenter.y) / (this.baseModelScale || 1);
    }

    this.modelRoot = wrapper;
    this.pivot.add(wrapper);

    // Regra 02: surge esmaecendo em 0,6s apenas depois de carregado (sem artefato de z-sorting!)
    this.isModelReady = true;
    this.appearProgress = this.reducedMotion ? 1 : 0;
    this.entryProgress = this.reducedMotion ? 1 : 0;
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
  computeFocusPoint(out) {
    out.set(0, 0, 0);
    if (!this.leftPanNode || !this.modelRoot) return out;
    this.pivot.updateMatrixWorld(true);
    this.leftPanNode.getWorldPosition(out);
    out.sub(this.pivot.position);
    out.y -= this.panDrop * this.baseModelScale * this.pivot.scale.x;
    return out;
  }

  applyCameraFrame(nowMs = performance.now()) {
    if (this.inspectMode) return;

    const { azimuthRad, radius, camY, screenXFrac, screenYFrac, scale, focus } = this.currentState;

    const slideInFrac = (1 - easeOutCubic(this.entryProgress)) * (this.isMobile ? 0.14 : 0.22);

    const aliveAmp = this.reducedMotion ? 0 : 1;
    const circleX = Math.cos(nowMs * 0.00105) * 0.036 * aliveAmp;
    const circleY = Math.sin(nowMs * 0.00145) * 0.042 * aliveAmp;
    const orbitBreath = Math.sin(nowMs * 0.00075) * 0.03 * aliveAmp;

    // A respiração some no close do prato (senão o prato "nada" na tela inteira)
    const breathAmp = 1 - (focus || 0) * 0.75;
    this.pivot.position.set(circleX * breathAmp, circleY * breathAmp, 0);
    this.pivot.scale.setScalar(scale);

    // A câmera gira em volta do alvo: centro da balança (focus 0) ou prato da esquerda (focus 1)
    this.computeFocusPoint(this.focusPoint);
    this.cameraTarget.copy(this.focusPoint).multiplyScalar(focus || 0);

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

      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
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
        return;
      }

      if (this.inspectMode) {
        this.controls.update();
      } else {
        const k = this.reducedMotion ? 60 : 7.0;
        this.currentState.azimuthRad = dampAngle(this.currentState.azimuthRad, this.targetState.azimuthRad, k, dt);
        this.currentState.radius = damp(this.currentState.radius, this.targetState.radius, k, dt);
        this.currentState.camY = damp(this.currentState.camY, this.targetState.camY, k, dt);
        this.currentState.screenXFrac = damp(this.currentState.screenXFrac, this.targetState.screenXFrac, k, dt);
        this.currentState.screenYFrac = damp(this.currentState.screenYFrac, this.targetState.screenYFrac, k, dt);
        this.currentState.scale = damp(this.currentState.scale, this.targetState.scale, k, dt);
        this.currentState.focus = damp(this.currentState.focus, this.targetState.focus, k, dt);
        this.currentState.tiltRad = damp(this.currentState.tiltRad, this.targetState.tiltRad, 5.5, dt);

        const breathTilt = this.reducedMotion ? 0 : Math.sin(now * 0.00125) * 0.018;
        this.prevBeamAngle = this.beamAngle;
        this.beamAngle = this.currentState.tiltRad + breathTilt;

        if (!this.reducedMotion) {
          const beamVel = (this.beamAngle - this.prevBeamAngle) / dt;
          const stiffness = 26;
          const damping = 4.6;
          const accel = -stiffness * this.panSwingAngle - damping * this.panSwingVel + beamVel * 0.55;
          this.panSwingVel += accel * dt;
          this.panSwingAngle = Math.max(-0.14, Math.min(0.14, this.panSwingAngle + this.panSwingVel * dt));
        } else {
          this.panSwingAngle = 0;
          this.panSwingVel = 0;
        }

        this.applyArticulation();
        this.applyCameraFrame(now);
      }

      this.renderer.render(this.scene, this.camera);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibility);

    this.controls.dispose();
    if (this.modelRoot) {
      disposeObject(this.modelRoot);
    }
    for (const tex of this.ownedTextures) {
      tex.dispose();
    }
    this.envRT?.dispose?.();
    this.renderer.dispose();
  }
}
