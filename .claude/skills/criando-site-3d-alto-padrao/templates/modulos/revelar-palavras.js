/* =====================================================================
   revelar-palavras.js: texto que "se escreve" palavra por palavra com o scroll
   ---------------------------------------------------------------------
   PC ('completo'): opacidade + subida + blur (filter: blur) por palavra.
   CELULAR ('leve'): opacidade + subida, SEM filter: blur (blur a cada quadro de scroll trava
     o celular) e SEM will-change em cada palavra (estoura a memória da GPU).
   Reduzir movimento: continua revelando com o scroll no modo 'leve' (o movimento vem da
     pessoa rolando, não é automático). Nunca force opacity:1 nas palavras no CSS.

   const bloco = prepararPalavras(document.querySelector('.titulo-take'));
   revelar(bloco, progresso0a1, modoDoAparelho());
   ===================================================================== */
const clamp01 = (v) => Math.min(1, Math.max(0, v));

export function modoDoAparelho(limiteCelular = 960) {
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return reduzido || innerWidth < limiteCelular ? 'leve' : 'completo';
}

export function prepararPalavras(el) {
  const texto = el.textContent.trim();
  el.setAttribute('aria-label', texto);
  el.innerHTML = texto.split(/\s+/).map((p) => `<span aria-hidden="true" style="display:inline-block">${p}</span>`).join(' ');
  return { palavras: [...el.children], cache: [] };
}

export function revelar({ palavras, cache }, local, modo = 'completo') {
  const n = palavras.length, sobreposicao = 2.2;
  for (let i = 0; i < n; i++) {
    const bruto = clamp01((local * (n + sobreposicao) - i) / sobreposicao);
    const r = Math.round((1 - Math.pow(1 - bruto, 3)) * 100) / 100;   // saída cúbica
    if (cache[i] === r) continue;
    cache[i] = r;
    const el = palavras[i];
    el.style.opacity = r.toFixed(2);
    if (modo === 'nenhum' || r >= 1) { el.style.filter = ''; el.style.transform = ''; }
    else if (modo === 'leve') el.style.transform = `translate3d(0,${((1 - r) * 0.5).toFixed(2)}em,0)`;
    else {
      el.style.filter = `blur(${((1 - r) * 10).toFixed(1)}px)`;
      el.style.transform = `translate3d(0,${((1 - r) * 0.4).toFixed(2)}em,0)`;
    }
  }
}
