// Generates a bcrypt hash for ADMIN_PASSWORD so the plain password never sits
// in your hosting panel. Usage: node tools/hash-password.mjs "your-strong-password"
import bcrypt from 'bcryptjs';

const pw = process.argv[2];
if (!pw || pw.length < 12) {
  console.error('Usage: node tools/hash-password.mjs "<password of 12+ characters>"');
  process.exit(1);
}
console.log(bcrypt.hashSync(pw, 12));
