import 'server-only';
import type { Metadata } from 'next';
import type { ImageKey } from '@/components/ui/Picture';
import { withName } from '@/lib/brand';
import { getSettings } from '@/lib/settings';
import { pageMeta } from './site';

/** Page metadata that uses the live, admin-set business name ({{name}} placeholders). */
export async function metaFor(opts: { title: string; description: string; path: string; image?: ImageKey; noindex?: boolean }): Promise<Metadata> {
  const { business_name: name } = await getSettings();
  return pageMeta({ ...opts, title: withName(opts.title, name), description: withName(opts.description, name), name });
}
