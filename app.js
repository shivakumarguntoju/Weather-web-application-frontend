// --- Particle Animation (optional) ---
function createParticles() {
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.width = particle.style.height = Math.random() * 6 + 2 + 'px';
            particle.style.animationDelay = Math.random() * 15 + 's';
            particle.style.animationDuration = (Math.random() * 10 + 15) + 's';
            document.body.appendChild(particle);
            setTimeout(() => particle.remove(), 25000);
        }, i * 1000);
    }
}
createParticles();
setInterval(createParticles, 15000);

// --- API Config (from config.js, via <script src="config.js"></script>) ---
const API_KEY = API_Weather_KEY;
const BASE_URL = BASE_Weather_URL;

// --- Elements ---
const form = document.getElementById('weather-form');
const locationInput = document.getElementById('location-input');
const resultDiv = document.getElementById('weather-result');
const errorDiv = document.getElementById('error-message');
const cityElement = document.getElementById('city');
const tempElement = document.getElementById('temp');
const descElement = document.getElementById('desc');
const feelsLikeElement = document.getElementById('feels-like-val');
const humidityElement = document.getElementById('humidity-val');
const windElement = document.getElementById('wind-val');
const visibilityElement = document.getElementById('visibility-val');
const pressureElement = document.getElementById('pressure-val');
const weatherIcon = document.getElementById('weather-icon');
const buttonText = document.getElementById('button-text');
const detectLocationBtn = document.getElementById('detect-location-btn');
const currentDateElement = document.getElementById('current-date');
const currentTimeElement = document.getElementById('current-time');

// --- Date and Time Functions ---
function updateDateTime() {
    const now = new Date();
    // Format: Thursday, 7 August 2025
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateElement.textContent = now.toLocaleDateString(undefined, options);
    // Format: 13:09
    currentTimeElement.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
setInterval(updateDateTime, 1000); // Keep updating every second

// --- Weather Functions ---
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const location = locationInput.value.trim();
    if (!location) {
        showError('Please enter a location.');
        return;
    }
    fetchWeather(location);
});

detectLocationBtn.addEventListener('click', detectLocation);

function fetchWeather(location) {
    hideError();
    resultDiv.classList.add('hidden');
    buttonText.innerHTML = 'Loading...';
    const url = `${BASE_URL}?q=${encodeURIComponent(location)}&appid=${API_KEY}&units=metric`;
    fetch(url)
        .then(handleFetchResponse)
        .then(updateWeatherUI)
        .catch(error => {
            buttonText.textContent = 'Get Weather';
            showError(error.message);
        });
}

function fetchWeatherByCoords(lat, lon) {
    hideError();
    resultDiv.classList.add('hidden');
    buttonText.innerHTML = 'Loading...';
    const url = `${BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    fetch(url)
        .then(handleFetchResponse)
        .then(updateWeatherUI)
        .catch(error => {
            buttonText.textContent = 'Get Weather';
            showError(error.message);
        });
}

function handleFetchResponse(response) {
    if (!response.ok) {
        if (response.status === 404) throw new Error('Location not found.');
        if (response.status === 401) throw new Error('Invalid API key.');
        throw new Error('Unable to fetch weather. Try again later.');
    }
    return response.json();
}

function updateWeatherUI(data) {
    buttonText.textContent = 'Get Weather';

    cityElement.textContent = `${data.name}, ${data.sys.country}`;
    tempElement.textContent = `${Math.round(data.main.temp)}`;
    descElement.textContent = capitalizeFirstLetter(data.weather[0].description);
    feelsLikeElement.textContent = `${Math.round(data.main.feels_like)}`;
    humidityElement.textContent = `${data.main.humidity}`;
    windElement.textContent = `${data.wind.speed}`;
    visibilityElement.textContent = `${(data.visibility / 1000).toFixed(1)}`;
    pressureElement.textContent = `${data.main.pressure}`;
    weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    weatherIcon.alt = data.weather[0].main;

    resultDiv.classList.remove('hidden');
    updateDateTime(); // Show current time right away as well
}

function detectLocation() {
    hideError();
    resultDiv.classList.add('hidden');
    buttonText.innerHTML = 'Detecting...';

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            pos => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
            () => {
                buttonText.textContent = 'Get Weather';
                showError('Location access denied. Please enter it manually.');
            },
            { timeout: 10000 }
        );
    } else {
        buttonText.textContent = 'Get Weather';
        showError('Geolocation not supported. Please enter location manually.');
    }
}

function showError(msg) {
    errorDiv.textContent = msg;
    errorDiv.classList.remove('hidden');
}

function hideError() {
    errorDiv.textContent = '';
    errorDiv.classList.add('hidden');
}

function capitalizeFirstLetter(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}
