/**
 * Projetos EcoCampus e iniciativas do Eco-Politécnico de Lisboa
 * Alinhados com os ODS e os eixos da Rede Campus Sustentável
 */

export const projects = [
  {
    id: 'p01',
    title: 'SolarPoli — Autoconsumo Fotovoltaico nos Campus da UPL',
    axis: 'energy',
    school: 'ISEL',
    partner: 'ADENE — Agência para a Energia',
    summary:
      'Instalação de 480 painéis fotovoltaicos nos telhados do ISEL e da ESCS, com capacidade total de 210 kWp. Sistema de autoconsumo coletivo que cobre 38% das necessidades energéticas dos dois polos.',
    impact: [
      { label: 'Capacidade instalada', value: '210 kWp' },
      { label: 'Redução de CO₂/ano', value: '– 92 ton' },
      { label: 'Poupança anual', value: '€ 47.000' },
    ],
    ods: [7, 11, 13],
    objectives:
      'Reduzir a dependência energética dos campus da UPL, promover a investigação aplicada em energias renováveis e criar um laboratório vivo para estudantes de engenharia eletrotécnica.',
  },
  {
    id: 'p02',
    title: 'AquaCampus — Gestão Inteligente da Água',
    axis: 'energy',
    school: 'ISEL',
    partner: 'EPAL — Empresa Portuguesa das Águas Livres',
    summary:
      'Rede de sensores IoT para monitorização do consumo hídrico em tempo real nos 5 polos da UPL. Deteção automática de fugas e otimização da rega dos espaços verdes com recurso a dados meteorológicos.',
    impact: [
      { label: 'Redução de consumo', value: '– 28%' },
      { label: 'Fugas detetadas', value: '14 em 6 meses' },
      { label: 'Sensores instalados', value: '86' },
    ],
    ods: [6, 9, 12],
    objectives:
      'Implementar um sistema de gestão hídrica inteligente que minimize desperdícios, reduza custos operacionais e sirva de modelo replicável para outras IES.',
  },
  {
    id: 'p03',
    title: 'CircularLab — Economia Circular no Laboratório',
    axis: 'circular',
    school: 'ISEL / ESTeSL',
    partner: 'Lipor — Serviço Intermunicipalizado de Gestão de Resíduos',
    summary:
      'Programa de reutilização e reciclagem de materiais de laboratório: reagentes, vidro, plástico e equipamentos eletrónicos. Inclui plataforma digital de partilha entre escolas da UPL.',
    impact: [
      { label: 'Resíduos desviados de aterro', value: '12 ton/ano' },
      { label: 'Materiais reutilizados', value: '2.400 itens' },
      { label: 'Escolas participantes', value: '5' },
    ],
    ods: [12, 9, 17],
    objectives:
      'Criar um ecossistema de economia circular entre as escolas da UPL, reduzindo o desperdício de materiais laboratoriais e promovendo a partilha de recursos.',
  },
  {
    id: 'p04',
    title: 'BioCorredores UPL — Biodiversidade Urbana entre Campus',
    axis: 'circular',
    school: 'ESELx',
    partner: 'QUERCUS — Associação Nacional de Conservação da Natureza',
    summary:
      'Criação de corredores ecológicos entre os campus de Benfica e Chelas com plantação de espécies autóctones, instalação de caixas-ninho e jardins de polinizadores. Integração com percursos pedagógicos.',
    impact: [
      { label: 'Árvores plantadas', value: '340' },
      { label: 'Espécies de aves observadas', value: '+18' },
      { label: 'Área renaturalizada', value: '2.800 m²' },
    ],
    ods: [15, 11, 4],
    objectives:
      'Aumentar a biodiversidade urbana nos campus da UPL, criar espaços de aprendizagem ao ar livre e contribuir para a infraestrutura verde de Lisboa.',
  },
  {
    id: 'p05',
    title: 'PedalaUPL — Mobilidade Ciclável Inter-Campus',
    axis: 'mobility',
    school: 'UPL (transversal)',
    partner: 'Câmara Municipal de Lisboa / GIRA',
    summary:
      'Programa de incentivo à mobilidade ciclável com 6 novas docas GIRA junto aos campus, 120 bicicletas dedicadas, estacionamento coberto e duches para ciclistas. App de registo de km e cálculo de CO₂ evitado.',
    impact: [
      { label: 'Viagens registadas/mês', value: '3.200' },
      { label: 'CO₂ evitado/ano', value: '– 18 ton' },
      { label: 'Novas docas GIRA', value: '6' },
    ],
    ods: [11, 13, 3],
    objectives:
      'Reduzir o uso do automóvel nas deslocações inter-campus, melhorar a saúde e bem-estar da comunidade académica e integrar a mobilidade ativa na cultura institucional da UPL.',
  },
  {
    id: 'p06',
    title: 'Cantina Verde — Alimentação Sustentável na UPL',
    axis: 'food',
    school: 'ESELx / ESCS',
    partner: 'Associação Vegetariana Portuguesa',
    summary:
      'Transformação das cantinas da UPL com 60% de opções vegetais, fornecedores locais (raio < 100 km), eliminação de plástico descartável e sistema de compostagem de resíduos orgânicos on-campus.',
    impact: [
      { label: 'Refeições vegetais/dia', value: '1.800' },
      { label: 'Plástico eliminado', value: '– 94%' },
      { label: 'Composto produzido', value: '4.2 ton/ano' },
    ],
    ods: [2, 12, 13],
    objectives:
      'Promover hábitos alimentares saudáveis e sustentáveis na comunidade académica, reduzir a pegada carbónica das cantinas e criar um modelo replicável de catering institucional verde.',
  },
  {
    id: 'p07',
    title: 'CampusZero — Estratégia de Neutralidade Carbónica 2035',
    axis: 'energy',
    school: 'UPL (transversal)',
    partner: 'Rede Campus Sustentável / UI GreenMetric',
    summary:
      'Plano estratégico integrado para atingir a neutralidade carbónica em todos os polos da UPL até 2035: auditoria energética completa, roadmap de descarbonização, sistema MRV e relatório anual de progresso.',
    impact: [
      { label: 'Meta de redução', value: '– 100% até 2035' },
      { label: 'Escolas envolvidas', value: '8' },
      { label: 'Ranking GreenMetric', value: 'Top 200 mundial' },
    ],
    ods: [13, 7, 17],
    objectives:
      'Definir e monitorizar metas ambiciosas de redução de emissões, posicionar a UPL como referência ibérica em sustentabilidade no ensino superior e contribuir para os compromissos nacionais de neutralidade carbónica.',
  },
  {
    id: 'p08',
    title: 'EduODS — Laboratório de Curricula Sustentáveis',
    axis: 'education',
    school: 'ESELx',
    partner: 'UNESCO / Comissão Nacional',
    summary:
      'Projeto de investigação-ação para integrar os ODS em 24 unidades curriculares de 6 cursos da UPL. Formação de 85 docentes e criação de um repositório aberto de recursos pedagógicos.',
    impact: [
      { label: 'UCs transformadas', value: '24' },
      { label: 'Docentes formados', value: '85' },
      { label: 'Recursos abertos', value: '142' },
    ],
    ods: [4, 17, 10],
    objectives:
      'Integrar transversalmente a sustentabilidade nos curricula do ensino politécnico, capacitar docentes para uma pedagogia transformadora e contribuir para a Década da Educação para o Desenvolvimento Sustentável.',
  },
];
