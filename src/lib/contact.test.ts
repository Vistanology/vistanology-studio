import { createElement } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ContentPanel } from '../components/editor/ContentPanel';
import { SeoPanel } from '../components/editor/SeoPanel';
import { GeneratedSite } from '../components/GeneratedSite';
import { createProject, type SiteProject } from '../data/studio';
import { normalizeInstagram, normalizePhone, normalizeWhatsapp } from './contact';

describe('WhatsApp normalization', () => {
  it('adds the Brazilian country code to local mobile and landline numbers', () => {
    expect(normalizeWhatsapp('(11) 99999-1234')).toBe('5511999991234');
    expect(normalizeWhatsapp('11 3333-1234')).toBe('551133331234');
  });

  it('preserves valid international numbers and rejects incomplete values', () => {
    expect(normalizeWhatsapp('+55 (11) 99999-1234')).toBe('5511999991234');
    expect(normalizeWhatsapp('+1 202 555 0147')).toBe('12025550147');
    expect(normalizeWhatsapp('9999')).toBe('');
    expect(normalizeWhatsapp('')).toBe('');
  });
});

describe('phone normalization', () => {
  it('accepts formatted national and international numbers and rejects text', () => {
    expect(normalizePhone('(11) 3333-1234')).toBe('1133331234');
    expect(normalizePhone('+1 202 555 0147')).toBe('12025550147');
    expect(normalizePhone('abc')).toBe('');
    expect(normalizePhone('abc1234567890')).toBe('');
  });
});

describe('Instagram normalization', () => {
  it('accepts handles and Instagram profile URLs', () => {
    expect(normalizeInstagram('@perfil.teste')).toBe('perfil.teste');
    expect(normalizeInstagram('https://www.instagram.com/perfil.teste/')).toBe('perfil.teste');
    expect(normalizeInstagram('http://instagram.com/perfil_teste')).toBe('perfil_teste');
    expect(normalizeInstagram('https://www.instagram.com/perfil.teste/?hl=pt-br')).toBe('perfil.teste');
    expect(normalizeInstagram('instagram.com/perfil_teste')).toBe('perfil_teste');
  });

  it('rejects empty, malformed and non-Instagram values', () => {
    for (const value of ['', '@', '.', '..', 'perfil com espaço', 'https://example.com/perfil', '@perfil/outro', 'https://www.instagram.com/p/perfil/', 'a'.repeat(31)]) {
      expect(normalizeInstagram(value), value).toBe('');
    }
  });
});

function socialProject(): SiteProject {
  const project = createProject('minimal', 'personal-trainer');
  project.profile.clinicName = '';
  project.contact = {
    phone: '+1 202 555 0147',
    whatsapp: '',
    whatsappMessage: 'Mensagem de teste.',
    email: 'contato@example.test',
    city: '',
    address: 'Rua de Teste, 10',
    instagram: 'https://example.com/perfil-invalido',
  };
  project.content = { ...project.content, primaryCta: 'Falar no WhatsApp', faqs: [] };
  return project;
}

function expectSocialPrivacy(container: HTMLElement, project: SiteProject) {
  expect(container.querySelector('a[href^="tel:"]')).toBeNull();
  expect(container.querySelector('a[href^="mailto:"]')).toBeNull();
  expect(container.textContent).not.toContain(project.contact.phone);
  expect(container.textContent).not.toContain(project.contact.email);
  expect(container.textContent).not.toContain(project.contact.address);
}

