// ============================================================================
// DADOS EDITÁVEIS DO SITE — ANDRÉ TAKASHI ONO ADVOCACIA
// Razão Social: Ono e Bianchi Sociedade de Advogados (CNPJ 26.176.986/0001-49)
// ============================================================================
// Todo texto, contato, pergunta do FAQ e pose da câmera 3D fica centralizado aqui.
// Regra 02: NUNCA inventar nomes, OABs, números de clientes ou prêmios.
// Campos ainda pendentes do cliente estão comentados abaixo para preenchimento fácil.

export const MOBILE_BREAKPOINT = 960;

export const SITE = {
  // Identidade real verificada na fachada e no CNPJ ativo (desde 2016)
  brandPrimary: 'André Takashi Ono',
  brandSecondary: 'Advocacia',
  legalName: 'Ono e Bianchi Sociedade de Advogados',
  cnpj: '26.176.986/0001-49',
  tagline: 'Direito Previdenciário · INSS',
  city: 'Lençóis Paulista – SP',

  // Responsável verificado (OAB confirmada em registros públicos)
  leadLawyer: {
    name: 'Dr. André Takashi Ono',
    oab: 'OAB/SP 229.744',
    role: 'Sócio Responsável · Direito Previdenciário',
  },

  // Equipe real exibida na fachada do escritório (preencher OAB confirmada quando fechar)
  team: [
    { name: 'André Takashi Ono', oab: 'OAB/SP 229.744' },
    { name: 'Priscila B. Ono', oab: '' /* Confirmar OAB com o escritório */ },
    { name: 'Paulo H. dos Santos', oab: '' /* Confirmar OAB com o escritório */ },
    { name: 'Marcos Ramos', oab: '' /* Confirmar OAB com o escritório */ },
  ],

  // ==========================================================================
  // CAMPOS PARA O CLIENTE PREENCHER AO FECHAR O PROJETO:
  // ==========================================================================
  // 1) WhatsApp comercial somente dígitos com DDI + DDD (ex.: '5514999999999')
  //    Enquanto vazio, os botões abrem o WhatsApp com a mensagem pronta para escolher o contato.
  whatsappNumber: '',

  // 2) Instagram oficial (ex.: 'https://instagram.com/andretakashiono.adv')
  instagramUrl: '',
  instagramHandle: '',

  // 3) Foto real da fachada (já otimizada em public/images/fachada.webp)
  officePhoto: '/images/fachada.webp',
  officePhotoAlt:
    'Fachada moderna em vidro espelhado e pedra do escritório André Takashi Ono Advocacia na Rua Treze de Maio, 972, Centro de Lençóis Paulista',

  // 4) Aviso discreto de proposta conceitual no rodapé (deixar '' quando o site for oficializado)
  conceptNotice: 'Proposta conceitual de website · não oficial até aprovação do escritório.',

  // 5) Horário de atendimento (confirmar com o escritório se desejar ajustar)
  hours: 'Segunda a sexta, das 8h30 às 17h30',

  // Contato e endereço verificados no CNPJ
  phoneDisplay: '(14) 3264-1579',
  phoneHref: 'tel:+551432641579',
  addressLine1: 'Rua Treze de Maio, 972 – Centro',
  addressLine2: 'Lençóis Paulista – SP · CEP 18682-047',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Rua+Treze+de+Maio,+972,+Lencois+Paulista+-+SP',

  defaultWhatsAppMessage:
    'Olá! Vim pelo site do escritório André Takashi Ono Advocacia e gostaria de tirar uma dúvida sobre Direito Previdenciário (INSS).',
};

