/**
 * Sistema bilingue PT / EN — CCS 2027
 * Gestão de idioma em localStorage (`ccs2027_lang`), tradução instantânea do DOM estático e dados dinâmicos.
 */

export const LANG_STORAGE_KEY = 'ccs2027_lang';

const listeners = new Set();
const cachedPtText = new WeakMap();
const cachedPtHtml = new WeakMap();
const cachedPtAttrs = new WeakMap();
const cachedMeta = { title: null, description: null };

export function getLang() {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY) === 'en' ? 'en' : 'pt';
  } catch {
    return 'pt';
  }
}

export function setLang(nextLang) {
  const normalized = nextLang === 'en' ? 'en' : 'pt';
  try {
    localStorage.setItem(LANG_STORAGE_KEY, normalized);
  } catch {
    // Ignore storage errors
  }
  applyDocumentLanguage(normalized);
  applyPageTranslations(normalized);
  listeners.forEach(cb => {
    try {
      cb(normalized);
    } catch (err) {
      console.error('i18n listener error:', err);
    }
  });
  return normalized;
}

export function toggleLang() {
  return setLang(getLang() === 'en' ? 'pt' : 'en');
}

export function onLangChange(cb) {
  if (typeof cb !== 'function') return () => {};
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function applyDocumentLanguage(lang = getLang()) {
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-PT';
}

// ── Metadados por página (EN) ──
const PAGE_META_EN = {
  index: {
    title: 'CCS 2027 — 9th Sustainable Campus Conference',
    description:
      'Digital Companion for the 9th Sustainable Campus Conference 2027 in Lisbon. Venue map, schedule, speakers and eco points.',
  },
  mapa: {
    title: 'Conference Map & Eco Points — CCS 2027',
    description:
      'Interactive venue floorplan of the 9th Sustainable Campus Conference 2027: event spaces, auditoriums, workshops and eco points of interest.',
  },
  programa: {
    title: 'Schedule & My Route — CCS 2027',
    description:
      'Full two-day schedule of the 9th Sustainable Campus Conference 2027 at UPL. Filter by theme and save your personal route.',
  },
  guia: {
    title: 'Mobility & Sustainable Event Guide — CCS 2027',
    description:
      'Public transit guide to the conference venue, CO₂ emissions estimator and sustainable participant checklist.',
  },
  parcerias: {
    title: 'Partners & Contacts — CCS 2027',
    description:
      'Institutional partners, operational entities, exhibitors and useful support contacts for the 9th Sustainable Campus Conference 2027 at UPL.',
  },
  privacidade: {
    title: 'Privacy & Terms of Use — CCS 2027',
    description:
      'Zero-tracking privacy policy, local storage usage and terms of use for the CCS 2027 Digital Companion.',
  },
  projetos: {
    title: 'EcoCampus Projects & Posters — CCS 2027',
    description:
      'Living archive of sustainability initiatives from Eco-Politécnico de Lisboa and the Sustainable Campus Network.',
  },
};

// ── Strings da interface partilhada (Layout + UI dinâmica) ──
export const UI_STRINGS = {
  pt: {
    skipLink: 'Saltar para o conteúdo principal',
    navAria: 'Navegação principal',
    logoAria: 'CCS 2027 — Página Inicial',
    openMenuAria: 'Abrir menu de navegação',
    closeMenuAria: 'Fechar menu de navegação',
    langSwitchToEn: 'Mudar idioma para Inglês (English)',
    langSwitchToPt: 'Mudar idioma para Português',
    ecoOnAria: 'Eco Mode ativo — desativar para ativar Motion Graphics e efeitos',
    ecoOffAria: 'Eco Mode desativado — ativar modo leve e baixa energia',
    ecoOnToast: 'Eco Mode ON — Modo leve ativo (animações reduzidas)',
    ecoOffToast: 'Eco Mode OFF — Motion Graphics e efeitos ativos',
    nav: {
      index: 'Início',
      mapa: 'Mapa',
      programa: 'Programa',
      parcerias: 'Parcerias',
      guia: 'Guia',
    },
    footer: {
      aboutText:
        '9.ª Conferência Campus Sustentável — dois dias de encontro, partilha de experiências e ação climática em Lisboa.',
      conferenceTitle: 'Conferência',
      linkHome: 'Início',
      linkMap: 'Mapa da Conferência',
      linkProgram: 'Programa & Meu Percurso',
      linkPartners: 'Parcerias & Contactos',
      linkGuide: 'Guia de Mobilidade',
      linkProjects: 'Arquivo de Projetos EcoCampus',
      orgTitle: 'Organização & Parceiros',
      orgUpl: 'Universidade Politécnica de Lisboa',
      orgRcs: 'Rede Campus Sustentável',
      orgEcoPl: 'Eco-Politécnico de Lisboa',
      orgEcoCampus: 'Programa EcoCampus (ABAAE)',
      viewPartners: 'Ver parceiros e contactos',
      copyright: '© 2027 CCS — Conferência Campus Sustentável · Lisboa.',
      privacy: 'Política de Privacidade',
      terms: 'Termos de Utilização',
    },
    map: {
      venueAlt: 'Planta ilustrada do recinto da Conferência Campus Sustentável 2027',
      zoomActive: 'Zoom ativo — saia do mapa para deslocar a página',
      zoomPrompt: 'Clique no mapa para ativar zoom',
      pointSingular: 'ponto no recinto',
      pointPlural: 'pontos no recinto',
      sessionsTitle: 'Sessões neste espaço',
      viewSessionsCta: 'Ver sessões no Programa',
      viewFullProgramCta: 'Consultar Programa Completo',
      eventSingular: 'evento',
      eventPlural: 'eventos',
    },
    program: {
      allDays: 'Todos os Dias',
      myRouteAll: 'O Meu Percurso — Dia 1 e Dia 2',
      fullProgramTitle: 'Programa Completo — 14 e 15 de Outubro',
      sessionSingular: 'sessão',
      sessionPlural: 'sessões',
      emptySavedTitle: 'Ainda não guardou sessões no seu percurso',
      emptyFilterTitle: 'Nenhuma sessão corresponde aos filtros selecionados',
      emptySavedDesc:
        'Explore o programa e clique em "Guardar no Percurso" nas sessões que pretende acompanhar.',
      emptyFilterDesc: 'Experimente limpar os filtros ou consultar todos os dias da conferência.',
      viewAllProgram: 'Ver todo o programa',
      day1Pill: 'Dia 1 · 14 Out',
      day2Pill: 'Dia 2 · 15 Out',
      viewMapAria: 'Ver {location} no mapa interativo',
      saveAria: 'Guardar {title} no meu percurso',
      removeAria: 'Remover {title} do meu percurso',
      savedLabel: 'Guardada no Percurso',
      removeLabel: 'Remover',
      saveBtnLabel: 'Guardar no Percurso',
    },
    guide: {
      roundTrip: 'Ida e volta: {km} km',
      highImpactBadge: 'Emissão elevada: considere Metro, Comboio ou Carris',
      savingsBadge: 'Poupa {kg} kg CO₂ face ao automóvel',
      selectedTag: 'Selecionado',
      zeroEmissions: 'Zero emissões',
      checklistStatus: '{done} de {total} ações concluídas ({pct}%)',
    },
    projects: {
      projectSingular: 'projeto',
      projectPlural: 'projetos',
      closeModalAria: 'Fechar detalhes do projeto',
      schoolLabel: 'Escola / Âmbito UPL',
      partnerLabel: 'Parceiro Institucional',
      summaryLabel: 'Resumo da Iniciativa',
      objectivesLabel: 'Objetivos',
      impactLabel: 'Indicadores de Impacto',
      odsLabel: 'Objetivos de Desenvolvimento Sustentável (ODS)',
      viewProgramBtn: 'Ver Programa da Conferência',
      closeBtn: 'Fechar',
      emptyTitle: 'Nenhum projeto encontrado',
      emptyDesc:
        'Não existem iniciativas que correspondam à sua pesquisa atual. Experimente outro termo ou limpe os filtros.',
      resetFiltersBtn: 'Limpar filtros e pesquisa',
      cardAria: 'Ver detalhes e impacto de {title}',
      viewDetailsBtn: 'Ver detalhes',
      odsPrefix: 'ODS',
    },
    privacy: {
      clearedMsg:
        'Dados locais eliminados com sucesso: o "Meu Percurso", a Checklist Sustentável e a preferência do Eco Mode (ccs2027_eco_mode_v2) foram limpos neste dispositivo.',
      nothingToClearMsg:
        'Não existiam dados guardados neste dispositivo. O armazenamento local encontra-se totalmente limpo.',
    },
  },
  en: {
    skipLink: 'Skip to main content',
    navAria: 'Main navigation',
    logoAria: 'CCS 2027 — Home',
    openMenuAria: 'Open navigation menu',
    closeMenuAria: 'Close navigation menu',
    langSwitchToEn: 'Switch language to English',
    langSwitchToPt: 'Switch language to Portuguese (Português)',
    ecoOnAria: 'Eco Mode ON — turn off to enable Motion Graphics and effects',
    ecoOffAria: 'Eco Mode OFF — turn on low-energy lightweight mode',
    ecoOnToast: 'Eco Mode ON — Lightweight mode active (reduced motion)',
    ecoOffToast: 'Eco Mode OFF — Motion Graphics and effects enabled',
    nav: {
      index: 'Home',
      mapa: 'Map',
      programa: 'Schedule',
      parcerias: 'Partners',
      guia: 'Guide',
    },
    footer: {
      aboutText:
        '9th Sustainable Campus Conference — two days of gathering, sharing experiences and climate action in Lisbon.',
      conferenceTitle: 'Conference',
      linkHome: 'Home',
      linkMap: 'Conference Map',
      linkProgram: 'Schedule & My Route',
      linkPartners: 'Partners & Contacts',
      linkGuide: 'Mobility Guide',
      linkProjects: 'EcoCampus Projects Archive',
      orgTitle: 'Organization & Partners',
      orgUpl: 'Polytechnic University of Lisbon (UPL)',
      orgRcs: 'Sustainable Campus Network',
      orgEcoPl: 'Eco-Politécnico de Lisboa',
      orgEcoCampus: 'EcoCampus Programme (ABAAE)',
      viewPartners: 'View partners and contacts',
      copyright: '© 2027 CCS — Sustainable Campus Conference · Lisbon.',
      privacy: 'Privacy Policy',
      terms: 'Terms of Use',
    },
    map: {
      venueAlt: 'Illustrated venue floorplan for the 2027 Sustainable Campus Conference',
      zoomActive: 'Zoom active — move outside the map to scroll the page',
      zoomPrompt: 'Click the map to enable zoom',
      pointSingular: 'venue point',
      pointPlural: 'venue points',
      sessionsTitle: 'Sessions in this space',
      viewSessionsCta: 'View sessions in Schedule',
      viewFullProgramCta: 'Browse Full Schedule',
      eventSingular: 'event',
      eventPlural: 'events',
    },
    program: {
      allDays: 'All Days',
      myRouteAll: 'My Route — Day 1 & Day 2',
      fullProgramTitle: 'Full Schedule — October 14 & 15',
      sessionSingular: 'session',
      sessionPlural: 'sessions',
      emptySavedTitle: 'You have not saved any sessions to your route yet',
      emptyFilterTitle: 'No sessions match the selected filters',
      emptySavedDesc:
        'Browse the schedule and click "Save to Route" on the sessions you want to attend.',
      emptyFilterDesc: 'Try clearing the filters or viewing all conference days.',
      viewAllProgram: 'View full schedule',
      day1Pill: 'Day 1 · Oct 14',
      day2Pill: 'Day 2 · Oct 15',
      viewMapAria: 'View {location} on the interactive map',
      saveAria: 'Save {title} to my route',
      removeAria: 'Remove {title} from my route',
      savedLabel: 'Saved to Route',
      removeLabel: 'Remove',
      saveBtnLabel: 'Save to Route',
    },
    guide: {
      roundTrip: 'Round trip: {km} km',
      highImpactBadge: 'High emissions: consider Metro, Train or Bus',
      savingsBadge: 'Saves {kg} kg CO₂ compared to driving',
      selectedTag: 'Selected',
      zeroEmissions: 'Zero emissions',
      checklistStatus: '{done} of {total} actions completed ({pct}%)',
    },
    projects: {
      projectSingular: 'project',
      projectPlural: 'projects',
      closeModalAria: 'Close project details',
      schoolLabel: 'UPL School / Scope',
      partnerLabel: 'Institutional Partner',
      summaryLabel: 'Initiative Summary',
      objectivesLabel: 'Objectives',
      impactLabel: 'Impact Indicators',
      odsLabel: 'Sustainable Development Goals (SDGs)',
      viewProgramBtn: 'View Conference Schedule',
      closeBtn: 'Close',
      emptyTitle: 'No projects found',
      emptyDesc:
        'No initiatives match your current search. Try another term or clear the filters.',
      resetFiltersBtn: 'Clear filters and search',
      cardAria: 'View details and impact of {title}',
      viewDetailsBtn: 'View details',
      odsPrefix: 'SDG',
    },
    privacy: {
      clearedMsg:
        'Local data cleared successfully: "My Route", the Sustainable Checklist and Eco Mode preference (ccs2027_eco_mode_v2) have been removed from this device.',
      nothingToClearMsg:
        'There was no saved data on this device. Local storage is completely clean.',
    },
  },
};

export function ui(path, params = {}, lang = getLang()) {
  const parts = path.split('.');
  let val = UI_STRINGS[lang === 'en' ? 'en' : 'pt'];
  for (const part of parts) {
    val = val?.[part];
  }
  if (typeof val !== 'string') return path;
  return val.replace(/\{(\w+)\}/g, (_, k) => (k in params ? String(params[k]) : `{${k}}`));
}

// ── Traduções EN para os elementos estáticos das páginas HTML (data-i18n / data-i18n-html / data-i18n-attr) ──
const PAGE_DOM_EN = {
  // INDEX
  'index.hero.imgAlt': 'Auditorium full of attentive participants during the Eco-Campus gathering',
  'index.hero.title': 'Sustainable Campus 2027',
  'index.hero.subtitle':
    'Two days of in-person gatherings, hands-on workshops and open conversations. Navigate the venue map, discover where each session takes place and experience the conference with a lighter footprint.',
  'index.hero.ctaMap': 'Explore Event Map',
  'index.hero.ctaProgram': 'View Schedule',
  'index.strip.days': '2 Conference Days',
  'index.strip.spaces': '5 Venue Spaces',
  'index.strip.sessions': '11 Sessions & Workshops',
  'index.strip.eco': '6 Eco Points of Interest',
  'index.exp.eyebrow': 'The Lisbon Gathering',
  'index.exp.heading': 'Made by people, to be lived in person.',
  'index.exp.desc':
    'More than formal presentations, CCS 2027 is a space for conversation between students, researchers, staff and the local community.',
  'index.card1.imgAlt': 'Participants and volunteers at the welcome and registration desk with reusable bags',
  'index.card1.eyebrow': 'Venue · Wayfinding',
  'index.card1.title': 'Conference Map',
  'index.card1.desc':
    'See exactly where the Main Auditorium, workshop rooms, coffee atrium and eco points are located across the venue.',
  'index.card1.cta': 'Open Venue Map',
  'index.card2.imgAlt': 'Participants in lively conversation at the welcome and exhibition space',
  'index.card2.eyebrow': 'Oct 14–15 · Agenda',
  'index.card2.title': 'Workshops & Route',
  'index.card2.desc':
    'Explore debates, open labs and practical workshops across both days and bookmark your favourite sessions.',
  'index.card2.cta': 'Plan My Route',
  'index.card3.imgAlt': 'Participants socializing and sharing ideas in the conference atrium',
  'index.card3.eyebrow': 'Sustainable Living',
  'index.card3.title': 'Community, Water & Mobility',
  'index.card3.desc':
    'Bring your reusable bottle, enjoy sustainable breaks and meals, and calculate your travel footprint.',
  'index.card3.cta': 'Open Practical Guide',
  'index.spot.imgAlt': 'Speaker at the lectern during a talk at the Eco-Campus gathering',
  'index.spot.eyebrow': 'Who Makes It Happen',
  'index.spot.heading': 'Real conversations with those building a sustainable future.',
  'index.spot.quote':
    '“We want a conference close to people — where we learn from real successes and challenges on the ground, share a meal in the garden and leave with practical ideas to apply the very next week.”',
  'index.spot.author': 'Prof. Maria Teresa Pinto · Chair of the Organizing Committee',
  'index.spot.speakersHeading': 'Featured speakers and facilitators',
  'index.spot.s1Role': 'Sustainable Campus Network',
  'index.spot.s1Meta': 'Day 1 · 09:45 · Main Auditorium',
  'index.spot.s2Role': 'Food & Local Producers',
  'index.spot.s2Meta': 'Day 2 · 09:30 · Workshop Room A',
  'index.spot.s3Role': 'Self-Consumption & Clean Energy',
  'index.spot.s3Meta': 'Day 1 · 11:00 · Panel Room B',
  'index.spot.s4Role': 'Urban Gardens & Pollinators',
  'index.spot.s4Meta': 'Day 2 · 11:00 · Outdoor Garden',
  'index.mapBand.eyebrow': 'Interactive Venue Plan',
  'index.mapBand.heading': 'Everything in one venue, steps apart.',
  'index.mapBand.desc':
    'Check where each session happens on the map and immediately locate the eco points prepared for your day:',
  'index.mapBand.item1':
    '<strong>Event Spaces:</strong> Main Auditorium, Atrium &amp; Café, Workshop Room A, Panel Room B and Outdoor Garden.',
  'index.mapBand.item2':
    '<strong>Eco Points of Interest:</strong> Filtered Water Station, Solar Terrace, Bike Park, Zero-Waste Island and Plant-Based Canteen.',
  'index.mapBand.cta': 'Open Interactive Map',
  'index.mapBand.imgAlt': 'Preview of the illustrated venue floorplan showing conference rooms and eco points',
  'index.mapBand.caption': 'Event Floorplan · Auditoriums, Workshops & Eco Points',
  'index.mapBand.explore': 'Explore now',
  'index.feat.eyebrow': 'Featured Programme',
  'index.feat.heading': 'Debates open to the public.',
  'index.feat.desc':
    'Every session sets aside time for audience questions and direct dialogue with speakers. Check each room on the venue map.',
  'index.feat.imgAlt': 'Panel of four speakers in a roundtable discussion on the conference stage',
  'index.feat.cta': 'View full schedule',
  'index.feat.a1Meta': 'Day 1 · 09:00 · Main Auditorium',
  'index.feat.a1Title': 'Opening Session — Collective Commitment to Sustainability',
  'index.feat.a1Desc':
    'Welcome to participants, presentation of the Zero-Waste venue spaces and shared priorities for both days.',
  'index.feat.mapRoom': 'View room on map →',
  'index.feat.a2Meta': 'Day 1 · 14:00 · Main Auditorium',
  'index.feat.a2Title': 'Roundtable: Circular Economy — From Waste to Resource',
  'index.feat.a2Desc':
    'Community composting, equipment reuse and eliminating single-use disposables at public events.',
  'index.feat.a2Speaker': 'Moderator: Dr. Inês Duarte',
  'index.feat.a3Meta': 'Day 2 · 11:00 · Garden & Outdoor Pergola',
  'index.feat.a3Title': 'Outdoor Workshop: Urban Gardens & Pollinator Habitats',
  'index.feat.a3Desc':
    'Hands-on session in the green courtyard featuring productive beds, native plants and live composting.',
  'index.feat.a3Speaker': 'Dr. Helena Marques & QUERCUS Association',
  'index.feat.mapSpace': 'View space on map →',
  'index.cta.heading': 'Travel with a smaller ecological footprint.',
  'index.cta.desc':
    'See how to reach the venue by public transit or bicycle, estimate your travel footprint and prepare your sustainable checklist.',
  'index.cta.guide': 'Mobility Guide',
  'index.cta.map': 'Conference Map',

  // MAPA
  'mapa.hero.eyebrow': 'Venue Wayfinding',
  'mapa.hero.heading': 'Conference Map & Eco Points.',
  'mapa.hero.desc':
    'Find where keynotes, workshops and conference panels take place, and locate filtered water stations, solar canopy, bike parking and green areas.',
  'mapa.filtersAria': 'Filter venue spaces',
  'mapa.resetBtn': 'Center Map',
  'mapa.mapAria': 'Interactive conference venue map with event rooms and eco points',
  'mapa.listAria': 'List of event spaces and eco points',
  'mapa.legendTitle': 'Venue Legend:',
  'mapa.legendEvent': 'Event Spaces (Auditoriums, Workshops & Atrium)',
  'mapa.legendEco': 'Eco Points of Interest (Water, Solar, Bikes & Zero Waste)',

  // PROGRAMA
  'programa.hero.eyebrow': 'Schedule & My Route',
  'programa.hero.heading': 'Conference Schedule.',
  'programa.hero.desc':
    'Two days of keynotes, panels and workshops across the venue. Bookmark the sessions you want to build your personal route.',
  'programa.localNoticePrefix': 'Showing sessions in:',
  'programa.showAllSpaces': 'Show all spaces',
  'programa.dayFiltersAria': 'Filter by day',
  'programa.myRouteBtn': 'Show Only My Route',
  'programa.axisFiltersAria': 'Filter by thematic axis',

  // GUIA
  'guia.hero.eyebrow': 'Practical Guide',
  'guia.hero.heading': 'Mobility & Sustainability Guide.',
  'guia.hero.desc':
    'How to reach the conference venue by public transit or bicycle, CO₂ emissions estimator and a practical low-impact checklist.',
  'guia.transit.eyebrow': 'Getting to the Venue',
  'guia.transit.heading': 'Mobility to the Conference.',
  'guia.transit.mapBtn': 'Open Venue Map',
  'guia.t1.eyebrow': 'Rail Transit',
  'guia.t1.title': 'Metro & Train (CP)',
  'guia.t1.sub': 'Direct link to the Electric Shuttle',
  'guia.t1.b1':
    '<strong>Lisbon Metro:</strong> Main lines with quick transfer to the event electric shuttle.',
  'guia.t1.b2':
    '<strong>Urban Train (CP):</strong> Congestion-free arrival across metropolitan rail lines.',
  'guia.t1.b3':
    '<strong>Electric Shuttle:</strong> Runs every 15 minutes straight to Praça Norte (Accessible Entrance).',
  'guia.t1.cta': 'View Entrance & Shuttle on Map',
  'guia.t2.eyebrow': 'Zero Emissions',
  'guia.t2.title': 'Bike, Gira & Walking Route',
  'guia.t2.sub': 'Perimeter cycle path · West Gate',
  'guia.t2.b1':
    '<strong>Covered Bike Park:</strong> 80 supervised spaces by the West Gate with air pump and basic repair tools.',
  'guia.t2.b2':
    '<strong>Shared Mobility:</strong> Shared bicycle and scooter docking station at the venue entrance.',
  'guia.t2.b3':
    '<strong>Pedestrian Access:</strong> Tree-lined sidewalks and step-free crossings straight to the Central Atrium.',
  'guia.t2.cta': 'View Bike Park',
  'guia.t3.eyebrow': 'Inside the Venue',
  'guia.t3.title': 'Water, Food & Zero Waste',
  'guia.t3.sub': 'Central Plaza & South Garden',
  'guia.t3.b1':
    '<strong>Free Hydration:</strong> Filtered water station next to the Atrium to refill your reusable bottle.',
  'guia.t3.b2':
    '<strong>Plant-Based Canteen:</strong> Seasonal meals and reusable tableware in the South Pavilion beside the urban garden.',
  'guia.t3.b3':
    '<strong>Zero-Waste Island:</strong> Guided waste sorting and on-site composting in the South Garden.',
  'guia.t3.cta': 'View Eco Points on Map',
  'guia.tip':
    '<strong>Every space under a 3-minute walk:</strong> Main Auditorium, Atrium &amp; Registration, Workshop Room A, Panel Room B and the Outdoor Garden are all connected by flat, accessible paths.',
  'guia.co2.eyebrow': 'Environmental Simulator',
  'guia.co2.heading': 'CO₂ Emissions Estimator.',
  'guia.co2.desc':
    'Calculate the estimated carbon footprint of your round trip to the conference venue and compare different transport modes.',
  'guia.co2.distanceLabel': 'One-way distance (km)',
  'guia.co2.distanceInputAria': 'Select one-way distance in kilometres',
  'guia.co2.quickDistancesAria': 'Quick distance presets',
  'guia.co2.modeHeading': 'Transport mode',
  'guia.co2.modeGroupAria': 'Select transport mode',
  'guia.co2.resultEyebrow': 'Round-Trip Estimate',
  'guia.co2.compareHeading': 'Comparison by Mode (Round Trip)',
  'guia.co2.footnote':
    'Average emission factors per passenger-km: Fuel car (0.171 kg/km), Urban bus (0.089 kg/km), Electric Metro / Train in Portugal (0.028 kg/km), Bicycle / Walking (0.000 kg/km).',
  'guia.check.eyebrow': 'Individual Commitment',
  'guia.check.heading': 'Sustainable Participant Checklist.',
  'guia.check.desc':
    'Small actions significantly reduce the conference environmental footprint. Your progress is saved on this device.',
  'guia.check.completeBadge': 'Goal achieved!',
  'guia.check.progressAria': 'Sustainable participant checklist progress',
  'guia.check.storageNote': 'Progress saved automatically in <code>localStorage</code>.',
  'guia.check.resetBtn': 'Reset checklist',

  // PARCERIAS
  'parcerias.hero.eyebrow': 'Partners & Organization',
  'parcerias.hero.heading': 'Partners & Network.',
  'parcerias.hero.desc':
    'Meet the academic institutions, environmental programmes and operational partners involved in the 9th Sustainable Campus Conference, along with useful support contacts during the event.',
  'parcerias.b1.eyebrow': 'Institutional Cooperation',
  'parcerias.b1.heading': 'Institutional Partners.',
  'parcerias.b1.visitBtn': 'Visit official website',
  'parcerias.p1.tag': 'Host Institution',
  'parcerias.p1.title': 'Polytechnic University of Lisbon (UPL)',
  'parcerias.p1.desc':
    'Host institution of the 9th CCS 2027, mobilizing its schools (ESCS, ESELx, ESML, ISEL, ESSL and Presidency) towards carbon neutrality by 2035.',
  'parcerias.p2.tag': 'National Network',
  'parcerias.p2.title': 'Sustainable Campus Network',
  'parcerias.p2.desc':
    'National cooperation network connecting students, faculty and staff across Portuguese higher education for the ecological transition.',
  'parcerias.p3.tag': 'Internal Programme',
  'parcerias.p3.title': 'Eco-Politécnico de Lisboa',
  'parcerias.p3.desc':
    'Internal UPL sustainability programme leading EcoCampus initiatives across energy efficiency, waste management and soft mobility.',
  'parcerias.p4.tag': 'Environmental Certification',
  'parcerias.p4.title': 'EcoCampus Programme / ABAAE',
  'parcerias.p4.desc':
    'Blue Flag Association of Environment and Education programme promoting continuous environmental management and 3-year action plans across higher education institutions.',
  'parcerias.p5.tag': 'International Assessment',
  'parcerias.p5.desc':
    'International university sustainability ranking evaluating campus infrastructure, energy, waste, water, transport and education — placing UPL among the top 200 sustainable institutions worldwide.',
  'parcerias.b2.eyebrow': 'Operations & Themes',
  'parcerias.b2.heading': 'Operational Partners & Exhibitors.',
  'parcerias.op1.tag': 'Food & Social Welfare',
  'parcerias.op1.title': 'SASUPL — UPL Social Welfare Services',
  'parcerias.op1.desc':
    'Operation of the sustainable venue canteen with daily plant-based options, “Home Meal” microwave stations and free filtered water.',
  'parcerias.op1.cta': 'Locate canteen on Map',
  'parcerias.op2.tag': 'Zero Food Waste',
  'parcerias.op2.desc':
    'Active partnership fighting food waste across UPL university canteens, ensuring surplus wholesome meals are redistributed to the community.',
  'parcerias.op2.note': 'Active across university canteens and the conference venue',
  'parcerias.op3.tag': 'Public Transit',
  'parcerias.op3.title': 'Public Mobility (Carris · Lisbon Metro · CP)',
  'parcerias.op3.desc':
    'Coordinated sustainable transit links between Benfica, Chelas and Parque das Nações campuses via bus, metro and urban rail.',
  'parcerias.op3.cta1': 'Mobility Guide',
  'parcerias.op3.cta2': 'View access & shuttle on Map',
  'parcerias.op4.tag': 'Thematic Framework',
  'parcerias.op4.title': 'SDGs — 2030 Agenda (UN)',
  'parcerias.op4.desc':
    'Strategic framework guiding all talks, posters and EcoCampus initiatives presented throughout the two conference days.',
  'parcerias.op4.cta': 'Explore EcoCampus Projects',
  'parcerias.b3.eyebrow': 'Participant Support',
  'parcerias.b3.heading': 'Useful Conference Contacts.',
  'parcerias.b3.desc':
    'Organizing team support channels during October 14–15, 2027 and on-site emergency contacts.',
  'parcerias.c1.tag': 'Organization',
  'parcerias.c1.title': 'CCS 2027 Secretariat',
  'parcerias.c1.desc':
    'Questions about registration, schedule, talks and logistics on October 14 and 15 (08:30–18:30).',
  'parcerias.c2.tag': 'Campus Inclusion',
  'parcerias.c2.title': 'Accessibility & Reduced Mobility Support',
  'parcerias.c2.desc':
    'On-site support team at Praça Norte and main venue entrances, with step-free routes and adapted lifts.',
  'parcerias.c2.cta': 'Request advance assistance',
  'parcerias.c3.tag': 'Safety & Health',
  'parcerias.c3.title': 'Emergency & First Aid',
  'parcerias.c3.desc':
    'Signposted first-aid stations next to the Central Atrium and venue entrances. In case of medical or safety emergency, call 112 immediately.',
  'parcerias.c3.cta': 'Call 112 (European Emergency)',
  'parcerias.c4.tag': 'On-Site Meeting Point',
  'parcerias.c4.title': 'Central Atrium & Accessible Entrance',
  'parcerias.c4.desc':
    'Registration desk, support volunteers and electric shuttle stop at Praça Norte beside the Main Auditorium.',
  'parcerias.c4.cta': 'View on Venue Map',

  // PRIVACIDADE
  'priv.hero.eyebrow': 'Transparency & Data',
  'priv.hero.heading': 'Privacy & Transparency.',
  'priv.hero.desc':
    'The Digital Companion for the 9th Sustainable Campus Conference 2027 was built on privacy-by-design and low-carbon digital principles.',
  'priv.hero.btn1': 'Privacy Policy',
  'priv.hero.btn2': 'Terms of Use',
  'priv.p.eyebrow': 'Privacy by Design',
  'priv.p.heading': 'Privacy Policy.',
  'priv.p.cardTitle': 'Zero tracking cookies and zero external analytics',
  'priv.p.cardDesc':
    'This website uses no advertising cookies, behavioural profiling or third-party analytics. Because no tracking or third-party data collection takes place, no cookie consent banner is shown while browsing.',
  'priv.p.fontsTitle': 'Locally hosted fonts',
  'priv.p.fontsDesc':
    'The <strong>Inter</strong> and <strong>Instrument Serif</strong> font families are served entirely from local site files, avoiding requests to external font servers and ensuring fast, private loading on every page.',
  'priv.p.storageTitle': 'Local device storage (<code>localStorage</code>)',
  'priv.p.storageDesc':
    'Only user-requested features store preferences locally in your browser — namely saved sessions in <strong>&ldquo;My Route&rdquo;</strong> (<a href="/programa.html" class="text-forest font-semibold hover:underline">Schedule</a>), <strong>&ldquo;Sustainable Checklist&rdquo;</strong> progress (<a href="/guia.html" class="text-forest font-semibold hover:underline">Mobility Guide</a>), language choice (<code>ccs2027_lang</code>) and the <strong>Eco Mode</strong> preference (<code>ccs2027_eco_mode_v2</code>). This data stays strictly on your device and is never sent to external servers.',
  'priv.p.clearBtn': 'Clear data stored on this device',
  'priv.p.mapTitle': 'Venue Floorplan',
  'priv.p.mapDesc':
    'When visiting the <a href="/mapa.html" class="text-forest font-semibold hover:underline">Interactive Map</a> page, your browser loads only the local illustrated conference venue plan, with zero requests to external map servers and zero collection of user location data.',
  'priv.t.eyebrow': 'Academic Terms',
  'priv.t.heading': 'Terms of Use.',
  'priv.t.p1':
    'This website is an <strong>academic prototype</strong> designed as a Digital Companion supporting the 9th Sustainable Campus Conference 2027 at the Polytechnic University of Lisbon (UPL).',
  'priv.t.p2':
    'Information regarding public transit timetables, pedestrian access, canteens and UPL school rooms is provided for guidance and should be confirmed via official channels of <a href="https://www.upl.pt/" target="_blank" rel="noopener noreferrer" class="text-forest font-semibold hover:underline">UPL</a>, Carris, Metro de Lisboa and CP — Comboios de Portugal.',
  'priv.t.attrTitle': 'Open data and attributions:',
  'priv.t.attr1': 'Vector iconography based on Lucide Icons (ISC licence).',
  'priv.t.attr2':
    'Typography: Inter &amp; Instrument Serif (SIL Open Font License 1.1), served locally via <code>@fontsource</code>.',

  // PROJETOS
  'proj.hero.eyebrow': 'Eco-Politécnico de Lisboa · Sustainable Campus Network',
  'proj.hero.heading': 'EcoCampus Projects.',
  'proj.hero.desc':
    'Living archive of initiatives transforming UPL campuses into living labs for sustainability, circular economy, energy efficiency and low-carbon mobility.',
  'proj.searchLabel': 'Search projects by keyword',
  'proj.searchPlaceholder': 'Search by title, school, partner or SDG...',
  'proj.clearSearchAria': 'Clear search',
  'proj.axisFiltersAria': 'Filter projects by thematic axis',
};

export function applyPageTranslations(lang = getLang()) {
  const isEn = lang === 'en';
  const page = document.querySelector('main')?.dataset?.page || 'index';

  // Title & Meta description
  if (cachedMeta.title === null) {
    cachedMeta.title = document.title;
    const descEl = document.querySelector('meta[name="description"]');
    cachedMeta.description = descEl ? descEl.getAttribute('content') || '' : '';
  }
  const metaDescEl = document.querySelector('meta[name="description"]');
  if (isEn && PAGE_META_EN[page]) {
    document.title = PAGE_META_EN[page].title;
    if (metaDescEl) metaDescEl.setAttribute('content', PAGE_META_EN[page].description);
  } else {
    document.title = cachedMeta.title;
    if (metaDescEl) metaDescEl.setAttribute('content', cachedMeta.description);
  }

  // [data-i18n] plain text
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (!cachedPtText.has(el)) {
      cachedPtText.set(el, el.textContent);
    }
    if (isEn && key in PAGE_DOM_EN) {
      el.textContent = PAGE_DOM_EN[key];
    } else {
      el.textContent = cachedPtText.get(el);
    }
  });

  // [data-i18n-html] rich inline HTML
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const key = el.getAttribute('data-i18n-html');
    if (!cachedPtHtml.has(el)) {
      cachedPtHtml.set(el, el.innerHTML);
    }
    if (isEn && key in PAGE_DOM_EN) {
      el.innerHTML = PAGE_DOM_EN[key];
    } else {
      el.innerHTML = cachedPtHtml.get(el);
    }
  });

  // [data-i18n-attr] e.g. "alt:index.hero.imgAlt,aria-label:..."
  document.querySelectorAll('[data-i18n-attr]').forEach(el => {
    const spec = el.getAttribute('data-i18n-attr') || '';
    if (!cachedPtAttrs.has(el)) {
      const orig = {};
      spec.split(',').forEach(pair => {
        const [attr] = pair.split(':').map(s => s.trim());
        if (attr) orig[attr] = el.getAttribute(attr) ?? '';
      });
      cachedPtAttrs.set(el, orig);
    }
    const origAttrs = cachedPtAttrs.get(el);
    spec.split(',').forEach(pair => {
      const [attr, key] = pair.split(':').map(s => s.trim());
      if (!attr || !key) return;
      if (isEn && key in PAGE_DOM_EN) {
        el.setAttribute(attr, PAGE_DOM_EN[key]);
      } else if (attr in origAttrs) {
        el.setAttribute(attr, origAttrs[attr]);
      }
    });
  });
}

