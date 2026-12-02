export function professionalInitials(name: string) {
  const parts = name
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .filter((part) => !/^(dr|drs|dra|prof|profa)\.?$/i.test(part));
  const letters = parts.map((part) => Array.from(part)[0]).filter((letter): letter is string => Boolean(letter));
  if (letters.length === 0) return '';
  const selected = letters.length > 1 ? [letters[0], letters[letters.length - 1]] : letters;
  return selected.join('').toLocaleUpperCase('pt-BR');
}

export function slugify(value: string, maxLength?: number) {
  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const limited = maxLength ? slug.slice(0, maxLength).replace(/-+$/g, '') : slug;
  return limited || 'site-medico';
}

export function normalizeSiteUrl(value: string) {
  if (!value.trim()) return '';
  try {
    const url = new URL(value.trim());
    return ['http:', 'https:'].includes(url.protocol) ? url.toString() : '';
  } catch {
    return '';
  }
}

export function absoluteSiteAsset(source: string, siteUrl: string) {
  if (!source || source.startsWith('data:') || !siteUrl) return '';
  try {
    return new URL(source, siteUrl).toString();
  } catch {
    return '';
  }
}

export function formatProjectDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Data indisponível';
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}
