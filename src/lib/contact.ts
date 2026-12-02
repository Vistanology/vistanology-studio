export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function normalizeWhatsapp(value: string) {
  const trimmed = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(trimmed)) return '';
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  if (!trimmed.startsWith('+') && (digits.length === 10 || digits.length === 11)) return `55${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return '';
}

export function normalizePhone(value: string) {
  const trimmed = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(trimmed)) return '';
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15 ? digits : '';
}

export function normalizeInstagram(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return '';

  let handle = trimmed;
  if (/^(?:https?:\/\/)?(?:www\.)?instagram\.com\//i.test(trimmed)) {
    try {
      const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
      if (!['http:', 'https:'].includes(url.protocol) || !['instagram.com', 'www.instagram.com'].includes(url.hostname.toLowerCase()) || url.username || url.password) return '';
      const segments = url.pathname.split('/').filter(Boolean);
      if (segments.length !== 1) return '';
      handle = segments[0];
    } catch {
      return '';
    }
  }

  handle = handle.replace(/^@/, '').replace(/\/+$/, '');
  if (handle === '.' || handle === '..') return '';
  return /^[a-zA-Z0-9._]{1,30}$/.test(handle) ? handle : '';
}
