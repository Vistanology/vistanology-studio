import { publicAsset } from '../lib/assets';
import { businessSocialPresets as businessSocialPresetsData, businessSpecialtyPresets as businessSpecialtyPresetsData } from './businessPresets';
import { businessPresetCategories, type BusinessCategory } from './businessPresetFactory';
import { comprehensiveMedicalSeeds } from './comprehensiveMedicalPresets';
import { comprehensiveSocialSeeds } from './comprehensiveSocialPresets';
import { specialtyPresets as baseSpecialtyPresets } from './medicalPresets';
import { extendedMedicalPresets } from './medicalPresetsExtended';
import { createMedicalProfessionPresets, createSocialProfessionPresets } from './professionPresetFactory';
import { socialProfessionPresets as baseSocialProfessionPresets, type SocialProfessionPreset } from './socialProfessions';
import { extendedSocialProfessionPresets } from './socialProfessionsExtended';

export type TemplateId = 'editorial' | 'clinical' | 'impact' | 'minimal';
export type ContactMode = 'complete' | 'social';
export type Segment = 'health' | 'business';
export type HeroLayout = 'split' | 'center' | 'compact';
export type PhotoShape = 'arch' | 'rounded' | 'square';
export type ServiceStyle = 'cards' | 'list';

export type SiteAppearance = {
  heroLayout: HeroLayout;
  photoShape: PhotoShape;
  serviceStyle: ServiceStyle;
  showHeroBadge: boolean;
};

export type Service = {
  id: string;
  title: string;
  description: string;
};

export type Faq = {
  id: string;
  question: string;
  answer: string;
};

export type Highlight = {
  id: string;
  title: string;
  description: string;
};

export type SeoSettings = {
  title: string;
  description: string;
  siteUrl: string;
};

export type SiteProject = {
  version: 5;
  id: string;
  name: string;
  templateId: TemplateId;
  createdAt: string;
  updatedAt: string;
  contactMode: ContactMode;
  segment: Segment;
  profile: {
    doctorName: string;
    role: string;
    clinicName: string;
    specialty: string;
    photo: string;
    photoAlt: string;
  };
  content: {
    tagline: string;
    heroTitle: string;
    heroDescription: string;
    primaryCta: string;
    aboutTitle: string;
    aboutText: string;
    services: Service[];
    faqs: Faq[];
    highlights: Highlight[];
  };
  contact: {
    phone: string;
    whatsapp: string;
    whatsappMessage: string;
    email: string;
    city: string;
    address: string;
    instagram: string;
  };
  theme: {
    accent: string;
    deep: string;
    soft: string;
  };
  appearance: SiteAppearance;
  seo: SeoSettings;
  sections: {
    services: boolean;
    about: boolean;
    faq: boolean;
    contact: boolean;
    highlights: boolean;
    floatingContact: boolean;
  };
};

export type SiteTemplate = {
  id: TemplateId;
  name: string;
  description: string;
  bestFor: string;
  photo: string;
  accent: string;
  deep: string;
  soft: string;
};

export type PresetCategory =
  | 'clinica-geral'
  | 'mulher-maternidade'
  | 'crianca-adolescente'
  | 'saude-mental'
  | 'movimento-reabilitacao'
  | 'pele-beleza'
  | 'bem-estar'
  | 'aprendizagem-comunicacao'
  | 'cuidado-familiar'
  | 'empresas-carreira'
  | 'diagnostico-exames'
  | 'saude-sexual'
  | 'sono'
  | 'medicina-integrativa'
  | 'ciencia-pesquisa';

export type CatalogCategory = PresetCategory | BusinessCategory;

export const presetCategories: { id: PresetCategory; label: string }[] = [
  { id: 'clinica-geral', label: 'Clínica e prevenção' },
  { id: 'mulher-maternidade', label: 'Mulher e maternidade' },
  { id: 'crianca-adolescente', label: 'Crianças e adolescentes' },
  { id: 'saude-mental', label: 'Saúde mental' },
  { id: 'movimento-reabilitacao', label: 'Movimento e reabilitação' },
  { id: 'pele-beleza', label: 'Pele, beleza e sorriso' },
  { id: 'bem-estar', label: 'Bem-estar e práticas integrativas' },
  { id: 'aprendizagem-comunicacao', label: 'Aprendizagem e comunicação' },
  { id: 'cuidado-familiar', label: 'Cuidado e apoio familiar' },
  { id: 'empresas-carreira', label: 'Empresas e ergonomia' },
  { id: 'diagnostico-exames', label: 'Diagnóstico e exames' },
  { id: 'saude-sexual', label: 'Saúde sexual e íntima' },
  { id: 'sono', label: 'Sono e ritmos' },
  { id: 'medicina-integrativa', label: 'Medicina integrativa' },
  { id: 'ciencia-pesquisa', label: 'Ciência e pesquisa' },
];

