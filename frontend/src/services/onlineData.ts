import axios from "axios";

export interface PopulationHistoryPoint {
  year: string;
  population: number;
}

export interface OnlineCountry {
  id: number;
  name: string;
  code: string;
  iso3: string;
  population: number;
  populationYear?: string;
  populationHistory?: PopulationHistoryPoint[];
  flag: string;
  region: string;
  capital: string;
  latitude?: number;
  longitude?: number;
  statesCount?: number;
  states?: Array<{ name: string; population: number }>;
  isCustom?: boolean;
}

export interface OnlineWeatherItem {
  id: number;
  name: string;
  code?: string;
  temp: number;
  condition: string;
  humidity?: number;
  windSpeed?: number;
  description?: string;
  latitude?: number;
  longitude?: number;
  isLiveOnline?: boolean;
}

const COUNTRIES_CACHE_KEY = "online_countries_cache_v1";
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

const mapWmoCode = (code: number): { condition: string; description: string } => {
  if (code === 0) return { condition: "Clear", description: "Clear sky" };
  if (code >= 1 && code <= 3) return { condition: "Clouds", description: "Partly cloudy" };
  if (code === 45 || code === 48) return { condition: "Clouds", description: "Foggy" };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { condition: "Rain", description: "Rain showers" };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { condition: "Snow", description: "Snowfall" };
  }
  if (code >= 95) return { condition: "Thunderstorm", description: "Thunderstorm" };
  return { condition: "Clear", description: "Fair weather" };
};

export const fetchAllCountriesOnline = async (forceRefresh = false): Promise<OnlineCountry[]> => {
  if (!forceRefresh) {
    try {
      const cachedRaw = localStorage.getItem(COUNTRIES_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (Date.now() - cached.timestamp < CACHE_TTL_MS && Array.isArray(cached.data)) {
          return cached.data;
        }
      }
    } catch {
      // ignore cache errors
    }
  }

  const [metaRes, popRes] = await Promise.all([
    axios.get("https://api.worldbank.org/v2/country?format=json&per_page=300"),
    axios.get("https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&per_page=300&mrv=1"),
  ]);

  const metaList: any[] = Array.isArray(metaRes.data?.[1]) ? metaRes.data[1] : [];
  const popList: any[] = Array.isArray(popRes.data?.[1]) ? popRes.data[1] : [];

  const popMap = new Map<string, { value: number; year: string }>();
  for (const item of popList) {
    if (item?.countryiso3code && typeof item.value === "number") {
      popMap.set(item.countryiso3code, { value: item.value, year: item.date || "" });
    }
  }

  const countries: OnlineCountry[] = metaList
    .filter((c) => c?.region?.id && c.region.id !== "AGG" && c.iso2Code)
    .map((c, idx) => {
      const popInfo = popMap.get(c.id);
      const lat = c.latitude ? Number(c.latitude) : undefined;
      const lon = c.longitude ? Number(c.longitude) : undefined;

      return {
        id: idx + 1,
        name: c.name,
        code: c.iso2Code,
        iso3: c.id,
        population: popInfo?.value ?? 0,
        populationYear: popInfo?.year,
        flag: `https://flagcdn.com/w160/${String(c.iso2Code).toLowerCase()}.png`,
        region: c.region?.value || "Other",
        capital: c.capitalCity || "N/A",
        latitude: Number.isFinite(lat) ? lat : undefined,
        longitude: Number.isFinite(lon) ? lon : undefined,
      };
    })
    .sort((a, b) => b.population - a.population);

  try {
    localStorage.setItem(
      COUNTRIES_CACHE_KEY,
      JSON.stringify({ timestamp: Date.now(), data: countries })
    );
  } catch {
    // ignore storage quota errors
  }

  return countries;
};

export const fetchCountryStatesOnline = async (
  countryName: string
): Promise<Array<{ name: string; population: number }>> => {
  // Clean World Bank country names like "Egypt, Arab Rep." -> "Egypt"
  const cleanName = countryName.split(",")[0].trim();

  try {
    const cityRes = await axios.post(
      "https://countriesnow.space/api/v0.1/countries/population/cities/filter",
      {
        limit: 12,
        order: "dsc",
        orderBy: "population",
        country: cleanName,
      }
    );

    const cityData: any[] = cityRes.data?.data || [];
    if (Array.isArray(cityData) && cityData.length > 0) {
      return cityData
        .map((item) => {
          const latest = Array.isArray(item.populationCounts)
            ? item.populationCounts[0]
            : null;
          const popVal = Number(latest?.value || 0);
          return {
            name: item.city,
            population: Number.isFinite(popVal) ? popVal : 0,
          };
        })
        .filter((s) => s.population > 0);
    }
  } catch {
    // fallback to states list below
  }

  try {
    const statesRes = await axios.post(
      "https://countriesnow.space/api/v0.1/countries/states",
      { country: cleanName }
    );
    const statesData: any[] = statesRes.data?.data?.states || [];
    if (Array.isArray(statesData) && statesData.length > 0) {
      return statesData.slice(0, 15).map((s) => ({
        name: s.name,
        population: 0,
      }));
    }
  } catch {
    // ignore
  }

  return [];
};

