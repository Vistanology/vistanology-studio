import type { PresetCategory, SpecialtyPreset } from './studio';
import type { SocialProfessionPreset } from './socialProfessions';

export type ProfessionPresetSeed = {
  id: string;
  name: string;
  role: string;
  category: PresetCategory;
  keywords: string[];
  tagline: string;
  heroTitle: string;
  heroDescription: string;
  aboutText: string;
  services: [string, string, string];
  photo: string;
};

const firstNames = [
  'Adriano', 'Aline', 'Amélia', 'Antônio', 'Beatriz', 'Caetano', 'Camila', 'Celso', 'Clara', 'Davi',
  'Elisa', 'Emílio', 'Esther', 'Fábio', 'Fernanda', 'Gabriel', 'Helena', 'Igor', 'Isabela', 'Joana',
  'Leandro', 'Lis', 'Marcelo', 'Natália', 'Otávio', 'Paula', 'Rafael', 'Renata', 'Sérgio', 'Tatiana',
];

const lastNames = [
  'Abreu', 'Alcântara', 'Amorim', 'Azevedo', 'Barbosa', 'Braga', 'Camargo', 'Cardoso', 'Carvalho', 'Castro',
  'Cavalcanti', 'Coelho', 'Correia', 'Duarte', 'Esteves', 'Farias', 'Ferraz', 'Freitas', 'Guimarães', 'Horta',
  'Jardim', 'Lacerda', 'Leal', 'Machado', 'Mendes', 'Moraes', 'Nascimento', 'Neves', 'Pacheco', 'Queiroz',
];

const brandRoots = [
  'Aurora', 'Bem Viver', 'Clara', 'Confluência', 'Essência', 'Equilíbrio', 'Flora', 'Horizonte', 'Íntegra',
  'Lume', 'Manacá', 'Norte', 'Origem', 'Plena', 'Portal', 'Raiz', 'Sentido', 'Serena', 'Vértice', 'Vida',
];

const palettes: SpecialtyPreset['theme'][] = [
  { accent: '#526a83', deep: '#30455c', soft: '#e7edf3' },
  { accent: '#7a5868', deep: '#503947', soft: '#eee5e9' },
  { accent: '#6b8a70', deep: '#3e5a44', soft: '#e5eee7' },
  { accent: '#8b6b45', deep: '#5b422b', soft: '#f1e8dc' },
  { accent: '#4f7780', deep: '#31515a', soft: '#e3ecee' },
  { accent: '#80627e', deep: '#533b57', soft: '#eee7f0' },
  { accent: '#7d7755', deep: '#4d4a32', soft: '#eeede3' },
  { accent: '#9a6b62', deep: '#634338', soft: '#f3e7e2' },
  { accent: '#4b8290', deep: '#2f5664', soft: '#e2eef2' },
  { accent: '#94724f', deep: '#51452f', soft: '#eee8dc' },
  { accent: '#66768e', deep: '#3e4f66', soft: '#e6ebf2' },
  { accent: '#965458', deep: '#5a3f48', soft: '#f1e7ea' },
];

