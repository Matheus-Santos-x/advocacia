import React, { useEffect, useRef } from 'react';
import { MessageCircle } from 'lucide-react';
import { NAV_LINKS, SITE, buildWhatsAppUrl } from '../data/site.js';
import { useHeaderQueSome } from '../lib/headerQueSome.js';

export function Header() {
  // Fio de progresso da leitura no pé do cabeçalho (só transform: não mexe no layout)
  const progressRef = useRef(null);
  const headerRef = useRef(null);
  useHeaderQueSome(headerRef);
  useEffect(() => {
    const el = progressRef.current;
    if (!el) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${p.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <header className="site-header" ref={headerRef}>
      <div className="header-inner">
        <span ref={progressRef} className="read-progress" aria-hidden="true" />
        <a href="#abertura" className="brand-mark" title="Voltar ao topo">
          <span className="brand-title">{SITE.brandPrimary}</span>{' '}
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
