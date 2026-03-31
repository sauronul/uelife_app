import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { Cell } from "recharts";
import Breakdown from "./Breakdown";
import { apiGet } from "./services/api";

function App() {
  const [data, setData] = useState([]);
  const [year, setYear] = useState(null);
  const [availableYears, setAvailableYears] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (year !== null) {
      fetchData(year);
    }
  }, [year]);

  const fetchData = async (selectedYear = null) => {
    let url = "http://127.0.0.1:8000/api/public/dashboard/elsi";
    if (selectedYear) {
      url += `?year=${selectedYear}`;
    }

    const result = await apiGet(
      `/api/public/dashboard/elsi${selectedYear ? `?year=${selectedYear}` : ""}`
    );
    
    setData(result.results);
    setAvailableYears(result.available_years);
    setYear(result.year);
  };

  const startRace = () => {
  if (!availableYears.length || isPlaying) return;

  setIsPlaying(true);

  // sortăm anii crescător, ca să fim siguri
  const sortedYears = [...availableYears].sort((a, b) => a - b);

  let index = 0;

  // pornim mereu de la cel mai mic an
  setYear(sortedYears[0]);

  const interval = setInterval(() => {
    index++;

    if (index >= sortedYears.length) {
      clearInterval(interval);
      setIsPlaying(false);
      return;
    }

    setYear(sortedYears[index]);
  }, 900); // 🔥 viteza mai mare (500ms)
};

  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      <div style={{ textAlign: "center", marginBottom: "25px" }}>
  <h1
    style={{
      fontSize: "24px",
      fontWeight: "800",
      margin: "0"
    }}
  >
    Indicele European al Standardului de Viață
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

      {availableYears.length > 0 && (
        <div style={{ marginBottom: "20px", display: "flex", gap: "10px", alignItems: "center" }}>
  <label>An: </label>

  <select
    value={year}
    onChange={(e) => setYear(Number(e.target.value))}
  >
    {availableYears.map((y) => (
      <option key={y} value={y}>
        {y}
      </option>
    ))}
  </select>

  <button
    onClick={startRace}
    disabled={isPlaying}
    style={{
      padding: "6px 12px",
      cursor: "pointer"
    }}
  >
    ▶ Rulează animația
  </button>
</div>
      )}

      <ResponsiveContainer width="100%" height={data.length * 20}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 20, right: 30, left: 60, bottom: 20 }}
          isAnimationActive={true}
          onClick={(state) => {
            if (state?.activeLabel) {
              setSelectedCountry(state.activeLabel);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
        >
          <XAxis type="number" />
          <YAxis
            dataKey="country"
            type="category"
            width={80}
            interval={0}
          />
          <Tooltip />
          <Bar
  dataKey="value"
  fill="#8884d8"
  label={{ position: "right" }}
  animationDuration={500}
  animationEasing="ease-in-out"
>
  {data.map((entry, index) => {
    const max = Math.max(...data.map(d => d.value));
    const min = Math.min(...data.map(d => d.value));
    const ratio = (entry.value - min) / (max - min || 1);

    const red = Math.floor(255 * (1 - ratio));
    const green = Math.floor(180 * ratio);
    const color = `rgb(${red}, ${green}, 80)`;

    return <Cell key={`cell-${index}`} fill={color} />;
  })}
</Bar>
        </BarChart>
      </ResponsiveContainer>
      {selectedCountry && (
  <Breakdown
    country={selectedCountry}
    year={year}
    onClose={() => setSelectedCountry(null)}
  />
)}
    </div>
  );
}

export default App;