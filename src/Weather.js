import { useState } from "react";

const Weather = () => {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getWeather = async () => {
    if (!city.trim()) {
      setError("Please enter a city name.");
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null); 

    try {
      const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}`);
      const geoData = await geoRes.json();

      if (!geoData.length) {
        throw new Error("City not found.");
      }

      const { lat, lon } = geoData[0];
      
      const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
      const weatherData = await weatherRes.json();

      if (!weatherData.current_weather) {
        throw new Error("Weather data not available.");
      }

      setWeather(weatherData.current_weather);
    } catch (err) {
      console.error(err);
      setError(err.message || "Error fetching data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gray-100">
      <div className="bg-white p-6 rounded shadow-md w-full max-w-sm text-center">
        <h1 className="text-xl font-semibold mb-4">🌤️ Weather App</h1>

        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city"
          className="w-full p-2 mb-3 border border-gray-300 rounded"
        />

        <button
          onClick={getWeather}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 rounded mb-4"
        >
          {loading ? "Loading..." : "Get Weather"}
        </button>

        {error && <p className="text-red-500 mb-2">{error}</p>}

        {weather && (
          <div className="text-left text-sm bg-blue-50 p-4 rounded">
            <p><strong>🌡 Temperature:</strong> {weather.temperature}°C</p>
            <p><strong>💨 Wind Speed:</strong> {weather.windspeed} km/h</p>
            <p><strong>🧭 Wind Direction:</strong> {weather.winddirection}°</p>
            <p><strong>🕒 Time:</strong> {weather.time}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Weather;
