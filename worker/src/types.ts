export interface WeatherJobPayload {
  cities: CityMetadata[];
  source: 'manual' | 'scheduled';
  timestamp: string;
}

export interface CityMetadata {
  name: string;
  latitude: number;
  longitude: number;
}

export interface OpenMeteoResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current_weather: {
    temperature: number;
    windspeed: number;
    winddirection: number;
    weathercode: number;
    is_day: number;
    time: string;
  };
}

export interface WeatherRecord {
  city: string;
  temperature: number;
  wind_speed: number;
  last_updated: Date;
}

export interface EnvironmentConfig {
  redisHost: string;
  redisPort: number;
  databaseUrl: string;
}
