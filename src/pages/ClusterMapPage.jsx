import { useEffect, useState } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup
} from "react-simple-maps";

import { scaleOrdinal } from "d3-scale";
import { Tooltip } from "react-tooltip";
import { motion } from "framer-motion";

import { getAllClusters } from "../services/elsiConfigApi";

// 🌍 GeoJSON
const geoUrl = "/maps/europe.geojson";

// 🎨 culori profesionale
const colorScale = scaleOrdinal()
  .domain([0, 1, 2])
  .range(["#1f77b4", "#2ca02c", "#ff7f0e"]);

// 🔧 normalizare coduri (EL → GR)
const normalizeCountryCode = (code) => {
  const map = {
    EL: "GR"
  };
  return map[code] || code;
};

export default function ClusterMapPage() {
  const [allData, setAllData] = useState([]);
  const [selectedYear, setSelectedYear] = useState(null);
  const [clusters, setClusters] = useState({});
  const [availableYears, setAvailableYears] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);

  // 🔄 Load ALL data once
  useEffect(() => {
    getAllClusters().then((data) => {
      if (!data) return;
      console.log("RAW DATA:", data);
      setAllData(data);

      const years = data.map((d) => d.year);
      setAvailableYears(years);

      if (years.length) {
        setSelectedYear(years[0]);
      }
    });
  }, []);

  // 🔄 Update clusters when year changes
  useEffect(() => {
    if (!selectedYear || !allData.length) return;

    const yearData = allData.find((d) => d.year === selectedYear);
    if (!yearData) return;

    const map = {};

    yearData.clusters.forEach((c) => {
      const iso = normalizeCountryCode(c.country);
      map[iso] = c.clust;
    });

    setClusters(map);
  }, [selectedYear, allData]);

  // 🎬 animation
  const startRace = () => {
    if (!availableYears.length || isPlaying) return;

    setIsPlaying(true);

    const sortedYears = [...availableYears].sort((a, b) => a - b);

    let index = 0;
    setSelectedYear(sortedYears[0]);

    const interval = setInterval(() => {
      index++;

      if (index >= sortedYears.length) {
        clearInterval(interval);
        setIsPlaying(false);
        return;
      }

      setSelectedYear(sortedYears[index]);
    }, 900);
  };

  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      {/* TITLE */}
      <div style={{ textAlign: "center", marginBottom: "25px" }}>
        <h1 style={{ fontSize: "26px", fontWeight: "800", margin: 0 }}>
          Clusterele ELSI (KMeans)
        </h1>
        <div
          style={{
            width: "220px",
            height: "4px",
            backgroundColor: "#6c63ff",
            margin: "10px auto 0",
            borderRadius: "2px"
          }}
        />
      </div>

      {/* CONTROLS */}
      <div
        style={{
          maxWidth: "1100px",
          margin: "0 auto 20px auto",
          padding: "15px",
          display: "flex",
          gap: "12px",
          alignItems: "center",
          justifyContent: "center",
          background: "#fff",
          borderRadius: "10px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
        }}
      >
        <label>An:</label>

        <select
          value={selectedYear || ""}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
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
            padding: "8px 14px",
            cursor: "pointer",
            background: "#6c63ff",
            color: "#fff",
            border: "none",
            borderRadius: "6px"
          }}
        >
          ▶ Rulează animația
        </button>
      </div>

      {/* MAP */}
      <motion.div
        style={{
          width: "100%",
          maxWidth: "1100px",
          height: "600px",
          margin: "0 auto",
          background: "#fff",
          padding: "10px",
          borderRadius: "16px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{
            scale: 500,
            center: [15, 55]
          }}
          style={{ width: "100%", height: "100%" }}
        >
          <ZoomableGroup zoom={1}>
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const rawCode =
                    geo.properties.ISO_A2 ||
                    geo.properties.ISO2 ||
                    geo.properties.id;

                  const code = normalizeCountryCode(rawCode);
                  const cluster = clusters[code];

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={
                        cluster !== undefined
                          ? colorScale(cluster)
                          : "#E5E7EB"
                      }
                      stroke="#FFFFFF"
                      strokeWidth={0.5}
                      data-tooltip-id="map-tooltip"
                      data-tooltip-content={
                        cluster !== undefined
                          ? `${code} - Cluster ${cluster}`
                          : `${code} - No data`
                      }
                      style={{
                        default: { outline: "none" },
                        hover: {
                          fill: "#6c63ff",
                          outline: "none",
                          cursor: "pointer"
                        },
                        pressed: { outline: "none" }
                      }}
                    />
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>

        <Tooltip id="map-tooltip" />
      </motion.div>

      {/* LEGEND */}
      <div style={{ marginTop: "30px", textAlign: "center" }}>
  <h3>Legendă clustere</h3>

  <div style={{ maxWidth: "700px", margin: "0 auto", textAlign: "left" }}>
    <p><b>Cluster 0 (Albastru)</b> – Țări cu scor ELSI ridicat (performanță digitală avansată)</p>
    <p><b>Cluster 1 (Verde)</b> – Țări cu scor ELSI mediu (dezvoltare intermediară)</p>
    <p><b>Cluster 2 (Portocaliu)</b> – Țări cu scor ELSI mai scăzut (nivel de dezvoltare redus)</p>
  </div>

  <div
    style={{
      display: "flex",
      gap: "25px",
      justifyContent: "center",
      marginTop: "15px"
    }}
  >
    {[0, 1, 2].map((id) => (
      <div key={id} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <div
          style={{
            width: "22px",
            height: "22px",
            backgroundColor: colorScale(id),
            borderRadius: "4px"
          }}
        />
        Cluster {id}
      </div>
    ))}
  </div>
</div>
    </div>
  );
}