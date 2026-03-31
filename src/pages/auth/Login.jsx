import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiPost } from "../../services/api";

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate(); // 🔹 hook pentru navigare

  const handleChange = e =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await apiPost("/auth/login", form);

      if (res.id_u) {
        // 🔑 salvează tokenul JWT
        localStorage.setItem("token", res.access_token);

        // salvează și datele userului
        const userData = {
          id_u: res.id_u,
          uname: res.uname,
          rol: res.rol
        };
        localStorage.setItem("user", JSON.stringify(userData));

        onLogin(userData); // actualizează user în MainRouter
        setMessage("Autentificare reușită!");

        navigate("/"); // 🔹 redirecționează către pagina principală
      } else {
        setMessage("Email sau parolă incorectă");
      }

    } catch (err) {
      setMessage("Eroare la autentificare");
    }
  }

  return (
    <div style={{ padding: "40px", fontFamily: "Arial", maxWidth: "400px", margin: "auto" }}>
      <h1>Autentificare</h1>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <input
          name="email"
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          name="password"
          placeholder="Parolă"
          type="password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <button type="submit">Autentifică-te</button>
      </form>

      {message && <p style={{ marginTop: "15px" }}>{message}</p>}
    </div>
  );
}