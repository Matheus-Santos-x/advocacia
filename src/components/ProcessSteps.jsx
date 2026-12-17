import React, { useEffect, useRef } from 'react';
import { PROCESS } from '../data/site.js';

// CENA 5 — COMO FUNCIONA: rolando para baixo, os 4 cards andam para o lado (galeria com encaixe).
// A seção só prende o tempo exato de passar os cards; no último, o scroll volta ao normal.
export function ProcessSteps() {
  const sectionRef = useRef(null);
  const stickyRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const fillRef = useRef(null);
  const counterRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !sticky || !viewport || !track) return undefined;

    const cards = Array.from(track.children);
    const n = cards.length;
    let overflow = 0;
    let raf = 0;
    let lastActive = -1;

    const measure = () => {
      overflow = Math.max(0, track.scrollWidth - viewport.clientWidth);
      // Altura = tela presa + exatamente a distância que os cards precisam andar
      section.style.height = overflow > 0 ? `${sticky.offsetHeight + overflow}px` : '';
      update();
    };

    const update = () => {
      raf = 0;
      const top = section.getBoundingClientRect().top;
      const p = overflow > 0 ? Math.max(0, Math.min(1, -top / overflow)) : 0;
      track.style.transform = `translate3d(${(-p * overflow).toFixed(1)}px, 0, 0)`;

      // Card em foco fica inteiro; os vizinhos ficam um pouco menores e mais claros
      const focus = p * (n - 1);
      cards.forEach((card, i) => {
        const d = Math.min(1, Math.abs(focus - i));
        card.style.setProperty('--d', d.toFixed(3));
      });

      if (fillRef.current) fillRef.current.style.transform = `scaleX(${(0.25 + p * 0.75).toFixed(3)})`;
      const active = Math.round(focus);
      if (active !== lastActive && counterRef.current) {
        lastActive = active;
        counterRef.current.textContent = String(active + 1).padStart(2, '0');
        cards.forEach((card, i) => card.classList.toggle('is-active', i === active));
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    ro.observe(track);
    document.fonts?.ready?.then(measure);

    return () => {
      window.removeEventListener('scroll', onScroll);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="como-funciona" ref={sectionRef} className="process-section">
      <div ref={stickyRef} className="process-sticky">
        <div className="container process-head">
          <div className="process-head-copy">
            <span className="eyebrow">{PROCESS.eyebrow}</span>
            <h2 className="section-title">{PROCESS.title}</h2>
            <p className="lead-text process-body">{PROCESS.body}</p>
          </div>
          <div className="process-meter" aria-hidden="true">
            <span className="process-counter">
              <span ref={counterRef}>01</span>
              <span className="process-counter-total"> / {String(PROCESS.steps.length).padStart(2, '0')}</span>
            </span>
            <span className="process-bar">
              <span ref={fillRef} className="process-bar-fill" />
            </span>
          </div>
        </div>

        <div ref={viewportRef} className="process-viewport">
          <ol ref={trackRef} className="process-track">
            {PROCESS.steps.map((step, i) => (
              <li key={step.number} className={`process-card${i === 0 ? ' is-active' : ''}`}>
                <div className="process-card-top">
                  <span className="process-num">{step.number}</span>
                  <span className="process-line" aria-hidden="true" />
                </div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
