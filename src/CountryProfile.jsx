import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";
import { apiGet } from "./services/api";

function CountryProfile() {
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [data, setData] = useState([]);
  const [indicatorList, setIndicatorList] = useState(["ELSI"]);
  const [selectedIndicator, setSelectedIndicator] = useState("ELSI");
  const [selectedYearIndicators, setSelectedYearIndicators] = useState([]);
  const [selectedYear, setSelectedYear] = useState(null);
  const [ueAvg, setUeAvg] = useState({});

  // Fetch lista de tari
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/public/tari")
      .then(res => res.json())
      .then(json => {
        setCountries(json);
        const romaniaExists = json.find(c => c.cod_iso2 === "RO");
        if (romaniaExists) setSelectedCountry("RO");
      });
  }, []);

  // Fetch mediile UE
  useEffect(() => {
    apiGet("/api/public/elsi/ue_avg")
      .then(json => setUeAvg(json.results));
  }, []);

  // Fetch date țară selectată
  useEffect(() => {
  if (!selectedCountry) return;

  apiGet(`/api/public/elsi/country/full/${selectedCountry}`)
    .then(json => { 
      const results = json.results || [];
      setData(results);

      // Lista indicatorilor
      const indicators = new Set(["ELSI"]);
      results.forEach(y => {
        y.indicators.forEach(ind => indicators.add(ind.den_ind));
      });

      setIndicatorList(Array.from(indicators));
      setSelectedIndicator("ELSI");
      setSelectedYearIndicators([]);
      setSelectedYear(null);
    });
}, [selectedCountry]);

  // Click pe un an în grafic
  const handleYearClick = (year) => {
    const yearData = data.find(d => d.year === year);
    if (yearData) {
      setSelectedYearIndicators(yearData.indicators);
      setSelectedYear(year);
    }
  };

  // Calcul puncte forte / slabe pentru anul selectat
  const getStrengthsWeaknesses = (year) => {
    if (!data || !ueAvg || !year) return { strengths: [], weaknesses: [] };
    const yearData = data.find(d => d.year === year);
    if (!yearData) return { strengths: [], weaknesses: [] };

    const strengths = [];
    const weaknesses = [];

    yearData.indicators.forEach(ind => {
      const avgObj = ueAvg[year]?.[ind.cod_ind];
      if (!avgObj) return;

      const avg = avgObj.value;

      const targetArray = ind.raw_value >= avg ? strengths : weaknesses;
      targetArray.push({
        cod_ind: ind.cod_ind,
        den_ind: ind.den_ind,
        value: ind.raw_value,
        unit: ind.unit || "",
        ue: avg
      });
    });

    return { strengths, weaknesses };
  };

  const { strengths, weaknesses } = getStrengthsWeaknesses(selectedYear);

  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "25px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "800", margin: "0" }}>
          Profil de Țară
        </h1>
        <div
          style={{
            width: "200px",
            height: "3px",
            backgroundColor: "#8884d8",
            margin: "8px auto 0 auto",
            borderRadius: "2px"
          }}
        />
      </div>

      {/* Select Țară și Indicator */}
      <div style={{ marginBottom: "20px", display: "flex", gap: "15px", alignItems: "center" }}>
        <label>Țară: </label>
        <select value={selectedCountry || ""} onChange={(e) => setSelectedCountry(e.target.value)}>
          <option value="">-- Selectează --</option>
          {countries.map(c => <option key={c.cod_iso2} value={c.cod_iso2}>{c.nume}</option>)}
        </select>

        {data.length > 0 && (
          <>
            <label>Indicator: </label>
            <select value={selectedIndicator} onChange={(e) => setSelectedIndicator(e.target.value)}>
              {indicatorList.map(ind => <option key={ind} value={ind}>{ind}</option>)}
            </select>
          </>
        )}
      </div>

      {/* Grafic evoluție */}
      {data.length > 0 && (
        <ResponsiveContainer width="100%" height={400}>
          <LineChart
            data={data.map(d => ({
              year: d.year,
              value: selectedIndicator === "ELSI"
                ? d.elsi
                : d.indicators.find(i => i.den_ind === selectedIndicator)?.raw_value || null,
              unit: selectedIndicator === "ELSI"
                ? ""
                : d.indicators.find(i => i.den_ind === selectedIndicator)?.unit || ""
            }))}
            margin={{ top: 20, right: 30, left: 40, bottom: 20 }}
            onClick={(e) => { if (e?.activeLabel) handleYearClick(e.activeLabel); }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip formatter={(value, name, props) => {
              const unit = props.payload.unit || "";
              return [value?.toFixed(2) + (unit ? ` ${unit}` : ""), name];
            }} />
            <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
      )}

      {/* Tabel indicatori */}
      {selectedYearIndicators.length > 0 && (
        <div style={{ marginTop: "30px" }}>
          <h3>Indicatori pentru anul {selectedYear}</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f5f5f5" }}>
                <th style={{ border: "1px solid #ddd", padding: "8px" }}>Indicator</th>
                <th style={{ border: "1px solid #ddd", padding: "8px" }}>Valoare anuală</th>
                <th style={{ border: "1px solid #ddd", padding: "8px" }}>UM</th>
              </tr>
            </thead>
            <tbody>
              {selectedYearIndicators.map(ind => (
                <tr key={ind.cod_ind}>
                  <td style={{ border: "1px solid #ddd", padding: "8px" }}>{ind.den_ind}</td>
                  <td style={{ border: "1px solid #ddd", padding: "8px" }}>{ind.raw_value.toFixed(2)}</td>
                  <td style={{ border: "1px solid #ddd", padding: "8px" }}>{ind.unit || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Puncte forte / slabe */}
      {selectedYearIndicators.length > 0 && (
        <div style={{ marginTop: "30px" }}>
          <h3>Puncte forte / puncte slabe</h3>
          <div style={{ display: "flex", gap: "40px" }}>
            <div>
              <h4 style={{ color: "green" }}>Puncte forte</h4>
              <ul>
                {strengths.length > 0
                  ? strengths.map(s => (
                      <li key={s.cod_ind}>{s.den_ind}: {s.value.toFixed(2)} {s.unit && `(${s.unit})`} (UE: {s.ue.toFixed(2)})</li>
                    ))
                  : <li>Nu există puncte forte</li>}
              </ul>
            </div>
            <div>
              <h4 style={{ color: "red" }}>Puncte slabe</h4>
              <ul>
                {weaknesses.length > 0
                  ? weaknesses.map(w => (
                      <li key={w.cod_ind}>{w.den_ind}: {w.value.toFixed(2)} {w.unit && `(${w.unit})`} (UE: {w.ue.toFixed(2)})</li>
                    ))
                  : <li>Nu există puncte slabe</li>}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CountryProfile;