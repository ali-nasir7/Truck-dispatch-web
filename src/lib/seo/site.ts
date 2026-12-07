import type { Metadata } from 'next';
import { imageSrc, type ImageKey } from '@/components/ui/Picture';
import { DEFAULT_NAME } from '@/lib/brand';

export const SITE_NAME = DEFAULT_NAME;
export const SITE_URL = (process.env.SITE_URL || 'https://jthauling2llc.com').replace(/\/+$/, '').replace(/^http:\/\/(?!localhost)/, 'https://');

/** Page metadata with canonical URL, Open Graph and Twitter cards. */
export function pageMeta({
  title,
  description,
  path,
  image,
  noindex = false,
  name = SITE_NAME,
}: {
  title: string;
  description: string;
  path: string;
  image?: ImageKey;
  noindex?: boolean;
  name?: string;
}): Metadata {
  const og = image ? [{ url: imageSrc(image, 1600), alt: description }] : undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: 'website',
      siteName: name,
      locale: 'en_US',
      url: path,
      title,
      description,
      // The branded card is always first; the page photo is a secondary image.
      images: [{ url: '/assets/brand/og-image.jpg', width: 1200, height: 630, alt: `${name}: Moving your business forward` }, ...(og ?? [])],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/assets/brand/og-image.jpg'] },
  };
}
