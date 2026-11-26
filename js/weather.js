const WEATHER = {
  0: ['Clear sky', 'clear'], 1: ['Mainly clear', 'partly'], 2: ['Partly cloudy', 'partly'], 3: ['Overcast', 'cloudy'],
  45: ['Fog', 'fog'], 48: ['Rime fog', 'fog'], 51: ['Light drizzle', 'drizzle'], 53: ['Drizzle', 'drizzle'], 55: ['Dense drizzle', 'drizzle'],
  56: ['Freezing drizzle', 'drizzle'], 57: ['Freezing drizzle', 'drizzle'], 61: ['Light rain', 'rain'], 63: ['Rain', 'rain'], 65: ['Heavy rain', 'rain'],
  66: ['Freezing rain', 'rain'], 67: ['Freezing rain', 'rain'], 71: ['Light snow', 'snow'], 73: ['Snow', 'snow'], 75: ['Heavy snow', 'snow'],
  77: ['Snow grains', 'snow'], 80: ['Rain showers', 'rain'], 81: ['Rain showers', 'rain'], 82: ['Heavy showers', 'rain'],
  85: ['Snow showers', 'snow'], 86: ['Heavy snow showers', 'snow'], 95: ['Thunderstorm', 'storm'], 96: ['Thunderstorm with hail', 'storm'], 99: ['Thunderstorm with hail', 'storm']
};
export function conditionFor(code) { return WEATHER[code] || ['Conditions unavailable', 'cloudy']; }
export function toDisplay(celsius, unit) { if (!Number.isFinite(Number(celsius))) return null; return unit === 'F' ? Number(celsius) * 9 / 5 + 32 : Number(celsius); }
export function formatTemp(value, unit, suffix = true) { const n = toDisplay(value, unit); return n == null ? '—' : `${Math.round(n)}${suffix ? `°${unit}` : ''}`; }
export function formatDay(date, timeZone, options = {}) { return new Intl.DateTimeFormat('en', { timeZone, ...options }).format(new Date(`${date}T12:00:00`)); }
export function hourLabel(iso, timeZone, index) { if (index === 0) return 'Now'; return new Intl.DateTimeFormat('en', { timeZone, hour: 'numeric' }).format(new Date(iso)); }
export function localClock(iso, timeZone) { return new Intl.DateTimeFormat('en', { timeZone, weekday: 'long', hour: 'numeric', minute: '2-digit' }).format(new Date(iso)); }
export function iconMarkup(code, isDay = true, large = false) {
  const [, kind] = conditionFor(Number(code)); const night = !isDay;
  const sun = `<circle cx="50" cy="49" r="15" fill="url(#sun)"/><g class="sun-core" stroke="#FFB66D" stroke-width="2.4" stroke-linecap="round">${Array.from({length:8},(_,i)=>`<path d="M50 17v7" transform="rotate(${i*45} 50 49)"/>`).join('')}</g>`;
  const cloud = `<path class="cloud-front" d="M25 72h43c10 0 16-6 16-14 0-7-5-12-12-13-2-11-10-18-21-18-10 0-18 6-21 16-9 0-15 6-15 15 0 8 4 14 10 14Z" fill="url(#cloud)" stroke="#D7DDE5" stroke-opacity=".35" stroke-width="1.5"/>`;
  let contents = '';
  if (kind === 'clear') contents = night ? `<path d="M65 24a24 24 0 1 0 20 39A27 27 0 0 1 65 24Z" fill="url(#moon)"/>` : sun;
  else if (kind === 'partly') contents = night ? `<circle cx="67" cy="38" r="12" fill="url(#moon)"/>${cloud}` : sun + cloud;
  else if (kind === 'cloudy') contents = `<path d="M23 59h47c9 0 14-6 14-13 0-7-5-12-12-13-2-10-10-16-20-16-9 0-17 6-20 15-8 0-14 6-14 14 0 7 3 12 5 13Z" fill="#8994A5" fill-opacity=".48" stroke="#C2CAD5" stroke-opacity=".34" stroke-width="1.5"/>`;
  else if (kind === 'fog') contents = `${cloud}<g stroke="#B0BAC8" stroke-width="3" stroke-linecap="round" opacity=".76"><path d="M21 81h51M31 89h45M17 97h35"/></g>`;
  else if (kind === 'drizzle' || kind === 'rain') contents = `${cloud}<g stroke="#8B7CFF" stroke-width="2.7" stroke-linecap="round" class="rain">${[0,1,2,3].map((_,i)=>`<path class="rain-line" d="M${35+i*12} 78l-4 9"/>`).join('')}</g>`;
  else if (kind === 'snow') contents = `${cloud}<g fill="#DCE7F6" class="snow">${[0,1,2,3].map((_,i)=>`<circle class="snow-flake" cx="${35+i*12}" cy="83" r="2.5"/>`).join('')}</g>`;
  else contents = `${cloud}<path class="bolt" d="m53 72-9 15h9l-4 12 15-19h-9l5-8Z" fill="#FFB66D"/>`;
  return `<svg viewBox="0 0 100 110" fill="none" role="img" aria-label="${conditionFor(Number(code))[0]}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sun" x1="35" y1="30" x2="68" y2="69" gradientUnits="userSpaceOnUse"><stop stop-color="#FFE0A0"/><stop offset="1" stop-color="#FF8A4C"/></linearGradient><linearGradient id="moon" x1="50" y1="22" x2="82" y2="65" gradientUnits="userSpaceOnUse"><stop stop-color="#E4E0FF"/><stop offset="1" stop-color="#8B7CFF"/></linearGradient><linearGradient id="cloud" x1="28" y1="43" x2="67" y2="75" gradientUnits="userSpaceOnUse"><stop stop-color="#AEB9C9"/><stop offset="1" stop-color="#727F91"/></linearGradient></defs>${contents}</svg>`;
}
