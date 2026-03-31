import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from "recharts";
import { apiGet } from "./services/api";

function CountryComparison() {

  const [countries, setCountries] = useState([]);
  const [country1, setCountry1] = useState(null);
  const [country2, setCountry2] = useState(null);

  const [data1, setData1] = useState([]);
  const [data2, setData2] = useState([]);

  const [indicatorList, setIndicatorList] = useState(["ELSI"]);
  const [selectedIndicator, setSelectedIndicator] = useState("ELSI");

  const [selectedYear, setSelectedYear] = useState(null);

  // fetch lista tari
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/public/tari")
      .then(res => res.json())
      .then(json => {
        setCountries(json);

        const ro = json.find(c => c.cod_iso2 === "RO");
        const de = json.find(c => c.cod_iso2 === "DE");

        if (ro) setCountry1("RO");
        if (de) setCountry2("DE");
      });
  }, []);

  // fetch tara 1
  useEffect(() => {
    if (!country1) return;

    apiGet(`/api/public/elsi/country/full/${country1}`)
        .then(json => {
        const results = json.results || [];
        setData1(results);

        const indicators = new Set(["ELSI"]);
        results.forEach(y => {
            y.indicators.forEach(i => indicators.add(i.den_ind));
      });

      setIndicatorList(Array.from(indicators));
    });
  }, [country1]);

