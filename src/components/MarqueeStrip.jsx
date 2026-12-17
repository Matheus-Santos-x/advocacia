import React, { useEffect, useRef } from 'react';
import { MARQUEE_ITEMS } from '../data/site.js';
import { subscribeSmoothScroll } from '../lib/smoothScroll.js';

export function MarqueeStrip({ sectionRef }) {
  const trackRef = useRef(null);

  // Com "reduzir movimento" a faixa não roda sozinha (CSS para a animação), mas anda junto com o scroll:
  // só se mexe quando a própria pessoa rola
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const track = trackRef.current;
    if (!track) return undefined;
    let half = track.scrollWidth / 2;
    const ro = new ResizeObserver(() => {
      half = track.scrollWidth / 2;
    });
    ro.observe(track);
    const unsubscribe = subscribeSmoothScroll((y) => {
      if (!half) return;
      const x = (y * 0.45) % half;
      track.style.transform = `translate3d(${(-x).toFixed(1)}px, 0, 0)`;
    });
    return () => {
      unsubscribe();
      ro.disconnect();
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
