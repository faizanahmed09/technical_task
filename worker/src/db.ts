import { Pool } from 'pg';
import { config } from './config';
import { WeatherRecord } from './types';

const pool = new Pool({
  connectionString: config.databaseUrl,
});

pool.on('error', (err) => {
  console.error('[DB] Unexpected error on idle client:', err);
});

export async function upsertWeatherData(record: WeatherRecord): Promise<void> {
  const query = `
    INSERT INTO weather_data (city, temperature, wind_speed, last_updated)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (city)
    DO UPDATE SET
      temperature = EXCLUDED.temperature,
      wind_speed = EXCLUDED.wind_speed,
      last_updated = EXCLUDED.last_updated
  `;

  try {
    await pool.query(query, [
      record.city,
      record.temperature,
      record.wind_speed,
      record.last_updated,
    ]);
    console.log(`[DB] Upserted weather data for ${record.city}`);
  } catch (error) {
    console.error(`[DB] Error upserting weather data for ${record.city}:`, error);
    throw error;
  }
}

export async function updateJobStatus(
  jobId: string,
  status: 'completed' | 'failed'
): Promise<void> {
  const query = `
    UPDATE job_history
    SET status = $1, completed_at = NOW()
    WHERE job_id = $2
  `;

  try {
    await pool.query(query, [status, jobId]);
    console.log(`[DB] Updated job ${jobId} status to ${status}`);
  } catch (error) {
    console.error(`[DB] Error updating job status for ${jobId}:`, error);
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
