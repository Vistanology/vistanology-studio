import { createDefaultAppearance, createDefaultHighlights, templates, type Faq, type Highlight, type Service, type SiteAppearance, type SiteProject } from '../data/studio';

const defaultWhatsappMessage = 'Olá! Gostaria de saber mais sobre os atendimentos e agendar uma conversa.';

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function readStrings(value: unknown, keys: string[]) {
  if (!isRecord(value)) return undefined;
  const result: Record<string, string> = {};
  for (const key of keys) {
    if (typeof value[key] !== 'string') return undefined;
    result[key] = value[key];
  }
  return result;
}

function readBooleans(value: unknown, keys: string[]) {
  if (!isRecord(value)) return undefined;
  const result: Record<string, boolean> = {};
  for (const key of keys) {
    if (typeof value[key] !== 'boolean') return undefined;
    result[key] = value[key];
  }
  return result;
}

function readAppearance(value: unknown): SiteAppearance | undefined {
  if (!isRecord(value)) return undefined;
  const { heroLayout, photoShape, serviceStyle, showHeroBadge } = value;
  if (!['split', 'center', 'compact'].includes(heroLayout as string)) return undefined;
  if (!['arch', 'rounded', 'square'].includes(photoShape as string)) return undefined;
  if (!['cards', 'list'].includes(serviceStyle as string)) return undefined;
  if (typeof showHeroBadge !== 'boolean') return undefined;
  return {
    heroLayout: heroLayout as SiteAppearance['heroLayout'],
    photoShape: photoShape as SiteAppearance['photoShape'],
    serviceStyle: serviceStyle as SiteAppearance['serviceStyle'],
    showHeroBadge,
  };
}

function isService(value: unknown): value is Service {
  return Boolean(readStrings(value, ['id', 'title', 'description']));
}

function isFaq(value: unknown): value is Faq {
  return Boolean(readStrings(value, ['id', 'question', 'answer']));
}

function isHighlight(value: unknown): value is Highlight {
  return Boolean(readStrings(value, ['id', 'title', 'description']));
}

function isValidDate(value: string) {
  return !Number.isNaN(Date.parse(value));
}

export function parseProject(value: unknown): SiteProject | undefined {
  if (!isRecord(value) || ![1, 2, 3, 4, 5].includes(value.version as number)) return undefined;
  if (typeof value.id !== 'string' || typeof value.name !== 'string') return undefined;
  if (typeof value.createdAt !== 'string' || typeof value.updatedAt !== 'string') return undefined;
  if (!isValidDate(value.createdAt) || !isValidDate(value.updatedAt)) return undefined;
  if (!templates.some((template) => template.id === value.templateId)) return undefined;
  if ((value.version === 3 || value.version === 4 || value.version === 5) && value.contactMode !== 'complete' && value.contactMode !== 'social') return undefined;
  if (value.segment !== undefined && value.segment !== 'health' && value.segment !== 'business') return undefined;

  const profile = readStrings(value.profile, ['doctorName', 'role', 'clinicName', 'specialty', 'photo', 'photoAlt']);
  const content = readStrings(value.content, ['tagline', 'heroTitle', 'heroDescription', 'primaryCta', 'aboutTitle', 'aboutText']);
  const contact = readStrings(value.contact, ['phone', 'whatsapp', 'email', 'city', 'address', 'instagram']);
  const theme = readStrings(value.theme, ['accent', 'deep', 'soft']);
  const seo = value.seo === undefined ? undefined : readStrings(value.seo, ['title', 'description', 'siteUrl']);
  const sections = readBooleans(value.sections, ['services', 'about', 'faq', 'contact']);
  if (!profile || !content || !contact || !theme || !sections) return undefined;
  if (value.seo !== undefined && !seo) return undefined;
  if (![theme.accent, theme.deep, theme.soft].every((color) => /^#[0-9a-f]{6}$/i.test(color))) return undefined;
  const templateId = value.templateId as SiteProject['templateId'];
  const appearance = readAppearance(value.appearance) ?? ((value.version === 4 || value.version === 5) ? undefined : createDefaultAppearance(templateId));
  if (!appearance) return undefined;

  const rawContent = value.content as Record<string, unknown>;
  const rawContact = value.contact as Record<string, unknown>;
  const rawSections = value.sections as Record<string, unknown>;
  if (!Array.isArray(rawContent.services) || !rawContent.services.every(isService)) return undefined;
  if (!Array.isArray(rawContent.faqs) || !rawContent.faqs.every(isFaq)) return undefined;
  if (rawContent.highlights !== undefined && (!Array.isArray(rawContent.highlights) || !rawContent.highlights.every(isHighlight))) return undefined;
  if (rawContact.whatsappMessage !== undefined && typeof rawContact.whatsappMessage !== 'string') return undefined;
  for (const key of ['highlights', 'floatingContact']) {
    if (rawSections[key] !== undefined && typeof rawSections[key] !== 'boolean') return undefined;
  }

  const segment = value.segment === 'business' ? 'business' : 'health';

  return {
    version: 5,
    id: value.id,
    name: value.name,
    templateId,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
    contactMode: (value.version === 3 || value.version === 4 || value.version === 5) && value.contactMode === 'social' ? 'social' : 'complete',
    segment,
    profile: {
      doctorName: profile.doctorName,
      role: profile.role,
      clinicName: profile.clinicName,
      specialty: profile.specialty,
      photo: profile.photo,
      photoAlt: profile.photoAlt,
    },
    content: {
      tagline: content.tagline,
      heroTitle: content.heroTitle,
      heroDescription: content.heroDescription,
      primaryCta: content.primaryCta,
      aboutTitle: content.aboutTitle,
      aboutText: content.aboutText,
      services: rawContent.services,
      faqs: rawContent.faqs,
      highlights: (rawContent.highlights as Highlight[] | undefined) ?? createDefaultHighlights(segment),
    },
    contact: {
      phone: contact.phone,
      whatsapp: contact.whatsapp,
      whatsappMessage: (rawContact.whatsappMessage as string | undefined) ?? defaultWhatsappMessage,
      email: contact.email,
      city: contact.city,
      address: contact.address,
      instagram: contact.instagram,
    },
    theme: { accent: theme.accent, deep: theme.deep, soft: theme.soft },
    appearance,
    seo: seo
      ? { title: seo.title, description: seo.description, siteUrl: seo.siteUrl }
      : { title: '', description: content.heroDescription, siteUrl: '' },
    sections: {
      services: sections.services,
      about: sections.about,
      faq: sections.faq,
      contact: sections.contact,
      highlights: (rawSections.highlights as boolean | undefined) ?? true,
      floatingContact: (rawSections.floatingContact as boolean | undefined) ?? true,
    },
  };
}
