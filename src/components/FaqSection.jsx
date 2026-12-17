import React, { useState } from 'react';
import { Plus, MessageCircle } from 'lucide-react';
import { FAQ, buildWhatsAppUrl } from '../data/site.js';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const handleToggle = (index) => {
    setOpenIndex((prev) => (prev === index ? -1 : index));
  };

  return (
    <section id="duvidas" className="editorial-band">
      <div className="container">
        <div className="faq-grid">
          <div className="reveal-block">
            <span className="eyebrow">{FAQ.eyebrow}</span>
            <h2 className="section-title">{FAQ.title}</h2>
            <p className="lead-text" style={{ marginTop: 18 }}>
              Separe suas dúvidas principais — nosso atendimento começa sempre com clareza sobre documentos e etapas.
            </p>
          </div>

          <div className="reveal-block">
            <div className="faq-list">
              {FAQ.items.map((item, idx) => {
                const isOpen = openIndex === idx;
                const triggerId = `faq-trigger-${idx}`;
                const panelId = `faq-panel-${idx}`;
                return (
                  <div key={item.question} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                    <button
                      id={triggerId}
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => handleToggle(idx)}
                    >
                      <span>{item.question}</span>
                      <Plus size={19} className="faq-icon" aria-hidden="true" />
                    </button>
                    <div
                      id={panelId}
                      className="faq-panel"
                      role="region"
                      aria-labelledby={triggerId}
                      aria-hidden={!isOpen}
                    >
                      <div className="faq-panel-inner">
                        <p className="faq-answer">{item.answer}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="faq-after-cta">
              <p>Ainda ficou com alguma dúvida sobre o seu benefício?</p>
              <a
                href={buildWhatsAppUrl(FAQ.ctaMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <MessageCircle size={17} aria-hidden="true" />
                <span>{FAQ.ctaLabel}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
