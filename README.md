# J&T Hauling 2 LLC: website

Production website for **https://jthauling2llc.com**, a truck dispatch service for owner-operators and fleets.

- **Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · MySQL/MariaDB (`mysql2`) · Nodemailer · Zod
- **Hosting target:** Hostinger Node.js Web App (Node 22), MySQL database on the same plan
- **Signature feature:** *Find Your Dispatch Fit*, a 7-step carrier profile builder with a live route map and profile ticket. It emails the profile to the business and saves it to the database.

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
| `/admin`, `/admin/leads`, `/admin/login` | Admin: business settings + submitted leads |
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

Requirements: Node.js 20.9+ (22 recommended), a MySQL 8 or MariaDB 10.4+ database.

```bash
npm install
cp .env.example .env.local      # then fill in values (see below)
npm run dev                     # http://localhost:3000
```

The database tables are created automatically on first use. To create them up front, run `npm run db:migrate`.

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
| `ADMIN_USERNAME` | yes | Admin login name |
| `ADMIN_PASSWORD` | yes | Plain text **or** a bcrypt hash (recommended): `npm run hash-password -- "long-unique-password"` |
| `APP_SECRET` | yes | 64 random hex characters: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `DB_HOST` | yes | `127.0.0.1` on Hostinger (**not** `localhost`) |
| `DB_PORT` | yes | `3306` |
| `DB_NAME` | yes | Full prefixed name, e.g. `u123456789_jthauling` |
| `DB_USER` | yes | Full prefixed user, e.g. `u123456789_jtweb` |
| `DB_PASSWORD` | yes | Database password |
| `SMTP_HOST` | for email | `smtp.hostinger.com` |
| `SMTP_PORT` | for email | `465` (SSL) or `587` (STARTTLS) |
| `SMTP_USER` | for email | The mailbox, e.g. `website@jthauling2llc.com` |
| `SMTP_PASSWORD` | for email | Mailbox password |
| `SMTP_FROM` | optional | Defaults to `SMTP_USER` (Hostinger requires From = the authenticated mailbox) |
| `SMTP_FROM_NAME` | optional | Default `J&T Hauling 2 LLC Website` |
| `SMTP_SECURE` | optional | `ssl`, `tls` or `none`. Auto-detected from the port. |
| `CONTACT_EMAIL` | for email | Inbox that receives leads. The admin "Send submissions to" field overrides it. |

## Deploying to Hostinger

Hostinger runs Node.js apps on its Web and Cloud hosting plans (Node 18/20/22/24). Next.js needs Node 20+; use **22**. Hostinger builds Next.js in standalone server mode automatically.

> ⚠️ **jthauling2llc.com currently runs WordPress.** Hostinger can't convert a WordPress site to Node.js in place. The domain has to be removed and re-added as a Web App, which deletes the WordPress files. **Back up first.**

### 1. Back up the current WordPress site
hPanel → **Websites → jthauling2llc.com → Backups** → download a full backup (files + database).

### 2. Create the MySQL database
hPanel → **Databases → Management → Create a new database**. Note the full **database name**, **username** (both start with `u…_`) and **password**.

### 3. Create the sending mailbox
hPanel → **Emails** → create e.g. `website@jthauling2llc.com`. This becomes `SMTP_USER`/`SMTP_PASSWORD` (host `smtp.hostinger.com`, port `465`). Decide which inbox should receive leads (`CONTACT_EMAIL`).

### 4. Remove the WordPress website (keep email!)
hPanel → **Websites** → jthauling2llc.com → **⋯ → Delete website**. **Leave "Delete email service" unchecked.** If it's the plan's main domain, set another domain as main first.

### 5. Create the Node.js Web App
hPanel → **Websites → Add website / Create site → Web App** → domain `jthauling2llc.com`. Choose **one** source:

- **GitHub (recommended, redeploys on push):** push this project to a private repository and import it.
- **Upload:** run `npm run package` and upload `deploy/jthauling2llc-site.zip`. It contains source only; Hostinger installs and builds.

Build settings: **Framework** `Next.js` · **Node.js version** `22` · **Build command** `build` · **Output directory** `.next` · **Package manager** npm (detected from `package-lock.json`).

