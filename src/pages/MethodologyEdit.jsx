import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getConfig } from "../services/elsiConfigApi";
import MethodologyForm from "./MethodologyForm";

function MethodologyEdit() {

  const { id } = useParams();
  const [config, setConfig] = useState(null);

  useEffect(() => {

    getConfig(id).then(data => {
      setConfig(data);
    });

  }, [id]);

  if (!config) return <div style={{padding:30}}>Loading...</div>;

  return (
    <MethodologyForm
      mode="edit"
      config={config}
    />
  );
}

export default MethodologyEdit;