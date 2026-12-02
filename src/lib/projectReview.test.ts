import { describe, expect, it } from 'vitest';
import { createProject } from '../data/studio';
import { reviewProject } from './projectReview';

describe('project readiness review', () => {
  it('scores a default project as almost ready until contact is added', () => {
    const review = reviewProject(createProject('editorial', 'cardiologia'));
    expect(review).toMatchObject({ score: 85, completed: 11, total: 12, criticalIssues: 1, status: 'attention' });
    expect(review.checks.find((check) => check.id === 'contact')?.complete).toBe(false);
    expect(review.checks.reduce((total, check) => total + check.weight, 0)).toBe(100);
  });

  it('marks a project ready when its missing contact is completed', () => {
    const project = createProject('editorial', 'cardiologia');
    project.contact.whatsapp = '+55 (11) 99999-1234';
    const review = reviewProject(project);
    expect(review).toMatchObject({ score: 100, completed: 12, criticalIssues: 0, recommendedIssues: 0, status: 'ready' });
    expect(review.checks.every((check) => check.complete)).toBe(true);
  });

  it('accepts Instagram links in social-only mode', () => {
    const project = createProject('minimal', 'personal-trainer');
    project.contact.instagram = 'https://www.instagram.com/ana.exemplo/';
    expect(reviewProject(project)).toMatchObject({ score: 100, status: 'ready' });
    expect(reviewProject(project).checks.find((check) => check.id === 'contact')?.detail).toContain('WhatsApp ou Instagram');
  });

  it('rejects malformed contact channels', () => {
    const project = createProject('editorial', 'cardiologia');
    project.contact.whatsapp = '123';
    project.contact.email = 'email-invalido';
    const review = reviewProject(project);
    expect(review.checks.find((check) => check.id === 'contact')).toMatchObject({ complete: false, severity: 'critical' });
    expect(review.status).toBe('attention');
  });

  it('lowers the score when essential SEO is empty', () => {
    const project = createProject('editorial', 'cardiologia');
    project.contact.email = 'contato@exemplo.com';
    project.seo = { title: '', description: '', siteUrl: '' };
    const review = reviewProject(project);
    expect(review).toMatchObject({ score: 90, completed: 11, criticalIssues: 1, status: 'attention' });
    expect(review.checks.find((check) => check.id === 'seo')).toMatchObject({ complete: false, tab: 'seo' });
  });

  it('links low contrast to the appearance tab', () => {
    const project = createProject('editorial', 'cardiologia');
    project.contact.whatsapp = '+55 (11) 99999-1234';
    project.theme.deep = '#eeeeee';
    const review = reviewProject(project);
    expect(review.checks.find((check) => check.id === 'contrast')).toMatchObject({ complete: false, tab: 'appearance' });
    expect(review.score).toBeLessThan(100);
  });

  it('does not penalize intentionally disabled optional sections', () => {
    const project = createProject('editorial', 'cardiologia');
    project.contact.whatsapp = '+55 (11) 99999-1234';
    project.sections.about = false;
    project.sections.highlights = false;
    project.sections.faq = false;
    const review = reviewProject(project);
    expect(review.checks.filter((check) => ['about', 'highlights', 'faq'].includes(check.id)).every((check) => check.complete)).toBe(true);
    expect(review.status).toBe('ready');
  });

  it('requires a visible content section and a conversion path', () => {
    const project = createProject('editorial', 'cardiologia');
    project.contact.whatsapp = '+55 (11) 99999-1234';
    project.sections.services = false;
    project.sections.about = false;
    project.sections.highlights = false;
    project.sections.contact = false;
    project.sections.floatingContact = false;
    const review = reviewProject(project);
    expect(review.checks.find((check) => check.id === 'conversion')).toMatchObject({ complete: false, tab: 'sections' });
    expect(review.status).toBe('incomplete');
  });
});
