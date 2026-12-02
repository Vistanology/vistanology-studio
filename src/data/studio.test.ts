import { describe, expect, it } from 'vitest';
import { reviewProject } from '../lib/projectReview';
import { applySpecialtyPreset, businessPresetCategories, businessPresets, businessSocialPresets, businessSpecialtyPresets, createDefaultAppearance, createProject, getSpecialtyPreset, healthPresets, presetCategories, projectPresets, socialProfessionPresets, specialtyPresets, templates } from './studio';

describe('medical studio data', () => {
  it('provides reusable templates and categorized profession presets across health and business', () => {
    expect(templates.map((template) => template.id)).toEqual(['editorial', 'clinical', 'impact', 'minimal']);
    expect(specialtyPresets).toHaveLength(120);
    expect(socialProfessionPresets).toHaveLength(80);
    expect(healthPresets).toHaveLength(200);
    expect(businessSpecialtyPresets).toHaveLength(24);
    expect(businessSocialPresets).toHaveLength(12);
    expect(businessPresets).toHaveLength(36);
    expect(projectPresets).toHaveLength(236);
    expect(new Set(projectPresets.map((preset) => preset.id)).size).toBe(236);
    expect(presetCategories).toHaveLength(15);
    expect(businessPresetCategories).toHaveLength(12);
  });

  it('keeps catalog identities distinct and every preset searchable by category', () => {
    const healthCategoryIds = new Set(presetCategories.map((category) => category.id));
    const allCategoryIds = new Set([...healthCategoryIds, ...businessPresetCategories.map((category) => category.id)]);
    const normalizedNames = projectPresets.map((preset) => preset.doctorName.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR'));
    expect(new Set(normalizedNames).size).toBe(projectPresets.length);
    for (const presets of [specialtyPresets, socialProfessionPresets]) {
      const professionNames = presets.map((preset) => preset.name.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR'));
      expect(new Set(professionNames).size).toBe(presets.length);
      expect(new Set(presets.map((preset) => preset.category))).toEqual(healthCategoryIds);
    }
    projectPresets.forEach((preset) => {
      expect(allCategoryIds.has(preset.category)).toBe(true);
      expect(preset.keywords.length).toBeGreaterThanOrEqual(2);
      expect(preset.keywords.every((keyword) => keyword.trim().length >= 3)).toBe(true);
    });
  });

  it('creates ready-to-edit content for every preset except the required contact', () => {
    const incompletePresets = projectPresets.flatMap((preset) => {
      const review = reviewProject(createProject('editorial', preset.id));
      const missing = review.checks.filter((check) => !check.complete).map((check) => check.id);
      return missing.length === 1 && missing[0] === 'contact' && review.score === 85 ? [] : [{ id: preset.id, missing, score: review.score }];
    });
    expect(incompletePresets).toEqual([]);
  });

  it('defines a distinct default composition for each template', () => {
    expect(createDefaultAppearance('editorial')).toEqual({ heroLayout: 'split', photoShape: 'arch', serviceStyle: 'cards', showHeroBadge: true });
    expect(createDefaultAppearance('clinical')).toEqual({ heroLayout: 'split', photoShape: 'rounded', serviceStyle: 'cards', showHeroBadge: true });
    expect(createDefaultAppearance('impact')).toEqual({ heroLayout: 'split', photoShape: 'square', serviceStyle: 'cards', showHeroBadge: false });
    expect(createDefaultAppearance('minimal')).toEqual({ heroLayout: 'compact', photoShape: 'rounded', serviceStyle: 'list', showHeroBadge: false });
  });

  it('creates a complete editable project with unique identifiers', () => {
    const project = createProject('minimal', 'pediatria');
    expect(project.version).toBe(5);
    expect(project.contactMode).toBe('complete');
    expect(project.templateId).toBe('minimal');
    expect(project.profile.specialty).toBe('Pediatria');
    expect(project.profile.doctorName).toBe('Dra. Beatriz Costa');
    expect(project.content.services).toHaveLength(3);
    expect(project.content.faqs).toHaveLength(3);
    expect(project.content.highlights).toHaveLength(4);
    expect(project.seo.title).toContain('Dra. Beatriz Costa');
    expect(project.contact.whatsappMessage).toContain('horários disponíveis');
    expect(new Set([project.id, ...project.content.services.map((service) => service.id)]).size).toBe(4);
    expect(project.sections).toEqual({ services: true, about: true, faq: true, contact: true, highlights: true, floatingContact: true });
  });

  it('creates a social project with only WhatsApp and Instagram contacts', () => {
    const project = createProject('minimal', 'personal-trainer');
    expect(project.version).toBe(5);
    expect(project.contactMode).toBe('social');
    expect(project.name).toBe('Novo site social — Personal trainer');
    expect(project.profile.doctorName).toBe('Rafa Moura');
    expect(project.content.primaryCta).toBe('Falar no WhatsApp');
    expect(project.content.faqs[0].answer).toContain('WhatsApp');
    expect(project.contact).toMatchObject({ phone: '', whatsapp: '', email: '', city: '', address: '', instagram: '' });
    expect(getSpecialtyPreset('  NUTRIÇÃO ', 'social')?.id).toBe('nutricao-social');
    expect(getSpecialtyPreset('  NUTRIÇÃO ', 'complete')?.id).toBe('nutricao');
  });

  it('switches contact modes while preserving identity and custom SEO', () => {
    const project = createProject('editorial', 'cardiologia');
    project.profile.doctorName = 'Ana Ribeiro';
    project.profile.clinicName = 'Movimento com Ana';
    project.seo = { title: 'Ana Ribeiro — Personal trainer em São Paulo', description: 'Acompanhamento de treino personalizado para uma rotina real de movimento e bem-estar.', siteUrl: '' };
    const adapted = applySpecialtyPreset(project, 'personal-trainer');
    expect(adapted.contactMode).toBe('social');
    expect(adapted.profile.doctorName).toBe('Ana Ribeiro');
    expect(adapted.profile.clinicName).toBe('Movimento com Ana');
    expect(adapted.seo).toEqual(project.seo);
    expect(adapted.content.primaryCta).toBe('Falar no WhatsApp');
    expect(adapted.content.faqs[0].question).toBe('Como faço para agendar?');
    const complete = applySpecialtyPreset(adapted, 'cardiologia');
    expect(complete.contactMode).toBe('complete');
    expect(complete.content.faqs[0].question).toBe('Como funciona o primeiro atendimento?');
  });

  it('refreshes suggested SEO even after the specialty field changes', () => {
    const project = createProject('editorial', 'cardiologia');
    project.profile.specialty = 'Neurologia';
    const adapted = applySpecialtyPreset(project, 'neurologia');
    expect(adapted.seo.title).toContain('Neurologia');
    expect(adapted.seo.description).toBe(getSpecialtyPreset('neurologia')?.heroDescription);
  });

  it('recognizes specialty names without case or surrounding spaces', () => {
    expect(getSpecialtyPreset('  GINECOLOGIA ')?.id).toBe('ginecologia');
    expect(getSpecialtyPreset('medicina-do-trabalho')?.name).toBe('Medicina do trabalho');
    expect(getSpecialtyPreset('Medicina esportiva')?.id).toBe('medicina-esportiva');
  });

  it('adapts content and colors without replacing the professional identity', () => {
    const project = createProject('editorial', 'cardiologia');
    project.profile.doctorName = 'Dra. Ana Ribeiro';
    project.profile.clinicName = 'Clínica Ana Ribeiro';
    const adapted = applySpecialtyPreset(project, 'neurologia');
    expect(adapted.profile.doctorName).toBe('Dra. Ana Ribeiro');
    expect(adapted.profile.clinicName).toBe('Clínica Ana Ribeiro');
    expect(adapted.profile.specialty).toBe('Neurologia');
    expect(adapted.content.heroTitle).toBe('Entender o cérebro é começar pelo olhar.');
    expect(adapted.content.services[0].title).toBe('Consulta neurológica');
    expect(adapted.theme).toEqual({ accent: '#526a83', deep: '#30455c', soft: '#e7edf3' });
    expect(project.profile.specialty).toBe('Cardiologia');
  });

  it('keeps the current project when a preset does not exist', () => {
    const project = createProject();
    expect(applySpecialtyPreset(project, 'area-inexistente')).toBe(project);
  });

  it('creates business-segment projects with commercial defaults', () => {
    const project = createProject('editorial', 'neg-restaurante-autoral');
    expect(project.version).toBe(5);
    expect(project.segment).toBe('business');
    expect(project.contactMode).toBe('complete');
    expect(project.content.primaryCta).toBe('Solicitar proposta');
    expect(project.content.highlights.length).toBeGreaterThanOrEqual(3);
    expect(reviewProject(project).score).toBe(85);
    const social = createProject('minimal', 'neg-chef-em-casa-social');
    expect(social.segment).toBe('business');
    expect(social.contactMode).toBe('social');
  });
});
