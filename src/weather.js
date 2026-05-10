const accuweatherIcons = {
    1: {
        name: "Sunny",
        file: "weather/01-sunny.svg"
    },
    2: {
        name: "Mostly Sunny",
        file: "weather/02-mostly-sunny.svg"
    },
    3: {
        name: "Partly Sunny",
        file: "weather/03-partly-sunny.svg"
    },
    4: {
        name: "Intermittent Clouds",
        file: "weather/04-intermittent-clouds-day.svg"
    },
    5: {
        name: "Hazy Sunshine",
        file: "weather/05-hazy-sunshine.svg"
    },
    6: {
        name: "Mostly Cloudy",
        file: "weather/06-mostly-cloudy-day.svg"
    },
    7: {
        name: "Cloudy",
        file: "weather/07-cloudy.svg"
    },
    8: {
        name: "Dreary",
        file: "weather/08-dreary-overcast.svg"
    },
    11: {
        name: "Fog",
        file: "weather/11-fog.svg"
    },
    12: {
        name: "Showers",
        file: "weather/12-showers.svg"
    },
    13: {
        name: "Mostly Cloudy with Showers",
        file: "weather/13-mostly-cloudy-showers-day.svg"
    },
    14: {
        name: "Partly Sunny with Showers",
        file: "weather/14-partly-sunny-showers.svg"
    },
    15: {
        name: "Thunderstorms",
        file: "weather/15-thunderstorms.svg"
    },
    16: {
        name: "Mostly Cloudy with Thunderstorms",
        file: "weather/16-mostly-cloudy-thunderstorms-day.svg"
    },
    17: {
        name: "Partly Sunny with Thunderstorms",
        file: "weather/17-partly-sunny-thunderstorms.svg"
    },
    18: {
        name: "Rain",
        file: "weather/18-rain.svg"
    },
    19: {
        name: "Flurries",
        file: "weather/19-flurries.svg"
    },
    20: {
        name: "Mostly Cloudy with Flurries",
        file: "weather/20-mostly-cloudy-flurries-day.svg"
    },
    21: {
        name: "Partly Sunny with Flurries",
        file: "weather/21-partly-sunny-flurries.svg"
    },
    22: {
        name: "Snow",
        file: "weather/22-snow.svg"
    },
    23: {
        name: "Mostly Cloudy with Snow",
        file: "weather/23-mostly-cloudy-snow-day.svg"
    },
    26: {
        name: "Freezing Rain",
        file: "weather/26-freezing-rain.svg"
    },
    29: {
        name: "Rain and Snow",
        file: "weather/29-rain-and-snow.svg"
    },
    30: {
        name: "Hot",
        file: "weather/30-hot.svg"
    },
    31: {
        name: "Cold",
        file: "weather/31-cold.svg"
    },
    32: {
        name: "Windy",
        file: "weather/32-windy.svg"
    },
    33: {
        name: "Clear",
        file: "weather/33-clear-night.svg"
    },
    34: {
        name: "Mostly Clear",
        file: "weather/34-mostly-clear-night.svg"
    },
    35: {
        name: "Partly Cloudy",
        file: "weather/35-partly-cloudy-night.svg"
    },
    36: {
        name: "Intermittent Clouds",
        file: "weather/36-intermittent-clouds-night.svg"
    },
    38: {
        name: "Mostly Cloudy",
        file: "weather/38-mostly-cloudy-night.svg"
    }
};

const weatherIcons = {
    "clear-day": accuweatherIcons[1],
    "clear-night": accuweatherIcons[33],
    "partly-cloudy-day": accuweatherIcons[3],
    "partly-cloudy-night": accuweatherIcons[35],
    cloudy: accuweatherIcons[7],
    fog: accuweatherIcons[11],
    rain: accuweatherIcons[18],
    snow: accuweatherIcons[22],
    sleet: accuweatherIcons[29],
    wind: accuweatherIcons[32],
    "showers-day": accuweatherIcons[14],
    "showers-night": accuweatherIcons[12],
    thunder: accuweatherIcons[15],
    "thunder-rain": accuweatherIcons[15],
    "thunder-showers-day": accuweatherIcons[17],
    "thunder-showers-night": accuweatherIcons[15]
};
const weatherCard = document.querySelector(".weather-card");
let currentWeatherData = null;
let currentWeatherIcon = null;
let currentWeatherDescription = null;
let currentLocation = null;
let activeProviderId = getPreferredProviderId();

