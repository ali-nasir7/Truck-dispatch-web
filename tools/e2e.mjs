// End-to-end checks against a running site (default http://localhost:3000).
// Requires: Chrome installed, the site running, and for form tests the local
// SMTP sink (node tools/smtp-sink.mjs) (no database needed).
//
// Usage: BASE_URL=http://localhost:3000 ADMIN_USERNAME=admin ADMIN_PASSWORD=... node tools/e2e.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.BASE_URL ?? 'http://localhost:3000';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const ADMIN_USER = process.env.ADMIN_USERNAME ?? 'admin';
const ADMIN_PASS = process.env.ADMIN_PASSWORD ?? '';
const out = path.join(root, 'tools/.cache/e2e');
const mailDir = path.join(root, 'tools/.cache/mail');
fs.mkdirSync(out, { recursive: true });

const results = [];
const pass = (name, detail = '') => { results.push({ ok: true, name, detail }); console.log(`  ✓ ${name}${detail ? ` (${detail})` : ''}`); };
const fail = (name, detail = '') => { results.push({ ok: false, name, detail }); console.log(`  ✗ ${name}${detail ? `: ${detail}` : ''}`); };
const check = (cond, name, detail) => (cond ? pass(name, cond === true ? '' : detail) : fail(name, detail));
const mailCount = () => (fs.existsSync(mailDir) ? fs.readdirSync(mailDir).length : 0);
const lastMail = () => {
  const files = fs.readdirSync(mailDir).sort();
  return JSON.parse(fs.readFileSync(path.join(mailDir, files[files.length - 1]), 'utf8'));
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const PAGES = ['/', '/about', '/services', '/services/dry-van', '/services/reefer', '/services/flatbed', '/services/power-only', '/services/box-truck', '/services/hotshot', '/dispatch-fit', '/faq', '/contact', '/privacy-policy'];
const WIDTHS = [[375, 812], [768, 1024], [1280, 800], [1920, 1080]];

const browser = await chromium.launch({ executablePath: CHROME });

// ------------------------------------------------------------- Page sweep
console.log('\nPages × viewports');
for (const [w, h] of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  for (const p of PAGES) {
    const errors = [];
    page.removeAllListeners('console');
    page.removeAllListeners('pageerror');
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    const res = await page.goto(BASE + p, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
      window.scrollTo(0, 0);
    });
    await page.waitForLoadState('networkidle');
    const info = await page.evaluate(() => {
      const imgs = [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src);
      const wide = [...document.querySelectorAll('body *')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.right > document.documentElement.clientWidth + 1 && getComputedStyle(el).position !== 'fixed' && !el.closest('[aria-hidden="true"], .site-footer__wordmark, .svc-preview, .compare, .spec-sheet__tabs, .hp');
      }).slice(0, 3).map((el) => el.className || el.tagName);
      return {
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        broken: imgs,
        wide,
        title: document.title,
        desc: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
        h1: document.querySelectorAll('h1').length,
      };
    });
    const label = `${p} @${w}px`;
    const problems = [];
    if (res?.status() !== 200) problems.push(`status ${res?.status()}`);
    if (info.overflow > 0) problems.push(`horizontal overflow ${info.overflow}px ${info.wide.join(' | ')}`);
    if (info.broken.length) problems.push(`broken images: ${info.broken.join(', ')}`);
    if (errors.length) problems.push(`console: ${errors.slice(0, 2).join(' | ')}`);
    if (w === 1280) {
      if (!info.title || info.title.length < 10) problems.push('missing title');
      if (info.desc.length < 50) problems.push('weak meta description');
      if (!info.canonical) problems.push('missing canonical');
      if (info.h1 !== 1) problems.push(`h1 count ${info.h1}`);
    }
    problems.length ? fail(label, problems.join('; ')) : pass(label);
    if (p === '/' || p === '/dispatch-fit' || p === '/contact') await page.screenshot({ path: path.join(out, `${p.replace(/\W+/g, '_') || 'home'}-${w}.png`), fullPage: false });
  }
  await ctx.close();
}

