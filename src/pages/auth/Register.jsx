import { useState } from "react";
import { apiPost } from "../../services/api";

export default function Register() {
  const [form, setForm] = useState({ uname:"", email:"", password:"", nume:"", prenume:"" });
  const [message, setMessage] = useState("");

  const handleChange = e => setForm({...form, [e.target.name]: e.target.value});

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await apiPost("/auth/register", form);
      setMessage(res.message);
    } catch (err) {
      setMessage("Eroare la înregistrare");
    }
  }

  return (
    <div style={{ padding:"40px", fontFamily:"Arial", maxWidth:"500px", margin:"auto" }}>
      <h1>Înregistrare</h1>
      <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:"15px" }}>
        <input name="uname" placeholder="Username" value={form.uname} onChange={handleChange} required/>
        <input name="email" placeholder="Email" type="email" value={form.email} onChange={handleChange} required/>
        <input name="password" placeholder="Parolă" type="password" value={form.password} onChange={handleChange} required/>
        <input name="nume" placeholder="Nume" value={form.nume} onChange={handleChange}/>
        <input name="prenume" placeholder="Prenume" value={form.prenume} onChange={handleChange}/>
        <button type="submit">Înregistrează-te</button>
      </form>
      {message && <p style={{ marginTop:"15px" }}>{message}</p>}
    </div>
  );
}