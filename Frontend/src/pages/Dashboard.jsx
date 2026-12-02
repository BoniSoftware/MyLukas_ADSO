
import { useState, useEffect } from "react";
import logoCalendario from "../assets/Dashboard.jpg";
import "../styles/dashboard.css";
import API_URL from "../config";

// --------------------------------------------------
// FUNCIONES AUXILIARES
// --------------------------------------------------

// Obtener un arreglo aunque la API devuelva un objeto
const obtenerLista = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.usuarios)) return data.usuarios;
  if (Array.isArray(data?.entradas)) return data.entradas;
  if (Array.isArray(data?.salidas)) return data.salidas;
  if (Array.isArray(data?.pagos)) return data.pagos;
  if (Array.isArray(data?.calendarios)) return data.calendarios;
  return [];
};

// Obtener valor numérico de un registro
const obtenerValor = (registro) => {
  const valor =
    registro?.valor ??
    registro?.monto ??
    registro?.total ??
    0;

  const numero = Number(
    String(valor).replace(/[^\d.-]/g, "")
  );

  return Number.isFinite(numero) ? numero : 0;
};

// Obtener fecha de un registro
const obtenerFecha = (registro) =>
  registro?.fecha ||
  registro?.createdAt ||
  registro?.fechaRegistro ||
  registro?.created_at ||
  registro?.updatedAt ||
  null;

// Formato de moneda colombiana
const formatoMoneda = (valor) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(valor);

// Obtener últimos seis meses
const obtenerMeses = () => {
  const meses = [];
  const fechaActual = new Date();

  for (let i = 5; i >= 0; i--) {
    const fecha = new Date(
      fechaActual.getFullYear(),
      fechaActual.getMonth() - i,
      1
    );

    meses.push({
      clave: `${fecha.getFullYear()}-${String(
        fecha.getMonth() + 1
      ).padStart(2, "0")}`,
      nombre: fecha.toLocaleDateString("es-CO", {
        month: "short",
      }),
      valor: 0,
    });
  }

  return meses;
};

// Construir datos mensuales
const generarDatosMensuales = (registros, tipo) => {
  const meses = obtenerMeses();

  registros.forEach((registro) => {
    const fecha = obtenerFecha(registro);
    if (!fecha) return;

    const fechaValida = new Date(fecha);
    if (Number.isNaN(fechaValida.getTime())) return;

    const clave =
      `${fechaValida.getFullYear()}-` +
      `${String(fechaValida.getMonth() + 1).padStart(2, "0")}`;

    const mes = meses.find((item) => item.clave === clave);

    if (mes) {
      mes.valor +=
        tipo === "valor" ? obtenerValor(registro) : 1;
    }
  });

  return meses;
};

// --------------------------------------------------
// COMPONENTE DE GRÁFICOS
// --------------------------------------------------