const searchButton = document.getElementById("search-button");
const searchInput = document.getElementById("search-input");
const apiToggleButton = document.getElementById("api-toggle-button");

searchButton.addEventListener("click", searchLocation);
searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchLocation();
    }
});
apiToggleButton.addEventListener("click", toggleWeatherProvider);
updateApiToggleButton();

function searchLocation() {
    const location = searchInput.value.trim();

    if (location) {
        fetchWeatherData(location);
    }
}

async function fetchWeatherData(location) {
    currentLocation = location;
    const providers = getWeatherProviders();

    if (!providers.length) {
        console.error("Missing weather API key. Add API_KEY for Visual Crossing or API_KEY2 for OpenWeather to src/.env");
        return;
    }

    let lastError = null;

    for (const provider of providers) {
        try {
            currentWeatherData = await provider.fetchWeather(location, provider.apiKey);
            createWeatherCard();
            console.log(`Weather Data (${provider.name}):`, currentWeatherData);
            return;
        } catch (error) {
            lastError = error;
            console.warn(`${provider.name} weather request failed:`, error);
        }
    }

    console.error("Error fetching the weather data:", lastError);
}

function toggleWeatherProvider() {
    const availableProviderIds = getWeatherProviders()
        .map((provider) => provider.id);

    if (availableProviderIds.length < 2) {
        return;
    }

    activeProviderId = activeProviderId === "openweather" ? "visualcrossing" : "openweather";
    updateApiToggleButton();
    fetchWeatherData(currentLocation || searchInput.value.trim() || "New York");
}

function updateApiToggleButton() {
    if (!apiToggleButton) {
        return;
    }

    const providers = getWeatherProviders();
    const activeProvider = providers.find((provider) => provider.id === activeProviderId) || providers[0];

    apiToggleButton.disabled = providers.length < 2;
    apiToggleButton.textContent = activeProvider ? activeProvider.name : "No API";
    apiToggleButton.title = providers.length < 2
        ? "Add both API keys to enable switching"
        : "Switch weather API";
}

function getWeatherProviders() {
    const visualCrossingApiKey = getEnvValue(process.env.VISUAL_CROSSING_API_KEY) || getEnvValue(process.env.API_KEY);
    const openWeatherApiKey = getEnvValue(process.env.OPENWEATHER_API_KEY) || getEnvValue(process.env.API_KEY2);

    const providersByName = {
        visualcrossing: {
            id: "visualcrossing",
            name: "Visual Crossing",
            apiKey: visualCrossingApiKey,
            fetchWeather: fetchVisualCrossingWeather
        },
        openweather: {
            id: "openweather",
            name: "OpenWeather",
            apiKey: openWeatherApiKey,
            fetchWeather: fetchOpenWeather
        }
    };

    const providerOrder = activeProviderId === "visualcrossing"
        ? [providersByName.visualcrossing, providersByName.openweather]
        : [providersByName.openweather, providersByName.visualcrossing];

    return providerOrder.filter((provider) => provider.apiKey);
}

function getPreferredProviderId() {
    const preferredProvider = getEnvValue(process.env.WEATHER_API_PROVIDER).toLowerCase();

    return preferredProvider === "visualcrossing" ? "visualcrossing" : "openweather";
}

function getEnvValue(value) {
    if (!value || value === "MISSING_ENV_VAR") {
        return "";
    }

    return value.trim();
}

async function fetchVisualCrossingWeather(location, apiKey) {
    const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(location)}?unitGroup=metric&include=current&contentType=json&key=${apiKey}`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
}

async function fetchOpenWeather(location, apiKey) {
    const url = `https://api.openweathermap.org/data/2.5/weather?${getOpenWeatherLocationParams(location)}&units=metric&appid=${apiKey}`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return normalizeOpenWeatherData(data, location);
}