// ---------------------------------------------------------------- 404
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const res = await page.goto(BASE + '/does-not-exist', { waitUntil: 'networkidle' });
  check(res?.status() === 404 && (await page.locator('text=Wrong').count()) > 0, 'Custom 404 page', `status ${res?.status()}`);
  await ctx.close();
}

// -------------------------------------------------------------- Mobile nav
console.log('\nMobile navigation');
{
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  const toggle = page.locator('.menu-toggle');
  await toggle.click();
  await page.waitForTimeout(700);
  const open = await page.locator('#mobile-menu').isVisible();
  check(open && (await toggle.getAttribute('aria-expanded')) === 'true', 'Mobile menu opens');
  await page.screenshot({ path: path.join(out, 'mobile-menu.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(700);
  check(!(await page.locator('#mobile-menu').isVisible()), 'Mobile menu closes with Escape');
  await toggle.click();
  await page.waitForTimeout(600);
  await page.locator('#mobile-menu a', { hasText: 'FAQ' }).click();
  await page.waitForURL('**/faq');
  await page.waitForTimeout(1200); // allow the exit animation to finish
  check(page.url().endsWith('/faq') && !(await page.locator('#mobile-menu').isVisible()), 'Mobile menu link navigates and closes');
  await ctx.close();
}

// ---------------------------------------------------------- Internal links
console.log('\nInternal links');
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const seen = new Set();
  for (const p of ['/', '/services', '/about', '/faq', '/contact']) {
    await page.goto(BASE + p, { waitUntil: 'domcontentloaded' });
    for (const href of await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href')))) seen.add(href.split('#')[0]);
  }
  const bad = [];
  for (const href of seen) {
    if (!href || href.startsWith('/admin')) continue;
    const r = await fetch(BASE + href, { redirect: 'manual' });
    if (r.status !== 200) bad.push(`${href} → ${r.status}`);
  }
  check(bad.length === 0, `All ${seen.size} internal links resolve`, bad.join(', '));
  await ctx.close();
}

// ------------------------------------------------------------ Contact form
console.log('\nContact form');
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(BASE + '/contact', { waitUntil: 'networkidle' });
  await page.locator('.contact-form button[type="submit"]').click();
  check((await page.locator('.contact-form .field__error').count()) >= 4, 'Client-side validation blocks empty submit');
  await page.fill('#c-name', 'Test Carrier');
  await page.fill('#c-email', 'carrier@example.com');
  await page.fill('#c-phone', '(555) 201-3344');
  await page.selectOption('#c-equipment', 'reefer');
  await page.fill('#c-mc', 'MC-123456');
  await page.fill('#c-message', 'Looking for reefer dispatch out of Dallas, home on weekends.');
  await wait(3200); // time trap: humans take longer than 3s
  const before = mailCount();
  await page.locator('.contact-form button[type="submit"]').click();
  await page.locator('.alert--success, .alert--error').first().waitFor({ timeout: 20000 });
  const ok = await page.locator('.alert--success').count();
  check(ok > 0, 'Contact form submits successfully', await page.locator('.alert').first().innerText());
  await wait(500);
  if (mailCount() > before) {
    const m = lastMail();
    check(m.subject.includes('Test Carrier') && m.replyTo?.includes('carrier@example.com') && m.text.includes('Reefer'), 'Contact email delivered via SMTP', `${m.subject} → ${m.to}`);
  } else fail('Contact email delivered via SMTP', 'no message captured by sink');
  await ctx.close();
}

// -------------------------------------------------------- API protections
console.log('\nAPI protections');
{
  const tokenRes = await fetch(`${BASE}/api/form-token?form=contact`);
  const { token } = await tokenRes.json();
  const body = { name: 'Bot', email: 'bot@example.com', phone: '5552013344', message: 'hello hello hello', _token: token, website: '' };
  let r = await fetch(`${BASE}/api/leads/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: BASE }, body: JSON.stringify(body) });
  check(r.status === 422, 'Time trap rejects instant submissions', `status ${r.status}`);
  r = await fetch(`${BASE}/api/leads/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' }, body: JSON.stringify(body) });
  check(r.status === 403, 'Cross-origin submissions rejected', `status ${r.status}`);
  r = await fetch(`${BASE}/api/leads/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: BASE }, body: JSON.stringify({ ...body, _token: 'forged.token.value' }) });
  check(r.status === 419, 'Forged tokens rejected', `status ${r.status}`);
  await wait(3200);
  r = await fetch(`${BASE}/api/leads/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: BASE }, body: JSON.stringify({ ...body, website: 'http://spam' }) });
  check(r.status === 422, 'Honeypot rejects bots', `status ${r.status}`);
  r = await fetch(`${BASE}/api/leads/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: BASE }, body: JSON.stringify({ ...body, email: 'not-an-email', message: '<script>x</script>' }) });
  const j = await r.json();
  check(r.status === 422 && j.errors?.email && j.errors?.message, 'Server-side validation rejects bad input', JSON.stringify(j.errors));
}

// ------------------------------------------------------------ Dispatch Fit
console.log('\nDispatch Fit');
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(BASE + '/dispatch-fit?equipment=flatbed', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  const fit = page.locator('.fit');
  check(await fit.locator('.rig-card:has(input:checked)').count() === 1, 'Equipment preselected from ?equipment=');
  const next = () => fit.locator('.fit__nav button[type="submit"]').click();
  await fit.locator('.rig-card', { hasText: 'Reefer' }).click();
  await next();
  await page.waitForTimeout(600);
  await next(); // try without answering
  check((await fit.locator('.field__error').count()) > 0, 'Step validation blocks progress');
  await fit.locator('.choice', { hasText: 'Fleet' }).click();
  await fit.locator('.chip', { hasText: '2–5 trucks' }).click();
  await fit.locator('.chip', { hasText: 'Active MC' }).click();
  await next(); await page.waitForTimeout(600);
  await page.selectOption('#fit-state', 'TX');
  await page.fill('#fit-city', 'Dallas');
  await fit.locator('.chip', { hasText: 'Up to 150 mi' }).click();
  await next(); await page.waitForTimeout(600);
  await fit.locator('.chip', { hasText: 'Southeast & Florida' }).click();
  await fit.locator('.chip', { hasText: 'Midwest Corridor' }).click();
  await fit.locator('.chip', { hasText: 'Regional' }).click();
  await page.waitForTimeout(1400);
  const routes = await page.locator('.usmap__route').count();
  check(routes === 2, 'Map draws routes from base to selected regions', `${routes} routes`);
  check(await page.locator('.usmap__region[data-on="true"]').count() === 2, 'Map highlights selected regions');
  await page.screenshot({ path: path.join(out, 'fit-lanes.png') });
  await next(); await page.waitForTimeout(600);
  await fit.locator('.chip', { hasText: 'Home on weekends' }).click();
  await fit.locator('.toggle', { hasText: 'Prefer drop & hook' }).click();
  await page.fill('#fit-notes', 'Prefer no NYC deliveries.');
  await next(); await page.waitForTimeout(600);
  await page.fill('#fit-name', 'Fit Tester');
  await page.fill('#fit-phone', '555-201-7788');
  await page.fill('#fit-email', 'fit@example.com');
  await page.fill('#fit-mc', 'MC-654321');
  await fit.locator('.chip', { hasText: 'Text message' }).click();
  await next(); await page.waitForTimeout(800);
  const review = await fit.locator('.review').innerText();
  check(review.includes('Flatbed') && review.includes('Reefer') && review.includes('Dallas, Texas') && review.includes('Fit Tester'), 'Review summarises all answers');
  const ticket = await page.locator('.ticket').innerText();
  check(ticket.includes('Fleet') && ticket.includes('Southeast'), 'Live profile ticket updates');
  await page.screenshot({ path: path.join(out, 'fit-review.png') });
  const before = mailCount();
  await next();
  await fit.locator('.fit-success, .alert--error').first().waitFor({ timeout: 20000 });
  check(await fit.locator('.fit-success').count() === 1, 'Dispatch Fit submits successfully', await fit.locator('.fit-success p, .alert').last().innerText());
  await page.screenshot({ path: path.join(out, 'fit-success.png') });
  await wait(500);
  if (mailCount() > before) {
    const m = lastMail();
    check(m.subject.startsWith('Dispatch Fit: Fit Tester') && m.text.includes('Dallas, Texas') && m.text.includes('Southeast & Florida') && m.text.includes('Text message'), 'Dispatch Fit email delivered with preferences', m.subject);
  } else fail('Dispatch Fit email delivered with preferences', 'no message captured');
  check(errors.length === 0, 'No runtime errors in Dispatch Fit', errors.join(' | '));
  await ctx.close();
}

// -------------------------------------------------------------------- Admin
console.log('\nAdmin');
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  let r = await fetch(`${BASE}/admin`, { redirect: 'manual' });
  check([307, 302, 303].includes(r.status) && (r.headers.get('location') ?? '').includes('/admin/login'), 'Unauthenticated /admin redirects to login');

  await page.goto(BASE + '/admin/login', { waitUntil: 'networkidle' });
  await page.fill('input[name="username"]', ADMIN_USER);
  await page.fill('input[name="password"]', 'definitely-wrong');
  await page.click('button[type="submit"]');
  await page.locator('.admin-alert--error').waitFor({ timeout: 10000 });
  check((await page.locator('.admin-alert--error').innerText()).includes('Incorrect'), 'Invalid credentials rejected');
  const cookiesAfterFail = await ctx.cookies();
  check(!cookiesAfterFail.some((c) => c.name.includes('jt_admin')), 'No session cookie after failed login');

  await page.fill('input[name="username"]', ADMIN_USER);
  await page.fill('input[name="password"]', ADMIN_PASS);
  await page.click('button[type="submit"]');
  await page.waitForURL('**/admin', { timeout: 15000 });
  check(page.url().endsWith('/admin'), 'Valid credentials sign in');
  const sc = (await ctx.cookies()).find((c) => c.name.includes('jt_admin'));
  check(sc && sc.httpOnly && sc.sameSite === 'Strict', 'Session cookie is HttpOnly + SameSite=Strict');

  const phone = '(910) 227-9618';
  await page.fill('#s-business_phone', phone);
  await page.fill('#s-business_email', 'info@jthauling2llc.com');
  await page.fill('#s-business_hours', 'Mon–Fri · 7:00 AM – 7:00 PM ET\nSat · 8:00 AM – 1:00 PM ET');
  await page.fill('#s-social_facebook', 'not a facebook link');
  await page.click('.admin-savebar button');
  await page.locator('.admin-alert--error').first().waitFor();
  check(await page.locator('.admin-error').count() > 0, 'Invalid settings rejected with field errors');
  await page.fill('#s-social_facebook', 'facebook.com/jthauling2');
  await page.click('.admin-savebar button');
  await page.locator('.admin-alert--ok[role="status"]').waitFor({ timeout: 10000 });
  pass('Settings saved');
  check((await page.inputValue('#s-social_facebook')) === 'https://facebook.com/jthauling2', 'Settings are normalised (https added)');
  await page.screenshot({ path: path.join(out, 'admin-settings.png'), fullPage: true });

  await page.reload({ waitUntil: 'networkidle' });
  check((await page.inputValue('#s-business_phone')) === phone, 'Settings persist after reload');

  const pub = await ctx.newPage();
  await pub.goto(BASE + '/contact', { waitUntil: 'networkidle' });
  const contactText = await pub.locator('main').innerText();
  check(contactText.includes(phone) && contactText.includes('info@jthauling2llc.com'), 'Public site reflects new settings');
  const footer = await pub.locator('.site-footer').innerHTML();
  check(footer.includes('https://facebook.com/jthauling2') && footer.includes('tel:+19102279618'), 'Footer shows phone link and social link');

  // Brand: rename + logo upload, reflected on the public site immediately.
  const testName = 'JTHAULING2LLC QA';
  const png = await sharp({ create: { width: 320, height: 80, channels: 4, background: '#E64833' } }).png().toBuffer();
  await page.fill('#s-business_name', testName);
  await page.setInputFiles('#s-logo', { name: 'logo.png', mimeType: 'image/png', buffer: png });
  await page.click('.admin-savebar button');
  await page.locator('.admin-alert--ok[role="status"]').waitFor({ timeout: 15000 });
  const logoSrc = await page.locator('.admin-logo__preview img').getAttribute('src');
  check(Boolean(logoSrc && !logoSrc.startsWith('blob:')), 'Logo uploaded and stored', logoSrc ?? '');
  await pub.goto(BASE + '/', { waitUntil: 'networkidle' });
  const headerImg = await pub.locator('.site-header .brand-logo__img').getAttribute('src');
  const loaded = await pub.locator('.site-header .brand-logo__img').evaluate((i) => i.complete && i.naturalWidth > 0);
  check(headerImg === logoSrc && loaded, 'New logo shows in the public header immediately');
  const title = await pub.title();
  const footerName = await pub.locator('.site-footer__bottom').innerText();
  check(title.includes(testName) && footerName.includes(testName), 'New business name shows in titles and footer immediately', title);
  await page.screenshot({ path: path.join(out, 'admin-settings-brand.png'), fullPage: true });

  // Fake image rejected; then restore defaults.
  await page.setInputFiles('#s-logo', { name: 'evil.png', mimeType: 'image/png', buffer: Buffer.from('<html>not an image</html>') });
  await page.click('.admin-savebar button');
  await page.locator('.admin-error').first().waitFor({ timeout: 10000 });
  check((await page.locator('.admin-error').first().innerText()).includes('PNG'), 'Non-image upload rejected by file signature');
  await page.reload({ waitUntil: 'networkidle' });
  await page.fill('#s-business_name', 'JTHAULING2LLC');
  await page.check('input[name="remove_logo"]');
  await page.click('.admin-savebar button');
  await page.locator('.admin-alert--ok[role="status"]').waitFor({ timeout: 15000 });
  await pub.goto(BASE + '/', { waitUntil: 'networkidle' });
  check((await pub.locator('.site-header .brand-logo__img').getAttribute('src')) === '/assets/brand/logo.png' && (await pub.title()).includes('JTHAULING2LLC') && !(await pub.title()).includes('QA'), 'Logo removal restores the official logo and name restore goes live');
  const svcStatus = [];
  for (const k of ['dry-van', 'reefer', 'flatbed', 'power-only', 'box-truck', 'hotshot']) {
    const r = await pub.goto(`${BASE}/services/${k}`, { waitUntil: 'load' });
    svcStatus.push(`${k}:${r?.status()}`);
  }
  check(svcStatus.every((x) => x.endsWith(':200')), 'Service pages still load after admin saves', svcStatus.join(' '));

  await page.click('.admin-side__logout');
  await page.waitForURL('**/admin/login');
  check(!(await ctx.cookies()).some((c) => c.name.includes('jt_admin') && c.value), 'Logout clears the session cookie');
  r = await page.goto(BASE + '/admin');
  check(page.url().includes('/admin/login'), 'Logout ends the session');
  await ctx.close();
}

// ------------------------------------------------------------ Rate limiting
console.log('\nLogin rate limiting');
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  let locked = false;
  for (let i = 0; i < 7; i++) {
    await page.goto(BASE + '/admin/login', { waitUntil: 'networkidle' });
    await page.fill('input[name="username"]', 'attacker');
    await page.fill('input[name="password"]', `guess-${i}`);
    await page.click('button[type="submit"]');
    await page.locator('.admin-alert--error').waitFor();
    if ((await page.locator('.admin-alert--error').innerText()).includes('Too many')) { locked = true; break; }
  }
  check(locked, 'Repeated failed logins are locked out');
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(results, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} checks passed${failed.length ? `, ${failed.length} failed` : ''}. Screenshots: tools/.cache/e2e`);
process.exit(failed.length ? 1 : 0);
