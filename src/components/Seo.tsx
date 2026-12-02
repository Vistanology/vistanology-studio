import { useEffect } from 'react';
import { publicAsset } from '../lib/assets';

type SeoProps = {
  title: string;
  description: string;
  path: string;
  image?: string;
  schema?: Record<string, unknown>;
  noIndex?: boolean;
  brand?: string;
};

const siteUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

function setMeta(selector: string, attributes: Record<string, string>) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([name, value]) => element?.setAttribute(name, value));
}

export function Seo({ title, description, path, image = publicAsset('/images/anatomy/heart.jpg'), schema, noIndex = false, brand = 'Vistanology Medical Studio' }: SeoProps) {
  useEffect(() => {
    const fullTitle = `${title} — ${brand}`;
    document.title = fullTitle;
    setMeta('meta[name="description"]', { name: 'description', content: description });
    setMeta('meta[property="og:title"]', { property: 'og:title', content: fullTitle });
    setMeta('meta[property="og:description"]', { property: 'og:description', content: description });
    setMeta('meta[property="og:image"]', { property: 'og:image', content: image });
    setMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
    setMeta('meta[name="robots"]', { name: 'robots', content: noIndex ? 'noindex, nofollow' : 'index, follow' });

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (siteUrl) {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = `${siteUrl}${path}`;
      setMeta('meta[property="og:url"]', { property: 'og:url', content: `${siteUrl}${path}` });
    }

    const schemaScript = document.getElementById('route-schema');
    schemaScript?.remove();
    if (schema) {
      const script = document.createElement('script');
      script.id = 'route-schema';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    }
  }, [title, description, path, image, schema, noIndex, brand]);

  return null;
}
