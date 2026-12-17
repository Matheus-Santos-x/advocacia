/* =====================================================================
   scroll-suave.js: scroll com inércia SÓ para as animações (a rolagem continua nativa)
   ---------------------------------------------------------------------
   PC: o Lenis já suaviza a roda do mouse, então aqui o valor é o scroll real, na hora.
   CELULAR: o toque é nativo (Lenis com syncTouch: false). Sem isto, todo efeito ligado ao
   scroll segue o dedo milímetro a milímetro e para seco = efeito "duro". Aqui o valor
   persegue o scroll real com inércia (mesma sensação do PC).

   Uso:
     import { assinarScrollSuave, scrollSuaveY, pularScrollSuave } from './scroll-suave.js';
     assinarScrollSuave((y) => atualizarEfeitos(y));   // em vez de ler window.scrollY
   ===================================================================== */
let limiteCelular = 960;            // use o MESMO número do CSS (max-width: 959px): configurarScrollSuave({ limiteCelular })
const K = 8.5;                      // maior = mais grudado no dedo (8,5 ≈ 0,12 s de inércia)

const ouvintes = new Set();
let atual = null;
let raf = 0;
let ultimo = 0;

const yReal = () => window.scrollY || window.pageYOffset || 0;
const suavizar = () => window.innerWidth < limiteCelular;
const avisar = () => ouvintes.forEach((fn) => fn(atual));

function passo(agora) {
  raf = 0;
  const alvo = yReal();
  const dt = Math.min(0.05, Math.max(0.001, (agora - ultimo) / 1000));
  ultimo = agora;
  if (atual === null || !suavizar()) atual = alvo;
  else {
    atual += (alvo - atual) * (1 - Math.exp(-K * dt));   // curva exponencial POR TEMPO (igual em 60 ou 120 Hz)
    if (Math.abs(alvo - atual) < 0.3) atual = alvo;
  }
  avisar();
  if (atual !== alvo) raf = requestAnimationFrame(passo);
}

function aoRolar() {
  if (!suavizar()) { atual = yReal(); avisar(); return; }
  if (!raf) { ultimo = performance.now(); raf = requestAnimationFrame(passo); }
}

let instalado = false;
function instalar() {
  if (instalado) return;
  instalado = true;
  addEventListener('scroll', aoRolar, { passive: true });
}

export function configurarScrollSuave({ limiteCelular: n } = {}) { if (n) limiteCelular = n; }
export function assinarScrollSuave(fn) { instalar(); ouvintes.add(fn); return () => ouvintes.delete(fn); }
export function scrollSuaveY() { return atual === null ? yReal() : atual; }
/* Carregamento e resize de LARGURA: pula direto para o real (sem animar do zero) */
export function pularScrollSuave() { atual = yReal(); }
