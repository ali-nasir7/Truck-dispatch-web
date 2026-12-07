# J&T Hauling 2 LLC: website

Production website for **https://jthauling2llc.com**, a truck dispatch service for owner-operators and fleets.

- **Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Nodemailer · Zod · no database
- **Hosting target:** Hostinger Node.js Web App (Node 22). No database: settings are a small JSON file, leads go straight to email.
- **Signature feature:** *Find Your Dispatch Fit*, a 7-step carrier profile builder with a live route map and profile ticket. It emails the profile to the business.

---

## Contents

1. [What's in the site](#whats-in-the-site)
2. [Content sources and what was deliberately left out](#content-sources)
3. [Local development](#local-development)
4. [Environment variables](#environment-variables)
5. [Deploying to Hostinger](#deploying-to-hostinger)
6. [After going live: checklist](#after-going-live)
7. [Admin panel](#admin-panel)
8. [Forms, email and spam protection](#forms-email-and-spam-protection)
9. [Testing](#testing)
10. [Project structure](#project-structure)
11. [Brand assets and images](#brand-assets-and-images)
12. [Troubleshooting](#troubleshooting)

---

## What's in the site

| Route | Purpose |
|---|---|
| `/` | Home: hero, intro, services index, interactive spec sheet, process + document checklist, why J&T + comparison, Dispatch Fit, FAQ, CTA |
| `/about` | Approach, values, freight regions, process |
| `/services` | All six equipment services + what every dispatch includes |
| `/services/[dry-van, reefer, flatbed, power-only, box-truck, hotshot]` | Service detail pages with spec sheets |
| `/dispatch-fit` | Standalone Dispatch Fit experience |
| `/faq` | Grouped FAQ (with FAQPage structured data) |
| `/contact` | Contact form + admin-managed contact details |
| `/privacy-policy` | Privacy policy matching what the site actually does |
| `/admin`, `/admin/login` | Admin: business settings and logo |
| `/sitemap.xml`, `/robots.txt` | Generated SEO files |

SEO: per-page titles, descriptions, canonical URLs, Open Graph/Twitter cards (branded 1200×630 image), Organization / Service / Breadcrumb / FAQPage JSON-LD, and a `www → apex` 301 redirect.

## Content sources

The business copy (services, equipment descriptions, onboarding steps, FAQs, value propositions) was adapted from the reference site **maftruckllc.com**. Its content was extracted from the site's JavaScript bundle, because the site is a client-rendered single-page app. The copy was rewritten for J&T Hauling 2 LLC, and the following were **removed on purpose because they are unverified or belong to another company:**

- Demo testimonials (the source itself labels them "DEMO CONTENT / SAMPLE TESTIMONIALS")
- Invented statistics: "650+ drivers", "4.9/5", average rate per mile, weekly gross figures, "+15–25%", "18% higher"
- The earnings calculator and per-region rate figures (no fabricated rates or earnings)
- The source company's fee (5–7%), "funds within 24 hours", load-board subscriptions, partner badges, address and phone

There is **no testimonials section**. Add one only with real, permissioned reviews.

**Please confirm with the owner before launch** (all copy lives in `src/content/site.ts`):

- **Fee FAQ** ("What does dispatch cost?"): currently explains the fee is a percentage without stating a number.
- **Service commitments:** no forced dispatch, works with new MC authorities, detention/TONU pursuit and the paperwork handled. These reflect the standard offering described by the reference site; make sure J&T offers each one.
- **Contact details:** phone, email, address, hours, socials and MC/USDOT numbers are entered in `/admin`. Leave any field empty to hide it.

## Local development

Requirements: Node.js 20.9+ (22 recommended). No database.

```bash
npm install
cp .env.example .env.local      # then fill in values (see below)
npm run dev                     # http://localhost:3000
```

Settings saved in `/admin` go to `.data/settings.json` (or `DATA_DIR`).

To test email locally without a real mailbox:

```bash
npm run smtp-sink               # captures mail on 127.0.0.1:2525 into tools/.cache/mail
# .env.local: SMTP_HOST=127.0.0.1  SMTP_PORT=2525  SMTP_SECURE=none  SMTP_USER=  SMTP_FROM=website@jthauling2llc.com
```

Useful scripts:

| Script | What it does |
|---|---|
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` · `npm run lint` | TypeScript and ESLint |
| `npm run test:e2e` | 89 end-to-end checks in real Chrome (see [Testing](#testing)) |
| `npm run hash-password -- "your-password"` | bcrypt hash for `ADMIN_PASSWORD` |
| `npm run images` | Regenerate responsive AVIF/WebP photos from `src/data/images.json` |
| `npm run brand` | Regenerate logo files, favicons and the Open Graph image |
| `npm run package` | Build `deploy/jthauling2llc-site.zip` for upload to Hostinger |

## Environment variables

All are **server-side only**. None use the `NEXT_PUBLIC_` prefix, so none reach the browser.

| Variable | Required | Example / notes |
|---|---|---|
| `SITE_URL` | yes | `https://jthauling2llc.com`. Used for canonical URLs, sitemap and Open Graph. Production always forces `https`. |
| `ADMIN_USERNAME` | yes | Admin login name (an email address works) |
| `ADMIN_PASSWORD` | yes | Plain text **or** a bcrypt hash (recommended): `npm run hash-password -- "long-unique-password"` |
| `APP_SECRET` | yes | 64 random hex characters: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `DATA_DIR` | recommended | Folder outside the app, e.g. `/home/u123456789/jt-data`, so admin saves and logo uploads survive redeploys. Default `./.data`. |
| `SMTP_HOST` | for email | `smtp.hostinger.com` |
| `SMTP_PORT` | for email | `465` (SSL) or `587` (STARTTLS) |
| `SMTP_USER` | for email | The mailbox, e.g. `website@jthauling2llc.com` |
| `SMTP_PASSWORD` | for email | Mailbox password |
| `SMTP_FROM` | optional | Defaults to `SMTP_USER` (Hostinger requires From = the authenticated mailbox) |
| `SMTP_FROM_NAME` | optional | e.g. `J&T Hauling 2 LLC Website` |
| `SMTP_SECURE` | optional | `ssl`, `tls` or `none`. Auto-detected from the port. |
| `CONTACT_EMAIL` | for email | Inbox that receives leads. The admin lead-email field overrides it. |
| `BLOB_READ_WRITE_TOKEN` | no | Vercel only. Leave empty on Hostinger. |

Business details (email, phone, address, MC, USDOT, lead inbox) have built-in defaults in `src/lib/settings.ts`, so the site is correct even before anything is saved in `/admin`.

## Deploying to Hostinger

Hostinger runs Node.js apps on its Web and Cloud hosting plans. Use **Node 22**.

> ⚠️ **jthauling2llc.com currently runs WordPress.** Hostinger can't convert a WordPress site to Node.js in place. The domain has to be removed and re-added as a Web App, which deletes the WordPress files. **Back up first.**

1. **Back up WordPress:** hPanel → Websites → jthauling2llc.com → Backups → download files + database.
2. **Create the sending mailbox:** hPanel → Emails → e.g. `website@jthauling2llc.com` (becomes `SMTP_USER` / `SMTP_PASSWORD`).
3. **Remove the WordPress website, keep email:** Websites → ⋯ → Delete website, with **"Delete email service" unchecked**.
4. **Create the Node.js Web App:** Websites → Add website → Web App → `jthauling2llc.com`. Source: GitHub (private repo) **or** upload `deploy/jthauling2llc-site.zip` from `npm run package` (source only; Hostinger installs and builds). Build settings: Framework `Next.js` · Node `22` · build command `build` · output `.next` · npm.
5. **Environment variables:** fill in the table above. Saving them restarts the app.
6. **Deploy, then SSL:** confirm SSL for `jthauling2llc.com` and `www` (the app redirects `www` to the apex).
7. **DNS/email:** A records point to the new site, **MX records unchanged**.

## After going live

1. Sign in at `https://jthauling2llc.com/admin/login` and check the business details and the email-status banner.
2. Send a real test through `/contact` and `/dispatch-fit` and confirm the email arrives.
3. Check `https://jthauling2llc.com/sitemap.xml`, then submit it in Google Search Console.

## Admin panel

- **URL:** `/admin` (login at `/admin/login`). The only account is `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
- **Business settings:** name, logo upload, phone, email, address, hours, lead inbox, CTA note, footer text, MC/USDOT, social links. Validated server-side and live immediately.
- **Security:** signed `HttpOnly`, `SameSite=Strict` session cookie; changing the password or `APP_SECRET` signs everyone out. Logins are rate-limited, every action is CSRF-protected, admin pages are `noindex`.

## Forms, email and spam protection

Both forms post to `/api/leads/[contact|fit]` and are protected by a same-origin check, a signed timestamped token (time trap), a honeypot, a per-IP rate limit and Zod validation. Submissions are **emailed only** (Reply-To = the carrier); nothing is stored. If SMTP is missing or down, the visitor is told plainly and shown the direct phone/email instead of a fake success.

## Testing

```bash
npm run build && npm start
npm run smtp-sink                                   # separate terminal
ADMIN_USERNAME=… ADMIN_PASSWORD=… npm run test:e2e
```

`tools/e2e.mjs` runs 94 checks in Chrome: every page at 4 widths, links, mobile menu, contact form and Dispatch Fit with real SMTP capture, API protections, admin login/settings/logo, service pages after admin saves, and login lockout.

## Project structure

```
src/
  app/(site)/     public pages      app/admin/   login + settings
  app/api/        form token, leads, logo
  components/     brand, fit, forms, home, site, ui
  content/        all site copy (site.ts) + form options
  lib/            auth, security, settings, store, leads, mailer, seo
public/assets/    brand files, photos
tools/            brand/image generators, e2e tests, SMTP sink, packager
```

## Brand assets and images

- **Logo:** the official J&T Hauling 2 LLC logo (`tools/brand/logo-source.png`). `npm run brand` generates `public/assets/brand/logo.png|webp`, app icons, `og-image.jpg` and `public/favicon.ico` / `apple-touch-icon.png` from it. An uploaded logo in `/admin` replaces it on the site.
- **Photography:** Unsplash License (free commercial use). Sources in `src/data/images.json`.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Form says email is delayed | Check `SMTP_*`; Hostinger needs `SMTP_FROM` = `SMTP_USER`, port 465 |
| Admin changes lost after redeploy | Set `DATA_DIR` to a folder outside the app |
| Admin login always fails | Check `ADMIN_USERNAME`/`ADMIN_PASSWORD`; paste the whole `bcrypt:…` value from `npm run hash-password` (raw `$2b$…` hashes get mangled by Next.js env expansion) |
| 503 errors under load | Hostinger limits processes per plan; check Resource Usage in hPanel |
