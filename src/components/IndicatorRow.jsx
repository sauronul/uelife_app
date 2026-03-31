import React from "react";

function IndicatorRow({ indicator, onChange }) {

  const handleCheck = (e) => {
    onChange(
      indicator.id_ind,
      "enabled",
      e.target.checked
    );
  };

  const handleWeight = (e) => {
    onChange(
      indicator.id_ind,
      "pondere",
      parseFloat(e.target.value)
    );
  };

  const handleDirection = (e) => {
    onChange(
      indicator.id_ind,
      "directie",
      e.target.value
    );
  };

  return (
    <div
      style={{
        borderBottom:"1px solid #eee",
        padding:"10px 0"
      }}
    >

      <label>

        <input
          type="checkbox"
          checked={indicator.enabled}
          onChange={handleCheck}
        />

        <b style={{marginLeft:10}}>
          {indicator.den_ind}
        </b>

      </label>


      {indicator.enabled && (

        <div style={{marginTop:8}}>

          <div>

            Direcție

            <select
              value={indicator.directie}
              onChange={handleDirection}
              style={{marginLeft:10}}
            >
              <option value="poz">Pozitivă</option>
              <option value="neg">Negativă</option>
            </select>

          </div>


          <div style={{marginTop:6}}>

            Pondere

            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={indicator.pondere}
              onChange={handleWeight}
              style={{marginLeft:10,width:200}}
            />

            <span style={{marginLeft:10}}>
              {indicator.pondere}
            </span>

          </div>

        </div>

      )}

    </div>
  );

}

export default IndicatorRow;