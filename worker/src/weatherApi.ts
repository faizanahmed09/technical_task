import fetch from 'node-fetch';
import { CityMetadata, OpenMeteoResponse, WeatherRecord } from './types';

const OPEN_METEO_BASE_URL = 'https://api.open-meteo.com/v1/forecast';

export async function fetchWeatherForCity(city: CityMetadata): Promise<WeatherRecord> {
  const url = `${OPEN_METEO_BASE_URL}?latitude=${city.latitude}&longitude=${city.longitude}&current_weather=true`;

  try {
    console.log(`[Weather API] Fetching weather for ${city.name}...`);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json() as OpenMeteoResponse;

    if (!data.current_weather) {
      throw new Error('No current weather data in response');
    }

    const weatherRecord: WeatherRecord = {
      city: city.name,
      temperature: data.current_weather.temperature,
      wind_speed: data.current_weather.windspeed,
      last_updated: new Date(data.current_weather.time),
    };

    console.log(
      `[Weather API] Successfully fetched weather for ${city.name}: ` +
      `${weatherRecord.temperature}°C, ${weatherRecord.wind_speed} km/h`
    );

    return weatherRecord;
  } catch (error) {
    console.error(`[Weather API] Error fetching weather for ${city.name}:`, error);
    throw error;
  }
}

export async function fetchWeatherForCities(cities: CityMetadata[]): Promise<WeatherRecord[]> {
  console.log(`[Weather API] Fetching weather for ${cities.length} cities...`);
  
  const promises = cities.map((city) => fetchWeatherForCity(city));
  
  try {
    const results = await Promise.allSettled(promises);
    
    const successfulResults: WeatherRecord[] = [];
    const failedCities: string[] = [];

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        successfulResults.push(result.value);
      } else {
        failedCities.push(cities[index].name);
        console.error(
          `[Weather API] Failed to fetch weather for ${cities[index].name}:`,
          result.reason
        );
      }
    });

    if (failedCities.length > 0) {
      console.warn(
        `[Weather API] Failed to fetch weather for ${failedCities.length} cities: ${failedCities.join(', ')}`
      );
    }

    console.log(
      `[Weather API] Successfully fetched weather for ${successfulResults.length}/${cities.length} cities`
    );

    return successfulResults;
  } catch (error) {
    console.error('[Weather API] Unexpected error fetching weather data:', error);
    throw error;
  }
}
