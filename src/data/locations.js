/**
 * Localizações dos polos da UPL e POIs sustentáveis em Lisboa
 * Coordenadas reais dos polos da Universidade Politécnica de Lisboa
 */

export const categories = [
  { id: 'all', label: 'Todos' },
  { id: 'campus', label: 'Auditórios & Escolas' },
  { id: 'mobility', label: 'Mobilidade & Metro/GIRA' },
  { id: 'food', label: 'Água & Alimentação' },
];

export const locations = [
  // ── Escolas e Auditórios UPL ──
  {
    id: 'escs',
    name: 'ESCS — Escola Superior de Comunicação Social',
    shortName: 'ESCS',
    category: 'campus',
    lat: 38.7572,
    lng: -9.1898,
    address: 'Campus de Benfica, Lisboa',
    description:
      'Escola de referência em Comunicação, Jornalismo e Publicidade. Anfiteatro principal com 280 lugares — palco do painel de abertura da CCS 2027.',
    sessions: ['s01', 's02', 's05'],
    accessibility: 'Acesso integral para mobilidade reduzida.',
  },
  {
    id: 'eselx',
    name: 'ESELx — Escola Superior de Educação de Lisboa',
    shortName: 'ESELx',
    category: 'campus',
    lat: 38.7565,
    lng: -9.1912,
    address: 'Campus de Benfica, Lisboa',
    description:
      'Pólo de Educação e Ciências Sociais. Auditório multimédia para workshops de Educação para a Sustentabilidade e Curricula Verdes.',
    sessions: ['s03', 's08'],
    accessibility: 'Elevador disponível para todos os pisos.',
  },
  {
    id: 'isel',
    name: 'ISEL — Instituto Superior de Engenharia de Lisboa',
    shortName: 'ISEL',
    category: 'campus',
    lat: 38.7567,
    lng: -9.1163,
    address: 'Rua Conselheiro Emídio Navarro, Chelas',
    description:
      'Maior escola de engenharia politécnica do país. Laboratórios de energia renovável e auditório com capacidade para 350 pessoas.',
    sessions: ['s04', 's06', 's09'],
    accessibility: 'Rampas de acesso em todas as entradas.',
  },
  {
    id: 'estesl',
    name: 'ESTeSL — Escola Superior de Tecnologia da Saúde de Lisboa',
    shortName: 'ESTeSL',
    category: 'campus',
    lat: 38.7688,
    lng: -9.0969,
    address: 'Av. D. João II, Parque das Nações',
    description:
      'Escola de Saúde no Parque das Nações. Anfiteatro de 200 lugares para o painel sobre Saúde Ambiental e Qualidade do Ar.',
    sessions: ['s07', 's10'],
    accessibility: 'Acesso completo a cadeiras de rodas.',
  },
  {
    id: 'presidencia',
    name: 'Serviços da Presidência UPL',
    shortName: 'Presidência',
    category: 'campus',
    lat: 38.7584,
    lng: -9.1922,
    address: 'Estrada de Benfica, Lisboa',
    description:
      'Sede administrativa da Universidade Politécnica de Lisboa. Sessão de encerramento e entrega dos Prémios EcoCampus.',
    sessions: ['s11'],
    accessibility: 'Acesso integral para mobilidade reduzida.',
  },

  // ── Mobilidade & Metro/GIRA ──
  {
    id: 'metro-colegio',
    name: 'Estação de Metro — Colégio Militar / Luz',
    shortName: 'Metro C. Militar',
    category: 'mobility',
    lat: 38.7571,
    lng: -9.1869,
    address: 'Linha Azul, Metro de Lisboa',
    description:
      'Estação mais próxima do Campus de Benfica (5 min a pé). Conexão direta à Linha Azul (Reboleira–Santa Apolónia).',
    sessions: [],
    accessibility: 'Estação com elevadores e piso tátil.',
  },
  {
    id: 'metro-oriente',
    name: 'Estação de Metro — Oriente',
    shortName: 'Metro Oriente',
    category: 'mobility',
    lat: 38.7677,
    lng: -9.0989,
    address: 'Linha Vermelha, Metro de Lisboa',
    description:
      'Hub intermodal no Parque das Nações (Metro, Comboio, Autocarro). 8 min a pé até à ESTeSL.',
    sessions: [],
    accessibility: 'Acesso total para mobilidade reduzida.',
  },
  {
    id: 'gira-benfica',
    name: 'Doca GIRA — Campus de Benfica',
    shortName: 'GIRA Benfica',
    category: 'mobility',
    lat: 38.7563,
    lng: -9.1884,
    address: 'Junto ao Campus de Benfica',
    description:
      'Estação de bicicletas partilhadas GIRA com 12 docas. Opção sustentável para deslocações entre polos próximos.',
    sessions: [],
    accessibility: 'Bicicletas elétricas disponíveis.',
  },
  {
    id: 'gira-nacoes',
    name: 'Doca GIRA — Parque das Nações',
    shortName: 'GIRA Nações',
    category: 'mobility',
    lat: 38.7695,
    lng: -9.0954,
    address: 'Junto à Gare do Oriente',
    description:
      'Estação GIRA com 20 docas no Parque das Nações. Percurso ciclável até à ESTeSL em 6 min.',
    sessions: [],
    accessibility: 'Bicicletas elétricas e convencionais.',
  },

  // ── Água & Alimentação ──
  {
    id: 'cantina-benfica',
    name: 'Cantina Eco — Campus de Benfica',
    shortName: 'Cantina Benfica',
    category: 'food',
    lat: 38.757,
    lng: -9.1905,
    address: 'Campus de Benfica, Piso 0',
    description:
      'Cantina com menu vegetariano diário, opções veganas e produtos de agricultura biológica local. Ponto de água filtrada gratuita.',
    sessions: [],
    accessibility: 'Acesso para mobilidade reduzida.',
  },
  {
    id: 'cantina-isel',
    name: 'Refeitório Sustentável — ISEL',
    shortName: 'Refeitório ISEL',
    category: 'food',
    lat: 38.7561,
    lng: -9.1172,
    address: 'ISEL, Piso 0, Chelas',
    description:
      'Refeitório com certificação de desperdício zero. Opções vegetarianas, veganas e sem glúten. Bebedouros de água filtrada.',
    sessions: [],
    accessibility: 'Acesso integral no piso térreo.',
  },
  {
    id: 'bebedouro-estesl',
    name: 'Ponto de Água — ESTeSL',
    shortName: 'Água ESTeSL',
    category: 'food',
    lat: 38.7691,
    lng: -9.0975,
    address: 'Átrio principal, ESTeSL',
    description:
      'Bebedouro de água filtrada gratuita no átrio principal. Traga a sua garrafa reutilizável!',
    sessions: [],
    accessibility: 'Piso térreo, acessível.',
  },
];
