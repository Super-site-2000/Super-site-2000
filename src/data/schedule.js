/**
 * Programa da CCS 2027 — 9.ª Conferência Campus Sustentável
 * Dois dias de conferência alinhados com os eixos temáticos da Rede Campus Sustentável
 */

export const days = [
  { id: 'dia1', label: 'Dia 1 — 14 Out', title: 'Estratégia, Governação e Práticas' },
  { id: 'dia2', label: 'Dia 2 — 15 Out', title: 'Campus, Território e Inovação' },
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
    title: 'Sessão de Abertura — Compromisso UPL com a Sustentabilidade',
    speaker: 'Prof.ª Maria Teresa Pinto, Presidente da UPL',
    location: 'ESCS — Auditório Vítor Macieira (Piso -1)',
    locationId: 'escs',
    axis: 'education',
    description:
      'Abertura institucional da 9.ª Conferência Campus Sustentável. Apresentação da estratégia de sustentabilidade da UPL e do papel do Eco-Politécnico de Lisboa na rede nacional de campus sustentáveis.',
  },
  {
    id: 's02',
    day: 'dia1',
    time: '09:45',
    duration: '45 min',
    title: 'Keynote: Da Declaração à Ação — Governação Climática nas IES Portuguesas',
    speaker: 'Prof. João Santos, Coordenador da Rede Campus Sustentável',
    location: 'ESCS — Auditório Vítor Macieira (Piso -1)',
    locationId: 'escs',
    axis: 'education',
    description:
      'Análise do percurso das instituições de ensino superior portuguesas na implementação de políticas climáticas, com destaque para o papel da RCS e os compromissos assumidos no âmbito do UI GreenMetric.',
  },
  {
    id: 's03',
    day: 'dia1',
    time: '11:00',
    duration: '1h 15min',
    title: 'Workshop: Integração dos ODS nos Curricula do Ensino Politécnico',
    speaker: 'Dra. Ana Beatriz Ferreira, ESELx',
    location: 'ESELx — Sala Multimédia',
    locationId: 'eselx',
    axis: 'education',
    description:
      'Sessão prática sobre metodologias para incorporar os Objetivos de Desenvolvimento Sustentável nos planos curriculares dos cursos politécnicos, com exemplos da ESELx e do ISEL.',
  },
  {
    id: 's04',
    day: 'dia1',
    time: '11:00',
    duration: '1h 15min',
    title: 'Painel: Eficiência Energética em Edifícios Académicos — Caso ISEL',
    speaker: 'Eng. Carlos Mendes & Eng.ª Sofia Lopes, ISEL',
    location: 'ISEL — Auditório Principal (Edifício P, Piso 1)',
    locationId: 'isel',
    axis: 'energy',
    description:
      'Apresentação dos resultados do programa de retrofit energético do ISEL: painéis fotovoltaicos, iluminação LED inteligente e sistemas AVAC de alta eficiência. Redução de 34% no consumo energético desde 2024.',
  },
  {
    id: 's05',
    day: 'dia1',
    time: '14:00',
    duration: '1h',
    title: 'Mesa Redonda: Economia Circular no Campus — Do Desperdício ao Recurso',
    speaker: 'Moderadora: Dra. Inês Duarte, Eco-Politécnico de Lisboa',
    location: 'ESCS — Auditório Vítor Macieira (Piso -1)',
    locationId: 'escs',
    axis: 'circular',
    description:
      'Debate sobre estratégias de economia circular em contexto universitário: compostagem de resíduos orgânicos, reutilização de equipamentos de laboratório, impressão 3D com plástico reciclado e compras públicas verdes.',
  },
  {
    id: 's06',
    day: 'dia1',
    time: '14:00',
    duration: '1h',
    title: 'Laboratório Aberto: Monitorização da Qualidade da Água no ISEL',
    speaker: 'Prof. Rui Almeida, Departamento de Eng.ª Civil, ISEL',
    location: 'ISEL — Laboratório de Hidráulica (Campus de Chelas)',
    locationId: 'isel',
    axis: 'energy',
    description:
      'Demonstração prática dos sistemas de monitorização em tempo real da qualidade da água no campus do ISEL, incluindo sensores IoT e dashboards de consumo hídrico.',
  },
  {
    id: 's07',
    day: 'dia1',
    time: '15:30',
    duration: '45 min',
    title: 'Comunicação: Saúde Ambiental e Qualidade do Ar em Campus Urbanos',
    speaker: 'Dr.ª Marta Vieira, ESSL (ESTeSL)',
    location: 'ESSL (ESTeSL) — Auditório Principal (Piso 0)',
    locationId: 'estesl',
    axis: 'energy',
    description:
      'Apresentação do estudo da ESSL (antiga ESTeSL) sobre a qualidade do ar interior e exterior nos campus da UPL, com medições de PM2.5, CO₂ e compostos orgânicos voláteis. Propostas de mitigação baseadas em infraestrutura verde.',
  },

  // ═══ DIA 2 ═══
  {
    id: 's08',
    day: 'dia2',
    time: '09:30',
    duration: '1h',
    title: 'Keynote: Alimentação Sustentável nas Cantinas Universitárias',
    speaker: 'Chef Miguel Pires & Dra. Catarina Nobre, ESELx',
    location: 'ESELx — Auditório',
    locationId: 'eselx',
    axis: 'food',
    description:
      'Como transformar as cantinas académicas em laboratórios de alimentação sustentável: redução de proteína animal, fornecedores locais, eliminação de plásticos descartáveis e compostagem de resíduos orgânicos.',
  },
  {
    id: 's09',
    day: 'dia2',
    time: '09:30',
    duration: '1h',
    title: 'Painel: Mobilidade Sustentável — Ligar os Campus da UPL sem Carbono',
    speaker: 'Eng. Pedro Rodrigues, Câmara Municipal de Lisboa & UPL',
    location: 'ISEL — Auditório Principal (Edifício P, Piso 1)',
    locationId: 'isel',
    axis: 'mobility',
    description:
      'Plano de mobilidade inter-campus da UPL: ciclovias dedicadas, parcerias com o Metro de Lisboa, CP e Carris, shuttle elétrico piloto entre Benfica e Chelas, e incentivos ao transporte público para estudantes e docentes.',
  },
  {
    id: 's10',
    day: 'dia2',
    time: '11:00',
    duration: '1h 15min',
    title: 'Workshop: Biodiversidade Urbana — Hortas e Jardins nos Campus da UPL',
    speaker: 'Dra. Helena Marques, ESSL (ESTeSL) & Associação QUERCUS',
    location: 'ESSL (ESTeSL) — Auditório Principal (Piso 0)',
    locationId: 'estesl',
    axis: 'circular',
    description:
      'Sessão prática sobre a criação e manutenção de hortas urbanas e jardins de polinizadores nos campus da UPL. Inclui visita guiada à horta comunitária do Parque das Nações.',
  },
  {
    id: 's11',
    day: 'dia2',
    time: '15:00',
    duration: '1h',
    title: 'Sessão de Encerramento — Declaração de Lisboa para Campus Sustentáveis',
    speaker: 'Comité Organizador CCS 2027 & Rede Campus Sustentável',
    location: 'Serviços da Presidência UPL',
    locationId: 'presidencia',
    axis: 'education',
    description:
      'Apresentação e assinatura coletiva da Declaração de Lisboa, compromisso interinstitucional para a neutralidade carbónica dos campus politécnicos até 2035. Entrega dos Prémios EcoCampus 2027.',
  },
];
