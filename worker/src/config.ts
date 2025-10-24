import { EnvironmentConfig } from './types';

export const config: EnvironmentConfig = {
  redisHost: process.env.REDIS_HOST || 'localhost',
  redisPort: parseInt(process.env.REDIS_PORT || '6379'),
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/weatherdb',
};

export function validateConfig(): void {
  if (!config.redisHost) {
    throw new Error('REDIS_HOST environment variable is required');
  }
  if (!config.databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required');
  }
  console.log('[Config] Configuration validated successfully');
}