export const fetchCountryPopulationHistory = async (
  iso3: string
): Promise<PopulationHistoryPoint[]> => {
  try {
    const res = await axios.get(
      `https://api.worldbank.org/v2/country/${encodeURIComponent(iso3)}/indicator/SP.POP.TOTL`,
      { params: { format: "json", per_page: 12 } }
    );
    const list: any[] = Array.isArray(res.data?.[1]) ? res.data[1] : [];
    return list
      .filter((item) => item?.date && typeof item?.value === "number")
      .map((item) => ({
        year: String(item.date),
        population: Number(item.value),
      }))
      .sort((a, b) => Number(a.year) - Number(b.year));
  } catch {
    return [];
  }
};

const COUNTRY_ALIASES: Record<string, string> = {
  usa: "United States",
  us: "United States",
  uk: "United Kingdom",
  uae: "United Arab Emirates",
  russia: "Russian Federation",
  "south korea": "Korea, Rep.",
  "north korea": "Korea, Dem. People's Rep.",
  egypt: "Egypt, Arab Rep.",
  iran: "Iran, Islamic Rep.",
  venezuela: "Venezuela, RB",
  turkey: "Turkiye",
};

export const fetchCountryStateCountOnline = async (countryName: string): Promise<number> => {
  const cleanName = countryName.split(",")[0].trim();
  try {
    const res = await axios.post("https://countriesnow.space/api/v0.1/countries/states", {
      country: cleanName,
    });
    const list: any[] = res.data?.data?.states || [];
    return Array.isArray(list) ? list.length : 0;
  } catch {
    return 0;
  }
};

export const fetchSingleCountryOnline = async (
  queryName: string
): Promise<OnlineCountry> => {
  const all = await fetchAllCountriesOnline(false);
  const raw = queryName.trim().toLowerCase();
  const normalized = (COUNTRY_ALIASES[raw] || queryName.trim()).toLowerCase();

  const match =
    all.find((c) => c.name.toLowerCase() === normalized) ||
    all.find((c) => c.code.toLowerCase() === raw || c.iso3.toLowerCase() === raw) ||
    all.find((c) => c.name.toLowerCase().includes(normalized));

  if (!match) {
    throw new Error(`Country "${queryName}" not found online`);
  }

  const [history, states, totalStatesCount] = await Promise.all([
    fetchCountryPopulationHistory(match.iso3),
    fetchCountryStatesOnline(match.name),
    fetchCountryStateCountOnline(match.name),
  ]);

  const latestPoint = history.length > 0 ? history[history.length - 1] : null;

  return {
    ...match,
    population: latestPoint?.population ?? match.population,
    populationYear: latestPoint?.year ?? match.populationYear,
    populationHistory: history,
    states,
    statesCount: totalStatesCount || states.length,
  };
};

export const fetchBatchWeatherOnline = async (
  countries: OnlineCountry[]
): Promise<OnlineWeatherItem[]> => {
  const withCoords = countries.filter(
    (c) => typeof c.latitude === "number" && typeof c.longitude === "number"
  );
  if (withCoords.length === 0) return [];

  const results: OnlineWeatherItem[] = [];
  const chunkSize = 40;

  for (let i = 0; i < withCoords.length; i += chunkSize) {
    const chunk = withCoords.slice(i, i + chunkSize);
    const lats = chunk.map((c) => c.latitude).join(",");
    const lons = chunk.map((c) => c.longitude).join(",");

    const res = await axios.get("https://api.open-meteo.com/v1/forecast", {
      params: {
        latitude: lats,
        longitude: lons,
        current: "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code",
      },
    });

    const payload = Array.isArray(res.data) ? res.data : [res.data];

    chunk.forEach((country, idx) => {
      const entry = payload[idx];
      const current = entry?.current;
      if (!current) return;

      const mapped = mapWmoCode(Number(current.weather_code ?? 0));
      results.push({
        id: country.id,
        name: country.name,
        code: country.code,
        temp: Number(current.temperature_2m ?? 0),
        condition: mapped.condition,
        description: mapped.description,
        humidity: Number(current.relative_humidity_2m ?? 0),
        windSpeed: Number(current.wind_speed_10m ?? 0),
        latitude: country.latitude,
        longitude: country.longitude,
        isLiveOnline: true,
      });
    });
  }

  return results;
};
