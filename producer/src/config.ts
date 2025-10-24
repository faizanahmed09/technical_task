import { EnvironmentConfig } from './types';

export const config: EnvironmentConfig = {
  redisHost: process.env.REDIS_HOST || 'localhost',
  redisPort: parseInt(process.env.REDIS_PORT || '6379'),
  scheduleIntervalSeconds: parseInt(process.env.SCHEDULE_INTERVAL_SECONDS || '60'),
};

export function validateConfig(): void {
  if (!config.redisHost) {
    throw new Error('REDIS_HOST environment variable is required');
  }
  if (config.scheduleIntervalSeconds < 1) {
    throw new Error('SCHEDULE_INTERVAL_SECONDS must be at least 1');
  }
  console.log('[Config] Configuration validated successfully');
  console.log(`[Config] Schedule interval: ${config.scheduleIntervalSeconds} seconds`);
}
