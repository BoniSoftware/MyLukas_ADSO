import { useState, useEffect } from "react";
import logoCalendario from "../assets/Calendario.jpg";
import InputField from "../components/InputField";
import Button from "../components/Button";
import "../styles/calendario.css";


// IMPORTAR CONFIGURACIÓN DEL BACKEND
import API_URL from "../config";

function Calendarios() {

  // ESTADOS
  const [calendarios, setCalendarios] = useState([]);
  const [form, setForm] = useState({
    descripcion: "",
    fecha: "",
  });

  const [editando, setEditando] = useState(false);
  const [calendarioId, setCalendarioId] = useState(null);

  // OBTENER Y ORDENAR CALENDARIOS
  const obtenerCalendarios = async () => {
    try {const res = await fetch(`${API_URL}/api/calendarios`);
      if (!res.ok) {throw new Error("Error al consultar los calendarios");}

      const data = await res.json();

      // Orden cronológico de fechas
      const ordenados = [...data].sort(
         (a, b) =>
          new Date(a.createdAt || a.fecha) -
          new Date(b.createdAt || b.fecha)
      );

      setCalendarios(ordenados);
    } catch (error) {
      console.error("Error al obtener calendarios:", error);
    }
  };

  // CARGAR CALENDARIOS
  useEffect(() => {obtenerCalendarios();}, []);

  // ACTUALIZAR CAMPOS
  const handleChange = (e) => {setForm({...form, [e.target.name]: e.target.value,
    });
  };

  // REGISTRAR O ACTUALIZAR
  const handleSubmit = async (e) => {e.preventDefault();

    if (!form.descripcion.trim() || !form.fecha.trim()) {
      alert("Complete todos los campos");
      return;
    }

    try {
      const url = editando
      ? `${`${API_URL}/api/calendarios`}/${calendarioId}`
      : `${API_URL}/api/calendarios`;

      const res = await fetch(url, {
        method: editando ? "PUT" : "POST",
        headers: {"Content-Type": "application/json",
        },
        body: JSON.stringify({
          descripcion: form.descripcion.trim(),
          fecha: form.fecha,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Error al procesar la alerta");
      }
      alert(
        editando
          ? "Alerta actualizada correctamente"
          : "Alerta registrada correctamente"
      );

      setForm({
        descripcion: "",
        fecha: "",
      });

      setEditando(false);
      setCalendarioId(null);

      obtenerCalendarios();

    } catch (error) {
      console.error("Error:", error);
      alert(error.message || "Error de conexión con el servidor");
    }
  };

  // EDITAR ALERTA
  const editarCalendarios = (calendario) => {
    setForm({
      descripcion: calendario.descripcion || "",
      fecha: calendario.fecha
        ? String(calendario.fecha).slice(0, 10)
        : "",
    });

    setCalendarioId(calendario._id);
    setEditando(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ELIMINAR ALERTA
  const eliminarCalendarios = async (id) => {
    const confirmar = window.confirm(
      "¿Está seguro de eliminar esta alerta?"
    );
    if (!confirmar) return;
    try {const res = await fetch(`${`${API_URL}/api/calendarios`}/${id}`, {method: "DELETE",
    });
      if (!res.ok) {throw new Error("No se pudo eliminar esta alerta");
      }
      alert("Alerta eliminada correctamente");

      obtenerCalendarios();
    } catch (error) {
      console.error("Error:", error);
      alert(error.message || "Error al eliminar la alerta");
    }
  };

  // FORMATEAR FECHA SIN ALTERAR EL DÍA
  const formatearFecha = (fecha) => {
    if (!fecha) return "Sin fecha";

    const partes = String(fecha).slice(0, 10).split("-");
      if (partes.length !== 3) return "Sin fecha";

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };

  // AGRUPAR ALERTAS POR FECHA
  const calendariosPorFecha = calendarios.reduce((grupos, calendario) => {
  const fecha = formatearFecha(calendario.fecha);

      if (!grupos[fecha]) {grupos[fecha] = [];
      }
      grupos[fecha].push(calendario);
      return grupos;
    }, {}
  );

  return (
    <div className="containerCalendarios">

      {/* LOGO */}
      <div className="col">
        <img src={logoCalendario} alt="Calendario" className="logoCalendario"/>
      </div>

      {/* FORMULARIO */}
      <div className="card">

        <form onSubmit={handleSubmit}>

          <InputField
            label="Descripción:"
            type="text"
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            placeholder="Descripción de la alerta"
          />

          <InputField
            label="Fecha de Recordatorio:"
            type="date"
            name="fecha"
            value={form.fecha}
            onChange={handleChange}
            placeholder="Seleccione fecha de alerta"
          />

          {/* BOTONES */}
          <Button
            type="submit"
            text={
              editando
                ? "Actualizar alerta"
                : "Registrar alerta"
            }
          />
        </form>
      </div>

      {/* LISTADO DE ALERTAS */}
      <div className="calendarios-container">

        <h3>
          {Object.keys(calendariosPorFecha).length === 0
            ? "No hay Alertas Registradas"
            : "Alertas Registradas"}
        </h3>

        {Object.entries(calendariosPorFecha).map(([fecha, calendariosFecha]) => (
            <div key={fecha} className="grupo-fecha">

              {/* TITULO DE LA FECHA */}
              <h4 className="titulo-fecha">
                📅 Fecha: {fecha}
              </h4>

              {/* ALERTAS DE ESA FECHA */}
              {calendariosFecha.map((calendario) => (
                <div className="card-calendarios"
                  key={calendario._id}
                >
                  <div className="info-calendario">
                    <strong>{calendario.descripcion}</strong>
                  </div>

                  <button
                    type="button"
                    className="btn-editar"
                    onClick={() => editarCalendarios(calendario)
                    }
                  >Editar
                  </button>

                  <button
                    type="button"
                    className="btn-eliminar"
                    onClick={() => eliminarCalendarios(calendario._id)
                    }
                  >Eliminar
                  </button>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default Calendarios;
