import { MOBILE_BREAKPOINT } from '../data/site.js';

// Scroll suavizado só para as ANIMAÇÕES (a rolagem do dedo continua nativa).
// No computador o Lenis já suaviza a roda do mouse, então lá o valor é o scroll real.
// No celular o toque é nativo: sem isto, tudo que depende do scroll segue o dedo milímetro a
// milímetro e para seco — é o que deixa o efeito "duro". Aqui o valor persegue o scroll real
// com inércia (mesma sensação do PC), e cada efeito lê esse valor em vez de window.scrollY.
const K = 8.5; // quanto maior, mais grudado no dedo (8.5 ≈ 0,12 s de inércia)

const listeners = new Set();
let current = null;
let raf = 0;
let last = 0;

const realY = () => window.scrollY || window.pageYOffset || 0;
const smoothingOn = () => window.innerWidth < MOBILE_BREAKPOINT;

function notify() {
  listeners.forEach((fn) => fn(current));
}

function tick(now) {
  raf = 0;
  const target = realY();
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;
  if (current === null || !smoothingOn()) {
    current = target;
  } else {
    current += (target - current) * (1 - Math.exp(-K * dt));
    // Teto de atraso: rolando rápido, os efeitos acompanham a página em vez de rodarem todos de uma vez depois
    const maxLag = window.innerHeight * 0.28;
    if (target - current > maxLag) current = target - maxLag;
    else if (current - target > maxLag) current = target + maxLag;
    if (Math.abs(target - current) < 0.3) current = target;
  }
  notify();
  if (current !== target) raf = requestAnimationFrame(tick);
}

function kick() {
  if (!smoothingOn()) {
    // Computador: valor real, na hora (o Lenis já suaviza a roda do mouse)
    current = realY();
    notify();
    return;
  }
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
}

let installed = false;
function install() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  window.addEventListener('scroll', kick, { passive: true });
}

export function subscribeSmoothScroll(fn) {
  install();
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getSmoothScrollY() {
  return current === null ? realY() : current;
}

// Pula direto para o scroll real (carregamento, resize de largura)
export function snapSmoothScroll() {
  current = realY();
}
