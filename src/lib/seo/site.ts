import type { Metadata } from 'next';
import { imageSrc, type ImageKey } from '@/components/ui/Picture';

export const SITE_NAME = 'J&T Hauling 2 LLC';
export const SITE_URL = (process.env.SITE_URL || 'https://jthauling2llc.com').replace(/\/+$/, '').replace(/^http:\/\/(?!localhost)/, 'https://');

/** Page metadata with canonical URL, Open Graph and Twitter cards. */
export function pageMeta({
  title,
  description,
  path,
  image,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: ImageKey;
  noindex?: boolean;
}): Metadata {
  const og = image ? [{ url: imageSrc(image, 1600), alt: description }] : undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_US',
      url: path,
      title,
      description,
      // The branded card is always first; the page photo is a secondary image.
      images: [{ url: '/assets/brand/og-image.jpg', width: 1200, height: 630, alt: 'J&T Hauling 2 LLC: Moving your business forward' }, ...(og ?? [])],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/assets/brand/og-image.jpg'] },
  };
}
