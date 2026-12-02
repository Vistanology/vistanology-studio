import { renderToStaticMarkup } from 'react-dom/server';
import { GeneratedSite } from '../components/GeneratedSite';
import type { SiteProject } from '../data/studio';
import { resolveSiteContacts } from './siteContacts';
import { absoluteSiteAsset, normalizeSiteUrl, professionalInitials } from './sitePresentation';

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character);
}


function jsonForHtml(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export function generateSiteDocument(project: SiteProject) {
  const markup = renderToStaticMarkup(<GeneratedSite project={project} />);
  const title = project.seo.title.trim() || `${project.profile.doctorName} — ${project.profile.specialty}`;
  const description = project.seo.description.trim() || project.content.heroDescription;
  const siteUrl = normalizeSiteUrl(project.seo.siteUrl);
  const image = absoluteSiteAsset(project.profile.photo, siteUrl);
  const { social, phone, whatsapp, instagramUrl } = resolveSiteContacts(project);
  const monogram = professionalInitials(project.profile.doctorName || project.profile.clinicName) || 'V';
  const favicon = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="${project.theme.deep}"/><text x="32" y="41" text-anchor="middle" font-family="Georgia,serif" font-size="25" fill="#fff">${monogram}</text></svg>`)}`;
  const businessSegment = project.segment === 'business';
  const schemaType = social ? 'ProfessionalService' : businessSegment ? 'LocalBusiness' : 'MedicalBusiness';
  const schema = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    name: project.profile.clinicName || project.profile.doctorName,
    description,
    ...(image ? { image } : {}),
    ...(!social && (phone || whatsapp) ? { telephone: phone || whatsapp } : {}),
    ...(!social && project.contact.email ? { email: project.contact.email } : {}),
    ...(siteUrl ? { url: siteUrl } : {}),
    ...(instagramUrl ? { sameAs: [instagramUrl] } : {}),
    ...(!social && (project.contact.address || project.contact.city) ? {
      address: {
        '@type': 'PostalAddress',
        ...(project.contact.address ? { streetAddress: project.contact.address } : {}),
        ...(project.contact.city ? { addressLocality: project.contact.city } : {}),
      },
    } : {}),
  };

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="${escapeHtml(project.theme.deep)}" />
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="robots" content="index, follow" />
  <link rel="icon" type="image/svg+xml" href="${favicon}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="pt_BR" />
  <meta property="og:site_name" content="${escapeHtml(project.profile.clinicName || project.profile.doctorName)}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  ${siteUrl ? `<link rel="canonical" href="${escapeHtml(siteUrl)}" />\n  <meta property="og:url" content="${escapeHtml(siteUrl)}" />` : ''}
  ${image ? `<meta property="og:image" content="${escapeHtml(image)}" />\n  <meta name="twitter:image" content="${escapeHtml(image)}" />` : ''}
  <script type="application/ld+json">${jsonForHtml(schema)}</script>
  <title>${escapeHtml(title)}</title>
</head>
<body>
${markup}
</body>
</html>`;
}

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.readAsDataURL(blob);
  });
}

async function decodeImage(blob: Blob): Promise<void> {
  if (blob.size === 0) throw new Error('A foto selecionada está vazia.');
  if (typeof globalThis.createImageBitmap === 'function') {
    try {
      const bitmap = await globalThis.createImageBitmap(blob);
      if (bitmap.width > 0 && bitmap.height > 0) {
        bitmap.close();
        return;
      }
      bitmap.close();
    } catch {
      // Alguns navegadores não decodificam SVG com createImageBitmap.
    }
  }
  if (typeof Image === 'undefined' || typeof URL.createObjectURL !== 'function') {
    throw new Error('A foto selecionada não pôde ser validada neste navegador.');
  }
  await new Promise<void>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(blob);
    const image = new Image();
    const timeout = window.setTimeout(() => finish(new Error('A foto selecionada não pôde ser validada.')), 10000);
    const finish = (error?: Error) => {
      window.clearTimeout(timeout);
      URL.revokeObjectURL(objectUrl);
      image.onload = null;
      image.onerror = null;
      if (error) reject(error);
      else resolve();
    };
    image.onload = () => finish(image.naturalWidth > 0 && image.naturalHeight > 0 ? undefined : new Error('A foto selecionada não é uma imagem válida.'));
    image.onerror = () => finish(new Error('A foto selecionada não é uma imagem válida.'));
    image.src = objectUrl;
  });
}

async function embedImage(source: string): Promise<string> {
  const value = source.trim();
  if (!value) throw new Error('Adicione uma foto antes de exportar o site.');
  if (value.startsWith('data:') && !value.startsWith('data:image/')) throw new Error('A foto selecionada não é uma imagem válida.');
  const response = await fetch(value);
  if (!response.ok) throw new Error('Não foi possível incorporar a imagem ao arquivo exportado.');
  const blob = await response.blob();
  if (!blob.type.startsWith('image/')) throw new Error('A foto selecionada não é uma imagem válida.');
  await decodeImage(blob);
  return readAsDataUrl(blob);
}

export async function generateStandaloneHtml(project: SiteProject) {
  const photo = await embedImage(project.profile.photo);
  return generateSiteDocument({
    ...project,
    profile: { ...project.profile, photo },
  });
}

