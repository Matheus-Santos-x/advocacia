import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDown, ArrowUpRight, MessageCircle } from 'lucide-react';
import {
  CHAPTERS,
  HERO,
  MOBILE_BREAKPOINT,
  MOTION,
  SITE,
  buildWhatsAppUrl,
} from './data/site.js';
import { Header } from './components/Header.jsx';
import { FloatingWhatsApp } from './components/FloatingWhatsApp.jsx';
import { MarqueeStrip } from './components/MarqueeStrip.jsx';
import { ProcessSteps } from './components/ProcessSteps.jsx';
import { FaqSection } from './components/FaqSection.jsx';
import { ContactSection } from './components/ContactSection.jsx';
import { ModelTestPanel } from './components/ModelTestPanel.jsx';
import { BalanceTakes } from './components/BalanceTakes.jsx';
import { LiveBackground } from './components/LiveBackground.jsx';
import { ligarBotoesMagneticos } from './lib/magnetico.js';
import { getSmoothScrollY, snapSmoothScroll, subscribeSmoothScroll } from './lib/smoothScroll.js';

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

// Quebra um título em palavras (uma vez só) para animar cada palavra com o scroll
function splitTitleWords(el) {
  if (el.dataset.split === '1') return Array.from(el.querySelectorAll('.title-word'));
  if (el.children.length) return [];
  const text = el.textContent.trim();
  el.setAttribute('aria-label', text);
  el.textContent = '';
  const words = text.split(/\s+/).map((word, idx, arr) => {
    const span = document.createElement('span');
    span.className = 'title-word';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = word;
    el.appendChild(span);
    if (idx < arr.length - 1) el.appendChild(document.createTextNode(' '));
    return span;
  });
  el.dataset.split = '1';
  return words;
}
const segment = (u, a, b) => clamp01((u - a) / Math.max(0.0001, b - a));

// Linha do tempo dos takes (u = 0 no início da tela presa, 1 no fim)
const TAKES_TIMELINE = {
  leftTitle: [0.0, 0.07], // título do prato da esquerda
  leftPan: [0.06, 0.32], // close na esquerda: letras 3D dos problemas se escrevem e o prato desce
  toRight: [0.34, 0.46], // a câmera desliza até o prato da direita, sem tirar o zoom
  leftFade: [0.34, 0.4], // o título da esquerda sai
  rightTitle: [0.42, 0.5], // título do prato da direita
  rightPan: [0.48, 0.74], // close na direita: letras 3D das soluções se escrevem
  toFinal: [0.76, 0.9], // a câmera abre na balança inteira
  rebalance: [0.8, 0.94], // e só então a balança se mexe e fica em equilíbrio
  finalWrite: [0.86, 0.97], // frase final + botão
};

// Celular: a mesma sequência termina em 86% da tela presa; os 14% finais seguram a vista inteira com
// "Planeje hoje, receba o justo." antes dos cards subirem (a seção é mais alta no celular para compensar)
const TAKES_TIMELINE_MOBILE = Object.fromEntries(
  Object.entries(TAKES_TIMELINE).map(([key, [a, b]]) => [key, [a * 0.86, b * 0.86]])
);

// 0..1 por linha 3D: cada linha começa quando a anterior está na metade
function panLineValues(local, count) {
  const overlap = 1.6;
  const values = [];
  for (let i = 0; i < count; i++) values.push(clamp01((local * (count - 1 + overlap) - i) / overlap));
  return values;
}

