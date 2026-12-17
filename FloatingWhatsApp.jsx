import React from 'react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/site.js';

export function FloatingWhatsApp({ hidden }) {
  return (
    <div className={`floating-cta ${hidden ? 'is-hidden' : ''}`}>
      <a
        href={buildWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-accent"
        aria-label="Iniciar conversa pelo WhatsApp"
        tabIndex={hidden ? -1 : 0}
      >
        <MessageCircle size={18} aria-hidden="true" />
        <span>Falar no WhatsApp</span>
      </a>
    </div>
  );
}
