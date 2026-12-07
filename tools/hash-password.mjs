// Generates a bcrypt hash for ADMIN_PASSWORD so the plain password never sits
// in your hosting panel. Usage: node tools/hash-password.mjs "your-strong-password"
import bcrypt from 'bcryptjs';

const pw = process.argv[2];
if (!pw || pw.length < 12) {
  console.error('Usage: node tools/hash-password.mjs "<password of 12+ characters>"');
  process.exit(1);
}
// Printed as bcrypt:<base64> so it contains no `$` (Next.js would expand `$…` in env values).
console.log(`bcrypt:${Buffer.from(bcrypt.hashSync(pw, 12)).toString('base64')}`);
