import React from 'react';
import { MapPin, Phone, ExternalLink } from 'lucide-react';
import { ABOUT, SITE } from '../data/site.js';

export function OfficeSection() {
  return (
    <section id="escritorio" className="editorial-band">
      <div className="container">
        <div className="about-grid">
          <div className="office-frame reveal-slide-photo">
            {SITE.officePhoto ? (
              <figure className="office-photo-figure">
                <img
                  src={SITE.officePhoto}
                  alt={SITE.officePhotoAlt}
                  className="office-photo"
                  loading="lazy"
                  decoding="async"
                />
                <figcaption className="office-photo-caption">
                  <span>{SITE.addressLine1}</span>
                  <span>{SITE.city}</span>
                </figcaption>
              </figure>
            ) : (
              <div className="office-monogram" aria-hidden="true">
                AO
              </div>
            )}

            <div className="office-lawyer">
              <p className="office-lawyer-name">{SITE.leadLawyer.name}</p>
              <p className="office-lawyer-oab">{SITE.leadLawyer.oab}</p>
              <p className="office-lawyer-role">
                {SITE.legalName} · CNPJ {SITE.cnpj}
              </p>

              <div className="office-team-chips" aria-label="Equipe do escritório">
                {SITE.team
                  .filter((member) => member.name !== 'André Takashi Ono')
                  .map((member) => (
                    <span key={member.name} className="office-team-chip">
                      {member.oab ? `${member.name} · ${member.oab}` : member.name}
                    </span>
                  ))}
              </div>
            </div>

            <div className="office-address-box">
              <div className="office-address-row">
                <MapPin size={16} aria-hidden="true" />
                <span>
                  {SITE.addressLine1} · {SITE.addressLine2}
                </span>
              </div>
              <div className="office-address-row">
                <Phone size={16} aria-hidden="true" />
                <a href={SITE.phoneHref}>{SITE.phoneDisplay}</a>
              </div>
              <div style={{ marginTop: 10 }}>
                <a
                  href={SITE.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-sm"
                >
                  <ExternalLink size={15} aria-hidden="true" />
                  <span>Ver localização no Google Maps</span>
                </a>
              </div>
            </div>
          </div>

          <div className="reveal-block">
            <span className="eyebrow">{ABOUT.eyebrow}</span>
            <h2 className="section-title">{ABOUT.title}</h2>
            <p className="lead-text text-desktop" style={{ marginTop: 18 }}>
              {ABOUT.body}
            </p>
            <p className="lead-text text-mobile" style={{ marginTop: 14 }}>
              {ABOUT.bodyMobile}
            </p>

            <div className="pillars-grid">
              {ABOUT.pillars.map((pillar) => (
                <article key={pillar.title} className="pillar-card">
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
