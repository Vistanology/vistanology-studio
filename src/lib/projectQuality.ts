import type { SiteProject } from '../data/studio';
import { isValidEmail, normalizeInstagram, normalizePhone, normalizeWhatsapp } from './contact';
import { normalizeSiteUrl } from './sitePresentation';

export const SEO_TITLE_MIN_LENGTH = 20;
export const SEO_TITLE_MAX_LENGTH = 65;
export const SEO_DESCRIPTION_MIN_LENGTH = 70;
export const SEO_DESCRIPTION_MAX_LENGTH = 160;

export function isValidSiteUrl(value: string) {
  return !value.trim() || Boolean(normalizeSiteUrl(value));
}

export function hasValidContact(project: SiteProject) {
  const whatsapp = normalizeWhatsapp(project.contact.whatsapp);
  const instagram = normalizeInstagram(project.contact.instagram);
  if (project.contactMode === 'social') return Boolean(whatsapp || instagram);
  return Boolean(whatsapp || normalizePhone(project.contact.phone) || isValidEmail(project.contact.email));
}

export function isSeoTitleComplete(value: string) {
  const length = value.trim().length;
  return length >= SEO_TITLE_MIN_LENGTH && length <= SEO_TITLE_MAX_LENGTH;
}

export function isSeoDescriptionComplete(value: string) {
  const length = value.trim().length;
  return length >= SEO_DESCRIPTION_MIN_LENGTH && length <= SEO_DESCRIPTION_MAX_LENGTH;
}

export function isProjectSeoComplete(project: SiteProject) {
  return isSeoTitleComplete(project.seo.title) && isSeoDescriptionComplete(project.seo.description);
}
