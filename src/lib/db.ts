import 'server-only';
import mysql, { type Pool, type RowDataPacket, type ResultSetHeader } from 'mysql2/promise';
import { env, isDbConfigured } from './env';

/**
 * MySQL access (Hostinger provides MySQL/MariaDB at 127.0.0.1:3306).
 * The schema is created automatically on first use, so deploying needs no
 * shell access or manual migration step. `tools/migrate.mjs` does the same
 * from the command line.
 */

type GlobalDb = { pool?: Pool; schema?: Promise<void> };
const g = globalThis as unknown as { __jtDb?: GlobalDb };
const state: GlobalDb = (g.__jtDb ??= {});

export const SCHEMA: string[] = [
  `CREATE TABLE IF NOT EXISTS site_settings (
     id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
     data LONGTEXT NOT NULL,
     updated_at DATETIME NOT NULL
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS leads (
     id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
     kind VARCHAR(16) NOT NULL,
     name VARCHAR(120) NOT NULL,
     email VARCHAR(254) NOT NULL,
     phone VARCHAR(40) NOT NULL,
     company VARCHAR(160) NOT NULL DEFAULT '',
     payload LONGTEXT NOT NULL,
     delivery VARCHAR(20) NOT NULL DEFAULT 'pending',
     ip_hash CHAR(64) NOT NULL DEFAULT '',
     created_at DATETIME NOT NULL,
     KEY idx_leads_created (created_at)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS admin_sessions (
     id_hash CHAR(64) NOT NULL PRIMARY KEY,
     username VARCHAR(120) NOT NULL,
     ua_hash CHAR(64) NOT NULL,
     created_at DATETIME NOT NULL,
     last_seen DATETIME NOT NULL,
     expires_at DATETIME NOT NULL,
     KEY idx_sessions_expires (expires_at)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS rate_hits (
     id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
     bucket VARCHAR(32) NOT NULL,
     key_hash CHAR(64) NOT NULL,
     created_at DATETIME(3) NOT NULL,
     KEY idx_rate (bucket, key_hash, created_at)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

export class DbUnavailableError extends Error {
  constructor(message = 'Database is not configured') {
    super(message);
    this.name = 'DbUnavailableError';
  }
}

function pool(): Pool {
  if (!isDbConfigured()) throw new DbUnavailableError();
  if (!state.pool) {
    const c = env.db();
    state.pool = mysql.createPool({
      host: c.host,
      port: c.port,
      user: c.user,
      password: c.password,
      database: c.database,
      // Shared hosting has tight process/connection limits.
      connectionLimit: 4,
      maxIdle: 2,
      idleTimeout: 60_000,
      enableKeepAlive: true,
      charset: 'utf8mb4_unicode_ci',
      timezone: 'Z',
      dateStrings: false,
    });
  }
  return state.pool;
}

async function ensureSchema(): Promise<void> {
  state.schema ??= (async () => {
    const p = pool();
    for (const sql of SCHEMA) await p.query(sql);
  })().catch((err) => {
    state.schema = undefined; // retry on the next request
    throw err;
  });
  return state.schema;
}

export async function query<T extends RowDataPacket>(sql: string, params: unknown[] = []): Promise<T[]> {
  await ensureSchema();
  const [rows] = await pool().execute<T[]>(sql, params as never[]);
  return rows;
}

export async function execute(sql: string, params: unknown[] = []): Promise<ResultSetHeader> {
  await ensureSchema();
  const [res] = await pool().execute<ResultSetHeader>(sql, params as never[]);
  return res;
}

/** MySQL DATETIME string in UTC. */
export function sqlDate(d: Date = new Date()): string {
  return d.toISOString().slice(0, 23).replace('T', ' ');
}
