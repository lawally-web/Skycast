const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';

export async function searchPlaces(query, signal) {
  const params = new URLSearchParams({ name: query, count: '7', language: 'en', format: 'json' });
  const response = await fetch(`${GEO_URL}?${params}`, { signal });
  if (!response.ok) throw new Error('City search is temporarily unavailable. Try again.');
  const data = await response.json();
  return Array.isArray(data.results) ? data.results : [];
}

export async function getWeather(place, signal) {
  const params = new URLSearchParams({
    latitude: String(place.latitude), longitude: String(place.longitude), timezone: 'auto', forecast_days: '7',
    temperature_unit: 'celsius', wind_speed_unit: 'kmh', precipitation_unit: 'mm',
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,visibility',
    hourly: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset'
  });
  const response = await fetch(`${WEATHER_URL}?${params}`, { signal });
  if (!response.ok) throw new Error(`Weather service returned ${response.status}. Please retry.`);
  const data = await response.json();
  const currentFields = ['temperature_2m','relative_humidity_2m','apparent_temperature','is_day','weather_code','wind_speed_10m','visibility','time'];
  const hourlyFields = ['temperature_2m','weather_code'];
  const dailyFields = ['weather_code','temperature_2m_max','temperature_2m_min'];
  const hasFields = (group, fields) => fields.every(field => Array.isArray(group?.[field]) && group[field].length > 0);
  if (!data.current || currentFields.some(field => data.current[field] == null) ||
      !hasFields(data.hourly, hourlyFields) || !hasFields(data.daily, dailyFields) || !data.timezone) {
    throw new Error('The weather service returned incomplete data. Please retry.');
  }
  return data;
}

export async function reversePlace(latitude, longitude, signal) {
  const params = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude), count: '1', language: 'en', format: 'json' });
  const response = await fetch(`${GEO_URL}?${params}`, { signal });
  if (!response.ok) throw new Error('Location name unavailable');
  const data = await response.json();
  return data.results?.[0] || null;
}
