import { useEffect } from 'react';

/**
 * Header que some ao descer a página e volta ao subir (igual à pílula da Vorto).
 * Marca o elemento com `data-escondido` (atributo, não classe: o React reescreve o className).
 * - perto do topo (folga) ele sempre aparece;
 * - `travado` (ex.: menu do celular aberto) mantém visível;
 * - focar algo dentro dele pelo teclado traz ele de volta.
 */
export function useHeaderQueSome(ref, travado = false, { folga = 120, passo = 8 } = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (travado) {
      el.removeAttribute('data-escondido');
      return undefined;
    }
    let ultimo = window.scrollY;
    let raf = 0;
    const aplicar = () => {
      raf = 0;
      const y = window.scrollY;
      if (y <= folga) {
        el.removeAttribute('data-escondido');
        ultimo = y;
        return;
      }
      const dy = y - ultimo;
      if (Math.abs(dy) < passo) return;
      el.toggleAttribute('data-escondido', dy > 0);
      ultimo = y;
    };
    const aoRolar = () => {
      if (!raf) raf = requestAnimationFrame(aplicar);
    };
    const aoFocar = () => el.removeAttribute('data-escondido');
    window.addEventListener('scroll', aoRolar, { passive: true });
    el.addEventListener('focusin', aoFocar);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', aoRolar);
      el.removeEventListener('focusin', aoFocar);
    };
  }, [ref, travado, folga, passo]);
}
