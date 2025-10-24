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

export interface EnvironmentConfig {
  redisHost: string;
  redisPort: number;
  scheduleIntervalSeconds: number;
}

export const STANDARD_CITIES: CityMetadata[] = [
  { name: 'London', latitude: 51.5072, longitude: -0.1276 },
  { name: 'New York', latitude: 40.7128, longitude: -74.0060 },
  { name: 'Tokyo', latitude: 35.6762, longitude: 139.6503 },
  { name: 'Cairo', latitude: 30.0444, longitude: 31.2357 },
];
