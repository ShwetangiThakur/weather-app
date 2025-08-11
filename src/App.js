import React, { useState } from "react";
import "./App.css";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState("");

  const fetchWeather = async () => {
    if (!city) return;

    try {
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=fa125da913972d08289ed1fa618e282f&units=metric`
      );
      const weatherData = await weatherRes.json();

      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=fa125da913972d08289ed1fa618e282f&units=metric`
      );
      const forecastData = await forecastRes.json();

      if (weatherRes.ok && forecastRes.ok) {
        setWeather(weatherData);
        setForecast(forecastData.list);
        setError("");
      } else {
        setWeather(null);
        setForecast([]);
        setError(weatherData.message || forecastData.message || "Error fetching data");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch weather data.");
      setWeather(null);
      setForecast([]);
    }
  };

  return (
    <div className="app">
      <h1 className="app-title">🌤️ Weather Forecast</h1>
      <div className="search-bar">
        <input
          type="text"
          placeholder="Enter city name..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button onClick={fetchWeather}>Search</button>
      </div>

      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="current-weather">
          <h2>
            {weather.name}, {weather.sys.country}
          </h2>
          <div className="weather-main">
            <img
              src={`http://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt="Weather Icon"
            />
            <div>
              <h3>{weather.weather[0].description}</h3>
              <p>Temperature: {weather.main.temp}°C</p>
              <p>Humidity: {weather.main.humidity}%</p>
              <p>Wind: {weather.wind.speed} m/s</p>
            </div>
          </div>
        </div>
      )}

      {forecast.length > 0 && (
        <div className="forecast-container">
          <h2>5-Day Hourly Forecast</h2>
          {Object.entries(
            forecast.reduce((days, item) => {
              const date = item.dt_txt.split(" ")[0];
              if (!days[date]) days[date] = [];
              days[date].push(item);
              return days;
            }, {})
          ).map(([date, data]) => (
            <div className="forecast-day" key={date}>
              <h3>
                {new Date(date).toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
              </h3>
              <div className="forecast-hourly">
                {data.map((entry, idx) => (
                  <div className="forecast-card" key={idx}>
                    <p className="time">
                      {new Date(entry.dt_txt).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <img
                      src={`http://openweathermap.org/img/wn/${entry.weather[0].icon}@2x.png`}
                      alt="icon"
                    />
                    <p className="temp">{entry.main.temp}°C</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
