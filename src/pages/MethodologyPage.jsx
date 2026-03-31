import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyConfigs, deleteConfig, activateConfig  } from "../services/elsiConfigApi";


function MethodologyPage() {

  const [configs, setConfigs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = async () => {

    try {

      const data = await getMyConfigs();

      setConfigs(data);

    } catch (err) {

      console.error("Error loading configs", err);

    }

  };

  const handleDelete = async (id_config) => {

    if (!window.confirm("Șterge metodologia?")) return;

    try {

      await deleteConfig(id_config);

      setConfigs(configs.filter(c => c.id_config !== id_config));
      alert("Metodologia a fost ștearsă");

    } catch (err) {

      console.error("Delete error", err);

    }

  };

  const handleActivate = async (id_config) => {
    try {
      await activateConfig(id_config);

      // reîncarcă lista pentru a reflecta schimbarea
      await loadConfigs();

      alert("Metodologia a fost activată");

    } catch (err) {
      console.error("Activate error", err);
      alert("Eroare la activare");
    }
  };

  return (

    <div style={{ padding: 30 }}>
      <h1 style={{ fontSize: "24px", fontWeight: "800", margin: "0" }}>
      Metodologii ELSI</h1>

      {configs.map(cfg => (

        <div
          key={cfg.id_config}
          style={{
            border: "1px solid #ddd",
            padding: 15,
            marginBottom: 15,
            background: cfg.status === "ACTIV" ? "#e8ffe8" : "#fff"
          }}
        >

          {/* linia 1 */}

          <div style={{
            display: "flex",
            justifyContent: "space-between"
          }}>

            <div>

              <b>{cfg.den}</b>

              <div>
                Normalizare: {cfg.norm_met} |
                Corectie ponderi: {cfg.corr_met}
              </div>

              <div style={{ fontSize: 13 }}>
                Modificat: {new Date(cfg.data_m).toLocaleDateString()}
              </div>

            </div>

            <div>

              <button
                onClick={() =>
                  navigate( 
                    cfg.status === "ACTIV"
                      ? `/elsi_config/edit/${cfg.id_config}`
                      : `/elsi_config/details/${cfg.id_config}`
                  )
                }
              >
                {cfg.status === "ACTIV" ? "Modifica" : "Detalii"}
              </button>
              
              {/*  BUTON ACTIVARE */}
              {cfg.status !== "ACTIV" && (
                <button
                  style={{ marginLeft: 10 }}
                  onClick={() => handleActivate(cfg.id_config)}
                >
                 Activează
                </button>
              )}  

              {cfg.status !== "ACTIV" && (

                <button
                  style={{ marginLeft: 10 }}
                  onClick={() => handleDelete(cfg.id_config)}
                >
                  Delete
                </button>

              )}

            </div>

          </div>

          {/* linia 2 */}

          <div style={{ marginTop: 10, fontSize: 14, color: "#555" }}>
            Indicatori: {cfg.structura}
          </div>

        </div>

      ))}

    </div>

  );

}

export default MethodologyPage;