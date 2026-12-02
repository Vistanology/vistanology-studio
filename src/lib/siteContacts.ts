import type { SiteProject } from '../data/studio';
import { normalizeInstagram, normalizePhone, normalizeWhatsapp } from './contact';

export function resolveSiteContacts(project: SiteProject) {
  const social = project.contactMode === 'social';
  const whatsapp = normalizeWhatsapp(project.contact.whatsapp);
  const phone = social ? '' : normalizePhone(project.contact.phone);
  const instagram = normalizeInstagram(project.contact.instagram);
  const whatsappUrl = whatsapp ? `https://wa.me/${whatsapp}${project.contact.whatsappMessage ? `?text=${encodeURIComponent(project.contact.whatsappMessage)}` : ''}` : '';
  const phoneUrl = phone ? `tel:${phone}` : '';
  const instagramUrl = instagram ? `https://www.instagram.com/${encodeURIComponent(instagram)}/` : '';
  const contactUrl = whatsappUrl || (social ? instagramUrl : phoneUrl || instagramUrl);

  return { social, whatsapp, phone, instagram, whatsappUrl, phoneUrl, instagramUrl, contactUrl };
}
