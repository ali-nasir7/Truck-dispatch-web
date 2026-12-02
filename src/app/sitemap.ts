import type { MetadataRoute } from 'next';
import { equipmentKeys } from '@/content/site';
import { SITE_URL } from '@/lib/seo/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: [string, number][] = [
    ['/', 1],
    ['/services', 0.9],
    ['/dispatch-fit', 0.9],
    ['/about', 0.7],
    ['/faq', 0.7],
    ['/contact', 0.8],
    ['/privacy-policy', 0.2],
    ...equipmentKeys.map((k): [string, number] => [`/services/${k}`, 0.8]),
  ];
  return pages.map(([path, priority]) => ({ url: `${SITE_URL}${path === '/' ? '/' : path}`, lastModified: now, changeFrequency: 'monthly', priority }));
}
