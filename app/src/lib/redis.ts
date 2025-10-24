import { Queue } from 'bullmq';
import { createClient } from 'redis';

const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
};

export const redisClient = createClient({
  socket: {
    host: redisConfig.host,
    port: redisConfig.port,
  },
});

redisClient.on('error', (err) => console.error('Redis Client Error:', err));

let isConnected = false;

export async function connectRedis() {
  if (!isConnected) {
    await redisClient.connect();
    isConnected = true;
  }
}

export const weatherQueue = new Queue('weather-jobs', {
  connection: {
    host: redisConfig.host,
    port: redisConfig.port,
  },
});
