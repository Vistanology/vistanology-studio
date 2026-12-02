import { publicAsset } from '../lib/assets';

export type BusinessCategory =
  | 'gastronomia'
  | 'arquitetura'
  | 'advocacia'
  | 'educacao'
  | 'tecnologia'
  | 'moda'
  | 'beleza'
  | 'fotografia'
  | 'eventos'
  | 'imoveis'
  | 'pet'
  | 'automotivo';

export const businessPresetCategories: { id: BusinessCategory; label: string }[] = [
  { id: 'gastronomia', label: 'Gastronomia e bebidas' },
  { id: 'arquitetura', label: 'Arquitetura e interiores' },
  { id: 'advocacia', label: 'Advocacia e consultoria' },
  { id: 'educacao', label: 'Educação e cursos' },
  { id: 'tecnologia', label: 'Tecnologia e serviços digitais' },
  { id: 'moda', label: 'Moda e vestuário' },
  { id: 'beleza', label: 'Beleza e bem-estar' },
  { id: 'fotografia', label: 'Fotografia e vídeo' },
  { id: 'eventos', label: 'Eventos e produção' },
  { id: 'imoveis', label: 'Imóveis e corretagem' },
  { id: 'pet', label: 'Pet e veterinária' },
  { id: 'automotivo', label: 'Automotivo e mobilidade' },
];

export type BusinessPresetSeed = {
  id: string;
  name: string;
  role: string;
  category: BusinessCategory;
  keywords: string[];
  tagline: string;
  heroTitle: string;
  heroDescription: string;
  aboutText: string;
  services: [string, string, string];
  photo: string;
};

const businessPhoto = (file: string) => publicAsset(`/images/business/${file}`);

// Deterministic name pools kept local so business identities never collide with health ones.
const firstNames = [
  'Bruno', 'Carla', 'Diego', 'Elaine', 'Felipe', 'Giovana', 'Heitor', 'Ingrid', 'João', 'Karina',
  'Lucas', 'Mariana', 'Nelson', 'Olívia', 'Pedro', 'Rafaela', 'Samuel', 'Tainá', 'Vitor', 'Yasmin',
];

const lastNames = [
  'Bittencourt', 'Campos', 'Donato', 'Espíndola', 'Fagundes', 'Gattaz', 'Haddad', 'Ibrahim', 'Jordão', 'Klein',
  'Lubke', 'Mattoso', 'Nogueira', 'Oliveira', 'Pontes', 'Quintela', 'Rangel', 'Salgado', 'Teixeira', 'Vasques',
];

const brandSuffixes: Record<BusinessCategory, string> = {
  gastronomia: 'Cozinha',
  arquitetura: 'Estúdio',
  advocacia: 'Advocacia',
  educacao: 'Instituto',
  tecnologia: 'Labs',
  moda: 'Atelier',
  beleza: 'Beauty',
  fotografia: 'Studio',
  eventos: 'Produções',
  imoveis: 'Imóveis',
  pet: 'Pet Care',
  automotivo: 'Motors',
};

const brandRoots = [
  'Alameda', 'Bastião', 'Cadence', 'Delrio', 'Enseada', 'Farol', 'Granada', 'Horto', 'Ípsilon', 'Jangada',
  'Kaleido', 'Lumina', 'Meridiano', 'Nimbus', 'Orla', 'Prumo', 'Quartzo', 'Riviera', 'Sextante', 'Trapézio',
];

const palettes: { accent: string; deep: string; soft: string }[] = [
  { accent: '#2f6f68', deep: '#1d4643', soft: '#e3efed' },
  { accent: '#b06a3b', deep: '#7a4322', soft: '#f4e8de' },
  { accent: '#3d5a80', deep: '#283d58', soft: '#e6ebf3' },
  { accent: '#7c5a86', deep: '#523a59', soft: '#efe8f1' },
  { accent: '#9a7b32', deep: '#69521d', soft: '#f1ebda' },
  { accent: '#2f6b4f', deep: '#1f4734', soft: '#e4efe8' },
  { accent: '#b0556a', deep: '#793344', soft: '#f5e7ea' },
  { accent: '#4a6f8a', deep: '#2f4c60', soft: '#e7edf2' },
  { accent: '#8a6a4a', deep: '#5c4430', soft: '#f0e8df' },
  { accent: '#356b73', deep: '#22464b', soft: '#e4eeef' },
  { accent: '#7a5248', deep: '#503329', soft: '#f0e7e3' },
  { accent: '#415f86', deep: '#2b4160', soft: '#e7ebf3' },
];