const highlightsByCategory: Record<PresetCategory, SpecialtyPreset['highlights']> = {
  'clinica-geral': [
    { title: 'Avaliação individual', description: 'História, sintomas e contexto considerados em cada consulta.' },
    { title: 'Orientação clara', description: 'Informações compreensíveis para acompanhar os próximos passos.' },
    { title: 'Prevenção e seguimento', description: 'Planejamento que acompanha a evolução ao longo do tempo.' },
  ],
  'mulher-maternidade': [
    { title: 'Escuta acolhedora', description: 'Um espaço para dúvidas, expectativas e necessidades de cada fase.' },
    { title: 'Cuidado por fase da vida', description: 'Acompanhamento adaptado à saúde e à rotina da mulher.' },
    { title: 'Decisões informadas', description: 'Opções apresentadas com clareza, respeito e autonomia.' },
  ],
  'crianca-adolescente': [
    { title: 'Cuidado adaptado à idade', description: 'Comunicação e condutas adequadas ao desenvolvimento.' },
    { title: 'Família acompanhada', description: 'Orientações práticas para pais e responsáveis.' },
    { title: 'Crescimento acompanhado', description: 'Atenção às mudanças e às necessidades de cada etapa.' },
  ],
  'saude-mental': [
    { title: 'Escuta sem julgamentos', description: 'Um ambiente de respeito para compreender sua experiência.' },
    { title: 'Cuidado individual', description: 'A proposta considera história, ritmo e necessidades pessoais.' },
    { title: 'Vínculo e continuidade', description: 'Acompanhamento próximo com espaço para construir confiança.' },
  ],
  'movimento-reabilitacao': [
    { title: 'Movimento com propósito', description: 'Objetivos construídos a partir da sua rotina e do seu momento.' },
    { title: 'Progressão respeitada', description: 'Adaptações e avanços definidos conforme a resposta individual.' },
    { title: 'Autonomia no dia a dia', description: 'Estratégias para levar o cuidado além das sessões.' },
  ],
  'pele-beleza': [
    { title: 'Avaliação responsável', description: 'Estética e saúde consideradas com critérios individuais.' },
    { title: 'Plano personalizado', description: 'Escolhas e cuidados adaptados às suas características.' },
    { title: 'Acompanhamento próximo', description: 'Orientações claras antes, durante e depois dos procedimentos.' },
  ],
  'bem-estar': [
    { title: 'Práticas adaptáveis', description: 'Formatos e intensidades que respeitam o seu conforto.' },
    { title: 'Pausa com presença', description: 'Um espaço reservado para desacelerar e se escutar.' },
    { title: 'Cuidado complementar', description: 'Práticas de bem-estar sem substituir avaliações de saúde.' },
  ],
  'aprendizagem-comunicacao': [
    { title: 'Desenvolvimento individual', description: 'Estratégias adequadas à história e às necessidades de cada pessoa.' },
    { title: 'Participação da família', description: 'Orientações que conectam o acompanhamento à rotina.' },
    { title: 'Comunicação acessível', description: 'Explicações claras para entender o processo e os avanços.' },
  ],
  'cuidado-familiar': [
    { title: 'Cuidado humano', description: 'Atenção à pessoa, à família e ao contexto do dia a dia.' },
    { title: 'Autonomia e conforto', description: 'Estratégias para preservar segurança e qualidade de vida.' },
    { title: 'Acompanhamento próximo', description: 'Orientações práticas e revisão constante das necessidades.' },
  ],
  'empresas-carreira': [
    { title: 'Prevenção aplicada', description: 'Ações pensadas para a rotina e os riscos do trabalho.' },
    { title: 'Orientação prática', description: 'Recomendações claras para profissionais e equipes.' },
    { title: 'Acompanhamento mensurável', description: 'Indicadores e ajustes para evoluir com responsabilidade.' },
  ],
  'diagnostico-exames': [
    { title: 'Critério clínico', description: 'Exames indicados conforme história, sintomas e avaliação.' },
    { title: 'Preparo orientado', description: 'Instruções claras para realizar cada exame com segurança.' },
    { title: 'Resultado explicado', description: 'Informações apresentadas de forma compreensível e contextualizada.' },
  ],
  'saude-sexual': [
    { title: 'Privacidade respeitada', description: 'Um atendimento seguro para conversar sem constrangimento.' },
    { title: 'Informação sem julgamento', description: 'Dúvidas tratadas com clareza, ética e respeito.' },
    { title: 'Cuidado individual', description: 'Avaliação e orientações adaptadas à sua história e necessidades.' },
  ],
  sono: [
    { title: 'Rotina compreendida', description: 'Sono, hábitos e ritmo diário avaliados em conjunto.' },
    { title: 'Estratégias possíveis', description: 'Mudanças realistas construídas para a sua rotina.' },
    { title: 'Seguimento do descanso', description: 'A evolução do sono acompanhada ao longo do processo.' },
  ],
  'medicina-integrativa': [
    { title: 'Olhar integrado', description: 'Diferentes dimensões do cuidado consideradas com responsabilidade.' },
    { title: 'Práticas complementares', description: 'Recursos apresentados com finalidade e limites claros.' },
    { title: 'Plano individual', description: 'A proposta respeita preferências, histórico e acompanhamento clínico.' },
  ],
  'ciencia-pesquisa': [
    { title: 'Rigor científico', description: 'Métodos, evidências e limites apresentados com transparência.' },
    { title: 'Pesquisa aplicada', description: 'Conhecimento conectado a necessidades e contextos reais.' },
    { title: 'Divulgação responsável', description: 'Informação acessível sem simplificar excessivamente os resultados.' },
  ],
};

