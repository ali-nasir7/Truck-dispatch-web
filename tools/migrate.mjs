// Creates the database tables. Optional: the app also creates them on first
// request. Reads DB_* from the environment or .env.local / .env.
// Usage: node tools/migrate.mjs
import fs from 'node:fs';
import mysql from 'mysql2/promise';

for (const file of ['.env.local', '.env']) {
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}
const src = fs.readFileSync(new URL('../src/lib/db.ts', import.meta.url), 'utf8');
const statements = [...src.matchAll(/`(CREATE TABLE IF NOT EXISTS[\s\S]*?)`/g)].map((m) => m[1]);
const conn = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});
for (const sql of statements) {
  await conn.query(sql);
  console.log('✓', sql.match(/EXISTS (\w+)/)[1]);
}
await conn.end();
console.log('Database is ready.');
