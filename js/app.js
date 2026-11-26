import { getWeather, reversePlace, searchPlaces } from './api.js';
import { clearNotice, render, renderError, setLoading, showNotice } from './ui.js';

const $ = selector => document.querySelector(selector);
const form = $('#search-form');
const input = $('#search-input');
const results = $('#search-results');
const locationButton = $('#location-button');
const unitSwitch = $('.unit-switch');
let unit = 'C';
let activePlace = { name: 'Lagos', country: 'Nigeria', latitude: 6.5244, longitude: 3.3792 };
let activeWeather = null;
let requestId = 0;
let searchController;
let locationController;
let searchItems = [];
let highlightedIndex = -1;

async function loadPlace(place, { keepOnError = false } = {}) {
  const id = ++requestId;
  if (locationController) locationController.abort();
  clearNotice(); setLoading(true);
  const controller = new AbortController();
  locationController = controller;
  try {
    const data = await getWeather(place, controller.signal);
    if (id !== requestId) return;
    activePlace = place;
    activeWeather = data;
    render(data, place, unit);
  } catch (error) {
    if (error.name === 'AbortError' || id !== requestId) return;
    if (keepOnError) { setLoading(false); showNotice(error.message || 'Unable to retrieve current weather.'); }
    else renderError(error.message || 'Check your connection and try again.', () => loadPlace(activePlace));
  } finally {
    if (id === requestId) setLoading(false);
  }
}

function closeResults() { results.hidden=true; input.setAttribute('aria-expanded','false'); highlightedIndex=-1; }
function drawResults(places) {
  searchItems=places; highlightedIndex=-1; results.replaceChildren();
  if (!places.length) {
    const empty=document.createElement('div'); empty.className='result-empty'; empty.textContent='No cities found. Check the spelling and try again.'; results.append(empty);
  } else {
    places.forEach((place,index)=>{
      const button=document.createElement('button'); button.type='button'; button.className='search-result'; button.setAttribute('role','option'); button.setAttribute('aria-selected','false'); button.id=`search-option-${index}`;
      const icon=document.createElement('span'); icon.className='result-icon'; icon.innerHTML='<i data-lucide="map-pin"></i>';
      const copy=document.createElement('span'); copy.className='result-copy';
      const title=document.createElement('strong'); title.textContent=place.name;
      const subtitle=document.createElement('small'); subtitle.textContent=[place.admin1,place.country].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(', ') || 'Location';
      const coords=document.createElement('span'); coords.className='result-coord'; coords.textContent=`${Number(place.latitude).toFixed(1)}°, ${Number(place.longitude).toFixed(1)}°`;
      copy.append(title,subtitle); button.append(icon,copy,coords); button.addEventListener('click',()=>selectPlace(place)); results.append(button);
    });
    window.lucide?.createIcons();
  }
  results.hidden=false; input.setAttribute('aria-expanded','true');
}
function highlightResult(next) {
  const options=[...results.querySelectorAll('.search-result')]; if(!options.length)return;
  highlightedIndex=(next+options.length)%options.length;
  options.forEach((el,index)=>{el.setAttribute('aria-selected',String(index===highlightedIndex));});
  options[highlightedIndex].scrollIntoView({block:'nearest'});
}
function selectPlace(place) { closeResults(); input.value=''; loadPlace(place); }

async function runSearch(query) {
  const trimmed=query.trim();
  if(trimmed.length<2){drawResults([]);return;}
  if(searchController) searchController.abort();
  searchController=new AbortController(); const controller=searchController;
  results.replaceChildren(); const loading=document.createElement('div'); loading.className='result-empty'; loading.textContent='Finding places…'; results.append(loading); results.hidden=false; input.setAttribute('aria-expanded','true');
  try {
    const places=await searchPlaces(trimmed,controller.signal);
    if(controller!==searchController)return;
    drawResults(places);
  } catch(error) {
    if(error.name==='AbortError')return;
    drawResults([]); results.querySelector('.result-empty').textContent=error.message || 'City search is unavailable. Try again.';
  }
}

let debounce;
input.addEventListener('input',()=>{clearTimeout(debounce); const query=input.value; if(!query.trim()){closeResults();return;} debounce=setTimeout(()=>runSearch(query),260);});
form.addEventListener('submit',event=>{event.preventDefault();clearTimeout(debounce);runSearch(input.value);});
input.addEventListener('keydown',event=>{
  if(event.key==='ArrowDown'&&!results.hidden){event.preventDefault();highlightResult(highlightedIndex+1);}
  else if(event.key==='ArrowUp'&&!results.hidden){event.preventDefault();highlightResult(highlightedIndex-1);}
  else if(event.key==='Enter'&&!results.hidden&&highlightedIndex>=0){event.preventDefault();selectPlace(searchItems[highlightedIndex]);}
  else if(event.key==='Escape')closeResults();
});
document.addEventListener('click',event=>{if(!form.contains(event.target))closeResults();});

document.querySelectorAll('.unit-btn').forEach(button=>button.addEventListener('click',()=>{
  if(unit===button.dataset.unit)return;
  unit=button.dataset.unit; unitSwitch.dataset.unit=unit;
  document.querySelectorAll('.unit-btn').forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active));});
  if(activeWeather) render(activeWeather,activePlace,unit);
}));

locationButton.addEventListener('click',()=>{
  if(!('geolocation' in navigator)){showNotice('Location services are unavailable in this browser.');return;}
  if(locationController)locationController.abort();
  locationButton.disabled=true; locationButton.setAttribute('aria-busy','true');
  navigator.geolocation.getCurrentPosition(async position=>{
    const {latitude,longitude}=position.coords;
    const id=++requestId; clearNotice(); setLoading(true);
    const controller=new AbortController(); locationController=controller;
    try {
      let place={name:'Your location',latitude,longitude};
      try { place=await reversePlace(latitude,longitude,controller.signal) || place; } catch { /* Coordinates remain a useful location label fallback. */ }
      if(id!==requestId)return;
      const weather=await getWeather({latitude,longitude},controller.signal);
      if(id!==requestId)return;
      activePlace={...place,latitude,longitude}; activeWeather=weather; render(weather,activePlace,unit);
    } catch(error) {
      if(error.name!=='AbortError'&&id===requestId)showNotice(error.message||'Unable to retrieve weather for your location.');
    } finally {if(id===requestId)setLoading(false); locationButton.disabled=false;locationButton.removeAttribute('aria-busy');}
  },error=>{
    locationButton.disabled=false;locationButton.removeAttribute('aria-busy');
    const messages={1:'Location permission was denied. You can enable it in your browser settings.',2:'Your location is unavailable right now. Try again later.',3:'Location request timed out. Please try again.'};
    showNotice(messages[error.code]||'Unable to determine your location.');
  },{enableHighAccuracy:false,timeout:12000,maximumAge:300000});
});

window.lucide?.createIcons({attrs:{'stroke-width':1.7}});
loadPlace(activePlace);
