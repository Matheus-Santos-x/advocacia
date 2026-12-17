import React from 'react';
import { MessageCircle } from 'lucide-react';
import { NAV_LINKS, SITE, buildWhatsAppUrl } from '../data/site.js';

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#abertura" className="brand-mark" aria-label={`${SITE.brandPrimary} ${SITE.brandSecondary} — voltar ao topo`}>
          <span className="brand-title">{SITE.brandPrimary}</span>
          <span className="brand-sub">
            {SITE.brandSecondary}
            <span className="brand-sub-city"> · {SITE.city}</span>
          </span>
        </a>

        <nav className="header-nav" aria-label="Navegação principal">
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary btn-sm"
          aria-label="Falar com o escritório pelo WhatsApp"
        >
          <MessageCircle size={17} aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      </div>
    </header>
  );
}
