import React from 'react';
import { MARQUEE_ITEMS } from '../data/site.js';

export function MarqueeStrip({ sectionRef }) {
  return (
    <section
      id="transicao-faixa"
      ref={sectionRef}
      className="marquee-section"
      aria-label="Serviços previdenciários atendidos"
    >
      <div className="marquee-track">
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
