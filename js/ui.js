import { conditionFor, formatDay, formatTemp, hourLabel, iconMarkup, localClock } from './weather.js';

const $ = (selector, root = document) => root.querySelector(selector);
const safeNumber = (value, digits = 0) => Number.isFinite(Number(value)) ? Number(value).toFixed(digits) : '—';
const countryLine = place => [place.admin1, place.country].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(', ');

export function render(data, place, unit) {
  const { current, hourly, daily, timezone } = data;
  const [description] = conditionFor(current.weather_code);
  const hero = $('#hero-card');
  hero.classList.remove('skeleton');
  hero.dataset.tone = current.is_day ? 'day' : 'night';
  $('#place-name').textContent = place.name || 'Your location';
  $('#place-meta').textContent = countryLine(place) || `${Number(place.latitude).toFixed(2)}°, ${Number(place.longitude).toFixed(2)}°`;
  $('#local-time').textContent = localClock(current.time, timezone);
  $('#temperature').innerHTML = `${Math.round(unit === 'F' ? current.temperature_2m * 9 / 5 + 32 : current.temperature_2m)}<sup>°${unit}</sup>`;
  $('#condition').textContent = description;
  $('#weather-art').innerHTML = iconMarkup(current.weather_code, Boolean(current.is_day), true);
  $('#feels-like').textContent = formatTemp(current.apparent_temperature, unit);
  $('#feels-highlight').innerHTML = `${Math.round(unit === 'F' ? current.apparent_temperature * 9 / 5 + 32 : current.apparent_temperature)}<small>°${unit}</small>`;
  const today = daily.time.indexOf(current.time.slice(0,10));
  const dayIndex = today >= 0 ? today : 0;
  $('#today-high').textContent = formatTemp(daily.temperature_2m_max[dayIndex], unit);
  $('#today-low').textContent = formatTemp(daily.temperature_2m_min[dayIndex], unit);
  $('#humidity').innerHTML = `${safeNumber(current.relative_humidity_2m)}<small>%</small>`;
  $('#wind').innerHTML = `${safeNumber(current.wind_speed_10m)}<small> km/h</small>`;
  $('#visibility').innerHTML = `${safeNumber(Number(current.visibility) / 1000, 1)}<small> km</small>`;
  $('#updated-at').textContent = `Updated ${new Intl.DateTimeFormat('en', { timeZone: timezone, hour: 'numeric', minute: '2-digit' }).format(new Date(current.time))}`;
  renderHourly(hourly, current, timezone, unit);
  renderDaily(daily, timezone, unit);
  $('#timezone-note').textContent = `${timezone.replaceAll('_',' ')} · LOCAL TIME`;
  document.querySelectorAll('[data-lucide]').forEach(el => window.lucide?.createIcons({ attrs: { 'stroke-width': 1.7 } }));
}

function renderHourly(hourly, current, timezone, unit) {
  const container = $('#hourly-track');
  const start = Math.max(0, hourly.time.findIndex(time => time >= current.time));
  const html = Array.from({length:24},(_,offset)=>start+offset).filter(i=>i<hourly.time.length).map((i,displayIndex)=>{
    const [condition] = conditionFor(hourly.weather_code[i]);
    const precip = hourly.precipitation_probability?.[i];
    return `<article class="hour-card${displayIndex===0?' selected':''}" aria-label="${hourLabel(hourly.time[i],timezone,displayIndex)}, ${condition}, ${formatTemp(hourly.temperature_2m[i],unit)}, ${Number.isFinite(precip)?Math.round(precip):0}% chance of precipitation"><span class="hour-time">${hourLabel(hourly.time[i],timezone,displayIndex)}</span><span class="hour-icon">${iconMarkup(hourly.weather_code[i],true)}</span><strong class="hour-temp">${formatTemp(hourly.temperature_2m[i],unit)}</strong><span class="hour-rain">${Number.isFinite(precip)?Math.round(precip):0}% rain</span></article>`;
  }).join('');
  container.innerHTML = html || '<p class="result-empty">Hourly forecast unavailable.</p>';
  container.scrollLeft = 0;
}

function renderDaily(daily, timezone, unit) {
  const container = $('#daily-list');
  container.innerHTML = daily.time.slice(0,7).map((date,i)=>{
    const [description] = conditionFor(daily.weather_code[i]);
    const today = i === 0;
    return `<div class="daily-row" style="--delay:${i*45}ms"><div class="day-name">${today?'Today':formatDay(date,timezone,{weekday:'long'})}<small>${formatDay(date,timezone,{month:'short',day:'numeric'})}</small></div><div class="day-weather">${iconMarkup(daily.weather_code[i],true)}<span>${description}</span></div><div class="range-track" aria-hidden="true"></div><div class="day-range"><span>${formatTemp(daily.temperature_2m_min[i],unit)}</span><span>${formatTemp(daily.temperature_2m_max[i],unit)}</span></div></div>`;
  }).join('');
}

export function showNotice(message) { const notice=$('#notice'); notice.textContent=message; notice.hidden=false; }
export function clearNotice() { $('#notice').hidden=true; $('#notice').textContent=''; }
export function setLoading(loading) { $('#weather-content').setAttribute('aria-busy',String(loading)); document.body.classList.toggle('loading',loading); }
export function renderError(message, retry) {
  const content=$('#weather-content'); content.setAttribute('aria-busy','false');
  const notice=$('#notice'); notice.replaceChildren(); notice.hidden=false;
  const text=document.createElement('span'); text.textContent=`Weather couldn’t load. ${message}`;
  const button=document.createElement('button'); button.type='button'; button.className='retry-button'; button.textContent='Try again'; button.style.marginLeft='12px'; button.addEventListener('click',retry,{once:true});
  notice.append(text,button);
}