describe('generated contact channels', () => {
  it('does not promise WhatsApp or an invalid Instagram and preserves social privacy', () => {
    const project = socialProject();
    const { container } = render(createElement(GeneratedSite, { project }));
    const contactSection = container.querySelector('.gs-contact')!;
    const primaryAction = container.querySelector('.gs-hero__actions .gs-button')!;

    expect(contactSection.textContent).not.toMatch(/WhatsApp|Instagram/i);
    expect(contactSection.textContent).toContain('Os canais de contato estão em edição.');
    expect(contactSection.textContent).toContain('Informações de contato em edição');
    expect(primaryAction).toHaveTextContent('Saiba mais');
    expect(primaryAction).toHaveAttribute('href', '#contato');
    expect(container.querySelector('a[href^="https://wa.me/"]')).toBeNull();
    expect(container.querySelector('a[href*="instagram.com"]')).toBeNull();
    expect(container.textContent).not.toContain('perfil-invalido');
    expectSocialPrivacy(container, project);
  });

  it('uses a valid Instagram as the only named social channel and primary action', () => {
    const project = socialProject();
    project.contact.instagram = 'https://www.instagram.com/perfil.teste/';
    const { container } = render(createElement(GeneratedSite, { project }));
    const contactSection = container.querySelector('.gs-contact')!;
    const primaryAction = container.querySelector('.gs-hero__actions .gs-button')!;

    expect(contactSection.textContent).toContain('no Instagram');
    expect(contactSection.textContent).not.toContain('WhatsApp');
    expect(primaryAction).toHaveTextContent('Conversar no Instagram');
    expect(primaryAction).toHaveAttribute('href', 'https://www.instagram.com/perfil.teste/');
    expect(container.querySelector('.gs-floating-contact')).toHaveClass('gs-floating-contact--instagram');
    expectSocialPrivacy(container, project);
  });

  it('adapts default FAQ answers when only Instagram is available', () => {
    const project = createProject('minimal', 'personal-trainer');
    project.contact.whatsapp = '';
    project.contact.instagram = '@perfil.teste';
    const { container } = render(createElement(GeneratedSite, { project }));
    const faq = container.querySelector('.gs-faq__item')!;

    expect(faq.textContent).toContain('Instagram');
    expect(faq.textContent).not.toContain('WhatsApp');
  });

  it('does not preserve a phone CTA when no phone channel is available', () => {
    const project = createProject();
    project.contact = { ...project.contact, phone: '', whatsapp: '', instagram: '' };
    project.content.primaryCta = 'Ligue agora';
    const { container } = render(createElement(GeneratedSite, { project }));

    expect(container.querySelector('.gs-hero__actions .gs-button')).toHaveTextContent('Saiba mais');
  });

  it('uses WhatsApp without naming an invalid Instagram', () => {
    const project = socialProject();
    project.contact.whatsapp = '(11) 99999-1234';
    project.content.primaryCta = 'Conversar no Instagram';
    const { container } = render(createElement(GeneratedSite, { project }));
    const contactSection = container.querySelector('.gs-contact')!;
    const primaryAction = container.querySelector('.gs-hero__actions .gs-button')!;

    expect(contactSection.textContent).toContain('no WhatsApp');
    expect(contactSection.textContent).not.toContain('Instagram');
    expect(primaryAction).toHaveTextContent('Conversar no WhatsApp');
    expect(primaryAction).toHaveAttribute('href', 'https://wa.me/5511999991234?text=Mensagem%20de%20teste.');
    expect(container.querySelector('a[href*="instagram.com"]')).toBeNull();
    expectSocialPrivacy(container, project);
  });
});

describe('editor contact validation', () => {
  it('requires a normalized contact channel in the complete-mode SEO checklist', () => {
    const project = createProject();
    project.contact = { ...project.contact, phone: 'abc', whatsapp: '' };
    const props = {
      project,
      onChange: () => {},
      onExportShareCard: () => {},
      exportingShareCard: false,
      shareCardError: '',
    };
    const { container, rerender } = render(createElement(SeoPanel, props));
    const checklistItem = () => Array.from(container.querySelectorAll('.editor-checklist li'))
      .find((item) => item.textContent?.includes('WhatsApp, telefone ou e-mail válido'))!;

    expect(checklistItem()).not.toHaveClass('is-ready');
    rerender(createElement(SeoPanel, {
      ...props,
      project: { ...project, contact: { ...project.contact, phone: '(11) 3333-1234' } },
    }));
    expect(checklistItem()).toHaveClass('is-ready');
  });

  it('uses normalized Instagram for the SEO publication checklist', () => {
    const project = socialProject();
    const props = {
      project,
      onChange: () => {},
      onExportShareCard: () => {},
      exportingShareCard: false,
      shareCardError: '',
    };
    const { container, rerender } = render(createElement(SeoPanel, props));
    const checklistItem = () => Array.from(container.querySelectorAll('.editor-checklist li'))
      .find((item) => item.textContent?.includes('WhatsApp ou Instagram válido'))!;

    expect(checklistItem()).not.toHaveClass('is-ready');
    rerender(createElement(SeoPanel, {
      ...props,
      project: { ...project, contact: { ...project.contact, instagram: 'https://www.instagram.com/perfil.teste/' } },
    }));
    expect(checklistItem()).toHaveClass('is-ready');
  });

  it('offers the Instagram fallback only when WhatsApp is invalid or empty and Instagram is valid', () => {
    const project = socialProject();
    project.contact.whatsapp = '1234';
    project.contact.instagram = '@perfil.teste';
    render(createElement(ContentPanel, {
      project,
      onChange: () => {},
      onApplyPreset: () => {},
      onChoosePhoto: () => {},
      processingImage: false,
      imageError: '',
    }));

    expect(screen.getByRole('alert')).toHaveTextContent('Informe DDD e número');
    expect(screen.getByText('Sem WhatsApp, o Instagram será o botão principal de contato.')).toBeInTheDocument();
  });
});
