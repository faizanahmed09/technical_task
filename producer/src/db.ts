import { Pool } from 'pg';

const databaseUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/weatherdb';

const pool = new Pool({
  connectionString: databaseUrl,
});

pool.on('error', (err) => {
  console.error('[DB] Unexpected error on idle client:', err);
});

export async function recordJobInDatabase(jobId: string, source: string): Promise<void> {
  const query = `
    INSERT INTO job_history (job_id, source, status)
    VALUES ($1, $2, $3)
  `;

  try {
    await pool.query(query, [jobId, source, 'pending']);
    console.log(`[DB] Recorded job ${jobId} in database`);
  } catch (error) {
    console.error(`[DB] Error recording job ${jobId}:`, error);
  }
}

export async function testConnection(): Promise<void> {
  try {
    await pool.query('SELECT NOW()');
    console.log('[DB] Database connection successful');
  } catch (error) {
    console.error('[DB] Database connection failed:', error);
    throw error;
  }
}

export default pool;