export type SpecialtyPreset = {
  id: string;
  category: CatalogCategory;
  segment?: Segment;
  keywords: string[];
  name: string;
  role: string;
  clinicName: string;
  doctorName: string;
  tagline: string;
  heroTitle: string;
  heroDescription: string;
  primaryCta?: string;
  aboutTitle?: string;
  aboutText: string;
  photo: string;
  photoAlt: string;
  theme: SiteProject['theme'];
  services: Omit<Service, 'id'>[];
  highlights?: Omit<Highlight, 'id'>[];
  faqs?: Omit<Faq, 'id'>[];
};

export type ProjectPreset = SpecialtyPreset & {
  contactMode?: ContactMode;
};

export const templates: SiteTemplate[] = [
  {
    id: 'editorial',
    name: 'Editorial',
    description: 'Fotografia em destaque, tipografia autoral e narrativa acolhedora.',
    bestFor: 'Especialistas e clínicas que querem autoridade com proximidade.',
    photo: publicAsset('/images/photos/cardiologist.jpg'),
    accent: '#a94f4f',
    deep: '#703232',
    soft: '#f4e7e4',
  },
  {
    id: 'clinical',
    name: 'Clínica',
    description: 'Estrutura objetiva, serviços claros e confiança desde o primeiro olhar.',
    bestFor: 'Clínicas multidisciplinares e serviços de diagnóstico.',
    photo: publicAsset('/images/photos/ultrasound.jpg'),
    accent: '#39756f',
    deep: '#23514d',
    soft: '#e3efec',
  },
  {
    id: 'impact',
    name: 'Impacto',
    description: 'Hero escuro, contraste forte e presença digital marcante.',
    bestFor: 'Profissionais com posicionamento moderno e ousado.',
    photo: publicAsset('/images/photos/neurology.jpg'),
    accent: '#c8a76a',
    deep: '#8c6834',
    soft: '#eee2cc',
  },
  {
    id: 'minimal',
    name: 'Essencial',
    description: 'Leve, direto e elegante, com foco total no profissional e no contato.',
    bestFor: 'Consultórios individuais e presenças profissionais enxutas.',
    photo: publicAsset('/images/photos/consultation.jpg'),
    accent: '#526a83',
    deep: '#30455c',
    soft: '#e7edf3',
  },
];

export const specialtyPresets: SpecialtyPreset[] = [
  ...baseSpecialtyPresets,
  ...extendedMedicalPresets,
  ...createMedicalProfessionPresets(comprehensiveMedicalSeeds),
];
export const socialProfessionPresets: SocialProfessionPreset[] = [
  ...baseSocialProfessionPresets,
  ...extendedSocialProfessionPresets,
  ...createSocialProfessionPresets(comprehensiveSocialSeeds),
];

export { businessPresetCategories } from './businessPresetFactory';
export const businessSpecialtyPresets: SpecialtyPreset[] = businessSpecialtyPresetsData;
export const businessSocialPresets: SocialProfessionPreset[] = businessSocialPresetsData as SocialProfessionPreset[];

export const healthPresets: ProjectPreset[] = [...specialtyPresets, ...socialProfessionPresets];
export const businessPresets: ProjectPreset[] = [...businessSpecialtyPresets, ...businessSocialPresets];
export const projectPresets: ProjectPreset[] = [...healthPresets, ...businessPresets];

export function createDefaultAppearance(templateId: TemplateId): SiteAppearance {
  if (templateId === 'minimal') return { heroLayout: 'compact', photoShape: 'rounded', serviceStyle: 'list', showHeroBadge: false };
  if (templateId === 'clinical') return { heroLayout: 'split', photoShape: 'rounded', serviceStyle: 'cards', showHeroBadge: true };
  if (templateId === 'impact') return { heroLayout: 'split', photoShape: 'square', serviceStyle: 'cards', showHeroBadge: false };
  return { heroLayout: 'split', photoShape: 'arch', serviceStyle: 'cards', showHeroBadge: true };
}