// fetch tara 2
useEffect(() => {
  if (!country2) return;

  apiGet(`/api/public/elsi/country/full/${country2}`)
    .then(json => {
      setData2(json.results || []);
    });
}, [country2]);

  // combinare ani
  const years = [...new Set([
    ...data1.map(d => d.year),
    ...data2.map(d => d.year)
  ])].sort();

  // date pentru grafic
  const chartData = years.map(year => {

    const y1 = data1.find(d => d.year === year);
    const y2 = data2.find(d => d.year === year);

    const ind1 = y1?.indicators?.find(i => i.den_ind === selectedIndicator);
    const ind2 = y2?.indicators?.find(i => i.den_ind === selectedIndicator);

    return {
      year,

      [country1]:
        selectedIndicator === "ELSI"
          ? y1?.elsi
          : ind1?.raw_value ?? null,

      [country2]:
        selectedIndicator === "ELSI"
          ? y2?.elsi
          : ind2?.raw_value ?? null,

      [`${country1}_unit`]:
        selectedIndicator === "ELSI"
          ? ""
          : ind1?.unit ?? "",

      [`${country2}_unit`]:
        selectedIndicator === "ELSI"
          ? ""
          : ind2?.unit ?? ""
    };
  });

  // click pe an
  const handleYearClick = (year) => {
    setSelectedYear(year);
  };

  // radar data
  const radarData = (() => {

    if (!selectedYear) return [];

    const y1 = data1.find(d => d.year === selectedYear);
    const y2 = data2.find(d => d.year === selectedYear);

    if (!y1 || !y2) return [];

    return y1.indicators.map(ind => {

      const ind2 = y2.indicators.find(i => i.cod_ind === ind.cod_ind);

      return {
        indicator: ind.den_ind + (ind.unit ? ` (${ind.unit})` : ""),
        [country1]: ind.raw_value,
        [country2]: ind2?.raw_value ?? null
      };
    });

  })();

  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>

      {/* HEADER */}

      <div style={{ textAlign: "center", marginBottom: "25px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "800", margin: "0" }}>
          Comparare între Țări
        </h1>

        <div
          style={{
            width: "260px",
            height: "3px",
            backgroundColor: "#8884d8",
            margin: "8px auto 0 auto",
            borderRadius: "2px"
          }}
        />
      </div>

      {/* SELECTARE */}

      <div
        style={{
          display: "flex",
          gap: "20px",
          marginBottom: "25px",
          alignItems: "center"
        }}
      >

        <label>Țara 1:</label>

        <select
          value={country1 || ""}
          onChange={(e) => setCountry1(e.target.value)}
        >
          {countries.map(c => (
            <option key={c.cod_iso2} value={c.cod_iso2}>
              {c.nume}
            </option>
          ))}
        </select>

        <label>Țara 2:</label>

        <select
          value={country2 || ""}
          onChange={(e) => setCountry2(e.target.value)}
        >
          {countries.map(c => (
            <option key={c.cod_iso2} value={c.cod_iso2}>
              {c.nume}
            </option>
          ))}
        </select>

        <label>Indicator:</label>

        <select
          value={selectedIndicator}
          onChange={(e) => setSelectedIndicator(e.target.value)}
        >
          {indicatorList.map(ind => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>

      </div>

      {/* GRAFIC EVOLUTIE */}

      <ResponsiveContainer width="100%" height={420}>
        <LineChart
          data={chartData}
          onClick={(e) => {
            if (e?.activeLabel) handleYearClick(e.activeLabel);
          }}
        >

          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="year" />

          <YAxis />

          <Tooltip
            formatter={(value, name, props) => {
              const unit = props.payload[`${name}_unit`] || "";

              return [
                value?.toFixed(2) + (unit ? ` ${unit}` : ""),
                name
              ];
            }}
          />

          <Line
            type="monotone"
            dataKey={country1}
            stroke="#8884d8"
            strokeWidth={3}
            dot={{ r: 4 }}
          />

          <Line
            type="monotone"
            dataKey={country2}
            stroke="#82ca9d"
            strokeWidth={3}
            dot={{ r: 4 }}
          />

        </LineChart>
      </ResponsiveContainer>

      {/* RADAR */}

      {selectedYear && radarData.length > 0 && (

        <div style={{ marginTop: "50px" }}>

          <h3 style={{ textAlign: "center" }}>
            Comparare indicatori pentru anul {selectedYear}
          </h3>

          <ResponsiveContainer width="100%" height={450}>

            <RadarChart data={radarData}>

              <PolarGrid />

              <PolarAngleAxis dataKey="indicator" />

              <PolarRadiusAxis />

              <Radar
                name={country1}
                dataKey={country1}
                stroke="#8884d8"
                fill="#8884d8"
                fillOpacity={0.4}
              />

              <Radar
                name={country2}
                dataKey={country2}
                stroke="#82ca9d"
                fill="#82ca9d"
                fillOpacity={0.4}
              />

              <Tooltip />

            </RadarChart>

          </ResponsiveContainer>

        </div>

      )}

      {/* HEATMAP */}

      <div style={{ marginTop: "50px" }}>

        <h3>Heatmap comparare pe ani</h3>

        <table
          style={{
            borderCollapse: "collapse",
            width: "100%",
            textAlign: "center"
          }}
        >

          <thead>
            <tr style={{ background: "#f5f5f5" }}>
              <th style={{ padding: "8px", border: "1px solid #ddd" }}>
                An
              </th>

              <th style={{ padding: "8px", border: "1px solid #ddd" }}>
                {country1}
              </th>

              <th style={{ padding: "8px", border: "1px solid #ddd" }}>
                {country2}
              </th>
            </tr>
          </thead>

          <tbody>

            {chartData.map(row => {

              const v1 = row[country1];
              const v2 = row[country2];

              const winner =
                v1 > v2 ? country1 :
                v2 > v1 ? country2 :
                null;

              return (

                <tr key={row.year}>

                  <td style={{ border: "1px solid #ddd", padding: "8px" }}>
                    {row.year}
                  </td>

                  <td
                    style={{
                      background:
                        winner === country1
                          ? "#c8f7c5"
                          : "#f8d7da",
                      border: "1px solid #ddd",
                      padding: "8px"
                    }}
                  >
                    {v1?.toFixed(2)}
                  </td>

                  <td
                    style={{
                      background:
                        winner === country2
                          ? "#c8f7c5"
                          : "#f8d7da",
                      border: "1px solid #ddd",
                      padding: "8px"
                    }}
                  >
                    {v2?.toFixed(2)}
                  </td>

                </tr>

              );

            })}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default CountryComparison;