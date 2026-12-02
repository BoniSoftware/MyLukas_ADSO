import { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import "../styles/navbar.css";
import Usuario from "../assets/Login3.jpg";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [autenticado, setAutenticado] = useState(
    !!localStorage.getItem("token")
  );

  useEffect(() => {
    setAutenticado(!!localStorage.getItem("token"));
  }, [location.pathname]);

    // Cerrar sesión con confirmación
    const cerrarSesion = () => {
    const confirmar = window.confirm(
        "¿Estás seguro de que deseas cerrar sesión?"
    );
    if (confirmar) {
        localStorage.removeItem("token");
        setAutenticado(false);
        navigate("/login");
    }};

  const ruta = location.pathname;

  const esHome = ruta === "/home";
  const esLogin = ruta === "/login";
  const esIndex = ruta === "/index";

  const esModulo = !esHome && !esLogin && !esIndex;

  const titulo = {
    "/home": "MODULO - Pagina Principal",
    "/login": "MODULO - Inicio de Sesión",
    "/index": "MODULO - Menu de Usuario",
    "/registro": "MODULO - Registro de Usuario",
    "/entradas": "MODULO - Entradas de Dinero",
    "/salidas": "MODULO - Salidas de Dinero",
    "/pagos": "MODULO - Pagos Electronicos",
    "/calendario": "MODULO - Calendario de Alertas",
    "/dashboard": "MODULO - DashBoard",

  }[ruta] || "MODULO";

  return (
    <nav className="navbar">
      <div className="nav">

        {/* HOME */}
        {esLogin ? (
          <NavLink to="/home" className="btn-outline habilitado">
            Home
          </NavLink>
        ) : (
          <button className="btn-outline deshabilitado" disabled>
            Home
          </button>
        )}

        {/* LOGIN / LOGOUT */}
        {esHome ? (
          <NavLink to="/login" className="btn-outline habilitado">
            Login
          </NavLink>
        ) : esLogin ? (
          <button className="btn-outline deshabilitado" disabled>
            Login
          </button>
        ) : autenticado ? (
          <button
            type="button"
            className="btn-outline habilitado"
            onClick={cerrarSesion}
          >Logout
          </button>
        ) : (
          <NavLink to="/login" className="btn-outline habilitado">
            Login
          </NavLink>
        )}

        {/* INDEX */}
        {esModulo && autenticado ? (
          <NavLink to="/index" className="btn-outline habilitado">
            Index
          </NavLink>
        ) : (
          <button className="btn-outline deshabilitado" disabled>
            Index
          </button>
        )}

      </div>
      <h3>{titulo}</h3>
      <img
        src={Usuario}
        alt="Usuario"
        className="Usuario"
      />
    </nav>
  );
}

export default Navbar;