// ── Traduções EN para dados dinâmicos (locations, schedule, projects, guia) ──
const CATEGORIES_EN = {
  all: 'All',
  event: 'Event Spaces',
  eco: 'Eco Points',
};

const LOCATIONS_EN = {
  'auditorio-principal': {
    name: 'Main Auditorium',
    shortName: 'Main Auditorium',
    badge: 'Plenaries & Keynotes',
    address: 'Central Pavilion · West Wing',
    floor: 'Floor 0 · Seating for 280 participants',
    description:
      'Main stage of the conference: hosts the Opening Session, keynote talks, circular economy roundtable and the closing Lisbon Declaration.',
    accessibility:
      'Step-free access directly from the Atrium, reserved front-row seating and hearing-loop audio system.',
  },
  'atrio-central': {
    name: 'Atrium & Registration',
    shortName: 'Atrium & Café',
    badge: 'Welcome & Networking',
    address: 'Central Nave · North Entrance',
    floor: 'Floor 0 · Registration Desk & Coffee Area',
    description:
      'Welcome hub of the event. Paperless check-in, volunteer support desk, fair-trade coffee breaks and informal conversations with speakers.',
    accessibility: 'Wide ground-level entrance from the outdoor plaza, lowered service counter and tactile signage.',
  },
  'sala-workshops-a': {
    name: 'Workshop Room A — Circular Lab',
    shortName: 'Workshops A',
    badge: 'Workshops & Co-creation',
    address: 'East Wing · Floor 1',
    floor: 'Floor 1 · Collaborative tables (60 seats)',
    description:
      'Bright space equipped for hands-on sessions and working groups: workshops on SDGs in academic curricula and sustainable campus dining.',
    accessibility: 'Connected to the Atrium via gentle ramp and adapted lift with voice guidance.',
  },
  'sala-paineis-b': {
    name: 'Panel Room B — Energy & Mobility',
    shortName: 'Panels B',
    badge: 'Technical Panels',
    address: 'East Wing · Floor 0',
    floor: 'Floor 0 · Modular auditorium (120 seats)',
    description:
      'Dedicated room for technical panels, open labs and debates on energy efficiency, water monitoring, environmental health and low-carbon mobility.',
    accessibility: 'Direct step-free ground-floor entrance via the East Wing.',
  },
  'jardim-exterior': {
    name: 'Outdoor Garden & Pergola',
    shortName: 'Outdoor Garden',
    badge: 'Outdoors & Community',
    address: 'South Courtyard · Green Zone',
    floor: 'Outdoors · Shaded pergola and lawn amphitheatre',
    description:
      'Landscaped courtyard at the heart of the venue for outdoor workshops on urban biodiversity, shared shaded meals and cultural moments.',
    accessibility: 'Firm, level pathways suitable for wheelchairs and strollers.',
  },
  'eco-agua': {
    name: 'Filtered Water Station',
    shortName: 'Filtered Water',
    badge: 'Eco Point · Hydration',
    address: 'Threshold between Atrium and South Garden',
    floor: 'Covered outdoors · Free access 08:30–19:00',
    description:
      'Free chilled and still filtered water fountain for refilling reusable bottles. The conference operates free of single-use plastic bottles and cups.',
    accessibility: 'Dual-height taps for comfortable wheelchair access.',
  },
  'eco-solar': {
    name: 'Photovoltaic Solar Terrace',
    shortName: 'Solar Canopy',
    badge: 'Eco Point · Clean Energy',
    address: 'Walkway between Atrium and East Wing',
    floor: 'Solar Pergola · Live energy display',
    description:
      'Demonstrative photovoltaic canopy powering sound, lighting and low-power charging stations across the venue during both event days.',
    accessibility: 'Visible along the flat walkway linking Central Atrium and Room B.',
  },
  'eco-bicicletas': {
    name: 'Bike Park & Soft Mobility',
    shortName: 'Bike Park',
    badge: 'Eco Point · Mobility',
    address: 'West Gate · Next to Cycle Path',
    floor: 'Covered outdoors · 80 racks + air pump',
    description:
      'Supervised covered parking for bicycles and scooters, featuring a mini repair station and direct connection to the perimeter cycle path.',
    accessibility: 'Barrier-free direct entry from the venue cycle lane.',
  },
  'eco-compostagem': {
    name: 'Zero-Waste Island & Composting',
    shortName: 'Zero Waste',
    badge: 'Eco Point · Circular Economy',
    address: 'East Edge of South Garden',
    floor: 'South Courtyard · 4-stream sorting + composter',
    description:
      'Volunteer-supported waste sorting station and on-site composting for coffee grounds and organic scraps turned into garden compost.',
    accessibility: 'Located along the main garden path on flat paving.',
  },
  'eco-cantina': {
    name: 'Plant-Based Canteen & Urban Garden',
    shortName: 'Canteen & Garden',
    badge: 'Eco Point · Food',
    address: 'South Pavilion · Herb Garden',
    floor: 'Floor 0 · Meals 12:00–15:00 & All-day café',
    description:
      'Plant-forward dining area serving seasonal ingredients from local growers, reusable tableware and raised beds of culinary herbs grown on site.',
    accessibility: 'Wheelchair-accessible tables and direct ground-level entry.',
  },
  'eco-acessibilidade': {
    name: 'Accessible Entrance & Electric Shuttle',
    shortName: 'Shuttle & Access',
    badge: 'Eco Point · Universal Access',
    address: 'North Plaza · Main Entrance',
    floor: 'Outdoors · Electric shuttle every 15 min',
    description:
      'Step-free arrival plaza served by the electric shuttle linking Metro and Train stations, with in-person mobility assistance and meeting point.',
    accessibility: 'Continuous tactile paving to the Central Atrium and accessible drop-off bay.',
  },
};

