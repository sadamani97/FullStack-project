import { useState, useEffect, FC, useMemo } from "react";
import { getWeather } from "../services/weather";
import Layout from "../components/Layout.tsx";
import {
  fetchAllCountriesOnline,
  fetchBatchWeatherOnline,
  OnlineWeatherItem,
} from "../services/onlineData";
import { getSavedWeatherLocal, saveWeatherLocal } from "../services/localStore";

interface WeatherData extends OnlineWeatherItem {
  createdAt?: string;
}

const Weather: FC = () => {
  const [country, setCountry] = useState("");
  const [savedWeather, setSavedWeather] = useState<WeatherData[]>([]);
  const [liveWorldWeather, setLiveWorldWeather] = useState<WeatherData[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingLive, setLoadingLive] = useState(true);
  const [liveScene, setLiveScene] = useState<string>("");
  const [visibleCount, setVisibleCount] = useState(12);

  const loadLiveWorldWeather = async () => {
    setLoadingLive(true);
    try {
      const allCountries = await fetchAllCountriesOnline(false);
      const batch = await fetchBatchWeatherOnline(allCountries);
      setLiveWorldWeather(batch);
    } catch (error) {
      console.error("Error fetching live world weather:", error);
    } finally {
      setLoadingLive(false);
    }
  };

  useEffect(() => {
    setSavedWeather(getSavedWeatherLocal());
    loadLiveWorldWeather();
  }, []);

  const handleAdd = async () => {
    if (!country.trim()) {
      alert("Please enter a country name");
      return;
    }
    setLoading(true);
    try {
      const weatherData = await getWeather(country.trim());
      const newData: WeatherData = {
        id: Date.now(),
        name: weatherData.name || country.trim(),
        temp: weatherData.main.temp,
        condition: weatherData.weather[0].main,
        humidity: weatherData.main.humidity,
        windSpeed: weatherData.wind.speed,
        description: weatherData.weather[0].description,
        latitude: weatherData.coord.lat,
        longitude: weatherData.coord.lon,
        createdAt: new Date().toISOString(),
      };

      const updated = [newData, ...savedWeather];
      setSavedWeather(updated);
      saveWeatherLocal(updated);
      setLiveScene(newData.condition);
      setCountry("");
    } catch (error) {
      alert("Invalid country/city name. Please try again.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: number) => {
    if (!window.confirm("Are you sure you want to delete this weather entry?")) return;
    const updated = savedWeather.filter((c) => c.id !== id);
    setSavedWeather(updated);
    saveWeatherLocal(updated);
  };

  const handleUpdate = async (id: number) => {
    const newName = prompt("Enter new country/city name:");
    if (!newName) return;

    setLoading(true);
    try {
      const weatherData = await getWeather(newName);
      const updated = savedWeather.map((c) =>
        c.id === id
          ? {
              ...c,
              name: weatherData.name || newName,
              temp: weatherData.main.temp,
              condition: weatherData.weather[0].main,
              humidity: weatherData.main.humidity,
              windSpeed: weatherData.wind.speed,
              description: weatherData.weather[0].description,
              latitude: weatherData.coord.lat,
              longitude: weatherData.coord.lon,
              createdAt: new Date().toISOString(),
            }
          : c
      );
      setSavedWeather(updated);
      saveWeatherLocal(updated);
    } catch (error) {
      alert("Invalid country name");
    } finally {
      setLoading(false);
    }
  };

  const filteredSaved = useMemo(
    () => savedWeather.filter((c) => c.name.toLowerCase().includes(search.toLowerCase())),
    [savedWeather, search]
  );

  const filteredLive = useMemo(
    () => liveWorldWeather.filter((c) => c.name.toLowerCase().includes(search.toLowerCase())),
    [liveWorldWeather, search]
  );

  const activeCondition =
    liveScene ||
    filteredSaved[0]?.condition ||
    filteredLive[0]?.condition ||
    "Clear";

  return (
    <Layout search={search} setSearch={setSearch} bgVariant="weather" weatherCondition={activeCondition}>
      <div className="weather-page-container">
        <div className="weather-header-row">
          <h2>🌤️ Live World Weather</h2>
          <div className="weather-live-pills">
            {["Clear", "Clouds", "Rain", "Thunderstorm", "Snow"].map((mode) => (
              <button
                key={mode}
                type="button"
                className={`weather-pill-btn ${
                  activeCondition.toLowerCase().includes(mode.toLowerCase()) ? "active" : ""
                }`}
                onClick={() => setLiveScene(mode)}
              >
                {mode}
              </button>
            ))}
            <button
              type="button"
              className="weather-pill-btn"
              onClick={loadLiveWorldWeather}
            >
              🔄 Refresh Live
            </button>
          </div>
        </div>

        <div className="weather-input-section">
          <h3>Search &amp; Pin Weather for a Country / City</h3>
          <div className="weather-upt">
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Enter country or city name..."
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            />
            <button type="button" onClick={handleAdd} disabled={loading}>
              {loading ? "Loading..." : "Add"}
            </button>
          </div>
        </div>

        {filteredSaved.length > 0 && (
          <div className="weather-section">
            <h3>📍 Your Pinned Weather ({filteredSaved.length})</h3>
            <div className="weather-card-container">
              {filteredSaved.map((c) => (
                <div
                  className="weather-card"
                  key={c.id}
                  onClick={() => setLiveScene(c.condition)}
                  style={{ cursor: "pointer" }}
                >
                  <div className="weather-card-header">
                    <h4>{c.name}</h4>
                    <span className="temp-badge">{Math.round(c.temp)}°C</span>
                  </div>

                  <div className="weather-card-body">
                    <p className="condition">
                      <strong>☁️ Condition:</strong> {c.condition}
                    </p>
                    {c.description && (
                      <p className="description">
                        <strong>📝 Description:</strong> {c.description}
                      </p>
                    )}
                    {c.humidity !== undefined && (
                      <p>
                        <strong>💧 Humidity:</strong> {c.humidity}%
                      </p>
                    )}
                    {c.windSpeed !== undefined && (
                      <p>
                        <strong>💨 Wind:</strong> {c.windSpeed.toFixed(1)} m/s
                      </p>
                    )}
                    {c.latitude !== undefined && c.longitude !== undefined && (
                      <p>
                        <strong>🗺️ Location:</strong> {c.latitude.toFixed(2)},{" "}
                        {c.longitude.toFixed(2)}
                      </p>
                    )}
                    {c.createdAt && (
                      <p className="weather-date">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  <div className="weather-card-footer">
                    <button
                      type="button"
                      className="kbtn update-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdate(c.id);
                      }}
                      disabled={loading}
                    >
                      Update
                    </button>
                    <button
                      type="button"
                      className="kbtn delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(c.id);
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="weather-section" style={{ marginTop: "24px" }}>
          <h3>🌍 All Countries Live Weather ({filteredLive.length})</h3>
          {loadingLive ? (
            <p>Loading live weather for all countries online...</p>
          ) : (
            <>
              <div className="weather-card-container">
                {filteredLive.slice(0, visibleCount).map((c) => (
                  <div
                    className="weather-card"
                    key={c.id}
                    onClick={() => setLiveScene(c.condition)}
                    style={{ cursor: "pointer" }}
                    title="Click to preview this weather in 3D background"
                  >
                    <div className="weather-card-header">
                      <h4>{c.name}</h4>
                      <span className="temp-badge">{Math.round(c.temp)}°C</span>
                    </div>

                    <div className="weather-card-body">
                      <p className="condition">
                        <strong>☁️ Condition:</strong> {c.condition}
                      </p>
                      {c.description && (
                        <p className="description">
                          <strong>📝 Description:</strong> {c.description}
                        </p>
                      )}
                      {c.humidity !== undefined && (
                        <p>
                          <strong>💧 Humidity:</strong> {c.humidity}%
                        </p>
                      )}
                      {c.windSpeed !== undefined && (
                        <p>
                          <strong>💨 Wind:</strong> {c.windSpeed.toFixed(1)} km/h
                        </p>
                      )}
                      {c.latitude !== undefined && c.longitude !== undefined && (
                        <p>
                          <strong>🗺️ Coords:</strong> {c.latitude.toFixed(2)},{" "}
                          {c.longitude.toFixed(2)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {filteredLive.length > visibleCount && (
                <div style={{ textAlign: "center", marginTop: "18px" }}>
                  <button
                    type="button"
                    className="btn-add-country"
                    onClick={() => setVisibleCount((prev) => prev + 24)}
                  >
                    Show More Countries ({filteredLive.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Weather;