function getOpenWeatherLocationParams(location) {
    const coordinates = parseCoordinates(location);
    const params = new URLSearchParams();

    if (coordinates) {
        params.set("lat", coordinates.latitude);
        params.set("lon", coordinates.longitude);
    } else {
        params.set("q", location);
    }

    return params.toString();
}

function parseCoordinates(location) {
    const parts = location.split(",").map((part) => Number(part.trim()));

    if (parts.length !== 2 || parts.some((part) => Number.isNaN(part))) {
        return null;
    }

    return {
        latitude: parts[0],
        longitude: parts[1]
    };
}

function normalizeOpenWeatherData(data, fallbackLocation) {
    const weather = data.weather && data.weather[0] ? data.weather[0] : {};
    const country = data.sys && data.sys.country ? data.sys.country : "";
    const placeName = [data.name, country].filter(Boolean).join(", ") || fallbackLocation;

    return {
        timezone: placeName,
        currentConditions: {
            temp: data.main ? data.main.temp : 0,
            humidity: data.main ? data.main.humidity : 0,
            windspeed: data.wind ? data.wind.speed * 3.6 : 0,
            conditions: weather.description || "Current conditions",
            icon: getVisualCrossingIconFromOpenWeather(weather.id, weather.icon)
        }
    };
}

function getVisualCrossingIconFromOpenWeather(weatherId, iconCode) {
    const isNight = iconCode && iconCode.endsWith("n");

    if (weatherId >= 200 && weatherId < 300) {
        return isNight ? "thunder-showers-night" : "thunder-showers-day";
    }

    if (weatherId >= 300 && weatherId < 400) {
        return isNight ? "showers-night" : "showers-day";
    }

    if (weatherId >= 500 && weatherId < 600) {
        return weatherId >= 520 ? (isNight ? "showers-night" : "showers-day") : "rain";
    }

    if (weatherId >= 600 && weatherId < 700) {
        return weatherId === 611 || weatherId === 612 || weatherId === 613 ? "sleet" : "snow";
    }

    if (weatherId >= 700 && weatherId < 800) {
        return weatherId === 781 ? "wind" : "fog";
    }

    if (weatherId === 800) {
        return isNight ? "clear-night" : "clear-day";
    }

    if (weatherId === 801 || weatherId === 802) {
        return isNight ? "partly-cloudy-night" : "partly-cloudy-day";
    }

    if (weatherId === 803 || weatherId === 804) {
        return "cloudy";
    }

    return isNight ? "clear-night" : "clear-day";
}

function getWeatherIconData(weatherCode) {
    return weatherIcons[weatherCode] || null;
}

function createWeatherCard() {
    if (!currentWeatherData) {
        return;
    }

    
    const currentConditions = currentWeatherData.currentConditions;

    if (!weatherCard || !currentConditions) {
        return;
    }

    const weatherIconData = getWeatherIconData(currentConditions.icon);

    if (weatherIconData) {
        currentWeatherIcon = weatherIconData.file;
        currentWeatherDescription = weatherIconData.name;
    } else {
        currentWeatherIcon = null;
        currentWeatherDescription = currentConditions.conditions || "Unknown";
    }

    weatherCard.innerHTML = `
        ${currentWeatherIcon ? `<img src="${currentWeatherIcon}" alt="${currentWeatherDescription}" class="weather-icon">` : ""}
        <h1>${currentWeatherData.timezone}</h1>
        <h1 class="temp">${Math.round(currentConditions.temp)}&deg;C</h1>
        <h2 class="city">${currentConditions.conditions}</h2>
        <div class="details">
            <div class="col">
                <p class="humidity">${Math.round(currentConditions.humidity)}%</p>
                <p>Humidity</p>
            </div>
            <div class="col">
                <p class="wind">${Math.round(currentConditions.windspeed)} km/h</p>
                <p>Wind Speed</p>
            </div>
        </div>
    `;
    
}

function getUserLocation() {
    if (!navigator.geolocation) {
        fetchWeatherData("New York");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            const location = `${latitude},${longitude}`;

            fetchWeatherData(location);
        },
        () => {
            fetchWeatherData("New York");
        }
    );
}

getUserLocation();
