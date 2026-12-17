/* =====================================================================
   faixa-viva.js: faixa infinita (marquee) que RODA SEMPRE e reage ao scroll
   ---------------------------------------------------------------------
   NÃO faça a faixa com animação CSS (@keyframes + animation):
     - no Android com "remover animações" (muitos ligam na economia de bateria) ela PARA;
     - a velocidade do dedo no celular não chega pelo Lenis (syncTouch: false), então
       "acelerar com o scroll" só funcionaria no PC.
   FAÇA assim (igual no PC e no celular):
     - roda sozinha na velocidade normal;
     - acelera quando a pessoa desce, anda para trás quando sobe;
     - volta sozinha à velocidade normal quando a pessoa para;
     - só calcula enquanto está na tela (bateria).

   HTML (dois grupos IGUAIS dentro da trilha):
     <div class="faixa" data-faixa>
       <div class="faixa__trilha">
         <div class="faixa__grupo">...itens...</div>
         <div class="faixa__grupo" aria-hidden="true">...mesmos itens...</div>
       </div>
     </div>
   CSS: .faixa{overflow:hidden} .faixa__trilha{display:flex;width:max-content;will-change:transform}
        .faixa__grupo{display:flex;flex-shrink:0}   (SEM animation)
   JS:  import { iniciarFaixas } from './faixa-viva.js'; iniciarFaixas();
   React: chame criarFaixaViva(trilhaRef.current) num useEffect e devolva o retorno (limpeza).
   ===================================================================== */
export function criarFaixaViva(trilha, { segundosPorVolta = 34, maxFrente = 4, maxTras = -3 } = {}) {
  const caixa = trilha.parentElement;
  let periodo = 0, deslocamento = 0, ritmo = 1, alvo = 1;
  let yAnterior = scrollY, anterior = performance.now(), raf = 0;

  const medir = () => {
    const g = trilha.children;
    // distância entre o começo do 1º e do 2º grupo (já inclui o gap): emenda perfeita
    periodo = g.length > 1 ? g[1].offsetLeft - g[0].offsetLeft : trilha.scrollWidth / 2;
  };

  const quadro = (agora) => {
    raf = requestAnimationFrame(quadro);
    const dt = Math.min(0.05, Math.max(0.001, (agora - anterior) / 1000));
    anterior = agora;
    const y = scrollY;
    const vy = (y - yAnterior) / dt;           // px/s (positivo = descendo)
    yAnterior = y;
    if (Math.abs(vy) > 30) alvo = Math.max(maxTras, Math.min(maxFrente, 1 + vy / 600));
    alvo += (1 - alvo) * (1 - Math.exp(-3.6 * dt));    // volta sozinho ao normal
    ritmo += (alvo - ritmo) * (1 - Math.exp(-7.5 * dt)); // e o ritmo persegue o alvo (sem tranco)
    if (!periodo) return;
    deslocamento = (deslocamento + (periodo / segundosPorVolta) * ritmo * dt) % periodo;
    if (deslocamento < 0) deslocamento += periodo;
    trilha.style.transform = `translate3d(${(-deslocamento).toFixed(1)}px,0,0)`;
  };

  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !raf) { anterior = performance.now(); yAnterior = scrollY; raf = requestAnimationFrame(quadro); }
    else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
  }, { rootMargin: '120px 0px' });
  io.observe(caixa);
  const ro = new ResizeObserver(medir);
  ro.observe(trilha);
  medir();

  return () => { io.disconnect(); ro.disconnect(); if (raf) cancelAnimationFrame(raf); };
}

export function iniciarFaixas(seletor = '[data-faixa]') {
  return [...document.querySelectorAll(seletor)].map((el) => {
    const trilha = el.firstElementChild;
    return trilha ? criarFaixaViva(trilha, { segundosPorVolta: Number(el.dataset.segundos) || 34 }) : () => {};
  });
}
