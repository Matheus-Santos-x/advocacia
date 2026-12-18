// ============================================================================
// DADOS DO CLIENTE — LOCALIZAÇÃO, CONTATO E SEO (edite só este arquivo)
// ============================================================================
// Tudo o que muda de um cliente para outro fica aqui: nome, telefone, WhatsApp,
// endereço, horário, redes sociais e os textos que aparecem no Google e na
// prévia do WhatsApp. O site (src/data/site.js) e o <head> gerado no build
// (scripts/seo/plugin-seo.mjs) leem daqui.
//
// Regra: NUNCA inventar dado. Campo sem informação confirmada fica '' ou null —
// ele simplesmente some do site e dos dados estruturados.
// Regra OAB (Provimento 205/2021): sem prometer resultado, sem superlativos.

export const CLIENTE = {
  // ---------------------------------------------------------------- IDENTIDADE
  nome: 'André Takashi Ono Advocacia',
  nomeAlternativo: 'Ono e Bianchi Advocacia',
  razaoSocial: 'Ono e Bianchi Sociedade de Advogados',
  cnpj: '26.176.986/0001-49',
  // Tipo no schema.org (subtipo de LocalBusiness). Advocacia: 'LegalService' · Odontologia: 'Dentist'
  tipoSchema: 'LegalService',
  logo: '/apple-touch-icon.png',
  fotos: ['/images/fachada.webp'], // fotos reais do local (entram no Google como imagem do negócio)
  responsaveis: [{ nome: 'André Takashi Ono', cargo: 'Advogado · Direito Previdenciário', registro: 'OAB/SP 229.744' }],
  especialidades: [
    'Direito Previdenciário',
    'Aposentadoria por idade',
    'Aposentadoria por tempo de contribuição',
    'Aposentadoria especial',
    'Auxílio por incapacidade temporária',
    'Aposentadoria por incapacidade permanente',
    'BPC/LOAS',
    'Pensão por morte',
    'Planejamento previdenciário',
    'Revisão de benefício do INSS',
  ],

  // ------------------------------------------------------------------ CONTATO
  telefone: { exibir: '(14) 3264-1579', internacional: '+551432641579' },
  // WhatsApp comercial só com dígitos, DDI + DDD (ex.: '5514999999999').
  // Vazio: os botões abrem o WhatsApp com a mensagem pronta para a pessoa escolher o contato.
  whatsapp: '',
  email: '',
  instagram: { url: '', usuario: '' }, // ex.: { url: 'https://instagram.com/perfil', usuario: '@perfil' }
  // Perfis oficiais (Instagram, Google Meu Negócio, LinkedIn...) — viram "sameAs" no Google
  redes: [],

  // ----------------------------------------------------------------- ENDEREÇO
  endereco: {
    rua: 'Rua Treze de Maio, 972',
    bairro: 'Centro',
    cidade: 'Lençóis Paulista',
    uf: 'SP',
    cep: '18682-047',
    pais: 'BR',
  },
  // Coordenadas do Google Maps (clique com o botão direito no pino → copiar). null = não informar.
  coordenadas: null,
  mapaUrl: 'https://www.google.com/maps/search/?api=1&query=Rua+Treze+de+Maio,+972,+Lencois+Paulista+-+SP',
  // Cidades atendidas (aparecem para o Google como área de atendimento)
  areaAtendida: ['Lençóis Paulista', 'Macatuba', 'Agudos', 'Borebi', 'Areiópolis', 'Bauru'],

  // ------------------------------------------------------------------ HORÁRIO
  horarioTexto: 'Segunda a sexta, das 8h30 às 17h30',
  // Mesmo horário no formato do Google (dias em inglês: Monday, Tuesday, ..., Saturday, Sunday)
  horarios: [{ dias: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], abre: '08:30', fecha: '17:30' }],
  faixaDePreco: '', // ex.: '$$' — deixe vazio se o cliente não quiser informar

  // ---------------------------------------------------------------------- SEO
  seo: {
    // Domínio oficial com https e sem barra no fim (ex.: 'https://andretakashiono.adv.br').
    // Vazio: o site usa o endereço em que estiver aberto (o worker preenche sozinho).
    siteUrl: '',
    indexar: true, // false = pede ao Google para não mostrar o site (útil em versão de teste)
    idioma: 'pt-BR',
    locale: 'pt_BR',
    corTema: '#F7F4EE',
    // Até ~60 caracteres: é o título azul no Google
    titulo: 'Advogado Previdenciário em Lençóis Paulista | André Takashi Ono',
    // Até ~155 caracteres: é o texto cinza embaixo do título no Google
    descricao:
      'Direito Previdenciário (INSS) em Lençóis Paulista: aposentadorias, auxílio por incapacidade, BPC/LOAS, pensão por morte e planejamento. Rua Treze de Maio, 972.',
    palavrasChave: [
      'advogado previdenciário Lençóis Paulista',
      'advogado INSS Lençóis Paulista',
      'aposentadoria Lençóis Paulista',
      'BPC LOAS Lençóis Paulista',
      'auxílio-doença negado',
      'planejamento previdenciário',
      'revisão de aposentadoria',
    ],
    // Prévia do link no WhatsApp / Facebook / X
    ogTitulo: 'André Takashi Ono Advocacia — Direito Previdenciário em Lençóis Paulista',
    ogDescricao:
      'Aposentadorias, benefícios por incapacidade, BPC/LOAS e planejamento do INSS com atendimento próximo no Centro de Lençóis Paulista.',
    ogImagem: '/og-image.jpg', // 1200 × 630, JPEG (gerada por scripts/seo/gerar-imagem-og.mjs)
    ogImagemLargura: 1200,
    ogImagemAltura: 630,
    ogImagemAlt: 'Abertura do site André Takashi Ono Advocacia com a balança da justiça em bronze',
    twitterUsuario: '', // ex.: '@perfil'
  },
};

// Linhas prontas para exibir no site
export const ENDERECO_LINHA_1 = `${CLIENTE.endereco.rua} – ${CLIENTE.endereco.bairro}`;
export const ENDERECO_LINHA_2 = `${CLIENTE.endereco.cidade} – ${CLIENTE.endereco.uf} · CEP ${CLIENTE.endereco.cep}`;
export const CIDADE_UF = `${CLIENTE.endereco.cidade} – ${CLIENTE.endereco.uf}`;