### 6. Environment variables
In the deploy screen (or later: **Website dashboard → Environment variables**), fill in every key Hostinger detects from `.env.example` (see the [table above](#environment-variables)). Saving variables redeploys or restarts the app.

### 7. Deploy and enable SSL
Click **Deploy**. Then confirm **SSL** is active for `jthauling2llc.com` and `www.jthauling2llc.com` (hPanel → Security → SSL). The app redirects `www` to the apex domain.

### 8. Check DNS and email
Make sure the domain's A records point to the new website and that **MX records are unchanged**, so business email keeps working.

## After going live

1. Visit `https://jthauling2llc.com/admin/login` and sign in.
2. Under **Business settings**, enter the phone, email, hours, address (optional), socials and MC/USDOT (only if verified). Save, then check the public site.
3. The banner at the top of the settings page confirms whether email is configured.
4. Submit a real test through `/contact` and `/dispatch-fit`. Confirm the email arrives and that both appear under **Admin → Leads** with status **Emailed**.
5. Open `https://jthauling2llc.com/sitemap.xml` and check that the URLs use `https://jthauling2llc.com`.
6. Submit the sitemap in Google Search Console.

## Admin panel

- **URL:** `/admin` (login at `/admin/login`). The only account is the one defined by `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
- **Business settings:** phone, email, address, hours, lead inbox override, CTA note, footer text, MC/USDOT, social links. Everything is validated server-side, stored in MySQL and shown on the public site within seconds.
- **Leads:** the latest 200 submissions with full Dispatch Fit answers and email delivery status. You can delete a lead (e.g. for a privacy request).
- **Security:** credentials never reach the browser. Sessions are random 256-bit tokens stored hashed in MySQL, sent as an `HttpOnly`, `Secure`, `SameSite=Strict`, `__Host-` cookie, with a 30-minute idle and 8-hour absolute timeout. Logins are rate-limited (5 failures per IP per 15 minutes, plus a global cap). CSRF tokens protect every admin action, and admin pages are `noindex` and `no-store`.

## Forms, email and spam protection

Both forms submit to `/api/leads/[contact|fit]`:

1. **Same-origin check:** cross-site posts are rejected.
2. **Signed, timestamped form token:** HMAC with `APP_SECRET`. It blocks forged requests and acts as a time trap (submitted in under 3 seconds = bot).
3. **Honeypot field.**
4. **Rate limit:** 5 successful submissions per IP per 15 minutes, stored in MySQL. IPs are stored only as keyed hashes.
5. **Zod validation and sanitisation** (strip tags and control characters, whitelisted options, length limits).
6. **Saved to MySQL first, then emailed** via SMTP (Reply-To = the carrier).

Honest outcomes, never a fake success:

| Situation | Visitor sees | Lead record |
|---|---|---|
| Email sent | "Your message has been sent…" | `Emailed` |
| SMTP missing or down | "We received your message and saved it for our team. Our email notification is delayed…" plus direct phone/email if set | `Saved · email not configured/failed` |
| Database and email both unavailable | "We could not submit your message right now, so nothing was sent…" | none |

## Testing

```bash
npm run build && npm start                          # or the standalone server
npm run smtp-sink                                   # separate terminal
ADMIN_USERNAME=admin ADMIN_PASSWORD=… npm run test:e2e
```

`tools/e2e.mjs` runs 89 checks in Chrome:
- all 13 public pages at 375 / 768 / 1280 / 1920 px: HTTP status, console errors, horizontal overflow, broken images, title, description, canonical and h1
- the 404 page and mobile menu behaviour
- all internal links
- the contact form, including real SMTP capture
- API protections: time trap, cross-origin, forged token, honeypot, server validation
- the full Dispatch Fit flow: map routes, review, email contents
- admin: redirects, invalid and valid login, cookie flags, invalid settings, persistence, public reflection, leads, logout
- login lockout

Last run: **89/89 passing** on the standalone production build. Lint, type-check and `npm audit --omit=dev` are clean (0 vulnerabilities).

## Project structure

```
src/
  app/
    (site)/             public pages (ISR, 60s + instant revalidation on admin save)
    admin/              login, settings, leads, server actions
    api/                form-token + leads endpoints
    globals.css         design tokens (Tailwind @theme) + component styles
    sitemap.ts robots.ts not-found.tsx layout.tsx fonts.ts
  components/
    brand/              Logo + generated geometry
    fit/                Dispatch Fit (client) + server-rendered US map
    forms/              contact form, form token hook
    home/ site/ ui/     sections, header/footer, Picture, Icon, Rig illustrations
  content/              all site copy (site.ts) + form options (fit-options.ts)
  data/                 image manifest + generated metadata
  lib/                  db, auth, security, settings, leads, mailer, usmap, seo
  middleware.ts         www → apex redirect
public/assets/          brand files, responsive photos
tools/                  image/brand generators, e2e tests, SMTP sink, migrate, packager
```

## Brand assets and images

- **Logo:** an original mark in which the T's crossbar is a raked horizon and the J is a road that widens toward the viewer, with a dashed centre line. Files are in `public/assets/brand/`: `logo-horizontal-dark.svg` (for light backgrounds), `logo-horizontal-light.svg` (for dark backgrounds), `icon-dark.svg`, `icon-light.svg`, `icon-tile.svg`, PNG app icons and `og-image.jpg`. The favicon set is in `public/`. Regenerate with `npm run brand`.
- **Palette:** Deep Petrol `#244855` · Signal Orange `#E64833` · Burnt Rust `#874F41` · Muted Teal `#90AEAD` · Warm Cream `#FBE9D0`. Contrast-safe variants are documented in `globals.css`.
- **Type:** Big Shoulders Display (headlines), Manrope (body), Instrument Serif italic (editorial accents), IBM Plex Mono (labels). All self-hosted (SIL OFL).
- **Photography:** Unsplash, under the [Unsplash License](https://unsplash.com/license) (free commercial use, no attribution required). Sources are listed in `src/data/images.json`. Photos are pre-optimised to AVIF/WebP at several widths with intrinsic sizes and lazy loading.
- **Illustrations:** the equipment line art and the US route map are original SVG made for this site.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Admin login says "database is not configured" | Set `DB_NAME`, `DB_USER`, `DB_PASSWORD` and restart the app |
| `Access denied … @'::1'` | Use `DB_HOST=127.0.0.1`, not `localhost` |
| Leads show "Saved · email failed" | Check `SMTP_*` values; Hostinger needs `SMTP_FROM` = `SMTP_USER`, port 465 |
| Settings change not visible | Wait up to 60 seconds, or save again. Each process refreshes on save or every 60 seconds. |
| 503 errors under load | Hostinger limits processes per plan; check Resource Usage in hPanel |
