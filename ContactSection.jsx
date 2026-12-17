import React, { useState } from 'react';
import { MapPin, Phone, Clock, MessageCircle, ExternalLink } from 'lucide-react';
import { CONTACT, SITE, buildWhatsAppUrl } from '../data/site.js';

export function ContactSection({ sectionRef }) {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState(CONTACT.subjects[0]);
  const [notes, setNotes] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const parts = [
      `Olá! Me chamo ${name.trim() || 'um(a) cliente'} e vim pelo site do escritório ${SITE.brandPrimary} ${SITE.brandSecondary}.`,
      `Assunto: ${subject}.`,
    ];
    if (notes.trim()) {
      parts.push(`Detalhes: ${notes.trim()}`);
    }
    const url = buildWhatsAppUrl(parts.join('\n'));
    const opened = window.open(url, '_blank', 'noopener,noreferrer');
    if (!opened) {
      window.location.href = url;
    }
  };

  return (
    <section id="agendamento" ref={sectionRef} className="contact-band">
      <div className="container">
        <div className="contact-grid">
          <div className="reveal-block">
            <span className="eyebrow">{CONTACT.eyebrow}</span>
            <h2 className="section-title">{CONTACT.title}</h2>
            <p className="lead-text text-desktop" style={{ marginTop: 18 }}>
              {CONTACT.body}
            </p>
            <p className="lead-text text-mobile" style={{ marginTop: 14 }}>
              {CONTACT.bodyMobile}
            </p>

            <div className="contact-info-list">
              <div className="contact-info-item">
                <MapPin size={19} aria-hidden="true" />
                <div>
                  <div>{SITE.addressLine1}</div>
                  <div>{SITE.addressLine2}</div>
                </div>
              </div>

              <div className="contact-info-item">
                <Phone size={19} aria-hidden="true" />
                <a href={SITE.phoneHref}>{SITE.phoneDisplay}</a>
              </div>

              <div className="contact-info-item">
                <Clock size={19} aria-hidden="true" />
                <span>{SITE.hours}</span>
              </div>
            </div>

            <div className="contact-info-links">
              <a
                href={SITE.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-outline-btn"
              >
                <ExternalLink size={16} aria-hidden="true" />
                <span>Abrir no Google Maps</span>
              </a>
              <a href={SITE.phoneHref} className="contact-outline-btn">
                <Phone size={16} aria-hidden="true" />
                <span>Ligar para o escritório</span>
              </a>
              {SITE.instagramUrl ? (
                <a
                  href={SITE.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-outline-btn"
                >
                  <span>{SITE.instagramHandle || 'Instagram'}</span>
                </a>
              ) : null}
            </div>
          </div>

          <div className="contact-form-card reveal-block">
            <form className="form-grid" onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="contato-nome">Seu nome</label>
                <input
                  id="contato-nome"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Ex.: Maria Aparecida"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="contato-assunto">Qual é o seu assunto no INSS?</label>
                <select
                  id="contato-assunto"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                >
                  {CONTACT.subjects.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="contato-detalhes">Resumo breve (opcional)</label>
                <textarea
                  id="contato-detalhes"
                  placeholder="Conte rapidamente se já tem pedido negado, perícia ou dúvida sobre aposentadoria."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-accent">
                <MessageCircle size={18} aria-hidden="true" />
                <span>{CONTACT.submitLabel}</span>
              </button>
            </form>

            <p className="form-disclaimer">{CONTACT.disclaimer}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
