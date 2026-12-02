import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout.tsx";
import { fetchSingleCountryOnline, OnlineCountry } from "../services/onlineData";
import {
  getCustomCountriesLocal,
  saveCustomCountriesLocal,
} from "../services/localStore";

interface State {
  name: string;
  population: string | number;
}

interface Form {
  name: string;
  code: string;
  population: string | number;
  flag: string;
  region: string;
  capital: string;
  states: State[];
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [savedCountries, setSavedCountries] = useState<OnlineCountry[]>(() =>
    getCustomCountriesLocal()
  );
  const [quickCountry, setQuickCountry] = useState("");
  const [addingOnline, setAddingOnline] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [region, setRegion] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingCountry, setEditingCountry] = useState<OnlineCountry | null>(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState<Form>({
    name: "",
    code: "",
    population: "",
    flag: "",
    region: "",
    capital: "",
    states: [],
  });
  const [newState, setNewState] = useState<State>({ name: "", population: "" });

  const refreshSavedOnline = async (list: OnlineCountry[]) => {
    if (list.length === 0) return;
    setRefreshing(true);
    try {
      const updated = await Promise.all(
        list.map(async (c) => {
          if (c.isCustom) return c;
          try {
            const fresh = await fetchSingleCountryOnline(c.name);
            return { ...fresh, id: c.id };
          } catch {
            return c;
          }
        })
      );
      setSavedCountries(updated);
      saveCustomCountriesLocal(updated);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const existing: OnlineCountry[] = getCustomCountriesLocal();
    setSavedCountries(existing);
    if (existing.length > 0) {
      refreshSavedOnline(existing);
    }
  }, []);

  const handleQuickAddOnline = async () => {
    const query = quickCountry.trim();
    if (!query) {
      setError("Please enter a country name (e.g. India, USA, Japan)");
      return;
    }
    setError("");
    setAddingOnline(true);
    try {
      const fetched = await fetchSingleCountryOnline(query);
      const alreadyExists = savedCountries.some(
        (c) => c.code.toUpperCase() === fetched.code.toUpperCase()
      );
      const next = alreadyExists
        ? savedCountries.map((c) =>
            c.code.toUpperCase() === fetched.code.toUpperCase()
              ? { ...fetched, id: c.id }
              : c
          )
        : [{ ...fetched, id: Date.now() }, ...savedCountries];

      setSavedCountries(next);
      saveCustomCountriesLocal(next);
      setQuickCountry("");
    } catch (err: any) {
      setError(err?.message || `Could not find "${query}" online.`);
    } finally {
      setAddingOnline(false);
    }
  };

  const regionsList = useMemo(() => {
    const set = new Set<string>();
    savedCountries.forEach((c) => {
      if (c.region) set.add(c.region);
    });
    return Array.from(set).sort();
  }, [savedCountries]);

  const countries = useMemo(() => {
    return savedCountries.filter((c) => {
      const matchesRegion = !region || c.region.toLowerCase().includes(region.toLowerCase());
      const matchesSearch =
        !search ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.capital.toLowerCase().includes(search.toLowerCase());
      return matchesRegion && matchesSearch;
    });
  }, [savedCountries, region, search]);

  const openAdd = () => {
    setEditingCountry(null);
    setForm({
      name: "",
      code: "",
      population: "",
      flag: "",
      region: "",
      capital: "",
      states: [],
    });
    setNewState({ name: "", population: "" });
    setError("");
    setShowForm(true);
  };

  const openEdit = (e: React.MouseEvent, c: OnlineCountry) => {
    e.stopPropagation();
    setEditingCountry(c);
    setForm({
      name: c.name,
      code: c.code,
      population: c.population,
      flag: c.flag,
      region: c.region,
      capital: c.capital,
      states: c.states || [],
    });
    setNewState({ name: "", population: "" });
    setError("");
    setShowForm(true);
  };

  const handleDeleteCountry = (e: React.MouseEvent, country: OnlineCountry) => {
    e.stopPropagation();
    if (!window.confirm(`Delete ${country.name}?`)) return;
    const next = savedCountries.filter((c) => c.id !== country.id);
    setSavedCountries(next);
    saveCustomCountriesLocal(next);
  };

  const addState = () => {
    if (!newState.name || !newState.population) {
      alert("Please enter state name and population");
      return;
    }
    const stateData = {
      name: newState.name,
      population: Number(newState.population),
    };
    setForm({
      ...form,
      states: [...form.states, stateData],
    });
    setNewState({ name: "", population: "" });
  };

  const removeState = (index: number) => {
    setForm({
      ...form,
      states: form.states.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = () => {
    setError("");
    if (!form.name || !form.code || !form.population || !form.region || !form.capital) {
      setError("All country fields are required");
      return;
    }

    const codeUpper = form.code.trim().toUpperCase();
    const savedCountry: OnlineCountry = {
      id: editingCountry ? editingCountry.id : Date.now(),
      name: form.name.trim(),
      code: codeUpper,
      iso3: editingCountry?.iso3 || codeUpper,
      population: Number(form.population),
      populationYear: editingCountry?.populationYear,
      populationHistory: editingCountry?.populationHistory,
      flag:
        form.flag.trim() ||
        `https://flagcdn.com/w160/${codeUpper.slice(0, 2).toLowerCase()}.png`,
      region: form.region.trim(),
      capital: form.capital.trim(),
      latitude: editingCountry?.latitude,
      longitude: editingCountry?.longitude,
      statesCount: form.states.length || editingCountry?.statesCount,
      states: form.states.map((s) => ({
        name: s.name,
        population: Number(s.population),
      })),
      isCustom: true,
    };

    const next = editingCountry
      ? savedCountries.map((c) => (c.id === editingCountry.id ? savedCountry : c))
      : [savedCountry, ...savedCountries];

    setSavedCountries(next);
    saveCustomCountriesLocal(next);
    setShowForm(false);
  };

  return (
    <Layout search={search} setSearch={setSearch} bgVariant="worldmap">
      <div className="ds-container">
        <div className="dashboard-header">
          <h2>
            World Population ({countries.length}){" "}
            {refreshing && <span style={{ fontSize: "13px", opacity: 0.75 }}>• Updating live...</span>}
          </h2>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {savedCountries.length > 0 && (
              <button
                type="button"
                className="btn-add-country"
                onClick={() => refreshSavedOnline(savedCountries)}
                disabled={refreshing}
              >
                {refreshing ? "Refreshing..." : "🔄 Refresh Live Data"}
              </button>
            )}
            <button type="button" className="btn-add-country" onClick={openAdd}>
              + Custom Add
            </button>
          </div>
        </div>

        {/* Fast Online Country Adder */}
        <div
          className="weather-input-section"
          style={{ marginBottom: "18px", padding: "16px 20px", borderRadius: "14px" }}
        >
          <h3 style={{ marginTop: 0, marginBottom: "10px" }}>
            🌐 Add Country (Fetches Live Population, History &amp; States)
          </h3>
          <div className="weather-upt" style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <input
              type="text"
              value={quickCountry}
              onChange={(e) => setQuickCountry(e.target.value)}
              placeholder="Enter country name (e.g. India, United States, Japan)..."
              onKeyDown={(e) => e.key === "Enter" && handleQuickAddOnline()}
              style={{ flex: 1, minWidth: "220px" }}
            />
            <button
              type="button"
              className="btn-add-country"
              onClick={handleQuickAddOnline}
              disabled={addingOnline}
            >
              {addingOnline ? "Fetching Online..." : "+ Add Country"}
            </button>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        {savedCountries.length > 0 && (
          <div className="filter">
            <select value={region} onChange={(e) => setRegion(e.target.value)}>
              <option value="">All Regions ({regionsList.length})</option>
              {regionsList.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        )}

        {showForm && (
          <div className="modal-overlay">
            <div className="modal">
              <h3>{editingCountry ? "Edit Country" : "Add Custom Country"}</h3>
              {error && <div className="modal-error">{error}</div>}

              <div className="form-section">
                <h4>Country Details</h4>
                {(["name", "code", "population", "flag", "region", "capital"] as const).map(
                  (field) => (
                    <input
                      key={field}
                      className="form-input"
                      placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                      value={form[field]}
                      onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                    />
                  )
                )}
              </div>

              <div className="form-section">
                <h4>State/Region Population Details</h4>
                <div className="state-input-group">
                  <input
                    className="form-input state-name-input"
                    placeholder="State Name"
                    value={newState.name}
                    onChange={(e) => setNewState({ ...newState, name: e.target.value })}
                  />
                  <input
                    className="form-input state-population-input"
                    placeholder="Population"
                    type="number"
                    value={newState.population}
                    onChange={(e) => setNewState({ ...newState, population: e.target.value })}
                  />
                  <button type="button" className="btn-add-state" onClick={addState}>
                    Add State
                  </button>
                </div>

                {form.states.length > 0 && (
                  <div className="states-list">
                    <p className="states-label">States Added ({form.states.length})</p>
                    {form.states.map((state, index) => (
                      <div className="state-item" key={index}>
                        <span>
                          {state.name} - {Number(state.population).toLocaleString()}
                        </span>
                        <button
                          type="button"
                          className="btn-remove-state"
                          onClick={() => removeState(index)}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="modal-buttons">
                <button type="button" className="btn-save" onClick={handleSubmit}>
                  Save
                </button>
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => {
                    setShowForm(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {countries.length === 0 ? (
          <div
            className="weather-input-section"
            style={{ textAlign: "center", padding: "36px 20px", borderRadius: "16px" }}
          >
            <h3>No Countries Added Yet</h3>
            <p style={{ opacity: 0.8 }}>
              Enter a country name above and click <strong>+ Add Country</strong> to fetch its
              live population, population history, and total states online.
            </p>
          </div>
        ) : (
          <div className="country-grid">
            {countries.map((c) => (
              <div
                className="country-card"
                key={c.id}
                onClick={() => navigate(`/country/${c.id}`, { state: c })}
              >
                <img src={c.flag} alt={c.name} />
                <div className="country-info">
                  <h3>{c.name}</h3>
                  <p>
                    <strong>Population:</strong> {Number(c.population).toLocaleString()}
                    {c.populationYear ? ` (${c.populationYear})` : ""}
                  </p>
                  <p>
                    <strong>Region:</strong> {c.region}
                  </p>
                  <p>
                    <strong>Capital:</strong> {c.capital}
                  </p>
                  <p className="states-count">
                    <strong>Total States:</strong>{" "}
                    {c.statesCount ?? c.states?.length ?? 0}
                  </p>
                  {c.populationHistory && c.populationHistory.length > 1 && (
                    <p style={{ fontSize: "12px", opacity: 0.8 }}>
                      <strong>History:</strong> {c.populationHistory[0].year}–
                      {c.populationHistory[c.populationHistory.length - 1].year} (
                      {c.populationHistory.length} yrs)
                    </p>
                  )}
                  <div className="country-card-buttons">
                    <button type="button" className="kbtn" onClick={(e) => openEdit(e, c)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="kbtn"
                      onClick={(e) => handleDeleteCountry(e, c)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;