const makeId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const defaultCtaLabels = new Set(['Agendar uma conversa', 'Falar no WhatsApp', 'Conhecer os atendimentos', 'Saiba mais', 'Começar atendimento', 'Solicitar proposta']);

function createSeoTitle(doctorName: string, specialty: string, clinicName: string) {
  const identity = `${doctorName} — ${specialty}`.trim();
  const complete = `${identity} | ${clinicName}`.trim();
  return (complete.length <= 65 ? complete : identity).slice(0, 65).trim();
}

export function createDefaultHighlights(segment: Segment = 'health'): Highlight[] {
  if (segment === 'business') {
    return [
      { id: makeId(), title: 'Atendimento próximo', description: 'Uma conversa clara sobre o que você precisa.' },
      { id: makeId(), title: 'Processo transparente', description: 'Etapas, prazos e valores combinados sem surpresas.' },
      { id: makeId(), title: 'Trabalho sob medida', description: 'Soluções ajustadas ao seu objetivo e ao seu momento.' },
      { id: makeId(), title: 'Entrega com cuidado', description: 'Capricho do primeiro contato ao resultado final.' },
    ];
  }
  return [
    { id: makeId(), title: 'Atendimento humano', description: 'Escuta e acolhimento em cada consulta.' },
    { id: makeId(), title: 'Informação clara', description: 'Orientações compreensíveis para decidir com segurança.' },
    { id: makeId(), title: 'Cuidado individual', description: 'Condutas adaptadas à história e à rotina.' },
    { id: makeId(), title: 'Escuta qualificada', description: 'Tempo e atenção para compreender suas necessidades.' },
  ];
}

const defaultAboutTitle = (segment: Segment) => (segment === 'business' ? 'Um jeito claro de trabalhar com você.' : 'Cuidado que começa pela escuta.');
const defaultWhatsappMessage = (segment: Segment) => (segment === 'business'
  ? 'Olá! Vim pelo site e gostaria de saber mais sobre os serviços e disponibilidade.'
  : 'Olá! Vim pelo site e gostaria de saber mais sobre os atendimentos e horários disponíveis.');

function createDefaultFaqs(segment: Segment = 'health'): Omit<Faq, 'id'>[] {
  if (segment === 'business') {
    return [
      { question: 'Como funciona o primeiro contato?', answer: 'Começamos entendendo o que você precisa, seu contexto e prazo. A partir dessa conversa, apresentamos uma proposta clara de escopo, etapas e valores.' },
      { question: 'Como pedir um orçamento?', answer: 'Use o WhatsApp, o formulário ou os canais da seção de contato. Com as informações do seu caso, enviamos uma proposta personalizada.' },
      { question: 'Como posso entrar em contato?', answer: 'Use o WhatsApp, o telefone ou o e-mail informado na seção de contato para falar com a equipe.' },
    ];
  }
  return [
    { question: 'Como funciona o primeiro atendimento?', answer: 'O primeiro encontro é dedicado a entender sua história, suas necessidades e o que você espera do acompanhamento.' },
    { question: 'Preciso levar exames anteriores?', answer: 'Se você já tiver exames recentes, levá-los pode ajudar a construir um histórico mais completo.' },
    { question: 'Como posso entrar em contato?', answer: 'Use o telefone, WhatsApp ou e-mail informado na seção de contato para falar com a equipe.' },
  ];
}

