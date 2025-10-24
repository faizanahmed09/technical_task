import type { NextApiRequest, NextApiResponse } from 'next';
import pool from '@/lib/db';
import { WeatherData } from '@/types';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await pool.query(
      'SELECT city, temperature, wind_speed, last_updated FROM weather_data ORDER BY city'
    );

    const weatherData: WeatherData[] = result.rows.map((row) => ({
      city: row.city,
      temperature: parseFloat(row.temperature),
      wind_speed: parseFloat(row.wind_speed),
      last_updated: row.last_updated,
    }));

    return res.status(200).json({
      success: true,
      data: weatherData,
    });
  } catch (error) {
    console.error('[API] Error fetching weather data:', error);
    return res.status(500).json({
      error: 'Failed to fetch weather data',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
