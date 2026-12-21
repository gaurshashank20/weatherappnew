const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");
const locationEl = document.getElementById("location");
const tempEl = document.getElementById("temp");
const detailsEl = document.getElementById("details");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;

  statusEl.textContent = "Looking up city...";
  resultEl.hidden = true;

  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
    );
    const geoData = await geoRes.json();
    const place = geoData.results?.[0];
    if (!place) throw new Error("City not found.");

    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,wind_speed_10m`
    );
    const weatherData = await weatherRes.json();
    const current = weatherData.current;

    locationEl.textContent = `${place.name}, ${place.country || ""}`;
    tempEl.textContent = `${current.temperature_2m} °C`;
    detailsEl.textContent = `Wind: ${current.wind_speed_10m} km/h`;
    statusEl.textContent = "";
    resultEl.hidden = false;
  } catch (err) {
    statusEl.textContent = err.message || "Could not load weather.";
  }
});