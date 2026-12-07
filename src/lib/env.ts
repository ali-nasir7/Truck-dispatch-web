import 'server-only';

/** Server-side environment access. Nothing here is ever sent to the browser. */
function read(key: string): string {
  const v = process.env[key];
  return typeof v === 'string' ? v.trim() : '';
}

export const env = {
  get siteUrl(): string {
    const raw = read('SITE_URL') || 'https://jthauling2llc.com';
    const url = raw.replace(/\/+$/, '');
    // Production must never emit localhost or plain-http canonicals.
    if (process.env.NODE_ENV === 'production' && !url.startsWith('https://')) return 'https://jthauling2llc.com';
    return url;
  },
  adminUsername: () => read('ADMIN_USERNAME'),
  adminPassword: () => read('ADMIN_PASSWORD'),
  appSecret: () => read('APP_SECRET'),
  /** Vercel Blob token (added automatically when a Blob store is connected to the project). */
  blobToken: () => read('BLOB_READ_WRITE_TOKEN'),
  smtp: () => ({
    host: read('SMTP_HOST'),
    port: Number(read('SMTP_PORT') || 0),
    user: read('SMTP_USER'),
    password: read('SMTP_PASSWORD'),
    secure: read('SMTP_SECURE').toLowerCase(),
    from: read('SMTP_FROM') || read('SMTP_USER'),
    fromName: read('SMTP_FROM_NAME'),
  }),
  contactEmail: () => read('CONTACT_EMAIL'),
};
