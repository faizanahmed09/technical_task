import { Queue } from 'bullmq';
import { config, validateConfig } from './config';
import { testConnection, recordJobInDatabase } from './db';
import { WeatherJobPayload, STANDARD_CITIES } from './types';

let weatherQueue: Queue<WeatherJobPayload>;
let schedulerInterval: NodeJS.Timeout;

async function enqueueWeatherJob(): Promise<void> {
  try {
    const payload: WeatherJobPayload = {
      cities: STANDARD_CITIES,
      source: 'scheduled',
      timestamp: new Date().toISOString(),
    };

    const job = await weatherQueue.add('fetch-weather', payload, {
      removeOnComplete: 100,
      removeOnFail: 100,
    });

    await recordJobInDatabase(job.id!, 'scheduled');

    console.log(`[Producer] ✓ Job enqueued: ${job.id}`);
    console.log(`[Producer] Cities: ${STANDARD_CITIES.map((c) => c.name).join(', ')}`);
  } catch (error) {
    console.error('[Producer] ✗ Error enqueueing job:', error);
  }
}

async function startScheduler(): Promise<void> {
  console.log('='.repeat(60));
  console.log('Weather Producer Service Starting...');
  console.log('='.repeat(60));

  try {
    validateConfig();
    await testConnection();

    weatherQueue = new Queue<WeatherJobPayload>('weather-jobs', {
      connection: {
        host: config.redisHost,
        port: config.redisPort,
      },
    });

    console.log('[Producer] Connected to Redis successfully');
    console.log(`[Producer] Redis: ${config.redisHost}:${config.redisPort}`);
    console.log(`[Producer] Schedule: Every ${config.scheduleIntervalSeconds} seconds`);
    console.log('[Producer] Standard cities:', STANDARD_CITIES.map((c) => c.name).join(', '));

    console.log('\n[Producer] Enqueueing initial job...');
    await enqueueWeatherJob();

    schedulerInterval = setInterval(async () => {
      console.log(`\n[Producer] Scheduled job trigger (every ${config.scheduleIntervalSeconds}s)`);
      await enqueueWeatherJob();
    }, config.scheduleIntervalSeconds * 1000);

    console.log('\n[Producer] Scheduler started successfully');
    console.log('[Producer] Waiting for next scheduled job...\n');

    process.on('SIGTERM', async () => {
      console.log('\n[Producer] SIGTERM received, shutting down gracefully...');
      clearInterval(schedulerInterval);
      await weatherQueue.close();
      process.exit(0);
    });

    process.on('SIGINT', async () => {
      console.log('\n[Producer] SIGINT received, shutting down gracefully...');
      clearInterval(schedulerInterval);
      await weatherQueue.close();
      process.exit(0);
    });
  } catch (error) {
    console.error('[Producer] Failed to start scheduler:', error);
    process.exit(1);
  }
}

startScheduler();
