// Create floating particles
function createParticles() {
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.width = Math.random() * 6 + 2 + 'px';
            particle.style.height = particle.style.width;
            particle.style.animationDelay = Math.random() * 15 + 's';
            particle.style.animationDuration = (Math.random() * 10 + 15) + 's';
            document.body.appendChild(particle);

            setTimeout(() => {
                particle.remove();
            }, 25000);
        }, i * 1000);
    }
}

// Start creating particles
createParticles();
setInterval(createParticles, 15000);

// Weather API code
const API_KEY = "c06155bc68eeb2b76b6fa2e8217bb121";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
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

form.addEventListener('submit', function(event) {
    event.preventDefault();
    const location = locationInput.value.trim();
    if (location.length === 0) {
        showError('Please enter a location.');
        return;
    }
    fetchWeather(location);
});

// Function to fetch weather data
function fetchWeather(location) {
    hideError();
    resultDiv.classList.add('hidden');

    // Show loading state
    buttonText.innerHTML = 'Loading... <span class="loading"></span>';

    const url = `${BASE_URL}?q=${encodeURIComponent(location)}&appid=${API_KEY}&units=metric`;

    fetch(url)
        .then(response => {
            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error('Location not found.');
                } else if (response.status === 401) {
                    throw new Error('Invalid API key.');
                } else {
                    throw new Error('Unable to fetch weather. Try again later.');
                }
            }
            return response.json();
        })
        .then(data => {
            // Reset button
            buttonText.textContent = 'Get Weather';

            cityElement.textContent = `${data.name}, ${data.sys.country}`;
            tempElement.textContent = `${Math.round(data.main.temp)}`;
            descElement.textContent = `${capitalizeFirstLetter(data.weather[0].description)}`;
            feelsLikeElement.textContent = `${Math.round(data.main.feels_like)}`;
            humidityElement.textContent = `${data.main.humidity}`;
            windElement.textContent = `${data.wind.speed}`;
            visibilityElement.textContent = `${data.visibility / 1000}`;
            pressureElement.textContent = `${data.main.pressure}`;

            weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
            weatherIcon.alt = data.weather[0].main;

            resultDiv.classList.remove('hidden');
        })
        .catch(error => {
            buttonText.textContent = 'Get Weather';
            showError(error.message);
        });
}

// Function to show error message
function showError(message) {
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

// Function to hide error message
function hideError() {
    errorDiv.textContent = '';
    errorDiv.classList.add('hidden');
}

// Function to capitalize the first letter of a string
function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

// Add input animation
locationInput.addEventListener('focus', function() {
    this.parentElement.style.transform = 'scale(1.02)';
});

locationInput.addEventListener('blur', function() {
    this.parentElement.style.transform = 'scale(1)';
});

// Auto-detect user's location
function detectLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const { latitude, longitude } = position.coords;
                fetchWeatherByCoords(latitude, longitude);
            },
            error => {
                showError('Unable to retrieve your location. Please enter a location manually.');
            }
        );
    } else {
        showError('Geolocation is not supported by this browser. Please enter a location manually.');
    }
}

// Function to fetch weather data by coordinates
function fetchWeatherByCoords(lat, lon) {
    hideError();
    resultDiv.classList.add('hidden');

    // Show loading state
    buttonText.innerHTML = 'Loading... <span class="loading"></span>';

    const url = `${BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

    fetch(url)
        .then(response => {
            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error('Location not found.');
                } else if (response.status === 401) {
                    throw new Error('Invalid API key.');
                } else {
                    throw new Error('Unable to fetch weather. Try again later.');
                }
            }
            return response.json();
        })
        .then(data => {
            // Reset button
            buttonText.textContent = 'Get Weather';

            cityElement.textContent = `${data.name}, ${data.sys.country}`;
            tempElement.textContent = `${Math.round(data.main.temp)}`;
            descElement.textContent = `${capitalizeFirstLetter(data.weather[0].description)}`;
            feelsLikeElement.textContent = `${Math.round(data.main.feels_like)}`;
            humidityElement.textContent = `${data.main.humidity}`;
            windElement.textContent = `${data.wind.speed}`;
            visibilityElement.textContent = `${data.visibility / 1000}`;
            pressureElement.textContent = `${data.main.pressure}`;

            weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
            weatherIcon.alt = data.weather[0].main;

            resultDiv.classList.remove('hidden');
        })
        .catch(error => {
            buttonText.textContent = 'Get Weather';
            showError(error.message);
        });
}

// Call detectLocation when the page loads
window.onload = function() {
    // Add event listener for the auto-detect location button
    const detectLocationBtn = document.getElementById('detect-location-btn');
    detectLocationBtn.addEventListener('click', detectLocation);
};
