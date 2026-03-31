import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from "recharts";
import { apiGet } from "./services/api";

const COLORS = [
  "#1e3a8a",
  "#2563eb",
  "#3b82f6",
  "#60a5fa",
  "#93c5fd",
  "#bfdbfe",
  "#dbeafe"
];

function Breakdown({ country, year, onClose }) {
  const [data, setData] = useState([]);
  const [elsiScore, setElsiScore] = useState(null);
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    if (!country) return;

    apiGet(`/api/public/elsi/breakdown/${country}?year=${year}`)
      .then((json) => {
        const formatted = (json.components || []).map((item) => ({
          name: item.indicator,
          value: Number(item.contribution) * 100
        }));

        formatted.sort((a, b) => b.value - a.value);

        setData(formatted);
        setElsiScore(json.elsi);
      });
  }, [country, year]);

  if (!country) return null;

  return (
  <div
  style={{
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.15)", // mult mai transparent
    backdropFilter: "blur(2px)", // efect modern
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000
  }}
  onClick={onClose}
>
  <div
    style={{
      background: "rgba(255, 255, 255, 0.92)", // semi transparent
      width: "600px",   // redus de la 900px
      maxWidth: "90%",
      padding: "25px",
      borderRadius: "16px",
      boxShadow: "0 15px 40px rgba(0,0,0,0.15)",
      position: "relative",
      backdropFilter: "blur(6px)"
    }}
    onClick={(e) => e.stopPropagation()}
  >
      {/* BUTON ÎNCHIDERE */}
      <button
        onClick={onClose}
        style={{
          position: "absolute",
          top: "15px",
          right: "15px",
          border: "none",
          background: "transparent",
          fontSize: "20px",
          cursor: "pointer"
        }}
      >
        ✕
      </button>

      <h2 style={{ marginBottom: "20px" }}>
        Structura ELSI – {country} ({year})
      </h2>

        <ResponsiveContainer width="100%" height={350}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={130}
              paddingAngle={3}
            >
              {data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            {elsiScore && (
              <>
                <text
                  x="50%"
                  y="48%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{
                    fontSize: "30px",
                    fontWeight: "bold"
                  }}
                >
                  {elsiScore.toFixed(2)}
                </text>
                <text
                  x="50%"
                  y="56%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{ fontSize: "14px", fill: "#6b7280" }}
                >
                  Scor total
                </text>
              </>
            )}

            <Tooltip formatter={(value) => `${value.toFixed(2)} %`} />
            <Legend
              layout="horizontal"
              align="center"
              verticalAlign="bottom"
            />
          </PieChart>
        </ResponsiveContainer>
    </div>
  </div>
);
}

export default Breakdown;