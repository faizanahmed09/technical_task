import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { WeatherData } from '@/types';

export default function WeatherPage() {
  const [weatherData, setWeatherData] = useState<WeatherData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastSync, setLastSync] = useState<string>('');

  useEffect(() => {
    fetchWeatherData();
    const interval = setInterval(fetchWeatherData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchWeatherData = async () => {
    try {
      const response = await fetch('/api/weather');
      const data = await response.json();

      if (data.success) {
        setWeatherData(data.data);
        if (data.data.length > 0) {
          const mostRecent = data.data.reduce((latest: WeatherData, current: WeatherData) => {
            return new Date(current.last_updated) > new Date(latest.last_updated)
              ? current
              : latest;
          });
          setLastSync(mostRecent.last_updated);
        }
        setError('');
      } else {
        setError(data.error || 'Failed to fetch weather data');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getTemperatureColor = (temp: number) => {
    if (temp < 0) return '#3b82f6';
    if (temp < 10) return '#06b6d4';
    if (temp < 20) return '#10b981';
    if (temp < 30) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <>
      <Head>
        <title>Weather Data</title>
        <meta name="description" content="Current weather data for major cities" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div className="container">
        <header>
          <h1>🌍 Weather Data</h1>
          <nav>
            <Link href="/">Dashboard</Link>
            <Link href="/weather">Weather Data</Link>
          </nav>
        </header>

        <main>
          <section className="weather-section">
            <div className="section-header">
              <h2>Current Weather Conditions</h2>
              <button onClick={fetchWeatherData} className="refresh-button" disabled={loading}>
                {loading ? '⏳' : '🔄'} Refresh
              </button>
            </div>

            {error && (
              <div className="message error">
                ✗ {error}
              </div>
            )}

            {loading && weatherData.length === 0 ? (
              <p className="loading">Loading weather data...</p>
            ) : weatherData.length === 0 ? (
              <p className="no-data">
                No weather data available yet. Go to the{' '}
                <Link href="/">Dashboard</Link> and click "Fetch Weather Now" to get started!
              </p>
            ) : (
              <>
                <div className="weather-grid">
                  {weatherData.map((weather) => (
                    <div key={weather.city} className="weather-card">
                      <h3>{weather.city}</h3>
                      <div className="weather-details">
                        <div className="weather-metric">
                          <span className="metric-icon">🌡️</span>
                          <div>
                            <div
                              className="metric-value"
                              style={{ color: getTemperatureColor(weather.temperature) }}
                            >
                              {weather.temperature.toFixed(1)}°C
                            </div>
                            <div className="metric-label">Temperature</div>
                          </div>
                        </div>
                        <div className="weather-metric">
                          <span className="metric-icon">💨</span>
                          <div>
                            <div className="metric-value">{weather.wind_speed.toFixed(1)} km/h</div>
                            <div className="metric-label">Wind Speed</div>
                          </div>
                        </div>
                      </div>
                      <div className="last-updated">
                        Updated: {formatDate(weather.last_updated)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>City</th>
                        <th>Temperature (°C)</th>
                        <th>Wind Speed (km/h)</th>
                        <th>Last Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {weatherData.map((weather) => (
                        <tr key={weather.city}>
                          <td className="city-name">{weather.city}</td>
                          <td
                            className="temperature"
                            style={{ color: getTemperatureColor(weather.temperature) }}
                          >
                            {weather.temperature.toFixed(1)}°C
                          </td>
                          <td>{weather.wind_speed.toFixed(1)} km/h</td>
                          <td>{formatDate(weather.last_updated)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {lastSync && (
                  <div className="sync-info">
                    <strong>Last sync at:</strong> {formatDate(lastSync)}
                  </div>
                )}
              </>
            )}
          </section>
        </main>
      </div>
    </>
  );
}
