const weatherForm = document.querySelector("#weatherForm");
const cityInput = document.querySelector("#cityInput");
const message = document.querySelector("#message");
const weatherCard = document.querySelector("#weatherCard");

const locationElement = document.querySelector("#location");
const weatherDescription = document.querySelector("#weatherDescription");
const temperatureElement = document.querySelector("#temperature");
const feelsLikeElement = document.querySelector("#feelsLike");
const windSpeedElement = document.querySelector("#windSpeed");
const maxTemperatureElement = document.querySelector("#maxTemperature");
const minTemperatureElement = document.querySelector("#minTemperature");

const weatherEmojiElement = document.querySelector("#weatherEmoji");
const forecastContainer = document.querySelector("#forecastContainer");


weatherForm.addEventListener("submit", handleWeatherSearch);

async function handleWeatherSearch(event) {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (city === "") {
    showError("Please enter a city name.");
    return;
  }

  showMessage("Loading weather...");
  weatherCard.classList.add("hidden");

  try {
    const locationData = await getLocation(city);

    if (!locationData) {
      throw new Error("City not found.");
    }

    const weatherData = await getWeather(
      locationData.latitude,
      locationData.longitude
    );

    displayWeather(locationData, weatherData);

    message.textContent = "";
    weatherCard.classList.remove("hidden");
  } catch (error) {
    showError(error.message);
  }
}
//get location
async function getLocation(city) {
  const locationUrl =
    `https://geocoding-api.open-meteo.com/v1/search?` +
    `name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

  const response = await fetch(locationUrl);

  if (!response.ok) {
    throw new Error("Could not find the location.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    return null;
  }

  return data.results[0];
}
//get weather function
async function getWeather(latitude, longitude) {
  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast?` +
    `latitude=${latitude}` +
    `&longitude=${longitude}` +
    `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
    `&timezone=auto` +
    `&forecast_days=5`;

  const response = await fetch(weatherUrl);

  if (!response.ok) {
    throw new Error("Could not retrieve weather data.");
  }

  return await response.json();
}

//display weatehr function
function displayWeather(locationData, weatherData) {
  const current = weatherData.current;
  const daily = weatherData.daily;

  locationElement.textContent =
    `${locationData.name}, ${locationData.country}`;

  weatherDescription.textContent =
    getWeatherDescription(current.weather_code);

  weatherEmojiElement.textContent =
    getWeatherEmoji(current.weather_code);

  temperatureElement.textContent =
    Math.round(current.temperature_2m);

  feelsLikeElement.textContent =
    Math.round(current.apparent_temperature);

  windSpeedElement.textContent =
    Math.round(current.wind_speed_10m);

  maxTemperatureElement.textContent =
    Math.round(daily.temperature_2m_max[0]);

  minTemperatureElement.textContent =
    Math.round(daily.temperature_2m_min[0]);

  displayFiveDayForecast(daily);
}



function getWeatherDescription(weatherCode) {
  const weatherDescriptions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    95: "Thunderstorm"
  };

  return weatherDescriptions[weatherCode] || "Unknown weather";
}
function getWeatherEmoji(weatherCode) {
  if (weatherCode === 0) {
    return "☀️";
  }

  if (weatherCode === 1 || weatherCode === 2) {
    return "🌤️";
  }

  if (weatherCode === 3) {
    return "☁️";
  }

  if (weatherCode === 45 || weatherCode === 48) {
    return "🌫️";
  }

  if (
    weatherCode === 51 ||
    weatherCode === 53 ||
    weatherCode === 55
  ) {
    return "🌦️";
  }

  if (
    weatherCode === 61 ||
    weatherCode === 63 ||
    weatherCode === 65 ||
    weatherCode === 80 ||
    weatherCode === 81 ||
    weatherCode === 82
  ) {
    return "🌧️";
  }

  if (
    weatherCode === 71 ||
    weatherCode === 73 ||
    weatherCode === 75
  ) {
    return "❄️";
  }

  if (weatherCode === 95) {
    return "⛈️";
  }

  return "🌡️";
}

function displayFiveDayForecast(daily) {
  forecastContainer.innerHTML = "";

  for (let index = 0; index < daily.time.length; index++) {
    const date = daily.time[index];
    const weatherCode = daily.weather_code[index];
    const maxTemperature = daily.temperature_2m_max[index];
    const minTemperature = daily.temperature_2m_min[index];

    const forecastDay = document.createElement("div");

    forecastDay.classList.add("forecast-day");

    forecastDay.innerHTML = `
      <p>${formatDate(date)}</p>
      <div class="forecast-emoji">
        ${getWeatherEmoji(weatherCode)}
      </div>
      <p>${getWeatherDescription(weatherCode)}</p>
      <p>
        ${Math.round(maxTemperature)}° /
        ${Math.round(minTemperature)}°
      </p>
    `;

    forecastContainer.appendChild(forecastDay);
  }
}

function formatDate(dateString) {
  const date = new Date(dateString);

  return date.toLocaleDateString("en-US", {
    weekday: "short"
  });
}

function showMessage(text) {
  message.textContent = text;
  message.style.color = "#555";
}

function showError(text) {
  message.textContent = text;
  message.style.color = "red";
}