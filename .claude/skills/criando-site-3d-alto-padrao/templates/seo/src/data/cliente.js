// ============================================================================
// DADOS DO CLIENTE — LOCALIZAÇÃO, CONTATO E SEO (edite só este arquivo)
// ============================================================================
// Tudo o que muda de um cliente para outro fica aqui: nome, telefone, WhatsApp,
// endereço, horário, redes sociais e os textos que aparecem no Google e na
// prévia do WhatsApp. O site (src/data/chapters.js → CLINIC) e o <head> gerado
// no build (scripts/seo/plugin-seo.mjs) leem daqui.
//
// Regra: NUNCA inventar dado. Campo sem informação confirmada fica '' ou null —
// ele simplesmente some do site e dos dados estruturados.
// Odontologia (CFO): sem prometer resultado, sem "antes e depois" sem autorização.

export const CLIENTE = {
  // ---------------------------------------------------------------- IDENTIDADE
  nome: 'Nome do Negócio',
  subtitulo: 'Subtítulo curto',
  nomeAlternativo: '',
  razaoSocial: '',
  cnpj: '',
  // Tipo no schema.org (subtipo de LocalBusiness). Odontologia: 'Dentist' · Advocacia: 'LegalService'
  tipoSchema: 'Dentist',
  logo: '/apple-touch-icon.png',
  fotos: [], // fotos reais da clínica (ex.: '/images/fachada.webp') entram no Google como imagem do negócio
  // Dentistas responsáveis com CRO (só com dado confirmado): { nome, cargo, registro: 'CROSP 000.000' }
  responsaveis: [],
  especialidades: ['Serviço 1', 'Serviço 2'],

  // ------------------------------------------------------------------ CONTATO
  telefone: { exibir: '(00) 00000-0000', internacional: '+5500000000000' },
  // WhatsApp só com dígitos, DDI + DDD
  whatsapp: '',
  email: '',
  instagram: { url: '', usuario: '' },
  // Perfis oficiais (Instagram, Google Meu Negócio, Facebook...) — viram "sameAs" no Google
  redes: [],

  // ----------------------------------------------------------------- ENDEREÇO
  endereco: {
    rua: 'Rua Exemplo, 123',
    bairro: 'Centro',
    cidade: 'Cidade',
    uf: 'SP',
    cep: '00000-000',
    pais: 'BR',
  },
  // Coordenadas do link do Google Maps da clínica. null = não informar.
  coordenadas: null,
  mapaUrl: '',
  areaAtendida: [],

  // ------------------------------------------------------------------ HORÁRIO
  // Texto livre mostrado no site ('' = não mostra). Ex.: 'Segunda a sexta, das 8h às 18h'
  horarioTexto: '',
  // Mesmo horário no formato do Google (dias em inglês). Ex.:
  // [{ dias: ['Monday','Tuesday','Wednesday','Thursday','Friday'], abre: '08:00', fecha: '18:00' }]
  horarios: [],
  faixaDePreco: '',

  // ---------------------------------------------------------------------- SEO
  seo: {
    // Domínio oficial com https e sem barra no fim (ex.: 'https://seudominio.com.br').
    // Vazio: o site usa o endereço em que estiver aberto (o worker preenche sozinho).
    siteUrl: '',
    indexar: true,
    idioma: 'pt-BR',
    locale: 'pt_BR',
    corTema: '#ffffff',
    // Até ~60 caracteres: título azul no Google
    titulo: 'Serviço principal em Cidade | Nome do Negócio', // até ~60 caracteres
    descricao: 'Serviço principal, serviço 2 e serviço 3 em Cidade. Endereço curto e o que diferencia o atendimento.', // até ~155
    palavrasChave: ['serviço principal Cidade', 'serviço 2 Cidade'],
    ogTitulo: 'Nome do Negócio — Serviço principal em Cidade',
    ogDescricao: 'Frase curta para a prévia do WhatsApp.',
    ogImagem: '/og-image.jpg', // 1200 × 630, JPEG (npm run imagem-og)
    ogImagemLargura: 1200,
    ogImagemAltura: 630,
    ogImagemAlt: 'Descrição da imagem da prévia',
    twitterUsuario: '',
  },
};