const DAYS_EN = {
  dia1: { label: 'Day 1 — Oct 14', title: 'Strategy, People & Practice' },
  dia2: { label: 'Day 2 — Oct 15', title: 'Territory, Community & Action' },
};

const AXES_EN = {
  all: 'All Themes',
  circular: 'Circular Economy',
  energy: 'Energy & Water',
  mobility: 'Mobility',
  food: 'Food',
  education: 'Teaching & Curricula',
};

const SESSIONS_EN = {
  s01: {
    title: 'Opening Session — Collective Commitment to Sustainability',
    speaker: 'Prof. Maria Teresa Pinto, Chair of the Organizing Committee',
    location: 'Main Auditorium (Central Pavilion)',
    description:
      'Welcome to participants of the 9th Sustainable Campus Conference. Overview of the two days, sharing of best practices across academic communities and introduction to the Zero-Waste venue.',
  },
  s02: {
    title: 'Keynote: From Declaration to Action — Participatory Climate Governance',
    speaker: 'Prof. João Santos, Coordinator of the Sustainable Campus Network',
    location: 'Main Auditorium (Central Pavilion)',
    description:
      'An open conversation on how students, faculty and technical teams turn institutional pledges into measurable daily climate action targets.',
  },
  s03: {
    title: 'Workshop: Integrating the SDGs into Academic Life and Curricula',
    speaker: 'Dr. Ana Beatriz Ferreira, Environmental Education Specialist',
    location: 'Workshop Room A — Circular Lab (Floor 1)',
    description:
      'Hands-on collaborative table session to design interdisciplinary projects connected to the Sustainable Development Goals.',
  },
  s04: {
    title: 'Panel: Energy Efficiency & Solar Self-Consumption in Public Spaces',
    speaker: 'Eng. Carlos Mendes & Eng. Sofia Lopes',
    location: 'Panel Room B — Energy & Mobility (Floor 0)',
    description:
      'Real-world results from energy retrofits, photovoltaic pergolas and smart lighting and HVAC control achieving a 34% drop in consumption.',
  },
  s05: {
    title: 'Roundtable: Circular Economy — From Waste to Resource',
    speaker: 'Moderator: Dr. Inês Duarte, Circular Facilitator',
    location: 'Main Auditorium (Central Pavilion)',
    description:
      'Interactive debate on community composting, equipment reuse, cutting single-use plastics and sustainable public procurement.',
  },
  s06: {
    title: 'Open Lab: Participatory Water Monitoring',
    speaker: 'Prof. Rui Almeida, Water Resources Researcher',
    location: 'Panel Room B — Energy & Mobility (Floor 0)',
    description:
      'Live demonstration of flow sensors, rainwater harvesting and practical strategies to cut water waste in buildings.',
  },
  s07: {
    title: 'Talk: Environmental Health, Thermal Comfort & Clean Air',
    speaker: 'Dr. Marta Vieira, Environmental Health Researcher',
    location: 'Panel Room B — Energy & Mobility (Floor 0)',
    description:
      'How urban tree canopies, natural ventilation and lower car traffic improve well-being and indoor/outdoor air quality.',
  },
  s08: {
    title: 'Forum: Sustainable Food & Low-Impact Canteens',
    speaker: 'Chef Miguel Pires & Dr. Catarina Nobre',
    location: 'Workshop Room A — Circular Lab (Floor 1)',
    description:
      'From local farm to plate: creating flavourful plant-based menus, curbing food waste with solidarity networks and eliminating disposable packaging.',
  },
  s09: {
    title: 'Panel: Active Mobility & Public Transit Connections',
    speaker: 'Eng. Pedro Rodrigues, Urban Mobility Specialist',
    location: 'Panel Room B — Energy & Mobility (Floor 0)',
    description:
      'Practical car-free commuting solutions: safe bike lanes, last-mile electric shuttles and seamless Metro and rail integration.',
  },
  s10: {
    title: 'Outdoor Workshop: Urban Gardens & Pollinator Habitats',
    speaker: 'Dr. Helena Marques & QUERCUS Association',
    location: 'Outdoor Garden & Pergola (South Courtyard)',
    description:
      'Hands-on courtyard workshop covering productive planting beds, drought-tolerant native flora and composting event organics.',
  },
  s11: {
    title: 'Closing Session — Lisbon Declaration for Climate Action',
    speaker: 'CCS 2027 Organizing Committee & Sustainable Campus Network',
    location: 'Main Auditorium (Central Pavilion)',
    description:
      'Collaborative wrap-up of the two-day conference, collective signing of the Lisbon Declaration and farewell cultural gathering.',
  },
};

