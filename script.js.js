const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("weather-result");

const cityNameEl = document.getElementById("city-name");
const iconEl = document.getElementById("weather-icon");
const tempEl = document.getElementById("temperature");
const descEl = document.getElementById("description");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");

function mapWeatherCode(code) {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Fog";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain showers";
  if (code >= 95) return "Thunderstorm";
  return "Weather update";
}

async function fetchOpenMeteoWeather(city) {
  const geoRes = await fetch(
    `${GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
  );
  if (!geoRes.ok) throw new Error(`Geocoding failed (${geoRes.status}).`);
  const geoData = await geoRes.json();

  if (!geoData.results || geoData.results.length === 0) {
    throw new Error("City not found. Check the spelling and try again.");
  }

  const place = geoData.results[0];
  const weatherRes = await fetch(
    `${WEATHER_URL}?latitude=${place.latitude}&longitude=${place.longitude}` +
      `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
  );
  if (!weatherRes.ok) throw new Error(`Weather request failed (${weatherRes.status}).`);
  const weatherData = await weatherRes.json();

  return { place, current: weatherData.current };
}

function renderOpenMeteoWeather({ place, current }) {
  cityNameEl.textContent = `${place.name}, ${place.country_code || ""}`.trim();
  tempEl.textContent = `${Math.round(current.temperature_2m)}°C`;
  descEl.textContent = mapWeatherCode(current.weather_code);
  humidityEl.textContent = `${current.relative_humidity_2m}%`;
  windEl.textContent = `${Number(current.wind_speed_10m).toFixed(1)} km/h`;

  // Open-Meteo does not return OpenWeatherMap PNG icon URLs, so hide the broken img tag
  iconEl.classList.add("hidden");

  resultEl.classList.remove("hidden");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;

  statusEl.textContent = "Loading...";
  resultEl.classList.add("hidden");

  try {
    const payload = await fetchOpenMeteoWeather(city);
    renderOpenMeteoWeather(payload);
    statusEl.textContent = "";
  } catch (error) {
    statusEl.textContent = error.message;
  }
});