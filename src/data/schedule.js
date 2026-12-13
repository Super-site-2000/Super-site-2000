/**
 * Programa da CCS 2027 — 9.ª Conferência Campus Sustentável
 * Dois dias de conferência distribuídos pelos espaços do recinto do evento.
 */

export const days = [
  { id: 'dia1', label: 'Dia 1 — 14 Out', title: 'Estratégia, Pessoas e Práticas' },
  { id: 'dia2', label: 'Dia 2 — 15 Out', title: 'Território, Comunidade e Ação' },
];

export const axes = [
  { id: 'all', label: 'Todos os Eixos' },
  { id: 'circular', label: 'Economia Circular' },
  { id: 'energy', label: 'Energia e Água' },
  { id: 'mobility', label: 'Mobilidade' },
  { id: 'food', label: 'Alimentação' },
  { id: 'education', label: 'Ensino e Curricula' },
];

export const sessions = [
  // ═══ DIA 1 ═══
  {
    id: 's01',
    day: 'dia1',
    time: '09:00',
    duration: '30 min',
    title: 'Sessão de Abertura — Compromisso Coletivo com a Sustentabilidade',
    speaker: 'Prof.ª Maria Teresa Pinto, Presidente da Comissão Organizadora',
    location: 'Auditório Principal (Pavilhão Central)',
    locationId: 'auditorio-principal',
    axis: 'education',
    description:
      'Boas-vindas aos participantes da 9.ª Conferência Campus Sustentável. Enquadramento dos dois dias de encontro, partilha de boas práticas entre comunidades académicas e apresentação do recinto Resíduo Zero.',
  },
  {
    id: 's02',
    day: 'dia1',
    time: '09:45',
    duration: '45 min',
    title: 'Keynote: Da Declaração à Ação — Governação Climática Participativa',
    speaker: 'Prof. João Santos, Coordenador da Rede Campus Sustentável',
    location: 'Auditório Principal (Pavilhão Central)',
    locationId: 'auditorio-principal',
    axis: 'education',
    description:
      'Conversa aberta sobre como estudantes, docentes e equipas técnicas transformam compromissos institucionais em metas mensuráveis de ação climática no dia a dia.',
  },
  {
    id: 's03',
    day: 'dia1',
    time: '11:00',
    duration: '1h 15min',
    title: 'Workshop: Integração dos ODS na Vida Académica e nos Curricula',
    speaker: 'Dra. Ana Beatriz Ferreira, Especialista em Educação Ambiental',
    location: 'Sala de Workshops A — Oficina Circular (Piso 1)',
    locationId: 'sala-workshops-a',
    axis: 'education',
    description:
      'Sessão prática em mesas colaborativas para desenhar projetos interdisciplinares ligados aos Objetivos de Desenvolvimento Sustentável.',
  },
  {
    id: 's04',
    day: 'dia1',
    time: '11:00',
    duration: '1h 15min',
    title: 'Painel: Eficiência Energética e Autoconsumo Solar em Espaços Públicos',
    speaker: 'Eng. Carlos Mendes & Eng.ª Sofia Lopes',
    location: 'Sala de Painéis B — Energia & Mobilidade (Piso 0)',
    locationId: 'sala-paineis-b',
    axis: 'energy',
    description:
      'Partilha de resultados reais de reabilitação energética, pérgolas fotovoltaicas e gestão inteligente de iluminação e climatização com redução de 34% nos consumos.',
  },
  {
    id: 's05',
    day: 'dia1',
    time: '14:00',
    duration: '1h',
    title: 'Mesa Redonda: Economia Circular — Do Desperdício ao Recurso',
    speaker: 'Moderadora: Dra. Inês Duarte, Facilitadora Circular',
    location: 'Auditório Principal (Pavilhão Central)',
    locationId: 'auditorio-principal',
    axis: 'circular',
    description:
      'Debate interativo sobre compostagem comunitária, reutilização de equipamentos, redução de plásticos descartáveis e compras públicas sustentáveis.',
  },
  {
    id: 's06',
    day: 'dia1',
    time: '14:00',
    duration: '1h',
    title: 'Laboratório Aberto: Monitorização Participativa da Água',
    speaker: 'Prof. Rui Almeida, Investigador em Recursos Hídricos',
    location: 'Sala de Painéis B — Energia & Mobilidade (Piso 0)',
    locationId: 'sala-paineis-b',
    axis: 'energy',
    description:
      'Demonstração prática de sensores de caudal, aproveitamento de águas pluviais e estratégias simples para reduzir desperdícios hídricos em edifícios.',
  },
  {
    id: 's07',
    day: 'dia1',
    time: '15:30',
    duration: '45 min',
    title: 'Comunicação: Saúde Ambiental, Conforto Térmico e Ar Limpo',
    speaker: 'Dr.ª Marta Vieira, Investigadora em Saúde Ambiental',
    location: 'Sala de Painéis B — Energia & Mobilidade (Piso 0)',
    locationId: 'sala-paineis-b',
    axis: 'energy',
    description:
      'Como o arvoredo urbano, a ventilação natural e a redução de tráfego automóvel melhoram o bem-estar e a qualidade do ar interior e exterior.',
  },

  // ═══ DIA 2 ═══
  {
    id: 's08',
    day: 'dia2',
    time: '09:30',
    duration: '1h',
    title: 'Encontro: Alimentação Sustentável e Cantinas de Baixo Impacto',
    speaker: 'Chef Miguel Pires & Dra. Catarina Nobre',
    location: 'Sala de Workshops A — Oficina Circular (Piso 1)',
    locationId: 'sala-workshops-a',
    axis: 'food',
    description:
      'Da horta local ao prato: como criar ementas vegetais saborosas, reduzir o desperdício alimentar em parceria com redes solidárias e eliminar embalagens descartáveis.',
  },
  {
    id: 's09',
    day: 'dia2',
    time: '09:30',
    duration: '1h',
    title: 'Painel: Mobilidade Ativa e Ligação por Transporte Público',
    speaker: 'Eng. Pedro Rodrigues, Especialista em Mobilidade Urbana',
    location: 'Sala de Painéis B — Energia & Mobilidade (Piso 0)',
    locationId: 'sala-paineis-b',
    axis: 'mobility',
    description:
      'Soluções práticas para deslocações diárias sem automóvel: ciclovias seguras, shuttles elétricos de última milha e integração com metro e comboio.',
  },
  {
    id: 's10',
    day: 'dia2',
    time: '11:00',
    duration: '1h 15min',
    title: 'Workshop ao Ar Livre: Hortas Urbanas e Jardins de Polinizadores',
    speaker: 'Dra. Helena Marques & Associação QUERCUS',
    location: 'Jardim & Pérgola Exterior (Pátio Sul)',
    locationId: 'jardim-exterior',
    axis: 'circular',
    description:
      'Oficina prática no jardim do recinto sobre desenho de canteiros produtivos, plantas autóctones resistentes à seca e compostagem com resíduos do evento.',
  },
  {
    id: 's11',
    day: 'dia2',
    time: '15:00',
    duration: '1h',
    title: 'Sessão de Encerramento — Declaração de Lisboa para a Ação Climática',
    speaker: 'Comité Organizador CCS 2027 & Rede Campus Sustentável',
    location: 'Auditório Principal (Pavilhão Central)',
    locationId: 'auditorio-principal',
    axis: 'education',
    description:
      'Síntese colaborativa dos dois dias de conferência, assinatura coletiva da Declaração de Lisboa e momento cultural de despedida com todos os participantes.',
  },
];
