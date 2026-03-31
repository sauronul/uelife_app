import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, NavLink, useNavigate } from "react-router-dom";

import App from "./App"; // Clasament ELSI
import CountryProfile from "./CountryProfile"; // Profil Țară
import CountryComparison from "./CountryComparison"; // Comparatie țări

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ConfirmEmail from "./pages/auth/ConfirmEmail";

import MethodologyPage from "./pages/MethodologyPage";
import MethodologyForm from "./pages/MethodologyForm";
import MethodologyEdit from "./pages/MethodologyEdit"; 
import MethodologyDetails from "./pages/MethodologyDetails"; 
import ClusterMapPage from "./pages/ClusterMapPage";

function MainRouter() {
  const [user, setUser] = useState(null);

  // Verifică dacă există user în localStorage la încărcare
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleLogin = (userData) => setUser(userData);

  // Component intern pentru a putea folosi useNavigate
  function NavAndRoutes() {
    const navigate = useNavigate();

    const handleLogout = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
      navigate("/"); // redirecționează către homepage după logout
    };

    return (
      <>
        <nav
          style={{
            padding: "10px 20px",
            background: "#242424",
            color: "#fff",
            display: "flex",
            gap: "20px",
            position: "sticky",
            top: 0,
            zIndex: 100,
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          {/* Link-urile principale */}
          <div style={{ display: "flex", gap: "20px" }}>
            <NavLink to="/" style={({ isActive }) => ({
              color: isActive ? "#8884d8" : "#fff",
              fontWeight: isActive ? "bold" : "normal",
              textDecoration: "none"
            })}>
              Clasament ELSI
            </NavLink>
            <NavLink to="/country" style={({ isActive }) => ({
              color: isActive ? "#8884d8" : "#fff",
              fontWeight: isActive ? "bold" : "normal",
              textDecoration: "none"
            })}>
              Profil Țară
            </NavLink>
            <NavLink to="/compare" style={({ isActive }) => ({
              color: isActive ? "#8884d8" : "#fff",
              fontWeight: isActive ? "bold" : "normal",
              textDecoration: "none"
            })}>
              Comparație Țări
            </NavLink>
            {user && (
            <NavLink to="/elsi_config" style={({ isActive }) => ({
              color: isActive ? "#8884d8" : "#fff",
              fontWeight: isActive ? "bold" : "normal",
              textDecoration: "none"
              })}>
            Metodologie
            </NavLink>
          )}
          {user && (
          <NavLink to="/clusters" style={({ isActive }) => ({
            color: isActive ? "#8884d8" : "#fff",
            fontWeight: isActive ? "bold" : "normal",
          textDecoration: "none"
          })}>
            Cluster
          </NavLink>
          )}
          </div>

          {/* Zona de autentificare / logoff */}
          <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
            {!user && (
              <>
                <NavLink to="/login" style={({ isActive }) => ({
                  color: isActive ? "#8884d8" : "#fff",
                  fontWeight: isActive ? "bold" : "normal",
                  textDecoration: "none"
                })}>Login</NavLink>
                <NavLink to="/register" style={({ isActive }) => ({
                  color: isActive ? "#8884d8" : "#fff",
                  fontWeight: isActive ? "bold" : "normal",
                  textDecoration: "none"
                })}>Register</NavLink>
              </>
            )}

            {user && (
              <>
                <span style={{ color: "#fff" }}>Bun venit, {user.uname}!</span>
                <button
                  onClick={handleLogout}
                  style={{
                    background: "#ff4d4f",
                    color: "#fff",
                    border: "none",
                    padding: "6px 12px",
                    cursor: "pointer",
                    borderRadius: "4px"
                  }}
                >
                  Logoff
                </button>
              </>
            )}
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/country" element={<CountryProfile />} />
          <Route path="/compare" element={<CountryComparison />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/confirm_email" element={<ConfirmEmail />} />
          <Route path="/elsi_config" element={user ? <MethodologyPage /> : 
              <Login onLogin={handleLogin} />}/>
          <Route path="/elsi_config/new" element={user ? <MethodologyForm mode="new" /> : 
              <Login onLogin={handleLogin} />} />
          <Route path="/elsi_config/edit/:id" element={user ? <MethodologyEdit /> : 
              <Login onLogin={handleLogin} />} />
          <Route path="/elsi_config/details/:id" element={user ? <MethodologyDetails /> : 
              <Login onLogin={handleLogin} />} />
          <Route path="/clusters" element={user ? <ClusterMapPage /> : 
              <Login onLogin={handleLogin} />} />
          </Routes>
      </>
    );
  }

  return (
    <Router>
      <NavAndRoutes />
    </Router>
  );
}

export default MainRouter;