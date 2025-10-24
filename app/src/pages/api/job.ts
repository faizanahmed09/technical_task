import type { NextApiRequest, NextApiResponse } from 'next';
import { weatherQueue } from '@/lib/redis';
import { WeatherJobPayload, STANDARD_CITIES } from '@/types';
import pool from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const payload: WeatherJobPayload = {
      cities: STANDARD_CITIES,
      source: 'manual',
      timestamp: new Date().toISOString(),
    };

    const job = await weatherQueue.add('fetch-weather', payload, {
      removeOnComplete: 100,
      removeOnFail: 100,
    });
    await pool.query(
      'INSERT INTO job_history (job_id, source, status) VALUES ($1, $2, $3)',
      [job.id, 'manual', 'pending']
    );

    console.log(`[API] Job enqueued: ${job.id}`);

    return res.status(200).json({
      success: true,
      jobId: job.id,
      message: 'Weather fetch job enqueued successfully',
    });
  } catch (error) {
    console.error('[API] Error enqueueing job:', error);
    return res.status(500).json({
      error: 'Failed to enqueue job',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
