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
  db: () => ({
    host: read('DB_HOST') || '127.0.0.1',
    port: Number(read('DB_PORT') || 3306),
    database: read('DB_NAME'),
    user: read('DB_USER'),
    password: read('DB_PASSWORD'),
  }),
  smtp: () => ({
    host: read('SMTP_HOST'),
    port: Number(read('SMTP_PORT') || 0),
    user: read('SMTP_USER'),
    password: read('SMTP_PASSWORD'),
    secure: read('SMTP_SECURE').toLowerCase(),
    from: read('SMTP_FROM') || read('SMTP_USER'),
    fromName: read('SMTP_FROM_NAME') || 'J&T Hauling 2 LLC Website',
  }),
  contactEmail: () => read('CONTACT_EMAIL'),
};

export function isDbConfigured(): boolean {
  const d = env.db();
  return Boolean(d.database && d.user);
}
