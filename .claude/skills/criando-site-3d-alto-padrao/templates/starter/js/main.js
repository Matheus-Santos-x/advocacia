/* =====================================================================
   main.js: rolagem (Lenis) + animações (GSAP ScrollTrigger) + efeitos
   O 3D fica em js/stage.js (módulo separado, carrega depois).
   ===================================================================== */
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HAS_GSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
document.documentElement.classList.toggle('reduced', REDUCED);

/* -------- História: uma linha por cena (cor de fundo, cor do texto, destaque) -------- */
const SCENES = [
  { bg: '#d50f25', ink: '#ffffff', accent: '#ffd21f' },
  { bg: '#f7f3ec', ink: '#2a1410', accent: '#d50f25' },
  { bg: '#f6c21c', ink: '#9b0f1c', accent: '#9b0f1c' },
  { bg: '#2a1410', ink: '#ffffff', accent: '#f6c21c' },
];

/* -------- E15: header que some ao descer e volta ao subir (não depende do GSAP) -------- */
(() => {
  const header = document.querySelector('.site-header');
  let last = scrollY;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('is-solid', y > 40);
    header.classList.toggle('is-hidden', y > last + 2 && y > 180);
    if (y < last - 2) header.classList.remove('is-hidden');
    last = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* -------- E1: brilho que segue o mouse/dedo (não depende do GSAP) -------- */
(() => {
  let active = null;
  addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.glow-card');
    if (active && active !== card) active.style.setProperty('--o', 0);
    active = card;
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
    card.style.setProperty('--o', 1);
  }, { passive: true });
  document.addEventListener('pointerleave', () => active?.style.setProperty('--o', 0));
})();

/* Sem GSAP (CDN bloqueado): a página fica completa e estática.
   Com "reduzir movimento" NÃO desligue a história: muitos Android ligam isso na economia de bateria.
   Corte só o que anda sozinho (entrada do título, blur); o que segue o scroll continua. */
if (!HAS_GSAP) {
  document.querySelector('.story')?.classList.add('story--static');
} else {
  gsap.registerPlugin(ScrollTrigger);

  /* -------- Lenis ligado ao relógio do GSAP (um só relógio = scrub liso) -------- */
  const lenis = new Lenis({ duration: 1.6, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: -20 });
  }));

  /* -------- E4: título linha por linha + revelar saindo do blur -------- */
  if (!REDUCED) gsap.from('.hero__title .line > span', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .12, delay: .15 });
  const LEVE = REDUCED || matchMedia('(max-width: 899px)').matches;   // celular: sem filter blur (trava)
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: LEVE ? 30 : 50, opacity: 0, ...(LEVE ? {} : { filter: 'blur(12px)' }), duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });

  /* -------- E5: texto que pinta palavra por palavra -------- */
  document.querySelectorAll('.paint-text').forEach((p) => {
    p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span aria-hidden="true">${w}</span>`).join(' ');
    gsap.fromTo(p.children, { color: 'rgba(255,255,255,.16)' }, { color: '#f4f7fb', stagger: .1, ease: 'none',
      scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 45%', scrub: true } });
  });

  /* -------- E19: história presa com cenas -------- */
  const story = document.querySelector('.story');
  if (story) {
    const stage = story.querySelector('.story__stage');
    const titles = story.querySelectorAll('.story__title');
    const objs = story.querySelectorAll('.story__obj');
    gsap.set([...titles, ...objs], { autoAlpha: 0 });
    gsap.set([titles[0], objs[0]], { autoAlpha: 1 });
    gsap.set(stage, { '--bg': SCENES[0].bg, '--ink': SCENES[0].ink, '--accent': SCENES[0].accent });

    const mm = gsap.matchMedia();
    mm.add({ mobile: '(max-width: 899px)', desktop: '(min-width: 900px)' }, (ctx) => {
      const perScene = ctx.conditions.mobile ? 0.9 : 1.3;          // telas de rolagem por cena
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
        trigger: story, start: 'top top', end: () => '+=' + innerHeight * (SCENES.length - 1) * perScene,
        pin: stage, scrub: 1, invalidateOnRefresh: true } });
      for (let i = 1; i < SCENES.length; i++) {
        const at = 'cena' + i;
        tl.addLabel(at, '+=0.4')
          .to(titles[i - 1], { autoAlpha: 0, yPercent: -30, duration: .5 }, at)
          .to(objs[i - 1], { autoAlpha: 0, yPercent: -80, rotate: -10, duration: .6 }, at)
          .to(stage, { '--bg': SCENES[i].bg, '--ink': SCENES[i].ink, '--accent': SCENES[i].accent, duration: .5 }, at)
          .fromTo(titles[i], { autoAlpha: 0, yPercent: 30 }, { autoAlpha: 1, yPercent: 0, duration: .5 }, at + '+=0.2')
          .fromTo(objs[i], { autoAlpha: 0, yPercent: 60, scale: .9, rotate: 0 }, { autoAlpha: 1, yPercent: 0, scale: 1, duration: .6 }, at + '+=0.2');
      }
      tl.to({}, { duration: .4 });

      /* E21: partículas com profundidade (as de perto ficam desfocadas e andam mais) */
      const box = story.querySelector('.particles');
      box.replaceChildren();
      const n = ctx.conditions.mobile ? 12 : 26;
      for (let i = 0; i < n; i++) {
        const d = Math.random();
        const p = document.createElement('i');
        p.className = 'particle';
        Object.assign(p.style, { left: Math.random() * 100 + '%', top: 20 + Math.random() * 90 + '%', width: 10 + d * 34 + 'px',
          filter: d > .7 ? `blur(${((d - .7) * 20).toFixed(1)}px)` : 'none', zIndex: d > .6 ? 4 : 1 });
        box.append(p);
        gsap.to(p, { yPercent: -120 - d * 320, rotate: (Math.random() - .5) * 220, ease: 'none',
          scrollTrigger: { trigger: story, start: 'top bottom', end: () => '+=' + innerHeight * (SCENES.length - 1) * perScene + innerHeight, scrub: true } });
      }
    });
  }

  /* recalcular pins depois de fontes e imagens */
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
