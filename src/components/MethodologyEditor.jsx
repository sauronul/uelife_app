import React, { useEffect, useState } from "react";
import IndicatorRow from "./IndicatorRow";

function MethodologyEditor({ config, indicators, onSave, onCancel }) {

  const [rows, setRows] = useState([]);

  useEffect(() => {

    const init = indicators.map(ind => {

      const det = config.detalii?.find(
        d => d.id_ind === ind.id_ind
      );

      return {
        ...ind,
        enabled: !!det,
        pondere: det?.pondere || 0.1,
        directie: det?.directie || "poz"
      };

    });

    setRows(init);

  }, [config, indicators]);



  const handleChange = (id, field, value) => {

    setRows(prev =>
      prev.map(r =>
        r.id_ind === id
          ? { ...r, [field]: value }
          : r
      )
    );

  };



  const selected = rows.filter(r => r.enabled);

  const weightSum = selected
    .reduce((s,r)=>s+Number(r.pondere),0)
    .toFixed(2);



  const handleSubmit = () => {

    if(selected.length > 10){
      alert("Maxim 10 indicatori");
      return;
    }

    const payload = {
      den: config.den,
      desc: config.desc,
      norm_met: config.norm_met,
      corr_met: config.corr_met,

      indicators: selected.map(i => ({
        id_ind: i.id_ind,
        pondere: i.pondere,
        directie: i.directie
      }))
    };

    onSave(payload);

  };



  return (
    <div className="card">

      <h2>Editare metodologie</h2>

      {rows.map(r=>(
        <IndicatorRow
          key={r.id_ind}
          indicator={r}
          onChange={handleChange}
        />
      ))}

      <div style={{marginTop:20,fontWeight:"bold"}}>
        Sumă ponderi: {weightSum}
      </div>

      <div style={{marginTop:20}}>

        <button onClick={handleSubmit}>
          Salvează
        </button>

        <button
          onClick={onCancel}
          style={{marginLeft:10}}
        >
          Anulează
        </button>

      </div>

    </div>
  );

}

export default MethodologyEditor;