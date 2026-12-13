/**
 * Localizações do Recinto da Conferência CCS 2027
 * Coordenadas virtuais [y, x] alinhadas com public/images/conference-venue-map.svg (1000×700, L.CRS.Simple),
 * onde y = 700 - svgY e x = svgX.
 */

export const categories = [
  { id: 'all', label: 'Todos' },
  { id: 'event', label: 'Espaços do Evento' },
  { id: 'eco', label: 'Pontos Eco' },
];

export const locations = [
  // ── Espaços onde acontecem os eventos da conferência ──
  {
    id: 'auditorio-principal',
    name: 'Auditório Principal',
    shortName: 'Auditório Principal',
    category: 'event',
    badge: 'Plenários & Keynotes',
    iconType: 'mic',
    lat: 485,
    lng: 232,
    address: 'Pavilhão Central · Ala Poente',
    floor: 'Piso 0 · Capacidade para 280 participantes',
    description:
      'Palco central da conferência: acolhe a Sessão de Abertura, os keynotes principais, a mesa redonda de economia circular e a Declaração de Lisboa no encerramento.',
    sessions: ['s01', 's02', 's05', 's11'],
    accessibility:
      'Acesso nivelado direto pelo Átrio, lugares reservados na primeira fila e sistema de áudio com anel de indução.',
  },
  {
    id: 'atrio-central',
    name: 'Átrio & Credenciação',
    shortName: 'Átrio & Café',
    category: 'event',
    badge: 'Acolhimento & Networking',
    iconType: 'coffee',
    lat: 448,
    lng: 471,
    address: 'Nave Central · Entrada Norte',
    floor: 'Piso 0 · Balcão de Acreditação e Zona de Café',
    description:
      'Ponto de encontro e boas-vindas do evento. Aqui faz o check-in sem papel, encontra os voluntários de apoio, toma café de comércio justo e conversa com oradores nos intervalos.',
    sessions: [],
    accessibility:
      'Entrada ampla ao nível da praça exterior, balcão de atendimento rebaixado e sinalética tátil.',
  },
  {
    id: 'sala-workshops-a',
    name: 'Sala de Workshops A — Oficina Circular',
    shortName: 'Workshops A',
    category: 'event',
    badge: 'Workshops & Co-criação',
    iconType: 'users',
    lat: 524,
    lng: 768,
    address: 'Ala Nascente · Piso 1',
    floor: 'Piso 1 · Mesas colaborativas (60 lugares)',
    description:
      'Espaço luminoso preparado para sessões práticas e mesas de trabalho: workshops sobre ODS nos curricula académicos e alimentação sustentável nas cantinas.',
    sessions: ['s03', 's08'],
    accessibility:
      'Ligação ao Átrio por rampa suave e elevador adaptado com indicação sonora.',
  },
  {
    id: 'sala-paineis-b',
    name: 'Sala de Painéis B — Energia & Mobilidade',
    shortName: 'Painéis B',
    category: 'event',
    badge: 'Painéis Técnicos',
    iconType: 'building',
    lat: 332,
    lng: 768,
    address: 'Ala Nascente · Piso 0',
    floor: 'Piso 0 · Auditório modular (120 lugares)',
    description:
      'Sala dedicada a painéis técnicos, laboratórios abertos e debates sobre eficiência energética, monitorização da água, saúde ambiental e mobilidade de baixo carbono.',
    sessions: ['s04', 's06', 's07', 's09'],
    accessibility:
      'Acesso direto ao nível térreo sem degraus junto à Ala Nascente.',
  },
  {
    id: 'jardim-exterior',
    name: 'Jardim & Pérgola Exterior',
    shortName: 'Jardim Exterior',
    category: 'event',
    badge: 'Ar Livre & Comunidade',
    iconType: 'leaf',
    lat: 215,
    lng: 410,
    address: 'Pátio Sul · Zona Verde',
    floor: 'Exterior · Pérgola sombreada e anfiteatro de relva',
    description:
      'Pátio ajardinado no coração do recinto para workshops ao ar livre sobre biodiversidade urbana, refeições partilhadas à sombra e momentos culturais.',
    sessions: ['s10'],
    accessibility:
      'Percursos em pavimento firme e nivelado adequados a cadeiras de rodas e carrinhos.',
  },

  // ── Pontos de Interesse Eco do Recinto ──
  {
    id: 'eco-agua',
    name: 'Estação de Água Filtrada',
    shortName: 'Água Filtrada',
    category: 'eco',
    badge: 'Ponto Eco · Hidratação',
    iconType: 'droplet',
    lat: 310,
    lng: 471,
    address: 'Limiar entre o Átrio e o Jardim Sul',
    floor: 'Exterior coberto · Acesso livre 08h30–19h00',
    description:
      'Fontanário gratuito de água filtrada fresca e natural para encher a sua garrafa reutilizável. A conferência funciona sem garrafas nem copos de plástico descartável.',
    sessions: [],
    accessibility:
      'Torneiras a duas alturas para acesso confortável em cadeira de rodas.',
  },
  {
    id: 'eco-solar',
    name: 'Terraço Solar Fotovoltaico',
    shortName: 'Cobertura Solar',
    category: 'eco',
    badge: 'Ponto Eco · Energia Limpa',
    iconType: 'sun',
    lat: 488,
    lng: 610,
    address: 'Passadiço entre o Átrio e a Ala Nascente',
    floor: 'Pérgola Solar · Painel informativo em tempo real',
    description:
      'Cobertura fotovoltaica demonstrativa que alimenta o sistema de som, iluminação e carregamentos de baixa potência do recinto durante os dois dias do evento.',
    sessions: [],
    accessibility:
      'Visível a partir do passadiço plano entre o Átrio Central e a Sala B.',
  },
  {
    id: 'eco-bicicletas',
    name: 'Parque de Bicicletas & Mobilidade Suave',
    shortName: 'Parque Bicicletas',
    category: 'eco',
    badge: 'Ponto Eco · Mobilidade',
    iconType: 'bike',
    lat: 280,
    lng: 155,
    address: 'Portão Poente · Junto à Ciclovia',
    floor: 'Exterior coberto · 80 lugares + bomba de ar',
    description:
      'Estacionamento vigiado e coberto para bicicletas e trotinetes, com estação de pequenas reparações e ligação direta à ciclovia perimetral.',
    sessions: [],
    accessibility:
      'Entrada direta sem barreiras a partir da ciclovia do recinto.',
  },
  {
    id: 'eco-compostagem',
    name: 'Ilha Resíduo Zero & Compostagem',
    shortName: 'Resíduo Zero',
    category: 'eco',
    badge: 'Ponto Eco · Economia Circular',
    iconType: 'recycle',
    lat: 185,
    lng: 625,
    address: 'Margem Nascente do Jardim Sul',
    floor: 'Pátio Sul · Separação em 4 fluxos + compostor',
    description:
      'Estação acompanhada por voluntários para triagem de resíduos e compostagem local de borras de café e restos orgânicos, transformados em composto para a horta.',
    sessions: [],
    accessibility:
      'Situada junto ao caminho principal do jardim em piso plano.',
  },
  {
    id: 'eco-cantina',
    name: 'Cantina Plant-Based & Horta Urbana',
    shortName: 'Cantina & Horta',
    category: 'eco',
    badge: 'Ponto Eco · Alimentação',
    iconType: 'utensils',
    lat: 178,
    lng: 779,
    address: 'Pavilhão Sul · Jardim das Aromáticas',
    floor: 'Piso 0 · Refeições 12h00–15h00 & Cafetaria contínua',
    description:
      'Espaço de alimentação de base vegetal com ingredientes sazonais de produtores locais, loiça reutilizável e talhões com ervas aromáticas cultivadas no local.',
    sessions: [],
    accessibility:
      'Mesas com espaço livre para cadeira de rodas e acesso térreo direto.',
  },
  {
    id: 'eco-acessibilidade',
    name: 'Entrada Acessível & Shuttle Elétrico',
    shortName: 'Shuttle & Acesso',
    category: 'eco',
    badge: 'Ponto Eco · Acesso Universal',
    iconType: 'accessibility',
    lat: 586,
    lng: 295,
    address: 'Praça Norte · Entrada Principal',
    floor: 'Exterior · Paragem de Shuttle a cada 15 min',
    description:
      'Praça de chegada sem degraus com paragem do shuttle elétrico que liga às estações de Metro e Comboio, apoio presencial de mobilidade e ponto de encontro.',
    sessions: [],
    accessibility:
      'Pavimento tátil contínuo até ao Átrio Principal e zona de largada acessível.',
  },
];
