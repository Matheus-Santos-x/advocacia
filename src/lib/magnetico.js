// Botões "magnéticos": no PC, o botão principal se inclina alguns pixels na direção do cursor.
// Usa a propriedade CSS `translate` (separada de `transform`), então não briga com as animações do GSAP
// nem com o :active. Delegação de eventos: um único listener para o site inteiro.
const SELETOR = '.btn-primary, .btn-accent, .btn-ghost';
const ALCANCE = 7; // px no máximo

export function ligarBotoesMagneticos() {
  const podeUsar =
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!podeUsar) return () => {};

  let ativo = null;
  let raf = 0;
  let ultimo = null;

  const soltar = () => {
    if (ativo) ativo.style.translate = '';
    ativo = null;
  };

  const aplicar = () => {
    raf = 0;
    if (!ultimo) return;
    const alvo = ultimo.target instanceof Element ? ultimo.target.closest(SELETOR) : null;
    if (alvo !== ativo) soltar();
    if (!alvo) return;
    ativo = alvo;
    const r = alvo.getBoundingClientRect();
    const dx = (ultimo.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (ultimo.clientY - (r.top + r.height / 2)) / (r.height / 2);
    alvo.style.translate = `${(dx * ALCANCE).toFixed(1)}px ${(dy * ALCANCE * 0.6).toFixed(1)}px`;
  };

  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    ultimo = e;
    if (!raf) raf = requestAnimationFrame(aplicar);
  };

  document.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', soltar);
  window.addEventListener('scroll', soltar, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    soltar();
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', soltar);
    window.removeEventListener('scroll', soltar);
  };
}
