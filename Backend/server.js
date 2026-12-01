require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const app = express();

//Middleware
const allowedOrigins = [process.env.FRONTEND_URL,
    "http://localhost:3000"
].filter(Boolean);

app.use(cors({origin: allowedOrigins
}));

app.use(express.json());
app.use((req, res, next) => {
    console.log ("✅", req.method, req.url);
    next (); 
});

// CONEXIÓN A MONGODB
let connectionPromise;

const conectarMongoDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return;
    }
    if (!process.env.MONGO_URI) {
        throw new Error("No está configurada la variable MONGO_URI");
    }
    if (!connectionPromise) {connectionPromise = mongoose
            .connect(process.env.MONGO_URI)
            .catch((error) => {connectionPromise = null;
                throw error;
            });
    }
    await connectionPromise;
};

// Verificar la conexión antes de atender las rutas
app.use(async (req, res, next) => {
    try {await conectarMongoDB();
        next();
    } catch (error) {console.error("Error de conexión con MongoDB:", error);
        res.status(500).json({mensaje: "Error de conexión con la base de datos"
        });
    }
});

// RUTAS
const userRoutes  = require("./routes/userRoutes");
app.use("/api/users", userRoutes);
const entradasRoutes = require("./routes/entradasRoutes");
app.use("/api/entradas", entradasRoutes);
const salidasRoutes = require("./routes/salidasRoutes");
app.use("/api/salidas", salidasRoutes);
const pagosRoutes = require("./routes/pagosRoutes");
app.use("/api/pagos", pagosRoutes);
const calendariosRoutes = require("./routes/calendariosRoutes");
app.use("/api/calendarios", calendariosRoutes);

// RUTA DE VERIFICACIÓN
app.get("/", (req, res) => {res.json({mensaje: "✅ API MyLukas funcionando correctamente"
    });
});

// INICIAR SERVIDOR LOCAL
if (require.main === module) {const puerto = process.env.PORT || 8000;
    app.listen(puerto, () => {console.log("🚀 Servidor corriendo en puerto", puerto);
    });
}

// EXPORTAR APLICACIÓN PARA VERCEL
module.exports = app;







