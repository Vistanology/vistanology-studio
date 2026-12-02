import { describe, expect, it } from 'vitest';
import { formatProjectDate, normalizeSiteUrl, professionalInitials, slugify } from './sitePresentation';

describe('site presentation helpers', () => {
  it('uses professional initials consistently and creates bounded slugs', () => {
    expect(professionalInitials('Dra. Ana Ribeiro')).toBe('AR');
    expect(professionalInitials('Prof. Dr. Caio Mendes')).toBe('CM');
    expect(professionalInitials('Dr.')).toBe('');
    expect(slugify('Clínica Ana Ribeiro')).toBe('clinica-ana-ribeiro');
    expect(slugify('!!!')).toBe('site-medico');
    expect(slugify('a'.repeat(120), 100)).toHaveLength(100);
  });

  it('normalizes public URLs and formats project dates safely', () => {
    expect(normalizeSiteUrl('https://www.exemplo.com.br')).toBe('https://www.exemplo.com.br/');
    expect(normalizeSiteUrl('javascript:alert(1)')).toBe('');
    expect(formatProjectDate('2026-11-30T12:00:00.000Z')).toContain('2026');
    expect(formatProjectDate('data-invalida')).toBe('Data indisponível');
  });
});
