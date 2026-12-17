import React, { useEffect, useRef } from 'react';
import { MARQUEE_ITEMS } from '../data/site.js';

export function MarqueeStrip({ sectionRef }) {
  const trackRef = useRef(null);

  // A faixa roda sempre (no PC e no celular, igual) e reage ao scroll: acelera quando a pessoa desce,
  // anda para trás quando sobe e volta sozinha à velocidade normal quando ela para.
  // Feita em código (não em animação CSS) porque a velocidade do dedo no celular não chega pelo Lenis
  // e porque o "remover animações" de muitos Android pararia a animação CSS.
  useEffect(() => {
    const track = trackRef.current;
    const strip = track?.parentElement;
    if (!track || !strip) return undefined;

    const BASE_SECONDS = 34; // uma volta completa da lista em velocidade normal
    let half = track.scrollWidth / 2;
    let offset = 0;
    let rate = 1;
    let target = 1;
    let lastY = window.scrollY || 0;
    let last = performance.now();
    let raf = 0;

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const y = window.scrollY || 0;
      const vy = (y - lastY) / dt; // px/s (positivo = descendo)
      lastY = y;
      if (Math.abs(vy) > 30) target = Math.max(-3, Math.min(4, 1 + (vy / 60) * 0.1));
      // Volta para a velocidade normal e a velocidade real persegue o alvo (curvas exponenciais por tempo)
      target += (1 - target) * (1 - Math.exp(-3.6 * dt));
      rate += (target - rate) * (1 - Math.exp(-7.5 * dt));
      if (!half) return;
      offset = (offset + (half / BASE_SECONDS) * rate * dt) % half;
      if (offset < 0) offset += half;
      track.style.transform = `translate3d(${(-offset).toFixed(1)}px, 0, 0)`;
    };

    // Só anima enquanto a faixa está na tela (economiza bateria)
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !raf) {
          last = performance.now();
          lastY = window.scrollY || 0;
          raf = requestAnimationFrame(tick);
        } else if (!entry.isIntersecting && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(strip);
    const ro = new ResizeObserver(() => {
      half = track.scrollWidth / 2;
    });
    ro.observe(track);

    return () => {
      io.disconnect();
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      id="transicao-faixa"
      ref={sectionRef}
      className="marquee-section"
      aria-label="Serviços previdenciários atendidos"
    >
      <div ref={trackRef} className="marquee-track">
        {[0, 1].map((dup) => (
          <div key={dup} className="marquee-group" aria-hidden={dup === 1}>
            {MARQUEE_ITEMS.map((item) => (
              <span key={`${dup}-${item}`} className="marquee-item">
                <span>{item}</span>
                <span className="marquee-sep" aria-hidden="true" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