function GraficoBarras({
  titulo,
  datos,
  color,
  moneda = false,
}) {
  const maximo = Math.max(
    ...datos.map((item) => item.valor),
    1
  );

  return (
    <div className="dashboard-grafico">
      <h3>{titulo}</h3>

      <div className="grafico-barras">
        {datos.map((item) => {
          const altura =
            item.valor > 0
              ? Math.max((item.valor / maximo) * 100, 4)
              : 0;

          return (
            <div
              className="barra-contenedor"
              key={item.clave}
              title={`${item.nombre}: ${
                moneda
                  ? formatoMoneda(item.valor)
                  : item.valor
              }`}
            >
              <span className="barra-valor">
                {moneda
                  ? item.valor > 0
                    ? formatoMoneda(item.valor)
                    : "$0"
                  : item.valor}
              </span>

              <div className="barra-fondo">
                <div
                  className="barra"
                  style={{
                    height: `${altura}%`,
                    backgroundColor: color,
                  }}
                />
              </div>

              <span className="barra-mes">
                {item.nombre}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// --------------------------------------------------
// COMPONENTE PRINCIPAL
// --------------------------------------------------

function Calendarios() {
  const [entradas, setEntradas] = useState([]);
  const [salidas, setSalidas] = useState([]);
  const [pagos, setPagos] = useState([]);
  const [calendarios, setCalendarios] = useState([]);
  const [usuarios, setUsuarios] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // ------------------------------------------------
  // CONSULTAR TODAS LAS APIs
  // ------------------------------------------------

  const obtenerDashboard = async () => {
    setCargando(true);
    setError("");

    const endpoints = [
      { nombre: "Entradas", ruta: "/api/entradas" },
      { nombre: "Salidas", ruta: "/api/salidas" },
      { nombre: "Pagos", ruta: "/api/pagos" },
      { nombre: "Calendarios", ruta: "/api/calendarios" },
      { nombre: "Usuarios", ruta: "/api/users" },
    ];

    try {
      const respuestas = await Promise.all(
        endpoints.map(async (endpoint) => {
          const respuesta = await fetch(
            `${API_URL}${endpoint.ruta}`
          );

          if (!respuesta.ok) {
            throw new Error(
              `Error al consultar ${endpoint.nombre}: HTTP ${respuesta.status}`
            );
          }

          return obtenerLista(await respuesta.json());
        })
      );

      setEntradas(respuestas[0]);
      setSalidas(respuestas[1]);
      setPagos(respuestas[2]);
      setCalendarios(respuestas[3]);
      setUsuarios(respuestas[4]);

    } catch (error) {
      console.error("Error al cargar Dashboard:", error);
      setError(error.message);
    } finally {
      setCargando(false);
    }
  };

  // CARGAR INFORMACIÓN AL ABRIR EL DASHBOARD
  useEffect(() => {
    obtenerDashboard();
  }, []);

  // ------------------------------------------------
  // TOTALES FINANCIEROS
  // ------------------------------------------------

  const totalEntradas = entradas.reduce(
    (total, item) => total + obtenerValor(item),
    0
  );

  const totalSalidas = salidas.reduce(
    (total, item) => total + obtenerValor(item),
    0
  );

  const balance = totalEntradas - totalSalidas;

  // ------------------------------------------------
  // DATOS DE LOS GRÁFICOS
  // ------------------------------------------------

  const datosEntradas = generarDatosMensuales(
    entradas,
    "valor"
  );

  const datosSalidas = generarDatosMensuales(
    salidas,
    "valor"
  );

  const datosPagos = generarDatosMensuales(
    pagos,
    "cantidad"
  );

  const datosCalendarios = generarDatosMensuales(
    calendarios,
    "cantidad"
  );

  const datosUsuarios = generarDatosMensuales(
    usuarios,
    "cantidad"
  );

  // ------------------------------------------------
  // PRÓXIMAS ALERTAS
  // ------------------------------------------------

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const proximasAlertas = calendarios
    .filter((item) => {
      if (!item.fecha) return false;

      const fecha = new Date(
        `${String(item.fecha).slice(0, 10)}T00:00:00`
      );

      return (
        !Number.isNaN(fecha.getTime()) &&
        fecha >= hoy
      );
    })
    .sort(
      (a, b) =>
        new Date(a.fecha) - new Date(b.fecha)
    )
    .slice(0, 5);

  const formatearFecha = (fecha) => {
    if (!fecha) return "Sin fecha";

    const partes = String(fecha)
      .slice(0, 10)
      .split("-");

    if (partes.length !== 3) return "Sin fecha";

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };

  // ------------------------------------------------
  // PRESENTACIÓN
  // ------------------------------------------------

  return (
    <div className="containerCalendarios dashboard">

      {/* ENCABEZADO Y LOGO */}
      <header className="dashboard-header">

        <div className="dashboard-logo">
          <img
            src={logoCalendario}
            alt="MyLukas"
            className="logoCalendario"
          />
        </div>

        <div className="dashboard-titulo">
          <h1>MYLUKAS - DASHBOARD</h1>
          <p>
            Panel general de información financiera
          </p>
        </div>

        <button
          className="btn-actualizar"
          onClick={obtenerDashboard}
          disabled={cargando}
        >
          {cargando ? "Cargando..." : "↻ Actualizar"}
        </button>

      </header>

      {/* MENSAJES DE ESTADO */}
      {error && (
        <div className="dashboard-error">
          <strong>Error de conexión:</strong> {error}
          <p>
            Verifique que el backend esté funcionando
            y que las rutas de las APIs sean correctas.
          </p>
          <button onClick={obtenerDashboard}>
            Reintentar
          </button>
        </div>
      )}

      {cargando ? (
        <div className="dashboard-cargando">
          <h3>Consultando información de MyLukas...</h3>
          <p>Espere mientras se cargan las APIs.</p>
        </div>
      ) : (
        <>

          {/* INDICADORES PRINCIPALES */}
          <section className="dashboard-indicadores">

            <div className="indicador indicador-entradas">
              <span className="indicador-icono">💰</span>
              <div>
                <h3>Total Entradas</h3>
                <h2>{formatoMoneda(totalEntradas)}</h2>
                <p>{entradas.length} registros</p>
              </div>
            </div>

            <div className="indicador indicador-salidas">
              <span className="indicador-icono">💸</span>
              <div>
                <h3>Total Salidas</h3>
                <h2>{formatoMoneda(totalSalidas)}</h2>
                <p>{salidas.length} registros</p>
              </div>
            </div>

            <div className="indicador indicador-balance">
              <span className="indicador-icono">📊</span>
              <div>
                <h3>Balance Disponible</h3>
                <h2>{formatoMoneda(balance)}</h2>
                <p>Entradas - Salidas</p>
              </div>
            </div>

            <div className="indicador indicador-pagos">
              <span className="indicador-icono">💳</span>
              <div>
                <h3>Pagos Registrados</h3>
                <h2>{pagos.length}</h2>
                <p>Pagos y vínculos</p>
              </div>
            </div>

            <div className="indicador indicador-calendario">
              <span className="indicador-icono">📅</span>
              <div>
                <h3>Alertas Registradas</h3>
                <h2>{calendarios.length}</h2>
                <p>{proximasAlertas.length} próximas alertas</p>
              </div>
            </div>

            <div className="indicador indicador-usuarios">
              <span className="indicador-icono">👥</span>
              <div>
                <h3>Usuarios Registrados</h3>
                <h2>{usuarios.length}</h2>
                <p>Usuarios de MyLukas</p>
              </div>
            </div>

          </section>

          {/* GRÁFICOS FINANCIEROS */}
          <section className="dashboard-graficos">

            <GraficoBarras
              titulo="💰 Entradas por mes"
              datos={datosEntradas}
              color="#16a34a"
              moneda
            />

            <GraficoBarras
              titulo="💸 Salidas por mes"
              datos={datosSalidas}
              color="#dc2626"
              moneda
            />

            <GraficoBarras
              titulo="💳 Pagos registrados por mes"
              datos={datosPagos}
              color="#2563eb"
            />

            <GraficoBarras
              titulo="📅 Alertas del calendario por mes"
              datos={datosCalendarios}
              color="#d97706"
            />

            <GraficoBarras
              titulo="👥 Registro de usuarios por mes"
              datos={datosUsuarios}
              color="#7c3aed"
            />

          </section>

          {/* PRÓXIMAS ALERTAS */}
          <section className="dashboard-alertas">

            <h2>📅 Próximos recordatorios</h2>

            {proximasAlertas.length === 0 ? (
              <p>No hay próximas alertas registradas.</p>
            ) : (
              proximasAlertas.map((alerta) => (
                <div
                  className="dashboard-alerta"
                  key={alerta._id}
                >
                  <strong>
                    {alerta.descripcion}
                  </strong>

                  <span>
                    {formatearFecha(alerta.fecha)}
                  </span>
                </div>
              ))
            )}

          </section>
        </>
      )}

    </div>
  );
}
export default Calendarios;
