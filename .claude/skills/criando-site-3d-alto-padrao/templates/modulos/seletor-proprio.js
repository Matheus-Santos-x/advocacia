/* =====================================================================
   seletor-proprio.js: troca a lista nativa do <select> (a "caixa feia do navegador")
   por uma lista com a cara do site. Acessível: padrão "select-only combobox" do WAI-ARIA
   (toque, mouse, teclado: setas, Home/End, Enter/Espaço, Esc, primeira letra; leitor de tela).
   O <select> original continua no formulário (escondido), então o valor é enviado normal
   e o evento 'change' continua disparando nele.

   HTML:  <label for="assunto">Qual é o seu assunto?</label>
          <select id="assunto" name="assunto" data-seletor> <option>...</option> </select>
   JS:    import { iniciarSeletores } from './seletor-proprio.js'; iniciarSeletores();
   CSS:   seletor-proprio.css (cores por variáveis: --sel-fundo, --sel-tinta, --sel-destaque...)
   React: use react/SeletorProprio.jsx (mesmo comportamento e mesmas classes).
   ===================================================================== */
let contador = 0;

export function criarSeletor(select) {
  const id = select.id || `sel-${++contador}`;
  const rotulo = document.querySelector(`label[for="${id}"]`);
  const opcoes = [...select.options].map((o) => ({ valor: o.value, texto: o.textContent }));
  const idLista = `${id}-lista`;
  const idRotulo = rotulo ? (rotulo.id ||= `${id}-rotulo`) : null;

  const raiz = document.createElement('div');
  raiz.className = 'seletor';
  raiz.innerHTML = `
    <button type="button" class="seletor__botao" role="combobox" aria-haspopup="listbox"
      aria-expanded="false" aria-controls="${idLista}" ${idRotulo ? `aria-labelledby="${idRotulo}"` : ''}>
      <span class="seletor__valor"></span>
      <svg class="seletor__seta" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <ul class="seletor__lista" role="listbox" id="${idLista}" ${idRotulo ? `aria-labelledby="${idRotulo}"` : ''}>
      ${opcoes.map((o, i) => `<li class="seletor__opcao" role="option" id="${idLista}-${i}" aria-selected="false">
        <span></span>
        <svg class="seletor__check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
      </li>`).join('')}
    </ul>`;
  const botao = raiz.querySelector('.seletor__botao');
  const valorEl = raiz.querySelector('.seletor__valor');
  const lista = raiz.querySelector('.seletor__lista');
  const itens = [...lista.children];
  itens.forEach((li, i) => { li.firstElementChild.textContent = opcoes[i].texto; });

  select.after(raiz);
  select.classList.add('seletor__nativo');
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');
  if (rotulo) rotulo.htmlFor = '';                 // o rótulo passa a nomear o botão
  rotulo?.addEventListener('click', () => botao.focus());

  let aberto = false;
  let ativo = Math.max(0, select.selectedIndex);

  const pintar = () => {
    valorEl.textContent = opcoes[select.selectedIndex]?.texto ?? '';
    itens.forEach((li, i) => {
      li.classList.toggle('is-ativo', i === ativo);
      li.classList.toggle('is-escolhido', i === select.selectedIndex);
      li.setAttribute('aria-selected', String(i === select.selectedIndex));
    });
    raiz.classList.toggle('is-aberto', aberto);
    botao.setAttribute('aria-expanded', String(aberto));
    if (aberto) { botao.setAttribute('aria-activedescendant', itens[ativo].id); itens[ativo].scrollIntoView({ block: 'nearest' }); }
    else botao.removeAttribute('aria-activedescendant');
  };
  const abrir = () => { ativo = Math.max(0, select.selectedIndex); aberto = true; pintar(); };
  const fechar = () => { aberto = false; pintar(); };
  const escolher = (i) => {
    if (select.selectedIndex !== i) { select.selectedIndex = i; select.dispatchEvent(new Event('change', { bubbles: true })); }
    fechar(); botao.focus();
  };

  botao.addEventListener('click', () => (aberto ? fechar() : abrir()));
  botao.addEventListener('keydown', (e) => {
    const ultimo = opcoes.length - 1;
    if (!aberto) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); abrir(); }
      return;
    }
    const mover = { ArrowDown: Math.min(ultimo, ativo + 1), ArrowUp: Math.max(0, ativo - 1), Home: 0, End: ultimo };
    if (e.key in mover) { e.preventDefault(); ativo = mover[e.key]; pintar(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolher(ativo); }
    else if (e.key === 'Escape') { e.preventDefault(); fechar(); }
    else if (e.key === 'Tab') fechar();
    else if (e.key.length === 1) {
      const k = e.key.toLowerCase();
      for (let n = 1; n <= opcoes.length; n++) {
        const i = (ativo + n) % opcoes.length;
        if (opcoes[i].texto.toLowerCase().startsWith(k)) { ativo = i; pintar(); break; }
      }
    }
  });
  itens.forEach((li, i) => {
    li.addEventListener('pointerenter', () => { ativo = i; pintar(); });
    li.addEventListener('pointerdown', (e) => e.preventDefault());   // não tira o foco do botão
    li.addEventListener('click', () => escolher(i));
  });
  const fora = (e) => { if (aberto && !raiz.contains(e.target)) fechar(); };
  document.addEventListener('pointerdown', fora);
  select.addEventListener('change', pintar);       // se o código mudar o select, a lista acompanha
  pintar();
  return () => document.removeEventListener('pointerdown', fora);
}

export function iniciarSeletores(seletor = 'select[data-seletor]') {
  return [...document.querySelectorAll(seletor)].map(criarSeletor);
}
