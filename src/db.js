import pg from 'pg';
import { config } from './config.js';

const { Pool } = pg;

const needsSsl = config.databaseUrl.includes('render.com') || config.isProduction;

export const pool = new Pool({
  connectionString: config.databaseUrl,
  ssl: needsSsl ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000
});

pool.on('error', (error) => {
  console.error('Erro inesperado no pool PostgreSQL:', error);
});

export async function query(text, params = []) {
  const startedAt = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - startedAt;

    if (config.nodeEnv !== 'test') {
      console.debug('Consulta PostgreSQL executada', {
        durationMs: duration,
        rows: result.rowCount
      });
    }

    return result;
  } catch (error) {
    console.error('Erro ao executar consulta PostgreSQL:', {
      message: error.message,
      code: error.code
    });
    throw error;
  }
}

export async function closePool() {
  await pool.end();
}
