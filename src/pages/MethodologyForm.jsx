import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { getIndicators, saveConfig } from "../services/elsiConfigApi";

function MethodologyForm({ mode, config }) {
  const navigate = useNavigate();

  const isView = mode === "view";
  const isEdit = mode === "edit";

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [normalization, setNormalization] = useState("Min-Max");
  const [correlation, setCorrelation] = useState("None");

  const [indicators, setIndicators] = useState([]);
  const [allIndicators, setAllIndicators] = useState([]);

  // ===============================
  // INIT CONFIG
  // ===============================
  useEffect(() => {
    if (!config) return;

    setName(config.den || "");
    setDescription(config.desc || "");
    setNormalization(config.norm_met || "Min-Max");
    setCorrelation(config.corr_met || "None");

    if (config.indicators?.length) {
      setIndicators(
        config.indicators.map(i => ({
          id_ind: i.id_ind,
          den_ind: i.den_ind,
          weight: Number(i.pondere ?? 0),
          direction: i.directie || "pozitiv",
          existing: true
        }))
      );
    }
  }, [config]);

  // ===============================
  // FETCH INDICATORS
  // ===============================
  useEffect(() => {
    getIndicators().then(setAllIndicators);
  }, []);

  // ===============================
  // AVAILABLE INDICATORS
  // ===============================
  const availableIndicators = useMemo(() => {
    const usedIds = indicators.filter(i => i.existing).map(i => i.id_ind);
    return allIndicators.filter(i => !usedIds.includes(i.id_ind));
  }, [indicators, allIndicators]);

  // ===============================
  // HANDLERS (guarded by isView)
  // ===============================
  const addIndicator = () => {
    if (isView) return;

    const firstAvailable = availableIndicators[0]?.id_ind || "";

    setIndicators(prev => [
      ...prev,
      {
        id_ind: firstAvailable,
        weight: 0,
        direction: "pozitiv",
        existing: false
      }
    ]);
  };

  const removeIndicator = index => {
    if (isView) return;

    setIndicators(prev => prev.filter((_, i) => i !== index));
  };

  const updateWeight = (index, value) => {
    if (isView) return;

    setIndicators(prev => {
      const copy = [...prev];
      copy[index].weight = Number(value);
      return copy;
    });
  };

  const toggleDirection = index => {
    if (isView) return;

    const list = [...indicators];
    list[index].direction = list[index].direction === "negativ" ? "pozitiv" : "negativ";
    setIndicators(list);
  };

  // ===============================
  // COMPUTED
  // ===============================
  const weightSum = indicators.reduce(
    (sum, i) => sum + Number(i.weight || 0),
    0
  );

  // ===============================
  // SAVE
  // ===============================
  const handleSave = async () => {
    if (isView) return;

    if (weightSum !== 100) {
      alert("Suma ponderilor trebuie să fie 100%");
      return;
    }

    const payload = {
      id_config: config?.id_config,
      name,
      description,
      normalization,
      correlation,
      indicators: indicators.map(i => ({
        id: i.id_ind,
        weight: i.weight,
        direction: i.direction
      }))
    };

    await saveConfig(payload);
    navigate("/elsi_config");
  };

  const handleClose = () => {
    navigate("/elsi_config");
  };

  // ===============================
  // RENDER
  // ===============================
  return (
    <div style={{ padding: 30 }}>
      <h2>
        {isView
          ? "Detalii metodologie"
          : "Editare metodologie"}
      </h2>

      {isView && (
        <div style={{ marginBottom: 20, color: "#555" }}>
          Mod vizualizare (read-only)
        </div>
      )}

      {/* ================= CONFIG ================= */}
      <div style={{ border: "1px solid #ddd", padding: 20, marginBottom: 30 }}>
        <div style={{ marginBottom: 10 }}>
          <label>Denumire</label><br />
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            style={{ width: "400px" }}
            disabled={isView}
          />
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Descriere</label><br />
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
            style={{ width: "400px" }}
            disabled={isView}
          />
        </div>

        <div style={{ display: "flex", gap: "20px" }}>
          <div>
            <label>Normalizare</label><br />
            <select
              value={normalization}
              onChange={e => setNormalization(e.target.value)}
              disabled={isView}
            >
              <option value="Min-Max">Min-Max</option>
              <option value="Z-Score">Z-Score</option>
            </select>
          </div>

          <div>
            <label>Corelație</label><br />
            <select
              value={correlation}
              onChange={e => setCorrelation(e.target.value)}
              disabled={isView}
            >
              <option value="None">None</option>
              <option value="Pearson">Pearson</option>
            </select>
          </div>
        </div>
      </div>

      {/* ================= INDICATORS ================= */}
      <div>
        <h3>Indicatori</h3>

        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr style={{ background: "#f5f5f5" }}>
              <th style={{ padding: 8 }}>Indicator</th>
              <th style={{ padding: 8 }}>Negativ?</th>
              <th style={{ padding: 8 }}>Pondere (%)</th>
              {!isView && <th></th>}
            </tr>
          </thead>

          <tbody>
            {indicators.map((ind, index) => (
              <tr key={index}>
                <td style={{ padding: 8 }}>
                  {ind.existing ? (
                    ind.den_ind
                  ) : (
                    <select
                      value={ind.id_ind}
                      onChange={e => {
                        if (isView) return;

                        const value = e.target.value;

                        setIndicators(prev => {
                          const copy = [...prev];
                          copy[index].id_ind = value;
                          copy[index].den_ind =
                            allIndicators.find(i => i.id_ind === value)
                              ?.den_ind || "";
                          return copy;
                        });
                      }}
                      disabled={isView}
                    >
                      <option value="">-- select indicator --</option>
                      {availableIndicators.map(i => (
                        <option key={i.id_ind} value={i.id_ind}>
                          {i.den_ind}
                        </option>
                      ))}
                    </select>
                  )}
                </td>

                <td style={{ padding: 8, textAlign: "center" }}>
                  <input
                    type="checkbox"
                    checked={ind.direction === "negativ"}
                    onChange={() => toggleDirection(index)}
                    disabled={isView}
                  />
                </td>

                <td style={{ padding: 8 }}>
                  <input
                    type="number"
                    value={ind.weight}
                    onChange={e => updateWeight(index, e.target.value)}
                    style={{ width: "80px" }}
                    disabled={isView}
                  />
                </td>

                {!isView && (
                  <td style={{ textAlign: "center" }}>
                    <span
                      onClick={() => removeIndicator(index)}
                      style={{
                        cursor: "pointer",
                        color: "red",
                        fontWeight: "bold"
                      }}
                    >
                      ❌
                    </span>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        {!isView && (
          <>
            <button onClick={addIndicator} style={{ marginTop: 10 }}>
              + Adaugă indicator
            </button>

            <div
              style={{
                marginTop: 15,
                fontWeight: "bold",
                color: weightSum === 100 ? "green" : "red"
              }}
            >
              Sumă ponderi: {weightSum} %
            </div>
          </>
        )}
      </div>

      {/* ================= SAVE ================= */}
      <div style={{ marginTop: 20, display: "flex", gap: "10px" }}>
      <button
        onClick={handleClose}
          style={{
            padding: "8px 16px",
            fontWeight: "bold",
            background: "#ccc"
          }}
      >
      Închide
      </button>
      {!isView && (
          <button
            onClick={handleSave}
            style={{ padding: "8px 16px", fontWeight: "bold", background: "#ccc"}}
          >
            Salvare
          </button>
      )}
      </div>
    </div>
  );
}

export default MethodologyForm;