function stableHash(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seedOrder(seeds: ProfessionPresetSeed[]) {
  return new Map([...seeds]
    .sort((first, second) => first.id < second.id ? -1 : first.id > second.id ? 1 : 0)
    .map((seed, index) => [seed.id, index]));
}

function createIdentity(seed: ProfessionPresetSeed, index: number, social: boolean) {
  const identityIndex = social ? index + 120 : index;
  const firstName = firstNames[identityIndex % firstNames.length];
  const lastName = lastNames[Math.floor(identityIndex / firstNames.length) % lastNames.length];
  return {
    doctorName: `${firstName} ${lastName}`,
    clinicName: `${brandRoots[index % brandRoots.length]} ${seed.name}`,
  };
}

function createPhotoAlt(photo: string) {
  if (photo.includes('physiotherapy')) return 'Profissional acompanhando exercício de reabilitação';
  if (photo.includes('personal-trainer')) return 'Profissional orientando atividade física';
  if (photo.includes('massotherapy')) return 'Atendimento corporal em ambiente acolhedor';
  if (photo.includes('chiropractor')) return 'Profissional realizando cuidado postural';
  if (photo.includes('cardiologist')) return 'Médico cardiologista em retrato profissional';
  if (photo.includes('neurology')) return 'Profissional de neurologia em ambiente clínico';
  if (photo.includes('ultrasound')) return 'Equipamento de ultrassonografia em uso clínico';
  if (photo.includes('examination-bed')) return 'Mesa de exame em ambiente de saúde';
  if (photo.includes('heart')) return 'Representação anatômica do coração humano';
  if (photo.includes('brain')) return 'Representação anatômica do cérebro humano';
  if (photo.includes('skull')) return 'Representação anatômica da cabeça humana';
  if (photo.includes('clinic-corridor')) return 'Ambiente clínico claro e acolhedor';
  return 'Profissional de saúde em atendimento';
}

function createFaqs(seed: ProfessionPresetSeed, social: boolean): NonNullable<SpecialtyPreset['faqs']> {
  if (social) {
    return [
      {
        question: 'Como faço para agendar?',
        answer: 'Envie uma mensagem pelo WhatsApp com seu nome e o que procura. O horário e o formato do atendimento são combinados diretamente com o profissional.',
      },
      {
        question: 'O atendimento é online ou presencial?',
        answer: 'Consulte pelo WhatsApp as modalidades disponíveis, os horários e os detalhes importantes antes de confirmar o encontro.',
      },
      {
        question: `Para quem é o acompanhamento de ${seed.name}?`,
        answer: `O acompanhamento é pensado para pessoas interessadas em ${seed.keywords.slice(0, 3).join(', ')}. A proposta e os formatos disponíveis são apresentados na conversa inicial.`,
      },
    ];
  }

  return [
    {
      question: `Quando procurar por ${seed.name}?`,
      answer: `A avaliação pode ajudar em situações relacionadas a ${seed.keywords.slice(0, 3).join(', ')}. O primeiro passo é compreender seus sintomas, histórico e objetivos para definir o cuidado adequado.`,
    },
    {
      question: 'Como funciona o primeiro atendimento?',
      answer: 'O primeiro encontro reúne sua história, suas necessidades e os exames anteriores. A partir dessa conversa, são explicadas as possibilidades de avaliação e acompanhamento.',
    },
    {
      question: 'Quais exames ou documentos podem ajudar?',
      answer: 'Relatórios médicos, lista de medicamentos e exames recentes podem complementar a consulta. A equipe informa quais documentos são mais úteis para o seu caso.',
    },
  ];
}

function createPreset(seed: ProfessionPresetSeed, index: number, social: boolean): SpecialtyPreset & { faqs: NonNullable<SpecialtyPreset['faqs']> } {
  const identity = createIdentity(seed, index, social);
  return {
    ...seed,
    ...identity,
    primaryCta: social ? 'Falar no WhatsApp' : 'Agendar uma conversa',
    aboutTitle: `Um olhar dedicado a ${seed.name}.`,
    photoAlt: createPhotoAlt(seed.photo),
    theme: { ...palettes[stableHash(seed.id) % palettes.length] },
    services: seed.services.map((title) => ({
      title,
      description: `${title} com avaliação individual, orientação clara e próximos passos definidos conforme a sua necessidade.`,
    })),
    highlights: highlightsByCategory[seed.category],
    faqs: createFaqs(seed, social),
  };
}

export function createMedicalProfessionPresets(seeds: ProfessionPresetSeed[]): SpecialtyPreset[] {
  const order = seedOrder(seeds);
  return seeds.map((seed) => ({
    ...createPreset(seed, order.get(seed.id)!, false),
    id: `completo-${seed.id}`,
  }));
}

export function createSocialProfessionPresets(seeds: ProfessionPresetSeed[]): SocialProfessionPreset[] {
  const order = seedOrder(seeds);
  return seeds.map((seed) => ({
    ...createPreset(seed, order.get(seed.id)!, true),
    id: `${seed.id}-social`,
    contactMode: 'social',
  }));
}
