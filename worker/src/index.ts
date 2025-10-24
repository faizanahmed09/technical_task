import { Worker, Job } from 'bullmq';
import { config, validateConfig } from './config';
import { testConnection, upsertWeatherData, updateJobStatus } from './db';
import { fetchWeatherForCities } from './weatherApi';
import { WeatherJobPayload } from './types';

async function processWeatherJob(job: Job<WeatherJobPayload>): Promise<void> {
  const { cities, source, timestamp } = job.data;

  console.log(`\n[Worker] Processing job ${job.id}`);
  console.log(`[Worker] Source: ${source}`);
  console.log(`[Worker] Timestamp: ${timestamp}`);
  console.log(`[Worker] Cities: ${cities.map((c) => c.name).join(', ')}`);

  try {
    const weatherRecords = await fetchWeatherForCities(cities);

    if (weatherRecords.length === 0) {
      throw new Error('No weather data was successfully fetched');
    }

    for (const record of weatherRecords) {
      await upsertWeatherData(record);
    }

    await updateJobStatus(job.id!, 'completed');

    console.log(
      `[Worker] Job ${job.id} completed successfully. ` +
      `Processed ${weatherRecords.length}/${cities.length} cities.`
    );
  } catch (error) {
    console.error(`[Worker] Job ${job.id} failed:`, error);
    
    await updateJobStatus(job.id!, 'failed');
    
    throw error;
  }
}

async function startWorker(): Promise<void> {
  console.log('='.repeat(60));
  console.log('Weather Worker Service Starting...');
  console.log('='.repeat(60));

  try {
    validateConfig();

    await testConnection();

    const worker = new Worker<WeatherJobPayload>(
      'weather-jobs',
      async (job) => {
        await processWeatherJob(job);
      },
      {
        connection: {
          host: config.redisHost,
          port: config.redisPort,
        },
        concurrency: 5,
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 100 },
      }
    );

    worker.on('completed', (job) => {
      console.log(`[Worker] ✓ Job ${job.id} completed`);
    });

    worker.on('failed', (job, err) => {
      console.error(`[Worker] ✗ Job ${job?.id} failed:`, err.message);
    });

    worker.on('error', (err) => {
      console.error('[Worker] Worker error:', err);
    });

    console.log('[Worker] Worker started successfully');
    console.log(`[Worker] Connected to Redis at ${config.redisHost}:${config.redisPort}`);
    console.log('[Worker] Waiting for jobs...\n');

    process.on('SIGTERM', async () => {
      console.log('\n[Worker] SIGTERM received, shutting down gracefully...');
      await worker.close();
      process.exit(0);
    });

    process.on('SIGINT', async () => {
      console.log('\n[Worker] SIGINT received, shutting down gracefully...');
      await worker.close();
      process.exit(0);
    });
  } catch (error) {
    console.error('[Worker] Failed to start worker:', error);
    process.exit(1);
  }
}

startWorker();