export function buildWhatsAppUrl(customMessage = SITE.defaultWhatsAppMessage) {
  const encoded = encodeURIComponent(customMessage);
  const digits = (SITE.whatsappNumber || '').replace(/\D/g, '');
  if (digits.length >= 12) {
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  return `https://api.whatsapp.com/send?text=${encoded}`;
}

export const NAV_LINKS = [
  { label: 'Atuação', href: '#atuacao' },
  { label: 'O Escritório', href: '#escritorio' },
  { label: 'Como Funciona', href: '#como-funciona' },
  { label: 'Dúvidas', href: '#duvidas' },
];

export const HERO = {
  eyebrow: 'Lençóis Paulista · Direito Previdenciário',
  titleLines: ['Seu direito no INSS,', 'explicado com clareza.'],
  body:
    'Atuação dedicada em aposentadorias, benefícios por incapacidade, BPC/LOAS e planejamento previdenciário. Atendimento próximo, técnico e transparente no Centro de Lençóis Paulista.',
  bodyMobile:
    'Aposentadorias, benefícios por incapacidade e planejamento do INSS com atendimento claro e próximo no Centro de Lençóis Paulista.',
  primaryCta: 'Falar pelo WhatsApp',
  secondaryCta: 'Ver áreas de atuação',
  metaItems: [
    { label: 'Sede própria', value: 'Rua Treze de Maio, 972 – Centro' },
    { label: 'Registro', value: 'OAB/SP 229.744 · Ativo desde 2016' },
  ],
};

// ============================================================================
// PALCO 3D — MODELO ARTICULADO + CÂMERA EM ÓRBITA EM ARCO (ARC SHOT)
// ============================================================================
// Pose 0 = Abertura (Hero) · Poses 1..3 = Capítulos de Atuação
// - azimuthDeg: ângulo orbital da câmera ao redor do centro (caminha para a direita!)
// - radius / camY: distância e altura da câmera mantendo lookAt no centro da balança
// - modelX / modelY: deslocamento lateral limpo (no celular X próximo de 0 para nunca cortar)
// - tiltDeg: inclinação real do travessão da balança (-9° esquerda → 0° equilíbrio → +7° direita)
export const STAGE_MODEL = {
  desktopUrl: '/models/balanca.glb',
  mobileUrl: '/models/balanca-mobile.glb',
  travertineTexture: '/images/travertine.webp',
  bronzeTexture: '/images/bronze.webp',
  fitSizeDesktop: 1.9,
  fitSizeMobile: 1.24,
};

export const STAGE_POSES = [
  {
    id: 'abertura',
    desktop: {
      azimuthDeg: -16,
      radius: 6.3,
      camY: 0.42,
      modelX: 1.38,
      modelY: -0.04,
      scale: 0.98,
      tiltDeg: -9.5,
    },
    mobile: {
      azimuthDeg: -12,
      radius: 6.55,
      camY: 0.34,
      modelX: 0.0,
      modelY: 0.24,
      scale: 0.86,
      tiltDeg: -9.5,
      swingX: 0,
    },
  },
  {
    id: 'aposentadorias',
    desktop: {
      azimuthDeg: 22,
      radius: 6.05,
      camY: 0.48,
      modelX: -1.42,
      modelY: -0.02,
      scale: 0.98,
      tiltDeg: -4.2,
    },
    mobile: {
      azimuthDeg: 18,
      radius: 6.45,
      camY: 0.4,
      modelX: 0.02,
      modelY: 0.24,
      scale: 0.85,
      tiltDeg: -4.2,
      swingX: -0.24,
    },
  },
  {
    id: 'incapacidade-bpc',
    desktop: {
      azimuthDeg: 58,
      radius: 5.95,
      camY: 0.36,
      modelX: 1.42,
      modelY: 0.0,
      scale: 0.98,
      tiltDeg: 0.0,
    },
    mobile: {
      azimuthDeg: 48,
      radius: 6.35,
      camY: 0.34,
      modelX: -0.02,
      modelY: 0.24,
      scale: 0.85,
      tiltDeg: 0.0,
      swingX: 0.24,
    },
  },
  {
    id: 'planejamento-revisao',
    desktop: {
      azimuthDeg: 94,
      radius: 6.15,
      camY: 0.52,
      modelX: -1.4,
      modelY: -0.02,
      scale: 0.96,
      tiltDeg: 7.0,
    },
    mobile: {
      azimuthDeg: 80,
      radius: 6.5,
      camY: 0.46,
      modelX: 0.0,
      modelY: 0.24,
      scale: 0.84,
      tiltDeg: 7.0,
      swingX: -0.2,
    },
  },
];

export const CHAPTERS = [
  {
    id: 'aposentadorias',
    poseIndex: 1,
    align: 'right',
    number: '01',
    kicker: 'Aposentadorias do INSS',
    title: 'Aposentadoria segura, sem surpresas.',
    body:
      'Analisamos todo o seu histórico de contribuições (CNIS), vínculos rurais, períodos especiais e regras de transição para indicar o momento ideal e a modalidade mais vantajosa para o seu pedido.',
    bodyMobile:
      'Análise completa do seu CNIS, tempo especial e regras de transição para encaminhar sua aposentadoria com segurança.',
    highlights: [
      'Aposentadoria por Idade Urbana e Rural',
      'Regras de Transição e Tempo de Contribuição',
      'Aposentadoria Especial (insalubridade e periculosidade)',
    ],
    ctaLabel: 'Consultar sobre aposentadoria',
    whatsappMessage:
      'Olá! Gostaria de conversar sobre análise para aposentadoria no INSS.',
  },
  {
    id: 'incapacidade-bpc',
    poseIndex: 2,
    align: 'left',
    number: '02',
    kicker: 'Incapacidade e Assistência',
    title: 'Amparo quando você mais precisa.',
    body:
      'Atuação técnica em pedidos negados pelo INSS, preparação documental para perícias médicas, benefícios por incapacidade temporária ou permanente e BPC/LOAS para idosos e pessoas com deficiência.',
    bodyMobile:
      'Atuação em benefícios por incapacidade, perícias, pedidos negados pelo INSS e BPC/LOAS para idosos ou pessoas com deficiência.',
    highlights: [
      'Auxílio por Incapacidade Temporária (Auxílio-Doença)',
      'Aposentadoria por Incapacidade Permanente',
      'BPC/LOAS e Pensão por Morte',
    ],
    ctaLabel: 'Tirar dúvida sobre benefício',
    whatsappMessage:
      'Olá! Preciso de orientação sobre benefício por incapacidade ou BPC/LOAS.',
  },
  {
    id: 'planejamento-revisao',
    poseIndex: 3,
    align: 'right',
    number: '03',
    kicker: 'Cálculo e Revisão',
    title: 'Planeje hoje, receba o justo.',
    body:
      'Antes de protocolar o pedido — ou quando há indício de erro no valor concedido — realizamos estudo minucioso das contribuições para corrigir falhas no CNIS, averbar vínculos e avaliar revisões.',
    bodyMobile:
      'Estudo detalhado das suas contribuições para corrigir falhas no CNIS, planejar o pedido ou avaliar revisão do benefício.',
    highlights: [
      'Planejamento Previdenciário Personalizado',
      'Acerto de CNIS e averbação de vínculos',
      'Revisão de benefícios concedidos com erro de cálculo',
    ],
    ctaLabel: 'Solicitar análise documental',
    whatsappMessage:
      'Olá! Gostaria de saber como funciona o planejamento ou revisão previdenciária.',
  },
];

export const MARQUEE_ITEMS = [
  'Aposentadoria por Idade',
  'Tempo de Contribuição',
  'Aposentadoria Especial',
  'Auxílio por Incapacidade',
  'BPC / LOAS',
  'Pensão por Morte',
  'Planejamento Previdenciário',
  'Revisão de Benefício',
  'Acerto de CNIS',
];

export const ABOUT = {
  eyebrow: 'Quem Somos · Onde Estamos',
  title: 'André Takashi Ono Advocacia — estrutura própria no Centro de Lençóis Paulista.',
  body:
    'Constituído como Ono e Bianchi Sociedade de Advogados e ativo desde 2016, nosso escritório une estrutura moderna, escuta atenta e rigor técnico para orientar trabalhadores, aposentados e famílias de Lençóis Paulista e região — sempre em linguagem direta e dentro do Código de Ética da OAB.',
  bodyMobile:
    'Ativos desde 2016 no Centro de Lençóis Paulista (Ono e Bianchi Sociedade de Advogados), unimos estrutura moderna, escuta atenta e rigor técnico no INSS.',
  pillars: [
    {
      title: 'Sem juridiquês',
      description:
        'Explicamos cada etapa, documento e prazo em português claro para você decidir com tranquilidade.',
    },
    {
      title: 'Análise documento a documento',
      description:
        'Conferência cuidadosa de CNIS, carteiras de trabalho, PPP e laudos antes de qualquer protocolo.',
    },
    {
      title: 'Sede física acessível no Centro',
      description:
        'Atendimento presencial na Rua Treze de Maio, 972 e acompanhamento ágil pelo WhatsApp.',
    },
  ],
};

export const PROCESS = {
  eyebrow: 'Como Funciona',
  title: 'Quatro passos claros, do primeiro contato ao acompanhamento.',
  body: 'Um fluxo simples e previsível para você saber exatamente o que acontece em cada etapa.',
  steps: [
    {
      number: '01',
      title: 'Primeiro contato',
      description:
        'Você nos chama pelo WhatsApp ou telefone, conta brevemente sua situação e agendamos o atendimento presencial ou online.',
    },
    {
      number: '02',
      title: 'Análise dos documentos',
      description:
        'Avaliamos seu extrato CNIS, carteira de trabalho, laudos médicos ou carta do INSS para mapear direitos e pendências.',
    },
    {
      number: '03',
      title: 'Definição do caminho',
      description:
        'Mostramos com transparência se o melhor caminho é administrativo no INSS, planejamento prévio ou medida judicial.',
    },
    {
      number: '04',
      title: 'Acompanhamento contínuo',
      description:
        'Você recebe atualizações claras sobre cada movimentação, perícia ou exigência até a conclusão do caso.',
    },
  ],
};

export const FAQ = {
  eyebrow: 'Dúvidas Frequentes',
  title: 'Respostas diretas antes de agendar sua conversa.',
  ctaLabel: 'Perguntar pelo WhatsApp',
  ctaMessage:
    'Olá! Li as dúvidas frequentes no site e gostaria de tirar uma dúvida sobre o meu caso no INSS.',
  items: [
    {
      question: 'Quais documentos devo separar para a primeira análise?',
      answer:
        'Documento pessoal com foto (RG ou CNH), comprovante de residência, carteira de trabalho e, se tiver acesso ao Meu INSS, o extrato CNIS. Para benefícios por incapacidade, leve também laudos, receitas e exames recentes.',
    },
    {
      question: 'Meu pedido foi negado pelo INSS. Ainda é possível rever?',
      answer:
        'Sim. Uma negativa administrativa do INSS não encerra necessariamente o seu direito. Analisamos o motivo exato do indeferimento e os documentos apresentados para avaliar recurso administrativo ou ação judicial.',
    },
    {
      question: 'Preciso ir pessoalmente ao escritório ou posso começar pelo WhatsApp?',
      answer:
        'Você escolhe o que for mais confortável. Podemos iniciar a triagem e o envio de documentos pelo WhatsApp ou agendar atendimento presencial no nosso escritório na Rua Treze de Maio, 972 – Centro.',
    },
    {
      question: 'Vale a pena fazer planejamento previdenciário antes de pedir a aposentadoria?',
      answer:
        'Na maioria dos casos, sim. Conferir contribuições em aberto, vínculos sem baixa e comparar todas as regras de transição evita erros de cálculo que podem reduzir o valor mensal do benefício para o resto da vida.',
    },
    {
      question: 'O escritório atende apenas moradores de Lençóis Paulista?',
      answer:
        'Nossa sede fica no Centro de Lençóis Paulista, mas atendemos também segurados de toda a região (Macatuba, Agudos, Borebi, Areiópolis, Bauru e cidades vizinhas) de forma presencial ou digital.',
    },
  ],
};

export const CONTACT = {
  eyebrow: 'Atendimento',
  title: 'Converse com o escritório e tire suas dúvidas.',
  body:
    'Preencha os campos abaixo para iniciar a conversa no WhatsApp já com o seu assunto organizado — ou, se preferir, ligue diretamente para o escritório.',
  bodyMobile:
    'Informe seu nome e o assunto abaixo para abrir o WhatsApp com a mensagem pronta.',
  subjects: [
    'Aposentadoria (Idade, Tempo ou Especial)',
    'Auxílio-Doença / Incapacidade',
    'BPC / LOAS',
    'Pensão por Morte',
    'Planejamento ou Revisão do INSS',
    'Outro assunto previdenciário',
  ],
  submitLabel: 'Iniciar atendimento no WhatsApp',
  disclaimer:
    'Atendimento informativo e ético em conformidade com o Provimento 205/2021 da OAB. Nenhuma informação pessoal é armazenada neste site.',
};
