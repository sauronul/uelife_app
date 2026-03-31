import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiGet } from "../../services/api";

export default function ConfirmEmail() {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState("Se validează...");

  useEffect(() => {
    const token = searchParams.get("token");
    if(!token) {
      setMessage("Token invalid");
      return;
    }
    apiGet(`/auth/confirm_email?token=${token}`)
      .then(res => setMessage(res.message))
      .catch(() => setMessage("Eroare la confirmarea emailului"));
  }, []);

  return (
    <div style={{ padding:"40px", fontFamily:"Arial", maxWidth:"500px", margin:"auto", textAlign:"center" }}>
      <h1>Confirmare Email</h1>
      <p>{message}</p>
    </div>
  );
}