// Revela as palavras de um bloco em sequência: cada palavra sai do desfoque, sobe e aparece.
// mode: 'full' (computador: desfoque + subida) · 'lite' (celular: só subida + opacidade, sem filter, que pesa na GPU) · 'none'
function revealWords(entry, local, mode) {
  const { words, cache } = entry;
  const n = words.length;
  const overlap = 2.2;
  for (let i = 0; i < n; i++) {
    // Curva: cada palavra acelera e freia suave (easeOutCubic), sem entrar em velocidade constante
    const raw = clamp01((local * (n + overlap) - i) / overlap);
    const eased = 1 - Math.pow(1 - raw, 3);
    const r = Math.round(eased * 100) / 100;
    if (cache[i] === r) continue;
    cache[i] = r;
    const el = words[i];
    el.style.opacity = r.toFixed(2);
    if (mode === 'none' || r >= 1) {
      el.style.filter = '';
      el.style.transform = '';
    } else if (mode === 'lite') {
      el.style.transform = `translate3d(0, ${((1 - r) * 0.5).toFixed(2)}em, 0)`;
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
  // Começa fechado (igual no HTML pré-renderizado) e abre logo depois se a URL tiver ?modelos
  const [showModelPanel, setShowModelPanel] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('modelos')) setShowModelPanel(true);
  }, []);
  useEffect(() => ligarBotoesMagneticos(), []);
  const [modelStatus, setModelStatus] = useState('Aguardando palco 3D...');
  const [inspectMode, setInspectMode] = useState(false);

  // Palco 3D + Lenis + sincronização pela posição real das seções no DOM
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // A cena 3D (Three.js) carrega em paralelo, depois do texto: a página aparece antes
    let stage = null;
    let disposed = false;

    // Palavras de cada bloco dos takes (lidas uma vez do DOM)
    const takeBlocks = {};
    takesRef.current?.querySelectorAll('[data-block]').forEach((block) => {
      const words = Array.from(block.querySelectorAll('[data-w]'));
      takeBlocks[block.dataset.block] = { el: block, words, cache: new Array(words.length).fill(-1), fade: -1 };
    });
    // O botão "Solicitar análise documental" tem tempo próprio: no celular fica preso no rodapé o tempo todo
    const ctaEl = takesRef.current?.querySelector('[data-cta]');
    const takeCta = ctaEl ? { el: ctaEl, words: [ctaEl], cache: [-1] } : null;

    const setBlockFade = (entry, value) => {
      const v = Math.round(value * 100) / 100;
      if (entry.fade === v) return;
      entry.fade = v;
      entry.el.style.opacity = v.toFixed(2);
      entry.el.style.visibility = v <= 0 ? 'hidden' : '';
    };

    // Posições das seções guardadas: medir o layout a cada quadro (depois de escrever estilos) trava o celular.
    // Só mede de novo no carregamento, resize, fontes e quando a altura da página muda.
    const layout = { valid: false, takesTop: 0, takesH: 0, stickyH: 0, chaptersTop: null };
    const measureLayout = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      const takesEl = takesRef.current;
      const stickyEl = takesStickyRef.current;
      layout.takesTop = takesEl ? takesEl.getBoundingClientRect().top + y : 0;
      layout.takesH = takesEl ? takesEl.offsetHeight : 0;
      layout.stickyH = stickyEl ? stickyEl.offsetHeight : 0;
      layout.chaptersTop = chaptersRef.current ? chaptersRef.current.getBoundingClientRect().top + y : null;
      layout.valid = true;
    };

    // Seguidor da linha do tempo no celular. No celular a pessoa rola com petelecos: um peteleco atravessa
    // centenas de pixels em 0,2 s, e uma animação presa ao scroll roda inteira nesse tempo e para seco
    // (a letra aparece de uma vez, a câmera salta). Aqui a posição usada pelas animações persegue o scroll
    // real com uma mola criticamente amortecida E um teto de velocidade: a sequência toda da balança
    // nunca roda em menos de ~3,4 s, então tudo desliza como no PC com o Lenis.
    const follow = { x: null, v: 0, raf: 0, last: 0 };
    const FOLLOW_OMEGA = 6.5;
    const FOLLOW_MIN_SECONDS = 2.4;
    // Teto de atraso: a balança nunca fica mais que ~28% da tela atrás do scroll real. Sem isto, quem
    // sobe rápido até o topo vê a sequência inteira se desfazendo acelerada depois que a página parou.
    const FOLLOW_MAX_LAG = 0.28;
    const followStep = (now) => {
      follow.raf = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - follow.last) / 1000));
      follow.last = now;
      const h = window.innerHeight || 1;
      const pinSpan = Math.max(1, layout.takesH - layout.stickyH);
      // Depois da saída da balança não precisa seguir (a balança já está coberta pelos cards)
      const maxX = layout.takesTop + pinSpan + h * 0.7;
      const target = Math.min(maxX, window.scrollY || 0);
      if (follow.x === null) follow.x = target;
      const vmax = pinSpan / FOLLOW_MIN_SECONDS;
      let remaining = dt;
      while (remaining > 1e-5) {
        const step = Math.min(remaining, 1 / 60);
        remaining -= step;
        const x0 = follow.x - target;
        const e = Math.exp(-FOLLOW_OMEGA * step);
        const temp = (follow.v + FOLLOW_OMEGA * x0) * step;
        let v = (follow.v - FOLLOW_OMEGA * temp) * e;
        v = Math.max(-vmax, Math.min(vmax, v));
        let nx = target + (x0 + temp) * e;
        const maxMove = vmax * step;
        nx = follow.x + Math.max(-maxMove, Math.min(maxMove, nx - follow.x));
        follow.x = nx;
        follow.v = v;
      }
      const maxLag = h * FOLLOW_MAX_LAG;
      if (target - follow.x > maxLag) follow.x = target - maxLag;
      else if (follow.x - target > maxLag) follow.x = target + maxLag;
      const done = Math.abs(target - follow.x) < 0.5 && Math.abs(follow.v) < 2;
      if (done) {
        follow.x = target;
        follow.v = 0;
      }
      syncStageFromDom(false);
      if (!done) follow.raf = requestAnimationFrame(followStep);
    };
    const kickFollow = () => {
      if (follow.raf) return;
      follow.last = performance.now();
      follow.raf = requestAnimationFrame(followStep);
    };

    const syncStageFromDom = (immediate = false) => {
      // Primeiro TODAS as leituras de layout, depois as escritas: misturar as duas força o navegador
      // a recalcular a página no meio do quadro (no celular isso trava a animação)
      const stageHeight = canvas.clientHeight || 1;
      const realScroll = window.scrollY || window.pageYOffset || 0;
      if (immediate) {
        snapSmoothScroll();
        follow.x = null;
        follow.v = 0;
      }
      const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
      // Celular: a linha do tempo da balança segue o dedo por uma mola com velocidade máxima (followStep).
      // Computador: o Lenis já espalha cada giro da roda; usa o scroll direto.
      const scrollY = isMobile && follow.x !== null ? follow.x : getSmoothScrollY();
      // Com "reduzir movimento" as palavras ainda entram (é a pessoa rolando), só sem desfoque
      const wordMode = reducedMotion || isMobile ? 'lite' : 'full';
      const takesEl = takesRef.current;
      const stickyEl = takesStickyRef.current;
      if (immediate || !layout.valid) measureLayout();
      const chaptersTop = layout.chaptersTop === null ? null : layout.chaptersTop - realScroll;
      const takesH = layout.takesH;
      const stickyH = layout.stickyH;

      if (takesEl && stickyEl) {
        const takesTop = layout.takesTop;
        const pinSpan = Math.max(1, takesH - stickyH);
        const T = isMobile ? TAKES_TIMELINE_MOBILE : TAKES_TIMELINE;

        let progress;
        let u = 0;
        const pinEnd = takesTop + pinSpan;
        if (scrollY > pinEnd) {
          // Saída: a seção soltou e os cards sobem; a câmera desce até olhar a balança de baixo
          u = 1;
          progress = 3 + segment(scrollY, pinEnd, pinEnd + stageHeight * 0.55);
        } else if (scrollY < takesTop) {
          // Saindo da abertura: a câmera mergulha até o prato da esquerda (take 1)
          progress = segment(scrollY, takesTop * 0.12, takesTop);
        } else {
          u = clamp01((scrollY - takesTop) / pinSpan);
          progress = 1 + segment(u, T.toRight[0], T.toRight[1]) + segment(u, T.toFinal[0], T.toFinal[1]);
        }
        const leftPan = panLineValues(segment(u, T.leftPan[0], T.leftPan[1]), MOTION.left.pan.length);
        const rightPan = panLineValues(segment(u, T.rightPan[0], T.rightPan[1]), MOTION.right.pan.length);
        const avg = (vals) => vals.reduce((sum, v) => sum + v, 0) / Math.max(1, vals.length);
        if (stage) {
          stage.setProgress(progress, { immediate });
          stage.setPanTextReveal('left', leftPan);
          stage.setPanTextReveal('right', rightPan);
          // Os problemas pesam o prato da esquerda; o equilíbrio vem quando a câmera abre
          const settle = segment(u, T.rebalance[0], T.rebalance[1]);
          stage.setTiltBias(MOTION.left.weightDeg * avg(leftPan) * (1 - settle));
        }

        if (takeBlocks.left) {
          revealWords(takeBlocks.left, segment(u, T.leftTitle[0], T.leftTitle[1]), wordMode);
          setBlockFade(takeBlocks.left, 1 - segment(u, T.leftFade[0], T.leftFade[1]));
        }
        if (takeBlocks.right) {
          revealWords(takeBlocks.right, segment(u, T.rightTitle[0], T.rightTitle[1]), wordMode);
        }
        if (takeBlocks.final) {
          revealWords(takeBlocks.final, segment(u, T.finalWrite[0], T.finalWrite[1]), wordMode);
        }
        if (takeCta) {
          // Celular: o botão chega junto com a tela presa e fica parado no rodapé até a seção subir.
          // Computador: aparece no fim, junto com a frase final.
          const ctaShow = isMobile
            ? segment(scrollY, takesTop - stageHeight * 0.14, takesTop - stageHeight * 0.02)
            : segment(u, T.finalWrite[0] + 0.05, T.finalWrite[1]);
          revealWords(takeCta, ctaShow, isMobile ? 'none' : wordMode);
        }
        // Na saída, os textos da seção somem antes de cruzar a balança
        // Some rápido e pelo scroll REAL: nada meio transparente subindo por baixo do cabeçalho
        const exitFade = 1 - segment(realScroll, pinEnd - stageHeight * 0.04, pinEnd + stageHeight * 0.1);
        // A frase final e o botão ficam no pé da tela: no celular só somem depois que os cards já subiram um pouco
        const finalFade = isMobile
          ? 1 - segment(realScroll, pinEnd + stageHeight * 0.14, pinEnd + stageHeight * 0.24)
          : exitFade;
        if (takeBlocks.final) setBlockFade(takeBlocks.final, finalFade);
        if (takeBlocks.right) setBlockFade(takeBlocks.right, exitFade);
      }

      // A balança fica atrás dos cards de atuação: some enquanto eles sobem por cima dela
      if (chaptersTop !== null && stage) {
        const vis = (chaptersTop - stageHeight * 0.06) / Math.max(1, stageHeight * 0.3);
        stage.setSectionVisibility(vis);
      }
    };

    syncStageScrollRef.current = () => {
      syncStageFromDom(false);
      ScrollTrigger.refresh();
    };

    // Regra 02: sincroniza no carregamento sem amortecimento (zero pulo no 1º scroll!)
    syncStageFromDom(true);

    import('./scene/LegalStageScene.js').then(({ LegalStageScene }) => {
      if (disposed) return;
      stage = new LegalStageScene(canvas, {
        onStatusChange: (msg) => setModelStatus(msg),
      });
      stage.setPanTexts({ left: MOTION.left.pan, right: MOTION.right.pan });
      stageRef.current = stage;
      // Para conferir a cena pelo console quando o site é aberto com ?modelos
      if (new URLSearchParams(window.location.search).has('modelos')) window.__stage = stage;
      syncStageFromDom(true);
    });

    // ?diag no link: mostra quadros por segundo, nível de qualidade e se o aparelho pede "reduzir movimento"
    let diagTimer = 0;
    let diagEl = null;
    if (new URLSearchParams(window.location.search).has('diag')) {
      diagEl = document.createElement('div');
      diagEl.setAttribute('aria-hidden', 'true');
      diagEl.style.cssText =
        'position:fixed;left:8px;top:calc(env(safe-area-inset-top,0px) + 70px);z-index:99;padding:6px 9px;border-radius:8px;' +
        'background:rgba(20,23,26,.82);color:#fff;font:600 11px/1.35 system-ui,sans-serif;pointer-events:none;white-space:pre';
      document.body.appendChild(diagEl);
      diagTimer = window.setInterval(() => {
        const fps = stage?.perf?.fps || '…';
        const q = stage ? stage.qualityLevel : '…';
        diagEl.textContent =
          `FPS ${fps} · qualidade ${q}/3\n` +
          `reduzir movimento: ${reducedMotion ? 'LIGADO' : 'desligado'}\n` +
          `tela ${window.innerWidth}×${window.innerHeight} · dpr ${window.devicePixelRatio}`;
      }, 500);
    }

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
      });

      onTicker = (time) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(onTicker);
      gsap.ticker.lagSmoothing(0);
    }

    // Toda atualização dos takes passa pelo scroll suavizado (um quadro por vez, nunca dentro do evento)
    const unsubscribeSmooth = subscribeSmoothScroll(() => {
      if (window.innerWidth < MOBILE_BREAKPOINT) {
        if (!layout.valid) measureLayout();
        kickFollow();
      } else {
        syncStageFromDom(false);
      }
    });
    // No celular a barra do navegador some e volta durante a rolagem e dispara "resize" só de altura.
    // Isso não muda o layout (seções em svh/lvh): não pode dar tranco na câmera nem recalcular o GSAP.
    let lastResizeW = window.innerWidth;
    const onResize = () => {
      const w = window.innerWidth;
      const widthChanged = w !== lastResizeW;
      lastResizeW = w;
      if (!widthChanged && w < MOBILE_BREAKPOINT) {
        syncStageFromDom(false);
        return;
      }
      syncStageFromDom(true);
      ScrollTrigger.refresh();
    };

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
        measureLayout();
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

    // Suaviza cliques em links âncora internos (#atuacao, #como-funciona, etc.)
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
      window.clearInterval(diagTimer);
      diagEl?.remove();
      document.removeEventListener('click', handleAnchorClick);
      unsubscribeSmooth();
      if (follow.raf) cancelAnimationFrame(follow.raf);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(resizeDebounceId);
      ro.disconnect();
      if (onTicker) gsap.ticker.remove(onTicker);
      lenis?.destroy?.();
      disposed = true;
      stage?.dispose();
      stageRef.current = null;
    };
  }, []);

  // Animações GSAP (com gsap.context + cleanup para React StrictMode e Regra 02 lagSmoothing)
  useEffect(() => {
    // "Reduzir movimento" (muitos Android ligam sozinho na economia de bateria): as entradas ligadas ao
    // scroll continuam (é a pessoa rolando); só a entrada automática do título e os desfoques saem.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!rootRef.current) return undefined;

    let raf1 = 0;
    let raf2 = 0;
    let safetyTimer = 0;
    // Celular: mesmos movimentos, mas sem filter: blur (pesa na GPU de celular e deixa o scroll duro)
    const lite = reducedMotion || window.innerWidth < MOBILE_BREAKPOINT;
    const soft = (px) => (lite ? {} : { filter: `blur(${px}px)` });

    const ctx = gsap.context(() => {
      const words = reducedMotion ? null : rootRef.current?.querySelectorAll('.hero-word');
      if (words?.length) {
        // Estado inicial síncrono evita flicker de 2 frames antes da entrada
        gsap.set(words, { opacity: 0, y: 12, filter: 'blur(4px)' });
      }
      // A partir daqui o GSAP controla o título: a classe js-anim (index.html) já pode sair
      window.__appReady = true;
      document.documentElement.classList.remove('js-anim');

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
          { opacity: 0, y: 26, ...soft(6) },
          {
            opacity: 1,
            y: 0,
            ...soft(0),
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

      // Títulos das seções: cada palavra sai do desfoque conforme a pessoa rola (ligado ao scroll)
      gsap.utils.toArray('.section-title, .chapter-title').forEach((title) => {
        const words = splitTitleWords(title);
        if (!words.length) return;
        gsap.fromTo(
          words,
          { opacity: 0.12, yPercent: 45, ...soft(6) },
          {
            opacity: 1,
            yPercent: 0,
            ...soft(0),
            stagger: 0.08,
            ease: 'none',
            scrollTrigger: { trigger: title, start: 'top 92%', end: 'top 58%', scrub: 0.6 },
          }
        );
      });

      // Listas entram uma por uma, da esquerda (perguntas, contatos, itens dos cards)
      gsap.utils.toArray('.faq-list, .contact-info-list, .chapter-list').forEach((list) => {
        gsap.fromTo(
          list.children,
          { opacity: 0, x: -18 },
          {
            opacity: 1,
            x: 0,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: list, start: 'top 88%', once: true },
          }
        );
      });

      // Sem mouse (celular): a luz da borda dos cards percorre o card sozinha conforme a pessoa rola
      if (window.matchMedia('(hover: none)').matches) {
        gsap.utils.toArray('.glow-card').forEach((card) => {
          gsap.fromTo(
            card,
            { '--mx': '12%', '--my': '0%' },
            {
              '--mx': '88%',
              '--my': '100%',
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                end: 'bottom 30%',
                scrub: 0.5,
                toggleClass: 'is-glow-active',
              },
            }
          );
        });
      }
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

      {/* Fundo vivo editorial: fixo atrás da balança e do conteúdo */}
      <LiveBackground />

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
                {HERO.titleLines.map((line, lineIdx) => {
                  const words = line.split(' ');
                  return (
                    <React.Fragment key={line}>
                    {/* espaço entre as linhas: os robôs leem "INSS, explicado" e não "INSS,explicado" */}
                    {lineIdx > 0 ? ' ' : null}
                    <span className="hero-title-line" aria-hidden="true">
                      {words.map((word, idx) => (
                        <React.Fragment key={`${line}-${idx}`}>
                          <span className="hero-word">{word}</span>
                          {idx < words.length - 1 ? ' ' : null}
                        </React.Fragment>
                      ))}
                    </span>
                    </React.Fragment>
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

        {/* CENA 5 — COMO FUNCIONA (galeria que anda para o lado com o scroll) */}
        <ProcessSteps />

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
