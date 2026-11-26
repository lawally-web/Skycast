# 🌤️ SKYCAST — Weather, at a Glance

A modern, responsive weather forecasting application built with HTML5, CSS3, and Vanilla JavaScript. Powered by the Open-Meteo API, SKYCAST delivers real-time weather information, hourly forecasts, and a seven-day weather outlook through a clean, intuitive dashboard.

## ✨ Features

- **Current Weather:** View current temperature, weather conditions, feels-like temperature, humidity, wind speed, and visibility.
- **Hourly Forecast:** Explore upcoming weather conditions and temperatures for the next 24 hours.
- **7-Day Forecast:** Stay informed with daily weather predictions, including maximum and minimum temperatures.
- **City Search:** Search for cities worldwide and select the correct location.
- **Geolocation:** Get weather updates based on your current location.
- **Temperature Conversion:** Switch seamlessly between Celsius and Fahrenheit.
- **Responsive Design:** Enjoy a consistent experience across desktop, tablet, and mobile devices.

## 🛠️ Built With

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- Open-Meteo Weather API
- Open-Meteo Geocoding API
- Lucide Icons
- GSAP (where implemented)

## 🚀 Getting Started

### Prerequisites

- A modern web browser.
- Visual Studio Code (recommended).
- Live Server extension or another local HTTP server.

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/lawally-web/Skycast.git
   ```

2. Navigate into the project directory:

   ```bash
   cd Skycast
   ```

3. Open the folder in Visual Studio Code.

4. Start the application using Live Server.

5. Open the generated local URL in your browser.

**Note:** SKYCAST uses JavaScript ES modules. Run it through a local HTTP server rather than opening `index.html` directly using the `file://` protocol.

## 📁 Project Structure

```text
skycast/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── app.js
│   ├── api.js
│   ├── weather.js
│   └── ui.js
└── assets/
    ├── images/
    └── icons/
```

### JavaScript Modules

| File | Responsibility |
|---|---|
| `app.js` | Application coordination and event handling |
| `api.js` | Weather and geocoding API requests |
| `weather.js` | Weather processing, formatting, and temperature conversion |
| `ui.js` | Dynamic dashboard rendering and interface updates |

## 🌍 Weather Data and API Integration

SKYCAST uses the free, non-commercial Open-Meteo API, which does not require an API key for this use case.

- [Open-Meteo Weather Forecast API](https://open-meteo.com/en/docs)
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)

Weather data includes current conditions, hourly forecasts, and seven-day predictions.

Temperature conversion is handled locally without requiring additional API requests.

## Screenshots

### Main Dashboard
![SKYCAST Main Dashboard](assets/images/skycast-dashboard.png)

### Weather Forecast
![SKYCAST 7-Day Forecast](assets/images/skycast-forecast.png)

## 🙌 Acknowledgements

- [Open-Meteo](https://open-meteo.com/) for providing weather and geocoding data.
- [Lucide](https://lucide.dev/) for icon resources.

## 📄 License

No license has been specified for this project.

---

**SKYCAST — Weather, at a glance.**