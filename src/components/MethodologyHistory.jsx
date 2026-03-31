import React from "react";

function MethodologyHistory({ configs }) {

  const sorted = [...configs].sort(
    (a,b)=> new Date(b.data_c) - new Date(a.data_c)
  );

  return (
    <div style={{marginTop:40}}>

      <h2>Istoric metodologii</h2>

      <ul>

        {sorted.map(cfg => (

          <li key={cfg.id_config}>

            {cfg.den}
            {" - "}
            {cfg.data_c}

            {cfg.status === "ACTIV" && (
              <b> (activ)</b>
            )}

          </li>

        ))}

      </ul>

    </div>
  );

}

export default MethodologyHistory;