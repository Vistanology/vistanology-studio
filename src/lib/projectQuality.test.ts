import { describe, expect, it } from 'vitest';
import { createProject } from '../data/studio';
import { hasValidContact, isProjectSeoComplete, isSeoDescriptionComplete, isSeoTitleComplete, isValidSiteUrl } from './projectQuality';
import { reviewProject } from './projectReview';

describe('shared project quality rules', () => {
  it('uses the same SEO boundaries in the checklist and readiness review', () => {
    const project = createProject();
    project.seo.title = 'Título válido com vinte e cinco caracteres.';
    project.seo.description = project.content.heroDescription;
    project.contact.email = 'contato@exemplo.com';

    expect(isSeoTitleComplete(project.seo.title)).toBe(true);
    expect(isSeoDescriptionComplete(project.seo.description)).toBe(true);
    expect(isProjectSeoComplete(project)).toBe(true);
    expect(reviewProject(project).checks.find((check) => check.id === 'seo')?.complete).toBe(true);
  });

  it('accepts email only in complete mode and rejects malformed public URLs', () => {
    const project = createProject();
    project.contact = { ...project.contact, phone: '', whatsapp: '', email: 'contato@exemplo.com' };
    expect(hasValidContact(project)).toBe(true);

    project.contactMode = 'social';
    expect(hasValidContact(project)).toBe(false);
    expect(isValidSiteUrl('https://www.exemplo.com.br')).toBe(true);
    expect(isValidSiteUrl('javascript:alert(1)')).toBe(false);
  });
});
