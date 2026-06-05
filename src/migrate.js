import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { query, closePool } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationsDirectory = path.resolve(__dirname, '..', 'sql');

async function ensureMigrationsTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      filename TEXT NOT NULL UNIQUE,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
}

async function hasMigrationBeenApplied(filename) {
  const result = await query(
    'SELECT 1 FROM schema_migrations WHERE filename = $1 LIMIT 1',
    [filename]
  );
  return result.rowCount > 0;
}

async function applyMigration(filename) {
  const filePath = path.join(migrationsDirectory, filename);
  const sql = await fs.readFile(filePath, 'utf8');

  console.log(`Aplicando migração: ${filename}`);
  await query(sql);
  await query('INSERT INTO schema_migrations (filename) VALUES ($1)', [filename]);
}

async function migrate() {
  await ensureMigrationsTable();

  const files = (await fs.readdir(migrationsDirectory))
    .filter((filename) => filename.endsWith('.sql'))
    .sort();

  for (const filename of files) {
    if (await hasMigrationBeenApplied(filename)) {
      console.log(`Migração já aplicada: ${filename}`);
      continue;
    }

    await applyMigration(filename);
  }

  console.log('Migrações concluídas com sucesso.');
}

migrate()
  .catch((error) => {
    console.error('Falha ao executar migrações:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
