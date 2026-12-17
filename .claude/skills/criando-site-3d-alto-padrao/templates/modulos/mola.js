/* =====================================================================
   mola.js: curvas de movimento que parecem naturais
   ---------------------------------------------------------------------
   NÃO use "lerp/damp exponencial" para câmera e objeto 3D: ele começa na velocidade
   máxima (tranco no início de cada movimento). Use a mola criticamente amortecida:
   acelera e freia suave e nunca quica.
   ===================================================================== */

/* Um passo da mola. Retorna [posição, velocidade]. omega: 8,5 câmera | 6,5 inclinação/objeto */
export function passoMola(atual, vel, alvo, omega, dt) {
  const x = atual - alvo;
  const e = Math.exp(-omega * dt);
  const temp = (vel + omega * x) * dt;
  return [alvo + (x + temp) * e, (vel - omega * temp) * e];
}

/* Integre em passos de no máximo 1/60 s (estável quando o celular perde quadros) */
export function molaEstavel(atual, vel, alvo, omega, dt) {
  let p = atual, v = vel, resto = Math.min(dt, 0.1);
  while (resto > 1e-6) {
    const h = Math.min(resto, 1 / 60);
    [p, v] = passoMola(p, v, alvo, omega, h);
    resto -= h;
  }
  return [p, v];
}

/* ---------------------------------------------------------------------
   Seguidor com TETO DE VELOCIDADE (só no CELULAR, para seções presas com takes 3D)
   No celular a pessoa rola com "petelecos": um peteleco atravessa centenas de pixels em
   0,2 s e a animação presa ao scroll aparece inteira em 1-2 quadros (letra 3D surge pronta,
   câmera salta). No PC isso não acontece porque o Lenis espalha cada giro da roda.
   O seguidor persegue o scroll com mola (omega 6,5) e nunca anda mais rápido que
   span / tempoMinimo px/s: a sequência inteira leva pelo menos ~3,4 s.

   const seg = criarSeguidor({ span: () => alturaPresa, tempoMinimo: 3.4, aoMudar: (y) => desenhar(y) });
   addEventListener('scroll', () => seg.chutar(limitar(scrollY)), { passive: true });
   // carregamento / resize de largura: seg.pular(scrollY)
   --------------------------------------------------------------------- */
export function criarSeguidor({ span, tempoMinimo = 3.4, omega = 6.5, aoMudar }) {
  const s = { x: null, v: 0, alvo: 0, raf: 0, ultimo: 0 };
  const passo = (agora) => {
    s.raf = 0;
    const dt = Math.min(0.05, Math.max(0.001, (agora - s.ultimo) / 1000));
    s.ultimo = agora;
    if (s.x === null) s.x = s.alvo;
    const vmax = Math.max(1, span()) / tempoMinimo;
    let resto = dt;
    while (resto > 1e-6) {
      const h = Math.min(resto, 1 / 60);
      let [nx, nv] = passoMola(s.x, s.v, s.alvo, omega, h);
      nv = Math.max(-vmax, Math.min(vmax, nv));
      const maxPasso = vmax * h;
      nx = s.x + Math.max(-maxPasso, Math.min(maxPasso, nx - s.x));
      s.x = nx; s.v = nv; resto -= h;
    }
    const fim = Math.abs(s.alvo - s.x) < 0.5 && Math.abs(s.v) < 2;
    if (fim) { s.x = s.alvo; s.v = 0; }
    aoMudar(s.x);
    if (!fim) s.raf = requestAnimationFrame(passo);
  };
  return {
    get y() { return s.x === null ? s.alvo : s.x; },
    chutar(alvo) { s.alvo = alvo; if (!s.raf) { s.ultimo = performance.now(); s.raf = requestAnimationFrame(passo); } },
    pular(alvo) { s.alvo = alvo; s.x = alvo; s.v = 0; aoMudar(alvo); },
  };
}

/* Curvas prontas (t de 0 a 1) */
export const curvas = {
  saidaCubica: (t) => 1 - Math.pow(1 - t, 3),          // palavras HTML entrando
  saidaQuinta: (t) => 1 - Math.pow(1 - t, 5),          // assentamento de letras 3D
  entradaSaidaSeno: (t) => -(Math.cos(Math.PI * t) - 1) / 2, // corte/desenho de letras 3D
  suave: (t) => t * t * (3 - 2 * t),
};
export const CSS_EASE = 'cubic-bezier(.22, 1, .36, 1)';   // a única curva do CSS do site
