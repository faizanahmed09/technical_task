import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { JobHistory } from '@/types';

export default function Dashboard() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [jobHistory, setJobHistory] = useState<JobHistory[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetchJobHistory();
  }, [refreshKey]);

  const fetchJobHistory = async () => {
    try {
      const response = await fetch('/api/jobs');
      const data = await response.json();
      if (data.success) {
        setJobHistory(data.data);
      }
    } catch (error) {
      console.error('Error fetching job history:', error);
    }
  };

  const handleFetchWeather = async () => {
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/job', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        setMessage(`✓ Job enqueued successfully! Job ID: ${data.jobId}`);
        setTimeout(() => {
          setRefreshKey((prev) => prev + 1);
        }, 1000);
      } else {
        setMessage(`✗ Error: ${data.error}`);
      }
    } catch (error) {
      setMessage(`✗ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <>
      <Head>
        <title>Weather Dashboard</title>
        <meta name="description" content="Weather monitoring dashboard" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div className="container">
        <header>
          <h1>🌤️ Weather Dashboard</h1>
          <nav>
            <Link href="/">Dashboard</Link>
            <Link href="/weather">Weather Data</Link>
          </nav>
        </header>

        <main>
          <section className="action-section">
            <h2>Manual Weather Fetch</h2>
            <p>Click the button below to manually trigger a weather data fetch for all cities.</p>
            <button
              onClick={handleFetchWeather}
              disabled={loading}
              className="fetch-button"
            >
              {loading ? 'Fetching...' : 'Fetch Weather Now'}
            </button>
            {message && (
              <div className={`message ${message.startsWith('✓') ? 'success' : 'error'}`}>
                {message}
              </div>
            )}
          </section>

          <section className="history-section">
            <div className="section-header">
              <h2>Recent Job History</h2>
              <button onClick={() => setRefreshKey((prev) => prev + 1)} className="refresh-button">
                🔄 Refresh
              </button>
            </div>
            {jobHistory.length === 0 ? (
              <p className="no-data">No jobs yet. Click "Fetch Weather Now" to create your first job!</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Job ID</th>
                      <th>Source</th>
                      <th>Status</th>
                      <th>Created At</th>
                      <th>Completed At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobHistory.map((job) => (
                      <tr key={job.id}>
                        <td className="job-id">{job.job_id}</td>
                        <td>
                          <span className={`badge ${job.source}`}>
                            {job.source === 'manual' ? '👤 Manual' : '⏰ Scheduled'}
                          </span>
                        </td>
                        <td>
                          <span className={`status ${job.status}`}>
                            {job.status}
                          </span>
                        </td>
                        <td>{formatDate(job.created_at)}</td>
                        <td>{job.completed_at ? formatDate(job.completed_at) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>
    </>
  );
}
