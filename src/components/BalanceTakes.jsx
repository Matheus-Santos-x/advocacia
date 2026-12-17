import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { MOTION, buildWhatsAppUrl } from '../data/site.js';

// Cada palavra vira um <span data-w> que o scroll revela saindo do desfoque (App.jsx → applyTakes)
function Words({ text }) {
  const words = text.split(' ');
  return words.map((word, idx) => (
    <React.Fragment key={`${word}-${idx}`}>
      <span className="take-word" data-w="">
        {word}
      </span>
      {idx < words.length - 1 ? ' ' : null}
    </React.Fragment>
  ));
}

function TakeBlock({ side, data, mark }) {
  return (
    <div className={`take-block take-${side}`} data-block={side}>
      <span className="eyebrow take-eyebrow">
        <span className="take-dash" data-w="" aria-hidden="true" />
        <Words text={data.eyebrow} />
      </span>
      <h2 className="take-title">
        <Words text={data.title} />
      </h2>
      <ul className="take-lines">
        {data.lines.map((line) => (
          <li key={line}>
            <span className={`take-mark is-${mark}`} data-w="" aria-hidden="true" />
            <span>
              <Words text={line} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// CENA 2 — TAKES DA BALANÇA: tela presa enquanto a câmera faz close, abre e equilibra
export function BalanceTakes({ sectionRef, stickyRef }) {
  return (
    <section id="planejamento-revisao" ref={sectionRef} className="takes-section" aria-label="Cálculo e revisão">
      <div ref={stickyRef} className="takes-sticky">
        <div className="container takes-layout">
          <TakeBlock side="left" data={MOTION.left} mark="issue" />
          <TakeBlock side="right" data={MOTION.right} mark="fix" />

          <div className="take-final" data-block="final">
            <p className="take-final-text">
              <Words text={MOTION.final} />
            </p>
            <a
              href={buildWhatsAppUrl(MOTION.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary take-cta"
              data-w=""
            >
              <span>{MOTION.ctaLabel}</span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
