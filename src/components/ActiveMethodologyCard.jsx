import React from "react";

function ActiveMethodologyCard({ config }) {

  return (
    <div className="card">

      <h2>{config.den}</h2>

      <p>{config.desc}</p>

      <div>
        <b>Metodă normalizare:</b> {config.norm_met}
      </div>

      <div>
        <b>Corecție Pearson:</b> {config.corr_met === "pearson" ? "Da" : "Nu"}
      </div>

      <h3>Indicatori utilizați</h3>

      <table>
        <thead>
          <tr>
            <th>Indicator</th>
            <th>Direcție</th>
            <th>Pondere</th>
          </tr>
        </thead>

        <tbody>
          {config.detalii?.map(i => (
            <tr key={i.id_ind}>
              <td>{i.den_ind}</td>
              <td>{i.directie}</td>
              <td>{i.pondere}</td>
            </tr>
          ))}
        </tbody>

      </table>

    </div>
  );
}

export default ActiveMethodologyCard;