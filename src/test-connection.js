import { query, closePool } from './db.js';

async function testConnection() {
  const result = await query(`
    SELECT
      current_database() AS database_name,
      current_user AS user_name,
      version() AS postgres_version,
      now() AS server_time
  `);

  console.log('Conexão com PostgreSQL validada com sucesso.');
  console.table(result.rows);
}

testConnection()
  .catch((error) => {
    console.error('Falha ao validar conexão PostgreSQL:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