const highlightsByCategory: Record<BusinessCategory, { title: string; description: string }[]> = {
  gastronomia: [
    { title: 'Identidade no prato', description: 'Um cardápio com história, coerência e assinatura própria.' },
    { title: 'Experiência completa', description: 'Ambiente, atendimento e apresentação pensados juntos.' },
    { title: 'Reserva sem fricção', description: 'Reservas, eventos e encomendas em um só contato.' },
  ],
  arquitetura: [
    { title: 'Projeto sob medida', description: 'Soluções que unem função, estética e orçamento real.' },
    { title: 'Processo transparente', description: 'Etapas, prazos e decisões documentadas com clareza.' },
    { title: 'Portfólio vivo', description: 'Obras apresentadas por ambiente, conceito e resultado.' },
  ],
  advocacia: [
    { title: 'Atuação estratégica', description: 'Análise do caso antes de qualquer recomendação.' },
    { title: 'Linguagem acessível', description: 'Termos jurídicos explicados em português claro.' },
    { title: 'Sigilo e confiança', description: 'Comunicação reservada e acompanhada em cada etapa.' },
  ],
  educacao: [
    { title: 'Método estruturado', description: 'Conteúdo organizado em trilhas com objetivos claros.' },
    { title: 'Aprendizado aplicado', description: 'Exercícios e projetos conectados ao mundo real.' },
    { title: 'Acompanhamento próximo', description: 'Suporte para tirar dúvidas e evoluir no ritmo certo.' },
  ],
  tecnologia: [
    { title: 'Entrega com critério', description: 'Escopo, prazo e resultado definidos desde o início.' },
    { title: 'Tecnologia adequada', description: 'Solução escolhida pelo problema, não pela moda.' },
    { title: 'Parceria contínua', description: 'Suporte e evolução depois do lançamento.' },
  ],
  moda: [
    { title: 'Estilo autoral', description: 'Peças e coleções com identidade própria.' },
    { title: 'Sob medida e pronto-para-usar', description: 'Atendimento que considera corpo, ocasião e rotina.' },
    { title: 'Comprar sem complicação', description: 'Provador, reservas e encomendas em um só lugar.' },
  ],
  beleza: [
    { title: 'Cuidado personalizado', description: 'Protocolos adaptados ao seu tipo, rotina e objetivo.' },
    { title: 'Ambiente acolhedor', description: 'Um espaço pensado para relaxar e se sentir bem.' },
    { title: 'Agendamento simples', description: 'Horários e pacotes combinados direto pelo WhatsApp.' },
  ],
  fotografia: [
    { title: 'Direção natural', description: 'Ensaios que capturam a sua essência, sem rigidez.' },
    { title: 'Cobertura completa', description: 'Do briefing à entrega, com prazos definidos.' },
    { title: 'Acervo organizado', description: 'Galerias privadas para visualizar e baixar.' },
  ],
  eventos: [
    { title: 'Produção sem sobressaltos', description: 'Planejamento, fornecedores e cronograma sob controle.' },
    { title: 'Conceito e execução', description: 'Da ideia ao dia do evento, com coerência visual.' },
    { title: 'Fornecedores confiáveis', description: 'Uma rede testada para cada tipo de celebração.' },
  ],
  imoveis: [
    { title: 'Curadoria de oportunidades', description: 'Seleção alinhada ao seu perfil, bairro e orçamento.' },
    { title: 'Negociação transparente', description: 'Informações claras sobre valores, documentação e prazos.' },
    { title: 'Acompanhamento completo', description: 'Da visita à assinatura, com apoio em cada etapa.' },
  ],
  pet: [
    { title: 'Cuidado com afeto', description: 'Atendimento gentil para pets e tutores.' },
    { title: 'Serviços integrados', description: 'Banho, tosa, hospedagem e orientação em um só lugar.' },
    { title: 'Rotina sem complicação', description: 'Agendamentos e lembretes pelo WhatsApp.' },
  ],
  automotivo: [
    { title: 'Confiança técnica', description: 'Diagnóstico honesto e explicação do que o carro precisa.' },
    { title: 'Estética e proteção', description: 'Cuidados que preservam o valor e a aparência do veículo.' },
    { title: 'Atendimento ágil', description: 'Orçamentos e horários combinados sem enrolação.' },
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

function seedOrder(seeds: BusinessPresetSeed[]) {
  return new Map([...seeds]
    .sort((first, second) => first.id < second.id ? -1 : first.id > second.id ? 1 : 0)
    .map((seed, index) => [seed.id, index]));
}

function createIdentity(seed: BusinessPresetSeed, index: number, social: boolean) {
  const identityIndex = social ? index + 60 : index;
  const firstName = firstNames[identityIndex % firstNames.length];
  const lastName = lastNames[Math.floor(identityIndex / firstNames.length) % lastNames.length];
  return {
    doctorName: `${firstName} ${lastName}`,
    clinicName: `${brandRoots[index % brandRoots.length]} ${brandSuffixes[seed.category]}`,
  };
}

function createFaqs(seed: BusinessPresetSeed, social: boolean) {
  if (social) {
    return [
      { question: 'Como faço para solicitar?', answer: `Envie uma mensagem pelo WhatsApp contando o que você precisa. Valores, prazos e formatos de ${seed.name.toLowerCase()} são combinados diretamente com quem atende.` },
      { question: 'Atende presencial ou online?', answer: 'Consulte pelo WhatsApp as modalidades disponíveis, a região de atendimento e os horários antes de confirmar.' },
      { question: `Para quem é o serviço de ${seed.name.toLowerCase()}?`, answer: `O trabalho é voltado para quem busca ${seed.keywords.slice(0, 3).join(', ')}. A proposta é apresentada na primeira conversa, sem compromisso.` },
    ];
  }
  return [
    { question: 'Como funciona o primeiro contato?', answer: 'Começamos entendendo seu objetivo, contexto e prazo. A partir daí, apresentamos uma proposta clara de escopo, etapas e valores.' },
    { question: 'Quanto tempo leva?', answer: `O prazo depende do escopo do projeto de ${seed.name.toLowerCase()}. Na conversa inicial você recebe uma estimativa realista, com marcos de entrega.` },
    { question: 'Como pedir um orçamento?', answer: 'Use o WhatsApp, o formulário ou os canais da seção de contato. Com as informações do seu caso, enviamos uma proposta personalizada.' },
  ];
}

type CreatedPreset = BusinessPresetSeed & {
  segment: 'business';
  primaryCta: string;
  aboutTitle: string;
  photoAlt: string;
  theme: { accent: string; deep: string; soft: string };
  services: { title: string; description: string }[];
  highlights: { title: string; description: string }[];
  faqs: { question: string; answer: string }[];
  doctorName: string;
  clinicName: string;
};

function createPreset(seed: BusinessPresetSeed, index: number, social: boolean): CreatedPreset {
  const identity = createIdentity(seed, index, social);
  return {
    ...seed,
    ...identity,
    segment: 'business',
    primaryCta: social ? 'Falar no WhatsApp' : 'Solicitar proposta',
    aboutTitle: `Um jeito claro de trabalhar com ${seed.name.toLowerCase()}.`,
    photoAlt: `Imagem de ambientação para ${seed.name.toLowerCase()}`,
    theme: { ...palettes[stableHash(seed.id) % palettes.length] },
    services: seed.services.map((title) => ({
      title,
      description: `${title} com processo transparente, comunicação clara e próximos passos combinados com você.`,
    })),
    highlights: highlightsByCategory[seed.category],
    faqs: createFaqs(seed, social),
  };
}

export function businessImage(category: BusinessCategory, variant: 1 | 2) {
  return businessPhoto(`business-${category}-0${variant}.jpg`);
}

export function createBusinessProfessionPresets(seeds: BusinessPresetSeed[]): CreatedPreset[] {
  const order = seedOrder(seeds);
  return seeds.map((seed) => ({ ...createPreset(seed, order.get(seed.id)!, false), id: `neg-${seed.id}` }));
}

export function createBusinessSocialPresets(seeds: BusinessPresetSeed[]): (CreatedPreset & { contactMode: 'social' })[] {
  const order = seedOrder(seeds);
  return seeds.map((seed) => ({ ...createPreset(seed, order.get(seed.id)!, true), id: `neg-${seed.id}-social`, contactMode: 'social' as const }));
}
