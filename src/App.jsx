import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDown, ArrowUpRight, MessageCircle } from 'lucide-react';
import {
  CHAPTERS,
  HERO,
  MOBILE_BREAKPOINT,
  PROCESS,
  SITE,
  buildWhatsAppUrl,
} from './data/site.js';
import { LegalStageScene } from './scene/LegalStageScene.js';
import { Header } from './components/Header.jsx';
import { FloatingWhatsApp } from './components/FloatingWhatsApp.jsx';
import { MarqueeStrip } from './components/MarqueeStrip.jsx';
import { OfficeSection } from './components/OfficeSection.jsx';
import { FaqSection } from './components/FaqSection.jsx';
import { ContactSection } from './components/ContactSection.jsx';
import { ModelTestPanel } from './components/ModelTestPanel.jsx';
import { BalanceTakes } from './components/BalanceTakes.jsx';

gsap.registerPlugin(ScrollTrigger);

function updateCardGlow(event) {
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  const point = event.touches ? event.touches[0] : event;
  if (!point) return;
  const x = point.clientX - rect.left;
  const y = point.clientY - rect.top;
  card.style.setProperty('--mx', `${x}px`);
  card.style.setProperty('--my', `${y}px`);
  card.classList.add('is-glow-active');
}

function clearCardGlow(event) {
  event.currentTarget.classList.remove('is-glow-active');
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const segment = (u, a, b) => clamp01((u - a) / Math.max(0.0001, b - a));

// Linha do tempo dos takes (u = 0 no início da tela presa, 1 no fim)
const TAKES_TIMELINE = {
  leftWrite: [0.03, 0.34], // take 1: textos da esquerda se escrevendo
  zoomOut: [0.36, 0.5], // a câmera abre e mostra a balança inteira
  leftFadeMobile: [0.36, 0.44], // no celular o texto da esquerda sai para dar lugar ao da direita
  rightWrite: [0.53, 0.8], // take 2: textos da direita se escrevendo
  balance: [0.82, 0.94], // a balança se equilibra
  finalWrite: [0.84, 0.95], // frase final + botão
};

// Revela as palavras de um bloco em sequência: cada palavra sai do desfoque, sobe e aparece
function revealWords(entry, local, reducedMotion) {
  const { words, cache } = entry;
  const n = words.length;
  const overlap = 2.2;
  for (let i = 0; i < n; i++) {
    const raw = clamp01((local * (n + overlap) - i) / overlap);
    const r = Math.round(raw * 100) / 100;
    if (cache[i] === r) continue;
    cache[i] = r;
    const el = words[i];
    el.style.opacity = r.toFixed(2);
    if (reducedMotion || r >= 1) {
      el.style.filter = '';
      el.style.transform = '';
    } else {
      el.style.filter = `blur(${((1 - r) * 10).toFixed(1)}px)`;
      el.style.transform = `translate3d(0, ${((1 - r) * 0.4).toFixed(2)}em, 0)`;
    }
  }
}

export default function App() {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const heroRef = useRef(null);
  const takesRef = useRef(null);
  const takesStickyRef = useRef(null);
  const chaptersRef = useRef(null);
  const contactRef = useRef(null);
  const syncStageScrollRef = useRef(() => {});

  const [hideFloatingCta, setHideFloatingCta] = useState(true);
  const [hideBottomBlur, setHideBottomBlur] = useState(false);

  // Regra 01 & 02: painel de teste só aparece com ?modelos na URL (nunca para visitantes)
  const [showModelPanel, setShowModelPanel] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.has('modelos');
  });
  const [modelStatus, setModelStatus] = useState('Aguardando palco 3D...');
  const [inspectMode, setInspectMode] = useState(false);

  // Palco 3D + Lenis + sincronização pela posição real das seções no DOM
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stage = new LegalStageScene(canvas, {
      onStatusChange: (msg) => setModelStatus(msg),
    });
    stageRef.current = stage;
    // Para conferir a cena pelo console quando o site é aberto com ?modelos
    if (new URLSearchParams(window.location.search).has('modelos')) window.__stage = stage;

    // Palavras de cada bloco dos takes (lidas uma vez do DOM)
    const takeBlocks = {};
    takesRef.current?.querySelectorAll('[data-block]').forEach((block) => {
      const words = Array.from(block.querySelectorAll('[data-w]'));
      takeBlocks[block.dataset.block] = { el: block, words, cache: new Array(words.length).fill(-1), fade: -1 };
    });

    const setBlockFade = (entry, value) => {
      const v = Math.round(value * 100) / 100;
      if (entry.fade === v) return;
      entry.fade = v;
      entry.el.style.opacity = v.toFixed(2);
      entry.el.style.visibility = v <= 0 ? 'hidden' : '';
    };

    const syncStageFromDom = (immediate = false) => {
      const stageHeight = canvas.clientHeight || 1;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
      const takesEl = takesRef.current;
      const stickyEl = takesStickyRef.current;

      if (takesEl && stickyEl) {
        const takesTop = takesEl.getBoundingClientRect().top + scrollY;
        const pinSpan = Math.max(1, takesEl.offsetHeight - stickyEl.offsetHeight);
        const T = TAKES_TIMELINE;

        let progress;
        let u = 0;
        if (scrollY < takesTop) {
          // Saindo da abertura: a câmera mergulha até o prato da esquerda (take 1)
          progress = segment(scrollY, takesTop * 0.12, takesTop);
        } else {
          u = clamp01((scrollY - takesTop) / pinSpan);
          progress = 1 + segment(u, T.zoomOut[0], T.zoomOut[1]) + segment(u, T.balance[0], T.balance[1]);
        }
        stage.setProgress(progress, { immediate });

        if (takeBlocks.left) {
          revealWords(takeBlocks.left, segment(u, T.leftWrite[0], T.leftWrite[1]), reducedMotion);
          setBlockFade(takeBlocks.left, isMobile ? 1 - segment(u, T.leftFadeMobile[0], T.leftFadeMobile[1]) : 1);
        }
        if (takeBlocks.right) {
          revealWords(takeBlocks.right, segment(u, T.rightWrite[0], T.rightWrite[1]), reducedMotion);
        }
        if (takeBlocks.final) {
          revealWords(takeBlocks.final, segment(u, T.finalWrite[0], T.finalWrite[1]), reducedMotion);
        }
      }

      // A balança fica atrás dos cards de atuação: some enquanto eles sobem por cima dela
      if (chaptersRef.current) {
        const top = chaptersRef.current.getBoundingClientRect().top;
        const vis = (top - stageHeight * 0.06) / Math.max(1, stageHeight * 0.3);
        stage.setSectionVisibility(vis);
      }
    };

    syncStageScrollRef.current = () => {
      syncStageFromDom(false);
      ScrollTrigger.refresh();
    };

    // Regra 02: sincroniza no carregamento sem amortecimento (zero pulo no 1º scroll!)
    syncStageFromDom(true);

    let lenis = null;
    let onTicker = null;

    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        syncTouch: false, // Regra 02: toque nativo no celular, sem "rolagem de sabão"
      });

      lenis.on('scroll', () => {
        ScrollTrigger.update();
        syncStageFromDom(false);
      });

      onTicker = (time) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(onTicker);
      gsap.ticker.lagSmoothing(0);
    }

    const onNativeScroll = () => syncStageFromDom(false);
    const onResize = () => {
      syncStageFromDom(true);
      ScrollTrigger.refresh();
    };

    if (!lenis) {
      window.addEventListener('scroll', onNativeScroll, { passive: true });
    }
    window.addEventListener('resize', onResize);

    // Recalcula pontos com debounce apenas quando a altura real do documento mudar (ex.: FAQ)
    let lastObservedHeight = rootRef.current?.offsetHeight || 0;
    let resizeDebounceId = 0;
    const ro = new ResizeObserver((entries) => {
      const nextH = entries[0]?.contentRect?.height || 0;
      if (Math.abs(nextH - lastObservedHeight) < 2) return;
      lastObservedHeight = nextH;
      window.clearTimeout(resizeDebounceId);
      resizeDebounceId = window.setTimeout(() => {
        syncStageFromDom(false);
        ScrollTrigger.refresh();
      }, 150);
    });
    if (rootRef.current) {
      ro.observe(rootRef.current);
    }

    // Refresh após fontes carregarem
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        syncStageFromDom(true);
        ScrollTrigger.refresh();
      });
    }

    // Suaviza cliques em links âncora internos (#atuacao, #escritorio, etc.)
    const handleAnchorClick = (event) => {
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -64 });
      } else {
        target.scrollIntoView({ behavior: 'auto' });
      }
    };
    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      if (!lenis) {
        window.removeEventListener('scroll', onNativeScroll);
      }
      window.removeEventListener('resize', onResize);
      window.clearTimeout(resizeDebounceId);
      ro.disconnect();
      if (onTicker) gsap.ticker.remove(onTicker);
      lenis?.destroy?.();
      stage.dispose();
      stageRef.current = null;
    };
  }, []);

  // Animações GSAP (com gsap.context + cleanup para React StrictMode e Regra 02 lagSmoothing)
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !rootRef.current) return undefined;

    let raf1 = 0;
    let raf2 = 0;
    let safetyTimer = 0;

    const ctx = gsap.context(() => {
      const words = rootRef.current?.querySelectorAll('.hero-word');
      if (words?.length) {
        // Estado inicial síncrono evita flicker de 2 frames antes da entrada
        gsap.set(words, { opacity: 0, y: 12, filter: 'blur(4px)' });
      }

      // Regra 02 (Erro 9): entrada do título após 2 rAF + lagSmoothing(250, 33) durante entrada
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          ctx.add(() => {
            gsap.ticker.lagSmoothing(250, 33);
            const restoreLag = () => gsap.ticker.lagSmoothing(0);
            safetyTimer = window.setTimeout(restoreLag, 3000);

            if (words?.length) {
              gsap.to(words, {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                duration: 0.48,
                stagger: 0.04,
                ease: 'power3.out',
                clearProps: 'filter,transform',
                onComplete: () => {
                  window.clearTimeout(safetyTimer);
                  restoreLag();
                },
              });
            } else {
              restoreLag();
            }
          });
        });
      });

      // E4: blocos editoriais entrando saindo de um leve blur
      gsap.utils.toArray('.reveal-block').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 26, filter: 'blur(6px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'filter,transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // Cena 4: foto do escritório entrando da esquerda para a direita com leve blur
      gsap.utils.toArray('.reveal-slide-photo').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, x: -34, filter: 'blur(7px)' },
          {
            opacity: 1,
            x: 0,
            filter: 'blur(0px)',
            duration: 0.82,
            ease: 'power3.out',
            clearProps: 'filter,transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });
    }, rootRef);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(safetyTimer);
      gsap.ticker.lagSmoothing(0);
      ctx.revert();
    };
  }, []);

  // Regra 02: botão flutuante some no Hero e no Agendamento; blur E2 some no rodapé/contato
  useEffect(() => {
    const heroEl = heroRef.current;
    const contactEl = contactRef.current;
    const takesEl = takesRef.current;
    if (!heroEl || !contactEl) return undefined;

    let heroVisible = true;
    let contactVisible = false;
    let takesPinned = false;

    const updateFlags = () => {
      // Nos takes da balança a tela fica limpa: sem botão flutuante e sem desfoque no pé
      setHideFloatingCta(heroVisible || contactVisible || takesPinned);
      setHideBottomBlur(heroVisible || contactVisible || takesPinned);
    };

    const takesObserver = takesEl
      ? new IntersectionObserver(
          (entries) => {
            takesPinned = entries[0]?.isIntersecting || false;
            updateFlags();
          },
          // Só conta quando a seção cobre a faixa do meio da tela
          { rootMargin: '-45% 0px -45% 0px' }
        )
      : null;
    if (takesEl) takesObserver.observe(takesEl);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === heroEl) heroVisible = entry.isIntersecting;
          if (entry.target === contactEl) contactVisible = entry.isIntersecting;
        }
        updateFlags();
      },
      { threshold: 0.18 }
    );

    observer.observe(heroEl);
    observer.observe(contactEl);
    return () => {
      observer.disconnect();
      takesObserver?.disconnect();
    };
  }, []);

  const handleToggleInspect = () => {
    const next = !inspectMode;
    setInspectMode(next);
    stageRef.current?.setInspectMode(next);
  };

  const handleUploadModel = (file) => {
    stageRef.current?.loadModelFromFile(file);
  };

  return (
    <div ref={rootRef}>
      <a href="#conteudo-principal" className="skip-link">
        Pular para o conteúdo principal
      </a>

      {/* Palco 3D fixo com height: 100lvh (Regra 02) */}
      <canvas ref={canvasRef} className="stage-canvas" aria-hidden="true" />

      <Header />

      <main id="conteudo-principal" className="page-main">
        {/* CENA 1 — ABERTURA (Hero com escrita em fade à esquerda + Balança 3D viva à direita) */}
        <section id="abertura" ref={heroRef} className="hero-section">
          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="eyebrow">{HERO.eyebrow}</span>

              <h1 className="display-title hero-title" aria-label={HERO.titleLines.join(' ')}>
                {HERO.titleLines.map((line) => {
                  const words = line.split(' ');
                  return (
                    <span key={line} className="hero-title-line" aria-hidden="true">
                      {words.map((word, idx) => (
                        <React.Fragment key={`${line}-${idx}`}>
                          <span className="hero-word">{word}</span>
                          {idx < words.length - 1 ? ' ' : null}
                        </React.Fragment>
                      ))}
                    </span>
                  );
                })}
              </h1>

              <p className="lead-text hero-body text-desktop">{HERO.body}</p>
              <p className="lead-text hero-body text-mobile">{HERO.bodyMobile}</p>

              <div className="hero-actions">
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-accent"
                >
                  <MessageCircle size={18} aria-hidden="true" />
                  <span>{HERO.primaryCta}</span>
                </a>
                <a href="#atuacao" className="btn btn-ghost">
                  <span>{HERO.secondaryCta}</span>
                  <ArrowDown size={16} aria-hidden="true" />
                </a>
              </div>

              <div className="hero-meta">
                {HERO.metaItems.map((item) => (
                  <span key={item.label}>
                    <strong>{item.label}:</strong> {item.value}
                  </span>
                ))}
              </div>
            </div>

            <div className="hero-stage-spacer" aria-hidden="true" />
          </div>
        </section>

        {/* CENA 2 — TAKES DA BALANÇA (close no prato da esquerda → balança inteira → equilíbrio) */}
        <BalanceTakes sectionRef={takesRef} stickyRef={takesStickyRef} />

        {/* CENA 3 — CARDS DE ATUAÇÃO: sobem por cima da balança e ela some atrás deles */}
        <div id="atuacao" ref={chaptersRef} className="chapters-wrapper">
          <div className="container chapters-grid">
            {CHAPTERS.map((chapter) => (
              <section key={chapter.id} id={chapter.id} className="chapter-section">
                <article
                  className="glow-card reveal-block"
                  onMouseMove={updateCardGlow}
                  onMouseLeave={clearCardGlow}
                  onTouchMove={updateCardGlow}
                  onTouchEnd={clearCardGlow}
                >
                  <div className="chapter-head">
                    <span className="eyebrow">{chapter.kicker}</span>
                    <span className="chapter-num">{chapter.number}</span>
                  </div>

                  <h2 className="chapter-title">{chapter.title}</h2>

                  <p className="chapter-body text-desktop">{chapter.body}</p>
                  <p className="chapter-body text-mobile">{chapter.bodyMobile}</p>

                  <ul className="chapter-list">
                    {chapter.highlights.map((item) => (
                      <li key={item}>
                        <span className="chapter-dot" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="chapter-cta">
                    <a
                      href={buildWhatsAppUrl(chapter.whatsappMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                    >
                      <span>{chapter.ctaLabel}</span>
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              </section>
            ))}
          </div>
        </div>

        {/* CENA 4 — FAIXA DESLIZANTE (E10) */}
        <MarqueeStrip />

        {/* CENA 4 — FOTO REAL DO ESCRITÓRIO (QUEM SOMOS & ONDE ESTAMOS) */}
        <OfficeSection />

        {/* CENA 5 — COMO FUNCIONA (4 PASSOS CLAROS) */}
        <section id="como-funciona" className="editorial-band is-surface">
          <div className="container">
            <div className="section-header-narrow reveal-block">
              <span className="eyebrow">{PROCESS.eyebrow}</span>
              <h2 className="section-title">{PROCESS.title}</h2>
              <p className="lead-text" style={{ marginTop: 16 }}>
                {PROCESS.body}
              </p>
            </div>

            <div className="steps-grid">
              {PROCESS.steps.map((step) => (
                <article key={step.number} className="step-card reveal-block">
                  <span className="step-num">{step.number}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CENA 6 — DÚVIDAS FREQUENTES (FAQ E37 + CTA WHATSAPP LOGO ABAIXO) */}
        <FaqSection />

        {/* CENA 7 — AGENDAMENTO WHATSAPP */}
        <ContactSection sectionRef={contactRef} />
      </main>

      {/* RODAPÉ SIMPLES (Regra 02: sem nome gigante da empresa) */}
      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <span className="footer-strong">
              {SITE.brandPrimary} {SITE.brandSecondary}
            </span>{' '}
            · {SITE.legalName} · CNPJ {SITE.cnpj}
          </div>
          <div>
            {SITE.leadLawyer.oab} · {SITE.addressLine1}, {SITE.city}
          </div>
        </div>
        {SITE.conceptNotice ? (
          <div className="container footer-concept-note">{SITE.conceptNotice}</div>
        ) : null}
      </footer>

      {/* Efeito E2 — Desfoque gradual sutil no pé da tela */}
      <div className={`bottom-edge-blur ${hideBottomBlur ? 'is-hidden' : ''}`} aria-hidden="true" />

      {/* Botão flutuante de WhatsApp (some no Hero e no Agendamento) */}
      <FloatingWhatsApp hidden={hideFloatingCta} />

      {/* Painel de testes 3D — visível APENAS com ?modelos na URL */}
      {showModelPanel ? (
        <ModelTestPanel
          status={modelStatus}
          inspectMode={inspectMode}
          onToggleInspect={handleToggleInspect}
          onUploadFile={handleUploadModel}
          onClose={() => {
            if (inspectMode) handleToggleInspect();
            setShowModelPanel(false);
          }}
        />
      ) : null}
    </div>
  );
}
