import type { NextApiRequest, NextApiResponse } from 'next';
import pool from '@/lib/db';
import { JobHistory } from '@/types';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await pool.query(
      'SELECT id, job_id, source, status, created_at, completed_at FROM job_history ORDER BY created_at DESC LIMIT 50'
    );

    const jobHistory: JobHistory[] = result.rows.map((row) => ({
      id: row.id,
      job_id: row.job_id,
      source: row.source,
      status: row.status,
      created_at: row.created_at,
      completed_at: row.completed_at,
    }));

    return res.status(200).json({
      success: true,
      data: jobHistory,
    });
  } catch (error) {
    console.error('[API] Error fetching job history:', error);
    return res.status(500).json({
      error: 'Failed to fetch job history',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
