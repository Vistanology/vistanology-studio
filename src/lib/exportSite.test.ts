import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createProject } from '../data/studio';
import { generateSiteDocument, generateStandaloneHtml } from './exportSite';
import { slugify } from './sitePresentation';

describe('website export', () => {
  beforeEach(() => {
    vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width: 1, height: 1, close: vi.fn() })));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders project content and escapes untrusted text', () => {
    const project = createProject('editorial', 'cardiologia');
    project.profile.doctorName = 'Dra. Ana <Ribeiro>';
    project.content.heroTitle = 'Cuidado com <script>alert(1)</script>';
    const html = generateSiteDocument(project);
    expect(html).toContain('Dra. Ana &lt;Ribeiro&gt;');
    expect(html).toContain('Cuidado com &lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('generated-site--editorial');
  });

  it('shows an editing placeholder instead of an empty contact card', () => {
    const project = createProject();
    project.contact = { ...project.contact, whatsapp: '', phone: '', email: '', address: '', instagram: '' };
    const html = generateSiteDocument(project);
    expect(html).toContain('<small>Contato</small><strong>Informações de contato em edição</strong>');
  });

  it('normalizes WhatsApp links and Instagram handles or profile URLs', () => {
    const project = createProject('clinical', 'dermatologia');
    project.contact.whatsapp = '+55 (11) 99999-1234';
    project.contact.instagram = '@ana.ribeiro';
    const html = generateSiteDocument(project);
    expect(html).toContain('https://wa.me/5511999991234');
    expect(html).toContain('https://www.instagram.com/ana.ribeiro/');

    project.contact.instagram = 'https://www.instagram.com/ana.ribeiro/';
    const urlHtml = generateSiteDocument(project);
    expect(urlHtml).toContain('"sameAs":["https://www.instagram.com/ana.ribeiro/"]');
    expect(urlHtml).not.toContain('instagram.com/https');
  });

  it('omits invalid phone values from structured data', () => {
    const project = createProject();
    project.contact = { ...project.contact, phone: 'abc', whatsapp: '' };
    const html = generateSiteDocument(project);

    expect(html).not.toContain('"telephone":"abc"');
    expect(html).not.toContain('href="tel:abc"');
  });

  it('exports the selected composition and hides the hero badge when disabled', () => {
    const project = createProject('impact', 'cardiologia');
    project.appearance = { heroLayout: 'center', photoShape: 'square', serviceStyle: 'list', showHeroBadge: false };
    const html = generateSiteDocument(project);
    expect(html).toContain('gs-hero--center');
    expect(html).toContain('gs-photo--square');
    expect(html).toContain('gs-services--list');
    expect(html).not.toContain('<div class="gs-hero__badge">');
  });

  it('creates a self-contained document when the photo is already embedded', async () => {
    const project = createProject('minimal', 'nutricao');
    project.profile.photo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6e7sAAAAASUVORK5CYII=';
    const html = await generateStandaloneHtml(project);
    expect(html).toContain(`src="${project.profile.photo}"`);
    expect(html).not.toContain('/images/photos/');
  });

  it('adds SEO metadata, canonical URL and structured data', () => {
    const project = createProject('clinical', 'dermatologia');
    project.seo = {
      title: 'Dra. Camila Reis — Dermatologia em São Paulo',
      description: 'Cuidado dermatológico individualizado com escuta, prevenção e orientação clara para cada fase da vida.',
      siteUrl: 'https://www.peleessencia.com.br/',
    };
    project.contact.phone = '+55 (11) 99999-1234';
    const html = generateSiteDocument(project);
    expect(html).toContain('<title>Dra. Camila Reis — Dermatologia em São Paulo</title>');
    expect(html).toContain('<link rel="canonical" href="https://www.peleessencia.com.br/" />');
    expect(html).toContain('property="og:title"');
    expect(html).toContain('"@type":"MedicalBusiness"');
    expect(html).toContain('data:image/svg+xml,');
  });

  it('keeps metadata safe and omits invalid canonical URLs', () => {
    const project = createProject();
    project.seo.title = 'Clínica <script>alert(1)</script>';
    project.seo.description = 'Descrição "insegura" & incompleta';
    project.seo.siteUrl = 'javascript:alert(1)';
    const html = generateSiteDocument(project);
    expect(html).toContain('Clínica &lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('<link rel="canonical"');
    expect(html).not.toContain('javascript:alert(1)');
  });

  it('includes a personalized WhatsApp message and floating contact', () => {
    const project = createProject();
    project.contact.whatsapp = '+55 (11) 99999-1234';
    project.contact.whatsappMessage = 'Olá! Quero agendar uma consulta.';
    const html = generateSiteDocument(project);
    expect(html).toContain(`https://wa.me/5511999991234?text=${encodeURIComponent(project.contact.whatsappMessage)}`);
    expect(html).toContain('gs-floating-contact');
    expect(html).toContain('Atendimento humano');
  });

  it('adds the Brazilian country code to local WhatsApp numbers', () => {
    const project = createProject('minimal', 'personal-trainer');
    project.contact.whatsapp = '(11) 99999-1234';
    const html = generateSiteDocument(project);
    expect(html).toContain('https://wa.me/5511999991234');
    expect(html).not.toContain('https://wa.me/11999991234');
  });

  it('uses Instagram as the social CTA and hides complete contact data', () => {
    const project = createProject('minimal', 'personal-trainer');
    project.profile.clinicName = '';
    project.contact = { ...project.contact, phone: '+55 (11) 99999-1234', email: 'contato@exemplo.com', address: 'Rua Exemplo, 10', instagram: '@rafa.exemplo' };
    const html = generateSiteDocument(project);
    expect(html).toContain('"@type":"ProfessionalService"');
    expect(html).not.toContain('MedicalBusiness');
    expect(html).not.toContain('Rua Exemplo');
    expect(html).not.toContain('contato@exemplo.com');
    expect(html).not.toContain('+55 (11) 99999-1234');
    expect(html).not.toContain('PostalAddress');
    expect(html).toContain('href="https://www.instagram.com/rafa.exemplo/"');
    expect(html).toContain('gs-floating-contact--instagram');
    expect(html).toContain('<strong>Rafa Moura</strong>');
  });

  it('rejects empty or non-image photos before exporting standalone HTML', async () => {
    const project = createProject();
    project.profile.photo = '';
    await expect(generateStandaloneHtml(project)).rejects.toThrow(/Adicione uma foto/);
    project.profile.photo = 'data:text/html;base64,PGh0bWw+PC9odG1sPg==';
    await expect(generateStandaloneHtml(project)).rejects.toThrow(/não é uma imagem válida/);
  });

  it('rejects a remote response that is not an image', async () => {
    const project = createProject();
    project.profile.photo = 'https://example.test/foto';
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, blob: async () => new Blob(['<html></html>'], { type: 'text/html' }) })));
    await expect(generateStandaloneHtml(project)).rejects.toThrow(/não é uma imagem válida/);
  });

  it('creates safe and readable filenames', () => {
    expect(slugify('Clínica Ana Ribeiro')).toBe('clinica-ana-ribeiro');
    expect(slugify('!!!')).toBe('site-medico');
  });
});