const TRANSPORT_MODES_EN = {
  car: 'Fuel car',
  bus: 'Bus (Carris)',
  transit: 'Metro / Train (CP)',
  active: 'Bicycle / Walking',
};

const CHECKLIST_EN = {
  c1: {
    title: 'Travel by public transit or active mobility',
    detail: 'Choose Metro, Train (CP), electric shuttle, cycling or walking to reach the venue.',
  },
  c2: {
    title: 'Bring a reusable water bottle',
    detail: 'Refill for free at the Filtered Water Station by the Atrium and South Garden.',
  },
  c3: {
    title: 'Use the digital companion paper-free',
    detail: 'Check timetables, session rooms and the venue map directly on your phone.',
  },
  c4: {
    title: 'Bring a reusable mug or cup',
    detail: 'Avoid disposable cups during coffee breaks in the Central Atrium between sessions.',
  },
  c5: {
    title: 'Choose plant-based meals at the Canteen & Garden',
    detail: 'Enjoy seasonal menus from local growers in the South Pavilion next to the urban garden.',
  },
  c6: {
    title: 'Sort waste properly at the Zero-Waste Island',
    detail: 'Use the recycling and on-site composting stations located in the South Garden.',
  },
  c7: {
    title: 'Plan "My Route" in advance',
    detail: 'Bookmark your priority sessions in the Schedule and locate each room on the Conference Map.',
  },
};