export function createProject(templateId: TemplateId = 'editorial', presetId = 'cardiologia'): SiteProject {
  const template = templates.find((item) => item.id === templateId) ?? templates[0];
  const preset: ProjectPreset = projectPresets.find((item) => item.id === presetId) ?? specialtyPresets[0];
  const segment: Segment = preset.segment ?? 'health';
  const social = preset.contactMode === 'social';
  const now = new Date().toISOString();
  const faqs = preset.faqs ?? createDefaultFaqs(segment);

  return {
    version: 5,
    id: makeId(),
    name: `${social ? 'Novo site social' : 'Novo site'} — ${preset.name}`,
    templateId: template.id,
    createdAt: now,
    updatedAt: now,
    contactMode: social ? 'social' : 'complete',
    segment,
    profile: {
      doctorName: preset.doctorName,
      role: preset.role,
      clinicName: preset.clinicName,
      specialty: preset.name,
      photo: preset.photo,
      photoAlt: preset.photoAlt,
    },
    content: {
      tagline: preset.tagline,
      heroTitle: preset.heroTitle,
      heroDescription: preset.heroDescription,
      primaryCta: preset.primaryCta ?? (social ? 'Falar no WhatsApp' : segment === 'business' ? 'Solicitar proposta' : 'Agendar uma conversa'),
      aboutTitle: preset.aboutTitle ?? defaultAboutTitle(segment),
      aboutText: preset.aboutText,
      services: preset.services.map((service) => ({ ...service, id: makeId() })),
      faqs: faqs.map((faq) => ({ ...faq, id: makeId() })),
      highlights: preset.highlights?.map((highlight) => ({ ...highlight, id: makeId() })) ?? createDefaultHighlights(segment),
    },
    contact: {
      phone: '',
      whatsapp: '',
      whatsappMessage: defaultWhatsappMessage(segment),
      email: '',
      city: social ? '' : 'São Paulo, SP',
      address: '',
      instagram: '',
    },
    theme: { ...preset.theme },
    appearance: createDefaultAppearance(template.id),
    seo: {
      title: createSeoTitle(preset.doctorName, preset.name, preset.clinicName),
      description: preset.heroDescription,
      siteUrl: '',
    },
    sections: { services: true, about: true, faq: true, contact: true, highlights: true, floatingContact: true },
  };
}

export function applySpecialtyPreset(project: SiteProject, presetId: string): SiteProject {
  const preset = projectPresets.find((item) => item.id === presetId);
  if (!preset) return project;

  const metadataPreset = projectPresets.find((item) => project.seo.title.includes(item.name) && project.seo.description === item.heroDescription);
  const segment: Segment = preset.segment ?? project.segment;
  const social = preset.contactMode === 'social';
  const updateSeoTitle = !project.seo.title.trim() || Boolean(metadataPreset);
  const updateSeoDescription = !project.seo.description.trim() || Boolean(metadataPreset);
  const faqs = preset.faqs ?? (social || project.contactMode === 'social' ? createDefaultFaqs(segment) : undefined);

  return {
    ...project,
    name: project.name.includes('Novo site') ? `${social ? 'Novo site social' : 'Novo site'} — ${preset.name}` : project.name,
    contactMode: social ? 'social' : 'complete',
    segment,
    profile: { ...project.profile, specialty: preset.name, role: preset.role, photo: preset.photo, photoAlt: preset.photoAlt },
    content: {
      ...project.content,
      tagline: preset.tagline,
      heroTitle: preset.heroTitle,
      heroDescription: preset.heroDescription,
      primaryCta: !project.content.primaryCta.trim() || defaultCtaLabels.has(project.content.primaryCta)
        ? preset.primaryCta ?? (social ? 'Falar no WhatsApp' : segment === 'business' ? 'Solicitar proposta' : 'Agendar uma conversa')
        : project.content.primaryCta,
      aboutTitle: preset.aboutTitle ?? project.content.aboutTitle,
      aboutText: preset.aboutText,
      services: preset.services.map((service) => ({ ...service, id: makeId() })),
      ...(preset.highlights ? { highlights: preset.highlights.map((highlight) => ({ ...highlight, id: makeId() })) } : {}),
      ...(faqs ? { faqs: faqs.map((faq) => ({ ...faq, id: makeId() })) } : {}),
    },
    theme: { ...preset.theme },
    seo: {
      ...project.seo,
      ...(updateSeoTitle ? { title: createSeoTitle(project.profile.doctorName, preset.name, project.profile.clinicName) } : {}),
      ...(updateSeoDescription ? { description: preset.heroDescription } : {}),
    },
    updatedAt: new Date().toISOString(),
  };
}

export function getSpecialtyPreset(specialty: string, contactMode?: ContactMode) {
  const normalized = specialty.trim().toLocaleLowerCase('pt-BR');
  const matches = projectPresets.filter((preset) => preset.name.toLocaleLowerCase('pt-BR') === normalized || preset.id === normalized);
  if (!contactMode) return matches[0];
  return matches.find((preset) => ('contactMode' in preset ? preset.contactMode : 'complete') === contactMode) ?? matches[0];
}
