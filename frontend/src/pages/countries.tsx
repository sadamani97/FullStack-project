import { useLocation, useNavigate } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { FC, useEffect, useState } from "react";
import CinematicBackground from "../components/CinematicBackground.tsx";
import { useTheme } from "../context/ThemeContext.tsx";
import {
  fetchCountryPopulationHistory,
  fetchCountryStateCountOnline,
  fetchCountryStatesOnline,
  PopulationHistoryPoint,
} from "../services/onlineData";

interface State {
  name: string;
  population: number;
}

interface CountryState {
  id: number;
  name: string;
  iso3?: string;
  flag: string;
  population: number;
  populationYear?: string;
  populationHistory?: PopulationHistoryPoint[];
  region: string;
  capital: string;
  statesCount?: number;
  states?: State[];
}

const CountryDetails: FC = () => {
  const { state } = useLocation() as { state: CountryState | null };
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [statesList, setStatesList] = useState<State[]>(state?.states || []);
  const [statesCount, setStatesCount] = useState<number>(
    state?.statesCount ?? state?.states?.length ?? 0
  );
  const [history, setHistory] = useState<PopulationHistoryPoint[]>(
    state?.populationHistory || []
  );
  const [loadingStates, setLoadingStates] = useState(false);

  const COLORS = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#82CA9D",
    "#FFC658",
    "#FF7C7C",
    "#8884D8",
  ];

  useEffect(() => {
    if (!state) return;

    let cancelled = false;
    const loadMissing = async () => {
      setLoadingStates(true);
      try {
        const [fetchedStates, fetchedCount, fetchedHistory] = await Promise.all([
          state.states && state.states.length > 0
            ? Promise.resolve(state.states)
            : fetchCountryStatesOnline(state.name),
          state.statesCount
            ? Promise.resolve(state.statesCount)
            : fetchCountryStateCountOnline(state.name),
          state.populationHistory && state.populationHistory.length > 0
            ? Promise.resolve(state.populationHistory)
            : state.iso3
              ? fetchCountryPopulationHistory(state.iso3)
              : Promise.resolve([]),
        ]);

        if (!cancelled) {
          setStatesList(fetchedStates);
          setStatesCount(fetchedCount || fetchedStates.length);
          setHistory(fetchedHistory);
        }
      } finally {
        if (!cancelled) setLoadingStates(false);
      }
    };

    loadMissing();
    return () => {
      cancelled = true;
    };
  }, [state]);

  if (!state) {
    return (
      <div className="details-page-shell">
        <CinematicBackground variant="cinematic" />
        <div className="details-page">
          <button type="button" className="back-btn" onClick={() => navigate("/dashboard")}>
            ← Back to Countries
          </button>
          <h2>No Country Selected</h2>
        </div>
      </div>
    );
  }

  const numericStates = statesList.filter((s) => Number(s.population) > 0);

  return (
    <div className="details-page-shell">
      <CinematicBackground variant="cinematic" />
      <div className="details-page">
        <div className="details-top-actions">
          <button type="button" className="back-btn" onClick={() => navigate(-1)}>
            ← Back
          </button>
          <button type="button" className="theme-toggle-btn" onClick={toggleTheme}>
            {theme === "light" ? "🌙 Dark" : "☀️ Light"}
          </button>
        </div>

        <div className="details-container">
          <div className="flag-section">
            <img src={state.flag} alt={state.name} />
          </div>

          <div className="info-section">
            <h2>{state.name}</h2>
            <p>
              <strong>Current Population:</strong> {Number(state.population).toLocaleString()}
              {state.populationYear ? ` (${state.populationYear})` : ""}
            </p>
            <p>
              <strong>Region:</strong> {state.region}
            </p>
            <p>
              <strong>Capital:</strong> {state.capital}
            </p>
            <p>
              <strong>Total States / Provinces:</strong> {statesCount}
            </p>
          </div>

          {loadingStates && <p>Loading live population history &amp; states...</p>}

          {history.length > 1 && (
            <div className="chart-container" style={{ width: "100%", marginTop: "20px" }}>
              <h3>Population History ({history[0].year} – {history[history.length - 1].year})</h3>
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={history} margin={{ top: 10, right: 24, left: 20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="popHistFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.6} />
                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                    <XAxis dataKey="year" stroke={theme === "dark" ? "#cbd5e1" : "#334155"} />
                    <YAxis
                      tickFormatter={(v) => `${(Number(v) / 1_000_000).toFixed(0)}M`}
                      stroke={theme === "dark" ? "#cbd5e1" : "#334155"}
                    />
                    <Tooltip
                      formatter={(value: any) => Number(value).toLocaleString()}
                      contentStyle={{
                        backgroundColor: theme === "dark" ? "#0f172a" : "#ffffff",
                        color: theme === "dark" ? "#f8fafc" : "#0f172a",
                        borderRadius: "8px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="population"
                      stroke="#0ea5e9"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#popHistFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {numericStates.length > 0 && (
            <div className="chart-container">
              <h3>States / Major Cities Population Distribution</h3>
              <div className="chart-wrapper">
                <PieChart width={600} height={460}>
                  <Pie
                    data={numericStates}
                    dataKey="population"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    outerRadius={140}
                    label={{
                      position: "outside" as const,
                      fill: theme === "dark" ? "#e2e8f0" : "#333",
                      fontSize: 12,
                    }}
                    labelLine={true}
                  >
                    {numericStates.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => Number(value).toLocaleString()}
                    contentStyle={{
                      backgroundColor: theme === "dark" ? "#0f172a" : "#f9f9f9",
                      color: theme === "dark" ? "#f8fafc" : "#111827",
                      border: "1px solid #ccc",
                      borderRadius: "8px",
                      padding: "10px",
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    wrapperStyle={{
                      paddingTop: "20px",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </div>
            </div>
          )}

          {statesList.length > 0 && (
            <div className="states-list" style={{ width: "100%", marginTop: "16px" }}>
              <h3>States / Regions ({statesCount || statesList.length})</h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                  gap: "10px",
                }}
              >
                {statesList.map((s, idx) => (
                  <div className="state-item" key={idx}>
                    <span>
                      <strong>{s.name}</strong>
                      {Number(s.population) > 0
                        ? ` — ${Number(s.population).toLocaleString()}`
                        : ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CountryDetails;