const ODS_NAMES_EN = {
  2: 'Zero Hunger',
  3: 'Good Health and Well-being',
  4: 'Quality Education',
  6: 'Clean Water and Sanitation',
  7: 'Affordable and Clean Energy',
  9: 'Industry, Innovation and Infrastructure',
  10: 'Reduced Inequalities',
  11: 'Sustainable Cities and Communities',
  12: 'Responsible Consumption and Production',
  13: 'Climate Action',
  15: 'Life on Land',
  17: 'Partnerships for the Goals',
};

const PROJECTS_EN = {
  p01: {
    title: 'SolarPoli — Solar Self-Consumption across UPL Campuses',
    partner: 'ADENE — Energy Agency',
    summary:
      'Installation of 480 photovoltaic panels across ISEL and ESCS rooftops totalling 210 kWp. A collective self-consumption system supplying 38% of both campuses’ electricity demand.',
    impact: [
      { label: 'Installed capacity', value: '210 kWp' },
      { label: 'Annual CO₂ cut', value: '– 92 t' },
      { label: 'Annual savings', value: '€ 47,000' },
    ],
    objectives:
      'Reduce UPL campus energy dependence, foster applied research in renewables and offer a living lab for electrical engineering students.',
  },
  p02: {
    title: 'AquaCampus — Smart Water Management',
    partner: 'EPAL — Lisbon Water Utility',
    summary:
      'IoT sensor network monitoring campus water use in real time across UPL. Automated leak detection and weather-driven irrigation optimization for green spaces.',
    impact: [
      { label: 'Usage reduction', value: '– 28%' },
      { label: 'Leaks detected', value: '14 in 6 months' },
      { label: 'Installed sensors', value: '86' },
    ],
    objectives:
      'Deploy smart water management that minimizes waste, cuts operating costs and serves as a replicable model for higher education institutions.',
  },
  p03: {
    title: 'CircularLab — Circular Economy in the Lab',
    partner: 'Lipor — Intermunicipal Waste Management',
    summary:
      'Reuse and recycling programme for lab consumables: reagents, glassware, plastics and electronics, backed by a digital inter-school sharing platform across UPL.',
    impact: [
      { label: 'Diverted from landfill', value: '12 t/year' },
      { label: 'Reused items', value: '2,400 items' },
      { label: 'Participating schools', value: '5' },
    ],
    objectives:
      'Build a circular-economy ecosystem connecting UPL schools, reducing laboratory waste and promoting shared equipment.',
  },
  p04: {
    title: 'BioCorredores UPL — Urban Biodiversity Between Campuses',
    partner: 'QUERCUS — National Nature Conservation Association',
    summary:
      'Ecological corridors connecting Benfica and Chelas campuses with native trees, nest boxes and pollinator gardens integrated into outdoor learning trails.',
    impact: [
      { label: 'Trees planted', value: '340' },
      { label: 'Bird species recorded', value: '+18' },
      { label: 'Rewilded area', value: '2,800 m²' },
    ],
    objectives:
      'Boost urban biodiversity on UPL campuses, create outdoor learning environments and strengthen Lisbon’s green infrastructure.',
  },
  p05: {
    title: 'MoveUPL — Sustainable Inter-Campus Mobility',
    partner: 'Metro de Lisboa · Carris · CP',
    summary:
      'Programme incentivizing public transit and active commuting across UPL schools with subsidized intermodal passes, direct Metro/Carris links and covered bike parking.',
    impact: [
      { label: 'Green trips/month', value: '3,200' },
      { label: 'CO₂ avoided/year', value: '– 18 t' },
      { label: 'Connected lines', value: '6' },
    ],
    objectives:
      'Reduce car commuting between campuses, improve community well-being and embed public transport into UPL’s institutional culture.',
  },
  p06: {
    title: 'Cantina Verde — Sustainable Dining at UPL',
    partner: 'Portuguese Vegetarian Association',
    summary:
      'Transformation of UPL canteens featuring 60% plant-based dishes, local suppliers (< 100 km radius), elimination of single-use plastics and on-campus organic composting.',
    impact: [
      { label: 'Plant meals/day', value: '1,800' },
      { label: 'Plastic eliminated', value: '– 94%' },
      { label: 'Compost produced', value: '4.2 t/year' },
    ],
    objectives:
      'Encourage healthy, sustainable eating habits across the academic community, lower canteen carbon emissions and model green institutional catering.',
  },
  p07: {
    title: 'CampusZero — Carbon Neutrality Strategy 2035',
    partner: 'Sustainable Campus Network / UI GreenMetric',
    summary:
      'Integrated strategic roadmap to achieve carbon neutrality across all UPL campuses by 2035: full energy audit, decarbonization plan, MRV system and annual progress report.',
    impact: [
      { label: 'Reduction target', value: '– 100% by 2035' },
      { label: 'Schools involved', value: '8' },
      { label: 'GreenMetric rank', value: 'Global Top 200' },
    ],
    objectives:
      'Set and track ambitious emissions targets, position UPL as an Iberian benchmark in higher-education sustainability and support national climate goals.',
  },
  p08: {
    title: 'EduODS — Sustainable Curricula Lab',
    partner: 'UNESCO / National Commission',
    summary:
      'Action-research project embedding the SDGs into 24 courses across 6 degree programmes at UPL, training 85 faculty members and building an open teaching repository.',
    impact: [
      { label: 'Courses transformed', value: '24' },
      { label: 'Faculty trained', value: '85' },
      { label: 'Open resources', value: '142' },
    ],
    objectives:
      'Weave sustainability across polytechnic curricula, equip educators for transformative teaching and advance Education for Sustainable Development.',
  },
};

export function localizeCategory(cat, lang = getLang()) {
  if (lang !== 'en') return cat;
  return { ...cat, label: CATEGORIES_EN[cat.id] || cat.label };
}

export function localizeLocation(loc, lang = getLang()) {
  if (lang !== 'en' || !LOCATIONS_EN[loc.id]) return loc;
  return { ...loc, ...LOCATIONS_EN[loc.id] };
}

export function localizeDay(day, lang = getLang()) {
  if (lang !== 'en' || !DAYS_EN[day.id]) return day;
  return { ...day, ...DAYS_EN[day.id] };
}

export function localizeAxis(axis, lang = getLang()) {
  if (lang !== 'en' || !AXES_EN[axis.id]) return axis;
  return { ...axis, label: AXES_EN[axis.id] };
}

export function localizeSession(session, lang = getLang()) {
  if (lang !== 'en' || !SESSIONS_EN[session.id]) return session;
  return { ...session, ...SESSIONS_EN[session.id] };
}

export function localizeTransportMode(mode, lang = getLang()) {
  if (lang !== 'en' || !TRANSPORT_MODES_EN[mode.id]) return mode;
  return { ...mode, label: TRANSPORT_MODES_EN[mode.id] };
}

export function localizeChecklistItem(item, lang = getLang()) {
  if (lang !== 'en' || !CHECKLIST_EN[item.id]) return item;
  return { ...item, ...CHECKLIST_EN[item.id] };
}

export function localizeOdsName(num, ptName, lang = getLang()) {
  if (lang !== 'en') return ptName;
  return ODS_NAMES_EN[num] || ptName;
}

export function localizeProject(project, lang = getLang()) {
  if (lang !== 'en' || !PROJECTS_EN[project.id]) return project;
  return {
    ...project,
    ...PROJECTS_EN[project.id],
    school: project.school === 'UPL (transversal)' ? 'UPL (cross-campus)' : project.school,
  };
}
